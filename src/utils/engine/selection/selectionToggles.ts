import type {
  BuildState,
  CyoaGroup,
  CyoaOption,
  EntryOverride,
  EntrySectionType,
  FranchiseEntry,
  FranchiseOrigin,
  SectionEntryOption,
} from '../../../types/cyoa';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../../../data/powersAndSetting';
import { DIFFICULTY_OPTIONS, SECTION_ENTRIES } from '../../../data/sectionsCatalog';
import { FRANCHISE_ORIGINS } from '../../../data/franchiseOrigins';
import { formatBlockedReason, rewritePrerequisiteExpression } from '../../prereqLogic';
import { isSafeRecordKey } from '../../persistedEditsSchema';
import { applyTombstonesById } from '../../tombstones';
import {
  applyOverridesToGroups,
  applyPowerOverride,
  applyScenarioOverride,
  applySectionEntryOverride,
  applySettingOverride,
} from '../overrides';
import {
  areRequirementsMet,
  buildOptionIndex,
  buildPowerIndex,
  buildSectionEntryIndex,
  buildSettingIndex,
  collectAllSelectedEntryIds,
  collectGrantedTokensFromIndexes,
  combineGroups,
  evaluateRequirementsWithTokens,
  findCustomSectionEntry,
  findDifficultyById,
  findOriginById,
  findScenarioById,
  findSectionEntryById,
  getActiveOrigins,
  getAllSelectedOriginIds,
  getMaxOriginSlots,
  trimOriginsToSlots,
  type GrantedTokenIndexes,
  type ListKey,
} from '../lookups';
import { normalizeToken } from '../formatting';
import { applyPrunedEntryIds, pruneInvalidSelections } from './selectionPruning';
import { toggleCustomSectionEntry } from './selectionCustomCrud';

export function toggleOptionSelection(
  state: BuildState,
  optionId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const option = optionIndex.get(optionId);
  if (!option) {
    return { nextState: state, cascadedIds: [] };
  }

  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);
  const isSelected = state.selectedOptionIds.includes(optionId);

  if (!isSelected) {
    const check = areRequirementsMet(
      option,
      state.selectedOptionIds,
      optionIndex,
      activeOrigin,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds);
    if (!check.met) {
      return {
        nextState: state,
        blockedReason: formatBlockedReason(check),
        cascadedIds: [],
      };
    }

    const nextRanks = { ...state.optionRanks };
    if (option.maxRank && option.maxRank > 1) {
      nextRanks[optionId] = nextRanks[optionId] ?? 1;
    }

    const nextSelectedIds = [...state.selectedOptionIds, optionId];
    const prunedAfterAdd = pruneInvalidSelections(
      nextSelectedIds,
      nextRanks,
      optionIndex,
      activeOrigin,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds
    );

    return {
      nextState: {
        ...state,
        ...applyPrunedEntryIds(state, prunedAfterAdd.selectedEntryIds),
        selectedOptionIds: prunedAfterAdd.selectedOptionIds,
        selectedPowerIds: prunedAfterAdd.selectedPowerIds,
        selectedSettingModifierIds: prunedAfterAdd.selectedSettingModifierIds,
        selectedScenarioId: prunedAfterAdd.selectedScenarioId,
        optionRanks: prunedAfterAdd.optionRanks,
      },
      cascadedIds: prunedAfterAdd.removedIds,
    };
  }

  const withoutId = state.selectedOptionIds.filter((id) => id !== optionId);
  const nextMaxOriginSlots = getMaxOriginSlots({
    selectedOptionIds: withoutId,
    optionRanks: state.optionRanks,
  });
  const trimmedOrigins = trimOriginsToSlots(
    state.selectedOriginId,
    state.selectedExtraOriginIds,
    nextMaxOriginSlots
  );
  const nextActiveOrigins = getActiveOrigins(
    {
      selectedOriginId: trimmedOrigins.selectedOriginId,
      selectedExtraOriginIds: trimmedOrigins.selectedExtraOriginIds,
      entryOverrides: state.entryOverrides,
    },
    franchises
  );
  const pruned = pruneInvalidSelections(
    withoutId,
    state.optionRanks,
    optionIndex,
    nextActiveOrigins,
    state.selectedPowerIds,
    entryIds,
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds
  );

  return {
    nextState: {
      ...state,
      ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
      selectedOriginId: trimmedOrigins.selectedOriginId,
      selectedExtraOriginIds: trimmedOrigins.selectedExtraOriginIds,
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: [...trimmedOrigins.removedOriginIds, ...pruned.removedIds],
  };
}

