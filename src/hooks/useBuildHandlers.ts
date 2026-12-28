import { useMemo, type Dispatch, type SetStateAction } from 'react';
import { CYOA_GROUPS } from '../data/cyoaGroups';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../data/powersAndSetting';
import type {
  BuildState,
  CyoaGroup,
  CyoaOption,
  EditsSlice,
  EntryOverride,
  SectionEntryOption,
} from '../types/cyoa';
import {
  addCustomSectionEntry,
  applyPowerOverride,
  applyScenarioOverride,
  applySettingOverride,
  buildOptionIndex,
  calculateBuildMetrics,
  clearEntryOverride,
  combineGroups,
  deleteCustomGroupOption,
  deleteCustomSectionEntry,
  findDifficultyById,
  findOriginById,
  findSectionEntryById,
  getActiveOriginHits,
  moveCustomEntriesToCategory,
  moveCustomGroupOption,
  moveCustomGroupOptionsToGroup,
  moveCustomOptionsToPowers,
  moveCustomPowersToCompendiumGroup,
  moveCustomSectionEntry,
  pruneOrphanedStateKeys,
  removeCustomGroup,
  renameCustomOption,
  renameCustomSectionEntry,
  selectDifficulty,
  selectOrigin,
  selectPowersOrigin,
  selectScenario,
  setOptionRank,
  toggleOptionSelection,
  togglePowerSelection,
  toggleSectionEntry,
  toggleSettingModifierSelection,
  updateCustomGroupOption,
  updateCustomSectionEntry,
  updateEntryOverride,
} from '../utils/cyoaEngine';
import { applyEditsSlice } from '../utils/editsHistory';
import { createBackupEnvelope, normalizeEditsSliceRequires } from '../utils/backupEngine';
import { saveSnapshot, writeLastBackupMeta } from '../utils/backupSnapshotStore';
import { applyStateTombstones, applyTombstonesToGroups, withTombstones } from '../utils/tombstones';
import { buildLiveFranchises } from '../utils/franchiseSync';
import { DEFAULT_BUILD_STATE } from './useBuildPersistence';

interface UseBuildHandlersOptions {
  buildState: BuildState;
  setBuildState: Dispatch<SetStateAction<BuildState>>;
  setTransientNotice: (message: string) => void;
  onDeleteImage?: (entryId: string) => void | Promise<void>;
  onRekeyImage?: (oldEntryId: string, newEntryId: string) => void | Promise<void>;
}

/**
 * Centralizes derived build data (liveGroups, mergedGroups, metrics, origin label)
 * and all state mutation handlers for selections, overrides, custom forge items,
 * imports, resets, and cross-grid card moves.
 */