export function togglePowerSelection(
  state: BuildState,
  powerId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const powerIndex = buildPowerIndex(
    applyTombstonesById(POWER_OPTIONS, state.deletedIds),
    state.entryOverrides
  );
  const power = powerIndex.get(powerId);
  if (!power) {
    return { nextState: state, cascadedIds: [] };
  }

  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);
  const isSelected = state.selectedPowerIds.includes(powerId);

  if (!isSelected) {
    const check = areRequirementsMet(
      power,
      state.selectedOptionIds,
      optionIndex,
      activeOrigin,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds);
    if (!check.met) {
      return {
        nextState: state,
        blockedReason: formatBlockedReason(check),
        cascadedIds: [],
      };
    }
    const nextPowerIds = [...state.selectedPowerIds, powerId];
    const prunedAfterAdd = pruneInvalidSelections(
      state.selectedOptionIds,
      state.optionRanks,
      optionIndex,
      activeOrigin,
      nextPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds
    );
    return {
      nextState: {
        ...state,
        ...applyPrunedEntryIds(state, prunedAfterAdd.selectedEntryIds),
        selectedOptionIds: prunedAfterAdd.selectedOptionIds,
        selectedPowerIds: prunedAfterAdd.selectedPowerIds,
        selectedSettingModifierIds: prunedAfterAdd.selectedSettingModifierIds,
        selectedScenarioId: prunedAfterAdd.selectedScenarioId,
        optionRanks: prunedAfterAdd.optionRanks,
      },
      cascadedIds: prunedAfterAdd.removedIds,
    };
  }

  const withoutId = state.selectedPowerIds.filter((id) => id !== powerId);
  const pruned = pruneInvalidSelections(
    state.selectedOptionIds,
    state.optionRanks,
    optionIndex,
    activeOrigin,
    withoutId,
    entryIds,
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds
  );

  return {
    nextState: {
      ...state,
      ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
  };
}



export function toggleSectionEntry(
  state: BuildState,
  entryId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const customEntry = state.customSectionEntries.find((e) => e.id === entryId);
  if (customEntry) {
    return toggleCustomSectionEntry(state, customEntry, groups, franchises);
  }

  if ((state.deletedIds ?? []).includes(entryId)) {
    return { nextState: state, cascadedIds: [] };
  }
  const entry = findSectionEntryById(entryId, state.entryOverrides);
  if (!entry) return { nextState: state, cascadedIds: [] };

  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);

  if (entry.section === 'powers-origin') {
    return selectPowersOrigin(state, entry.id, groups, franchises);
  }

  const listKeyMap: Partial<Record<EntrySectionType, ListKey>> = {
    meta: 'selectedMetaIds',
    character: 'selectedCharacterIds',
    skills: 'selectedSkillIds',
    items: 'selectedItemIds',
    companions: 'selectedCompanionIds',
    missions: 'selectedMissionIds',
  } as const;

  const listKey = listKeyMap[entry.section];
  if (!listKey) return { nextState: state, cascadedIds: [] };
  const currentList = state[listKey];
  const exists = currentList.includes(entryId);

  if (!exists) {
    const check = areRequirementsMet(
      entry,
      state.selectedOptionIds,
      optionIndex,
      activeOrigin,
      state.selectedPowerIds,
      collectAllSelectedEntryIds(state),
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds);
    if (!check.met) {
      return {
        nextState: state,
        blockedReason: formatBlockedReason(check),
        cascadedIds: [],
      };
    }
    return {
      nextState: {
        ...state,
        [listKey]: [...currentList, entryId],
      },
      cascadedIds: [],
    };
  }

  const nextStatePrePrune: BuildState = {
    ...state,
    [listKey]: currentList.filter((id) => id !== entryId),
  };
  const pruned = pruneInvalidSelections(
    nextStatePrePrune.selectedOptionIds,
    nextStatePrePrune.optionRanks,
    optionIndex,
    activeOrigin,
    nextStatePrePrune.selectedPowerIds,
    collectAllSelectedEntryIds(nextStatePrePrune),
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);

  return {
    nextState: {
      ...nextStatePrePrune,
      ...applyPrunedEntryIds(nextStatePrePrune, pruned.selectedEntryIds),
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
  };
}

export function selectPowersOrigin(
  state: BuildState,
  powersOriginId: string | null,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const nextId =
    state.selectedPowersOriginId === powersOriginId ? null : powersOriginId;
  const nextStatePrePrune: BuildState = {
    ...state,
    selectedPowersOriginId: nextId,
  };
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);

  const pruned = pruneInvalidSelections(
    nextStatePrePrune.selectedOptionIds,
    nextStatePrePrune.optionRanks,
    optionIndex,
    activeOrigin,
    nextStatePrePrune.selectedPowerIds,
    collectAllSelectedEntryIds(nextStatePrePrune),
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);

  return {
    nextState: {
      ...nextStatePrePrune,
      ...applyPrunedEntryIds(nextStatePrePrune, pruned.selectedEntryIds),
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
  };
}

export function updateEntryOverride(
  state: BuildState,
  entryId: string,
  patch: Partial<EntryOverride>,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const prevOverrides = state.entryOverrides ?? {};
  const existing = prevOverrides[entryId] ?? {};
  const now = new Date().toISOString();
  const merged: EntryOverride = {
    ...existing,
    ...patch,
    // Provenance timestamps, persisted through the shared schema so every
    // layer keeps them.
    createdAt: existing.createdAt ?? now,
    updatedAt: now,
  };
  const nextOverrides: Record<string, EntryOverride> = {
    ...prevOverrides,
    [entryId]: merged,
  };
  const shouldSyncDifficultyBudget =
    patch.cpDelta !== undefined &&
    state.selectedDifficultyId === entryId &&
    DIFFICULTY_OPTIONS.some((d) => d.id === entryId);
  const nextStatePrePrune: BuildState = {
    ...state,
    startingBudget: shouldSyncDifficultyBudget
      ? Math.max(0, Math.round(patch.cpDelta!))
      : state.startingBudget,
    entryOverrides: nextOverrides,
  };
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, nextOverrides);
  const activeOrigin = getActiveOrigins(
    { ...state, entryOverrides: nextOverrides },
    franchises
  );

  const pruned = pruneInvalidSelections(
    nextStatePrePrune.selectedOptionIds,
    nextStatePrePrune.optionRanks,
    optionIndex,
    activeOrigin,
    nextStatePrePrune.selectedPowerIds,
    collectAllSelectedEntryIds(nextStatePrePrune),
    nextOverrides,
    nextStatePrePrune.selectedSettingModifierIds,
    nextStatePrePrune.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);

  return {
    nextState: {
      ...nextStatePrePrune,
      ...applyPrunedEntryIds(nextStatePrePrune, pruned.selectedEntryIds),
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
  };
}