export function useBuildHandlers({
  buildState,
  setBuildState,
  setTransientNotice,
  onDeleteImage,
  onRekeyImage,
}: UseBuildHandlersOptions) {
  const liveGroups = useMemo(
    () => applyTombstonesToGroups(CYOA_GROUPS, buildState.deletedIds),
    [buildState.deletedIds]
  );

  const liveFranchises = useMemo(
    () =>
      buildLiveFranchises(
        FRANCHISE_ORIGINS,
        buildState.customSectionEntries,
        buildState.entryOverrides,
        buildState.deletedIds
      ),
    [buildState.customSectionEntries, buildState.entryOverrides, buildState.deletedIds]
  );

  const metrics = useMemo(
    () => calculateBuildMetrics(buildState, liveGroups, liveFranchises),
    [buildState, liveGroups, liveFranchises]
  );

  const activeOriginHits = useMemo(
    () => getActiveOriginHits(buildState, liveFranchises),
    [buildState, liveFranchises]
  );

  const activeOriginLabel = useMemo(() => {
    if (activeOriginHits.length === 0) return null;
    if (activeOriginHits.length === 1) {
      const hit = activeOriginHits[0];
      return `${hit.origin.title} (${hit.franchise.name})`;
    }
    return `${activeOriginHits[0].origin.title} (+${activeOriginHits.length - 1} more)`;
  }, [activeOriginHits]);

  const activeDifficulty = useMemo(
    () => findDifficultyById(buildState.selectedDifficultyId, buildState.entryOverrides),
    [buildState.selectedDifficultyId, buildState.entryOverrides]
  );

  const mergedGroups = useMemo(
    () => combineGroups(liveGroups, buildState.customGroups),
    [liveGroups, buildState.customGroups]
  );

  const standaloneCustomGroups = useMemo(
    () =>
      buildState.customGroups.filter((g) => {
        if (!g.id.endsWith('-custom')) return true;
        const baseId = g.id.slice(0, -'-custom'.length);
        return !liveGroups.some((base) => base.id === baseId);
      }),
    [liveGroups, buildState.customGroups]
  );

  const optionIndex = useMemo(
    () => buildOptionIndex(mergedGroups, buildState.entryOverrides),
    [mergedGroups, buildState.entryOverrides]
  );

  const getTitleById = (id: string) => {
    const optHit = optionIndex.get(id)?.title;
    if (optHit) return optHit;
    const rawPower = POWER_OPTIONS.find((p) => p.id === id);
    if (rawPower) return applyPowerOverride(rawPower, buildState.entryOverrides).title;
    const rawSetting = SETTING_MODIFIER_OPTIONS.find((m) => m.id === id);
    if (rawSetting) {
      return applySettingOverride(rawSetting, buildState.entryOverrides).title;
    }
    const rawScenario = SCENARIO_OPTIONS.find((s) => s.id === id);
    if (rawScenario) {
      return applyScenarioOverride(rawScenario, buildState.entryOverrides).title;
    }
    const originFound = findOriginById(id, liveFranchises, buildState.entryOverrides);
    if (originFound) return originFound.origin.title;
    return findSectionEntryById(id, buildState.entryOverrides)?.title ?? id;
  };

  const handleSelectDifficulty = (difficultyId: string) => {
    setBuildState((prev) => selectDifficulty(prev, difficultyId));
  };

  const handleToggleSectionEntry = (entryId: string) => {
    const result = toggleSectionEntry(buildState, entryId, liveGroups, liveFranchises);
    if (result.blockedReason) {
      setTransientNotice(result.blockedReason);
      return;
    }
    if (result.cascadedIds.length > 0) {
      setTransientNotice(`Dependent selection removed: ${result.cascadedIds.map(getTitleById).join(', ')}`);
    }
    setBuildState(result.nextState);
  };

  const handleClearPowersOrigin = () => {
    const result = selectPowersOrigin(buildState, null, liveGroups, liveFranchises);
    if (result.cascadedIds.length > 0) {
      setTransientNotice(`Dependent selection removed: ${result.cascadedIds.map(getTitleById).join(', ')}`);
    }
    setBuildState(result.nextState);
  };

  const handleToggleOption = (optionId: string) => {
    const result = toggleOptionSelection(buildState, optionId, liveGroups, liveFranchises);
    if (result.blockedReason) {
      setTransientNotice(result.blockedReason);
      return;
    }
    if (result.cascadedIds.length > 0) {
      setTransientNotice(`Dependent selection removed: ${result.cascadedIds.map(getTitleById).join(', ')}`);
    }
    setBuildState(result.nextState);
  };

  const handleTogglePower = (powerId: string) => {
    const result = togglePowerSelection(buildState, powerId, liveGroups, liveFranchises);
    if (result.blockedReason) {
      setTransientNotice(result.blockedReason);
      return;
    }
    if (result.cascadedIds.length > 0) {
      setTransientNotice(`Dependent selection removed: ${result.cascadedIds.map(getTitleById).join(', ')}`);
    }
    setBuildState(result.nextState);
  };

  const handleToggleSettingModifier = (modifierId: string) => {
    const next = toggleSettingModifierSelection(
      buildState,
      modifierId,
      liveGroups,
      liveFranchises
    );
    if (next === buildState) {
      const mod = SETTING_MODIFIER_OPTIONS.find((m) => m.id === modifierId);
      const label = mod ? applySettingOverride(mod, buildState.entryOverrides).title : modifierId;
      setTransientNotice(`Cannot select "${label}": requirements are not met.`);
      return;
    }
    const removedIds = [
      ...buildState.selectedOptionIds.filter((id) => !next.selectedOptionIds.includes(id)),
      ...buildState.selectedPowerIds.filter((id) => !next.selectedPowerIds.includes(id)),
      ...buildState.selectedSettingModifierIds.filter(
        (id) => id !== modifierId && !next.selectedSettingModifierIds.includes(id)
      ),
      ...(buildState.selectedScenarioId && buildState.selectedScenarioId !== next.selectedScenarioId
        ? [buildState.selectedScenarioId]
        : []),
    ];
    if (removedIds.length > 0) {
      setTransientNotice(
        `Dependent selection removed: ${removedIds.map(getTitleById).join(', ')}`
      );
    }
    setBuildState(next);
  };

  const handleSelectScenario = (scenarioId: string | null) => {
    const next = selectScenario(buildState, scenarioId, liveGroups, liveFranchises);
    if (next === buildState && scenarioId !== null) {
      const scen = SCENARIO_OPTIONS.find((s) => s.id === scenarioId);
      const label = scen ? applyScenarioOverride(scen, buildState.entryOverrides).title : scenarioId;
      setTransientNotice(`Cannot select "${label}": requirements are not met.`);
      return;
    }
    const removedIds = [
      ...buildState.selectedOptionIds.filter((id) => !next.selectedOptionIds.includes(id)),
      ...buildState.selectedPowerIds.filter((id) => !next.selectedPowerIds.includes(id)),
      ...buildState.selectedSettingModifierIds.filter(
        (id) => !next.selectedSettingModifierIds.includes(id)
      ),
    ];
    if (removedIds.length > 0) {
      setTransientNotice(
        `Dependent selection removed: ${removedIds.map(getTitleById).join(', ')}`
      );
    }
    setBuildState(next);
  };

  const handleChangeRank = (optionId: string, rank: number) => {
    setBuildState((prev) =>
      setOptionRank(prev, optionId, rank, liveGroups, liveFranchises)
    );
  };

  const handleChangeCustomInput = (optionId: string, value: string) => {
    setBuildState((prev) => ({
      ...prev,
      customInputs: {
        ...prev.customInputs,
        [optionId]: value,
      },
    }));
  };

  const handleChangeCharacterName = (characterName: string) => {
    setBuildState((prev) => ({ ...prev, characterName }));
  };

  const handleChangeBudget = (startingBudget: number) => {
    setBuildState((prev) => ({ ...prev, startingBudget }));
  };

  const handleSelectOrigin = (originId: string | null) => {
    const result = selectOrigin(buildState, originId, liveGroups, liveFranchises);
    if (result.blockedReason) {
      setTransientNotice(result.blockedReason);
      return;
    }
    if (result.cascadedIds.length > 0) {
      setTransientNotice(
        `Origin updated; cleared traits missing prerequisites: ${result.cascadedIds.map(getTitleById).join(', ')}`
      );
    }
    setBuildState(result.nextState);
  };

  const handleUpdateEntryOverride = (
    entryId: string,
    patch: Partial<EntryOverride>
  ) => {
    const result = updateEntryOverride(
      buildState,
      entryId,
      patch,
      liveGroups,
      liveFranchises
    );
    if (result.cascadedIds.length > 0) {
      setTransientNotice(
        `Prerequisite update cleared dependent selections: ${result.cascadedIds.map(getTitleById).join(', ')}`
      );
    }
    setBuildState(result.nextState);
  };

  const handleClearEntryOverride = (entryId: string) => {
    const result = clearEntryOverride(buildState, entryId, liveGroups, liveFranchises);
    if (result.cascadedIds.length > 0) {
      setTransientNotice(
        `Card edits reset; cleared dependent selections: ${result.cascadedIds.map(getTitleById).join(', ')}`
      );
    } else {
      setTransientNotice('Restored original card text and prerequisites.');
    }
    setBuildState(result.nextState);
  };

  const saveSafetySnapshot = async (
    source: BuildState,
    label: string,
    reason: 'pre-reset' | 'pre-import'
  ): Promise<'saved' | 'memory' | 'failed'> => {
    try {
      const envelope = await createBackupEnvelope(source, 'full');
      const saved = await saveSnapshot(envelope, {
        label,
        reason,
        deduplicate: true,
      });
      return saved.persisted ? 'saved' : 'memory';
    } catch {
      return 'failed';
    }
  };

  const snapshotStatusSuffix = (status: 'saved' | 'memory' | 'failed'): string => {
    if (status === 'saved') return 'Safety snapshot saved.';
    if (status === 'memory') {
      return 'Warning: safety snapshot is in memory only (persistent storage unavailable).';
    }
    return 'Warning: could not save safety snapshot.';
  };

  const handleResetBuild = async () => {
    const snapshotTarget = buildState;
    const status = await saveSafetySnapshot(
      snapshotTarget,
      `Before reset (${snapshotTarget.characterName || 'Character'})`,
      'pre-reset'
    );
    setBuildState((prev) => ({
      ...DEFAULT_BUILD_STATE,
      customGroups: prev.customGroups,
      customSectionEntries: prev.customSectionEntries,
      entryOverrides: prev.entryOverrides,
      deletedIds: prev.deletedIds,
    }));
    setTransientNotice(
      `Character build reset to Standard 50 CP baseline. ${snapshotStatusSuffix(status)} Forged entries and edits were kept.`
    );
  };

  const handleAddCustomOption = (targetGroupId: string, option: CyoaOption) => {
    setBuildState((prev) => {
      const inCustom = prev.customGroups.some((g) => g.id === targetGroupId);
      if (inCustom) {
        return {
          ...prev,
          customGroups: prev.customGroups.map((g) =>
            g.id === targetGroupId ? { ...g, options: [...g.options, option] } : g
          ),
        };
      }
      const baseGroup = liveGroups.find((g) => g.id === targetGroupId);
      const existingMirror = prev.customGroups.find(
        (g) => g.id === `${targetGroupId}-custom`
      );
      if (existingMirror) {
        return {
          ...prev,
          customGroups: prev.customGroups.map((g) =>
            g.id === existingMirror.id
              ? { ...g, options: [...g.options, option] }
              : g
          ),
        };
      }
      const newSection: CyoaGroup = {
        id: `${targetGroupId}-custom`,
        number: baseGroup?.number ?? '32',
        title: baseGroup?.title ?? 'Custom',
        subtitle: 'User-authored additions to this chapter',
        chapter: baseGroup?.chapter ?? 'Fate & Systems',
        options: [option],
        isCustom: true,
      };
      return {
        ...prev,
        customGroups: [...prev.customGroups, newSection],
      };
    });
  };

  const handleMoveCustomOptionsToGroup = (optionIds: string[], targetGroupId: string) => {
    setBuildState((prev) =>
      moveCustomGroupOptionsToGroup(prev, optionIds, targetGroupId, liveGroups)
    );
  };

  const handleMoveCustomPowersToCategory = (entryIds: string[], targetCategory: string) => {
    setBuildState((prev) => moveCustomEntriesToCategory(prev, entryIds, targetCategory));
  };

  const handleMoveCustomOptionsToPowers = (optionIds: string[], targetCategory: string) => {
    if (optionIds.length === 0) return;
    setBuildState((prev) => moveCustomOptionsToPowers(prev, optionIds, targetCategory));
    const count = optionIds.length;
    setTransientNotice(
      `Moved ${count} custom ${count === 1 ? 'choice' : 'choices'} to Powers → ${targetCategory}. Selection, CP, edits, prerequisites, and image preserved.`
    );
  };

  const handleMoveCustomPowersToCompendium = (entryIds: string[], targetGroupId: string) => {
    if (entryIds.length === 0) return;
    setBuildState((prev) =>
      moveCustomPowersToCompendiumGroup(prev, entryIds, targetGroupId, liveGroups)
    );
    const targetGroup = mergedGroups.find((g) => g.id === targetGroupId);
    const count = entryIds.length;
    setTransientNotice(
      `Moved ${count} custom ${count === 1 ? 'power' : 'powers'} to Compendium → ${targetGroup?.title ?? targetGroupId}. Selection, CP, edits, prerequisites, and image preserved.`
    );
  };

  const handleAddCustomGroup = (group: CyoaGroup) => {
    setBuildState((prev) => ({
      ...prev,
      customGroups: [...prev.customGroups, group],
    }));
  };

  const handleRemoveCustomGroup = (groupId: string) => {
    const removedGroup = buildState.customGroups.find((g) => g.id === groupId);
    const result = removeCustomGroup(buildState, groupId, liveGroups, liveFranchises);
    if (result.cascadedIds.length > 0) {
      setTransientNotice(`Dependent selection removed: ${result.cascadedIds.map(getTitleById).join(', ')}`);
    }
    setBuildState(withTombstones(result.nextState, [groupId]));
    if (removedGroup && onDeleteImage) {
      for (const option of removedGroup.options) {
        void onDeleteImage(option.id);
      }
    }
  };

  const handleUpdateCustomOption = (groupId: string, option: CyoaOption) => {
    const result = updateCustomGroupOption(
      buildState,
      groupId,
      option,
      liveGroups,
      liveFranchises
    );
    if (result.cascadedIds.length > 0) {
      setTransientNotice(
        `Prerequisite update cleared dependent selections: ${result.cascadedIds.map(getTitleById).join(', ')}`
      );
    }
    setBuildState(result.nextState);
  };

  const handleCreateCustomSectionEntry = (entry: SectionEntryOption) => {
    setBuildState((prev) => addCustomSectionEntry(prev, entry));
  };

  const handleUpdateCustomSectionEntry = (entry: SectionEntryOption) => {
    const result = updateCustomSectionEntry(
      buildState,
      entry,
      liveGroups,
      liveFranchises
    );
    if (result.cascadedIds.length > 0) {
      setTransientNotice(
        `Entry update cleared dependent selections: ${result.cascadedIds.map(getTitleById).join(', ')}`
      );
    }
    setBuildState(result.nextState);
  };

  const handleDeleteCustomSectionEntry = (entryId: string) => {
    const result = deleteCustomSectionEntry(
      buildState,
      entryId,
      liveGroups,
      liveFranchises
    );
    if (result.cascadedIds.length > 0) {
      setTransientNotice(`Dependent selection removed: ${result.cascadedIds.map(getTitleById).join(', ')}`);
    }
    setBuildState(withTombstones(result.nextState, [entryId]));
    void onDeleteImage?.(entryId);
  };

  const handleMoveCustomOption = (groupId: string, optionId: string, offset: -1 | 1) => {
    setBuildState((prev) => moveCustomGroupOption(prev, groupId, optionId, offset));
  };

  const handleMoveCustomSectionEntry = (entryId: string, offset: -1 | 1) => {
    setBuildState((prev) => moveCustomSectionEntry(prev, entryId, offset));
  };

  const handleRenameCustomSectionEntry = (entryId: string, newId: string) => {
    const trimmed = newId.trim();
    setBuildState((prev) => renameCustomSectionEntry(prev, entryId, newId));
    if (trimmed && trimmed !== entryId) {
      void onRekeyImage?.(entryId, trimmed);
    }
    setTransientNotice(`Renamed entry ID to "${trimmed}".`);
  };

  const handleRenameCustomOption = (optionId: string, newId: string) => {
    const trimmed = newId.trim();
    setBuildState((prev) => renameCustomOption(prev, optionId, newId));
    if (trimmed && trimmed !== optionId) {
      void onRekeyImage?.(optionId, trimmed);
    }
    setTransientNotice(`Renamed entry ID to "${trimmed}".`);
  };

  const handleDeleteCustomOption = (groupId: string, optionId: string) => {
    const result = deleteCustomGroupOption(
      buildState,
      groupId,
      optionId,
      liveGroups,
      liveFranchises
    );
    if (result.cascadedIds.length > 0) {
      setTransientNotice(`Dependent selection removed: ${result.cascadedIds.map(getTitleById).join(', ')}`);
    }
    setBuildState(withTombstones(result.nextState, [optionId]));
    void onDeleteImage?.(optionId);
  };

  const handleImportBuildState = async (imported: BuildState) => {
    const status = await saveSafetySnapshot(
      buildState,
      'Before build JSON import',
      'pre-import'
    );
    const normalizedEdits = normalizeEditsSliceRequires({
      entryOverrides: imported.entryOverrides ?? {},
      customGroups: imported.customGroups,
      customSectionEntries: imported.customSectionEntries,
      deletedIds: imported.deletedIds ?? buildState.deletedIds ?? [],
    });
    const combined: BuildState = {
      ...imported,
      ...normalizedEdits,
    };
    setBuildState(
      pruneOrphanedStateKeys(
        applyStateTombstones(combined),
        applyTombstonesToGroups(CYOA_GROUPS, combined.deletedIds)
      )
    );
    writeLastBackupMeta({ exportedAt: new Date().toISOString(), action: 'import' });
    setTransientNotice(
      `Imported character build from JSON. ${snapshotStatusSuffix(status)}`
    );
  };

  const handleImportEditsSlice = async (slice: EditsSlice) => {
    const status = await saveSafetySnapshot(
      buildState,
      'Before edits backup import',
      'pre-import'
    );
    const normalizedSlice = normalizeEditsSliceRequires(slice);
    setBuildState((prev) =>
      pruneOrphanedStateKeys(
        applyStateTombstones(applyEditsSlice(prev, normalizedSlice)),
        applyTombstonesToGroups(CYOA_GROUPS, normalizedSlice.deletedIds)
      )
    );
    writeLastBackupMeta({ exportedAt: new Date().toISOString(), action: 'import' });
    setTransientNotice(
      `Imported persisted edits from backup file. ${snapshotStatusSuffix(status)}`
    );
  };

  const handleApplyBackupState = async (nextState: BuildState, summaryText: string) => {
    const status = await saveSafetySnapshot(
      buildState,
      'Before backup restore',
      'pre-import'
    );
    const normalizedEdits = normalizeEditsSliceRequires({
      entryOverrides: nextState.entryOverrides ?? {},
      customGroups: nextState.customGroups,
      customSectionEntries: nextState.customSectionEntries,
      deletedIds: nextState.deletedIds ?? [],
    });
    const finalState: BuildState = {
      ...nextState,
      ...normalizedEdits,
    };
    setBuildState(
      pruneOrphanedStateKeys(
        applyStateTombstones(finalState),
        applyTombstonesToGroups(CYOA_GROUPS, finalState.deletedIds)
      )
    );
    writeLastBackupMeta({ exportedAt: new Date().toISOString(), action: 'import' });
    setTransientNotice(
      status === 'saved'
        ? summaryText
        : `${summaryText} ${snapshotStatusSuffix(status)}`
    );
  };

  return {
    liveGroups,
    liveFranchises,
    mergedGroups,
    standaloneCustomGroups,
    metrics,
    activeOriginHits,
    activeOriginLabel,
    activeDifficulty,
    handleSelectDifficulty,
    handleToggleSectionEntry,
    handleClearPowersOrigin,
    handleToggleOption,
    handleTogglePower,
    handleToggleSettingModifier,
    handleSelectScenario,
    handleChangeRank,
    handleChangeCustomInput,
    handleChangeCharacterName,
    handleChangeBudget,
    handleSelectOrigin,
    handleUpdateEntryOverride,
    handleClearEntryOverride,
    handleResetBuild,
    handleAddCustomOption,
    handleMoveCustomOptionsToGroup,
    handleMoveCustomPowersToCategory,
    handleMoveCustomOptionsToPowers,
    handleMoveCustomPowersToCompendium,
    handleAddCustomGroup,
    handleRemoveCustomGroup,
    handleUpdateCustomOption,
    handleCreateCustomSectionEntry,
    handleUpdateCustomSectionEntry,
    handleDeleteCustomSectionEntry,
    handleMoveCustomOption,
    handleMoveCustomSectionEntry,
    handleRenameCustomSectionEntry,
    handleRenameCustomOption,
    handleDeleteCustomOption,
    handleImportBuildState,
    handleImportEditsSlice,
    handleApplyBackupState,
  };
}