export function clearEntryOverride(
  state: BuildState,
  entryId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const prevOverrides = state.entryOverrides ?? {};
  if (!(entryId in prevOverrides)) {
    return { nextState: state, cascadedIds: [] };
  }
  const nextOverrides = { ...prevOverrides };
  delete nextOverrides[entryId];
  const baseDiff =
    state.selectedDifficultyId === entryId
      ? DIFFICULTY_OPTIONS.find((d) => d.id === entryId)
      : undefined;
  const nextStatePrePrune: BuildState = {
    ...state,
    startingBudget: baseDiff ? baseDiff.startingCP : state.startingBudget,
    entryOverrides: nextOverrides,
  };
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, nextOverrides);
  const activeOrigin = getActiveOrigins(
    { ...state, entryOverrides: nextOverrides },
    franchises
  );

  const pruned = pruneInvalidSelections(
    nextStatePrePrune.selectedOptionIds,
    nextStatePrePrune.optionRanks,
    optionIndex,
    activeOrigin,
    nextStatePrePrune.selectedPowerIds,
    collectAllSelectedEntryIds(nextStatePrePrune),
    nextOverrides,
    nextStatePrePrune.selectedSettingModifierIds,
    nextStatePrePrune.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);

  return {
    nextState: {
      ...nextStatePrePrune,
      ...applyPrunedEntryIds(nextStatePrePrune, pruned.selectedEntryIds),
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
  };
}

export function selectDifficulty(
  state: BuildState,
  difficultyId: string
): BuildState {
  const diff = findDifficultyById(difficultyId, state.entryOverrides);
  if (!diff) return state;
  return {
    ...state,
    selectedDifficultyId: diff.id,
    startingBudget: diff.startingCP,
  };
}

export function toggleSettingModifierSelection(
  state: BuildState,
  modifierId: string,
  groups: CyoaGroup[] = [],
  franchises: FranchiseEntry[] = []
): BuildState {
  const exists = state.selectedSettingModifierIds.includes(modifierId);
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);

  if (!exists) {
    const settingIndex = buildSettingIndex(
      applyTombstonesById(SETTING_MODIFIER_OPTIONS, state.deletedIds),
      state.entryOverrides
    );
    const mod = settingIndex.get(modifierId);
    if (mod?.requires && mod.requires.length > 0) {
      const check = areRequirementsMet(
        mod,
        state.selectedOptionIds,
        optionIndex,
        activeOrigin,
        state.selectedPowerIds,
        entryIds,
        state.entryOverrides,
        state.selectedSettingModifierIds,
        state.selectedScenarioId,
        state.customSectionEntries,
        state.deletedIds);
      if (!check.met) return state;
    }
    const nextSettingIds = [...state.selectedSettingModifierIds, modifierId];
    const prunedAfterAdd = pruneInvalidSelections(
      state.selectedOptionIds,
      state.optionRanks,
      optionIndex,
      activeOrigin,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      nextSettingIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds
    );
    return {
      ...state,
      ...applyPrunedEntryIds(state, prunedAfterAdd.selectedEntryIds),
      selectedSettingModifierIds: prunedAfterAdd.selectedSettingModifierIds,
      selectedOptionIds: prunedAfterAdd.selectedOptionIds,
      selectedPowerIds: prunedAfterAdd.selectedPowerIds,
      selectedScenarioId: prunedAfterAdd.selectedScenarioId,
      optionRanks: prunedAfterAdd.optionRanks,
    };
  }

  const nextSettingIds = state.selectedSettingModifierIds.filter((id) => id !== modifierId);
  const pruned = pruneInvalidSelections(
    state.selectedOptionIds,
    state.optionRanks,
    optionIndex,
    activeOrigin,
    state.selectedPowerIds,
    entryIds,
    state.entryOverrides,
    nextSettingIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);
  return {
    ...state,
    ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
    selectedSettingModifierIds: pruned.selectedSettingModifierIds,
    selectedOptionIds: pruned.selectedOptionIds,
    selectedPowerIds: pruned.selectedPowerIds,
    selectedScenarioId: pruned.selectedScenarioId,
    optionRanks: pruned.optionRanks,
  };
}

export function selectScenario(
  state: BuildState,
  scenarioId: string | null,
  groups: CyoaGroup[] = [],
  franchises: FranchiseEntry[] = []
): BuildState {
  const nextId = state.selectedScenarioId === scenarioId ? null : scenarioId;
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);

  if (nextId) {
    const customScenario = state.customSectionEntries.find(
      (e) => e.id === nextId && e.section === 'scenario'
    );
    const scen =
      findScenarioById(nextId, state.entryOverrides) ??
      (customScenario ? applySectionEntryOverride(customScenario, state.entryOverrides) : null);
    if (scen?.requires && scen.requires.length > 0) {
      const check = areRequirementsMet(
        scen,
        state.selectedOptionIds,
        optionIndex,
        activeOrigin,
        state.selectedPowerIds,
        entryIds,
        state.entryOverrides,
        state.selectedSettingModifierIds,
        state.selectedScenarioId,
        state.customSectionEntries,
        state.deletedIds
      );
      if (!check.met) return state;
    }
  }

  const pruned = pruneInvalidSelections(
    state.selectedOptionIds,
    state.optionRanks,
    optionIndex,
    activeOrigin,
    state.selectedPowerIds,
    entryIds,
    state.entryOverrides,
    state.selectedSettingModifierIds,
    nextId,
    state.customSectionEntries,
    state.deletedIds
  );
  return {
    ...state,
    ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
    selectedScenarioId: pruned.selectedScenarioId,
    selectedOptionIds: pruned.selectedOptionIds,
    selectedPowerIds: pruned.selectedPowerIds,
    selectedSettingModifierIds: pruned.selectedSettingModifierIds,
    optionRanks: pruned.optionRanks,
  };
}

export function setOptionRank(
  state: BuildState,
  optionId: string,
  rank: number,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): BuildState {
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const option = optionIndex.get(optionId);
  if (!option) return state;

  if (!Number.isFinite(rank)) return state;
  const maxRank = option.maxRank ?? 1;
  const clamped = Math.max(0, Math.min(maxRank, Math.floor(rank)));
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);

  if (clamped === 0) {
    const withoutId = state.selectedOptionIds.filter((id) => id !== optionId);
    const nextMaxOriginSlots = getMaxOriginSlots({
      selectedOptionIds: withoutId,
      optionRanks: state.optionRanks,
    });
    const trimmedOrigins = trimOriginsToSlots(
      state.selectedOriginId,
      state.selectedExtraOriginIds,
      nextMaxOriginSlots
    );
    const nextActiveOrigins = getActiveOrigins(
      {
        selectedOriginId: trimmedOrigins.selectedOriginId,
        selectedExtraOriginIds: trimmedOrigins.selectedExtraOriginIds,
        entryOverrides: state.entryOverrides,
      },
      franchises
    );
    const pruned = pruneInvalidSelections(
      withoutId,
      state.optionRanks,
      optionIndex,
      nextActiveOrigins,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds);
    return {
      ...state,
      ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
      selectedOriginId: trimmedOrigins.selectedOriginId,
      selectedExtraOriginIds: trimmedOrigins.selectedExtraOriginIds,
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    };
  }

  const check = areRequirementsMet(
    option,
    state.selectedOptionIds,
    optionIndex,
    activeOrigin,
    state.selectedPowerIds,
    entryIds,
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);
  if (!check.met) return state;

  const nextSelected = state.selectedOptionIds.includes(optionId)
    ? state.selectedOptionIds
    : [...state.selectedOptionIds, optionId];
  const nextRanks = {
    ...state.optionRanks,
    [optionId]: clamped,
  };
  const nextMaxOriginSlots = getMaxOriginSlots({
    selectedOptionIds: nextSelected,
    optionRanks: nextRanks,
  });
  const trimmedOrigins = trimOriginsToSlots(
    state.selectedOriginId,
    state.selectedExtraOriginIds,
    nextMaxOriginSlots
  );
  const nextActiveOrigins = getActiveOrigins(
    {
      selectedOriginId: trimmedOrigins.selectedOriginId,
      selectedExtraOriginIds: trimmedOrigins.selectedExtraOriginIds,
      entryOverrides: state.entryOverrides,
    },
    franchises
  );
  const pruned =
    trimmedOrigins.removedOriginIds.length > 0
      ? pruneInvalidSelections(
          nextSelected,
          nextRanks,
          optionIndex,
          nextActiveOrigins,
          state.selectedPowerIds,
          entryIds,
          state.entryOverrides,
          state.selectedSettingModifierIds,
          state.selectedScenarioId,
          state.customSectionEntries,
          state.deletedIds
        )
      : null;

  return {
    ...state,
    ...(pruned ? applyPrunedEntryIds(state, pruned.selectedEntryIds) : {}),
    selectedOriginId: trimmedOrigins.selectedOriginId,
    selectedExtraOriginIds: trimmedOrigins.selectedExtraOriginIds,
    selectedOptionIds: pruned ? pruned.selectedOptionIds : nextSelected,
    selectedPowerIds: pruned ? pruned.selectedPowerIds : state.selectedPowerIds,
    selectedSettingModifierIds: pruned
      ? pruned.selectedSettingModifierIds
      : state.selectedSettingModifierIds,
    selectedScenarioId: pruned ? pruned.selectedScenarioId : state.selectedScenarioId,
    optionRanks: pruned ? pruned.optionRanks : nextRanks,
  };
}

export function selectOrigin(
  state: BuildState,
  originId: string | null,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const entryIds = collectAllSelectedEntryIds(state);
  const currentIds = getAllSelectedOriginIds(state);
  const maxSlots = getMaxOriginSlots(state);

  let nextPrimaryId: string | null = state.selectedOriginId;
  let nextExtraIds: string[] = (state.selectedExtraOriginIds ?? []).filter(
    (id) => id !== state.selectedOriginId
  );

  if (originId === null) {
    // Clearing primary origin clears all origins when only one slot is used,
    // or promotes the next extra origin when multi-origin is active.
    const remaining = currentIds.slice(1);
    nextPrimaryId = remaining[0] ?? null;
    nextExtraIds = remaining.slice(1);
  } else if (currentIds.includes(originId)) {
    const remaining = currentIds.filter((id) => id !== originId);
    nextPrimaryId = remaining[0] ?? null;
    nextExtraIds = remaining.slice(1);
  } else {
    const originHit = findOriginById(originId, franchises, state.entryOverrides);
    const candidateOrigin = originHit?.origin ?? null;
    if (candidateOrigin?.requires && candidateOrigin.requires.length > 0) {
      const otherOrigins = getActiveOrigins(state, franchises).filter(
        (o) => o.id !== originId
      );
      const check = areRequirementsMet(
        candidateOrigin,
        state.selectedOptionIds,
        optionIndex,
        otherOrigins,
        state.selectedPowerIds,
        entryIds,
        state.entryOverrides,
        state.selectedSettingModifierIds,
        state.selectedScenarioId,
        state.customSectionEntries,
        state.deletedIds
      );
      if (!check.met) {
        return {
          nextState: state,
          blockedReason: formatBlockedReason(check),
          cascadedIds: [],
        };
      }
    }

    if (maxSlots === 1) {
      nextPrimaryId = originId;
      nextExtraIds = [];
    } else if (!nextPrimaryId) {
      nextPrimaryId = originId;
      nextExtraIds = [];
    } else if (currentIds.length < maxSlots) {
      nextExtraIds = [...nextExtraIds, originId];
    } else {
      return {
        nextState: state,
        blockedReason: `All ${maxSlots} Origin slots are full. Deselect an origin or raise Multiple Origins rank.`,
        cascadedIds: [],
      };
    }
  }

  const nextActiveOrigins = getActiveOrigins(
    {
      selectedOriginId: nextPrimaryId,
      selectedExtraOriginIds: nextExtraIds,
      entryOverrides: state.entryOverrides,
    },
    franchises
  );

  const pruned = pruneInvalidSelections(
    state.selectedOptionIds,
    state.optionRanks,
    optionIndex,
    nextActiveOrigins,
    state.selectedPowerIds,
    entryIds,
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds
  );

  return {
    nextState: {
      ...state,
      ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
      selectedOriginId: nextPrimaryId,
      selectedExtraOriginIds: nextExtraIds,
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
  };
}


export type { PruneReport } from './selectionPruning';

