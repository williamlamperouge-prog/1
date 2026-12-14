import { useEffect, useMemo, useState } from 'react';
import { CYOA_GROUPS } from './data/cyoaGroups';
import { FRANCHISE_ORIGINS } from './data/franchiseOrigins';
import { POWER_OPTIONS, SCENARIO_OPTIONS, SETTING_MODIFIER_OPTIONS } from './data/powersAndSetting';
import type {
  BuildState,
  CyoaGroup,
  CyoaOption,
  EntryOverride,
  SectionId,
} from './types/cyoa';
import {
  addForgedEntry,
  addFusedItem,
  applyPowerOverride,
  applyScenarioOverride,
  applySettingOverride,
  buildOptionIndex,
  calculateBuildMetrics,
  clearEntryOverride,
  deleteCustomGroupOption,
  deleteForgedEntry,
  findDifficultyById,
  findOriginById,
  findSectionEntryById,
  pruneOrphanedStateKeys,
  removeCustomGroup,
  removeFusedItem,
  renameCustomEntryId,
  selectDifficulty,
  selectOrigin,
  selectPowersOrigin,
  selectScenario,
  setFusionPicks,
  setOptionRank,
  toggleOptionSelection,
  togglePowerSelection,
  toggleSectionEntry,
  toggleSettingModifierSelection,
  updateCustomGroupOption,
  updateEntryOverride,
  type CompendiumFilters,
  type ForgedEntry,
  type ForgedEntryKind,
} from './utils/cyoaEngine';
import { Header, type WorkspaceTab } from './components/Header';
import { UiPrefsProvider, type UiPrefs } from './components/UiPrefsContext';
import { IdNameListModal } from './components/IdNameListModal';
import { HeroSection } from './components/HeroSection';
import { SectionsHub } from './components/SectionsHub';
import {
  DifficultySectionPanel,
  EntrySectionPanel,
} from './components/SectionPanelView';
import { CompendiumView } from './components/CompendiumView';
import { PowersView } from './components/PowersView';
import { ScenarioPanel } from './components/ScenarioView';
import { SettingPanel } from './components/SettingView';
import { FranchiseOriginsView } from './components/FranchiseOriginsView';
import { CustomForgeView } from './components/CustomForgeView';
import { BuildSummaryView } from './components/BuildSummaryView';
import { BuildLedgerSidebar } from './components/BuildLedgerSidebar';
import { ExportSheetModal } from './components/ExportSheetModal';

const STORAGE_KEY = 'multiverse_codex_build_v1';
const UI_PREFS_KEY = 'multiverse_codex_ui_prefs_v1';

export const DEFAULT_UI_PREFS: UiPrefs = {
  textScale: 100,
  editorVisible: true,
  prereqsVisible: true,
};

function loadUiPrefs(): UiPrefs {
  try {
    const raw = localStorage.getItem(UI_PREFS_KEY);
    if (!raw) return DEFAULT_UI_PREFS;
    const parsed = JSON.parse(raw) as Partial<UiPrefs>;
    return {
      textScale:
        typeof parsed.textScale === 'number'
          ? Math.max(80, Math.min(140, parsed.textScale))
          : DEFAULT_UI_PREFS.textScale,
      editorVisible:
        typeof parsed.editorVisible === 'boolean'
          ? parsed.editorVisible
          : DEFAULT_UI_PREFS.editorVisible,
      prereqsVisible:
        typeof parsed.prereqsVisible === 'boolean'
          ? parsed.prereqsVisible
          : DEFAULT_UI_PREFS.prereqsVisible,
    };
  } catch {
    return DEFAULT_UI_PREFS;
  }
}

const DEFAULT_STATE: BuildState = {
  characterName: 'Aurelia Vance',
  startingBudget: 50,
  selectedDifficultyId: 'diff-standard',
  selectedOriginId: null,
  selectedPowersOriginId: null,
  selectedScenarioId: null,
  selectedMetaIds: [],
  selectedCharacterIds: [],
  selectedPowerIds: [],
  selectedSkillIds: [],
  selectedItemIds: [],
  selectedCompanionIds: [],
  selectedMissionIds: [],
  selectedSettingModifierIds: [],
  selectedOptionIds: [],
  optionRanks: {},
  customInputs: {},
  customGroups: [],
  customSectionEntries: [],
  customDifficulties: [],
  customScenarios: [],
  customPowers: [],
  customSettingModifiers: [],
  fusionPicks: {},
  fusedItems: [],
  entryOverrides: {},
};

function stringArrayOrEmpty(val: unknown): string[] {
  return Array.isArray(val) ? val.filter((x): x is string => typeof x === 'string') : [];
}

function loadInitialState(): BuildState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<BuildState>;
    return {
      characterName:
        typeof parsed.characterName === 'string'
          ? parsed.characterName
          : DEFAULT_STATE.characterName,
      startingBudget:
        typeof parsed.startingBudget === 'number'
          ? parsed.startingBudget
          : DEFAULT_STATE.startingBudget,
      selectedDifficultyId:
        typeof parsed.selectedDifficultyId === 'string'
          ? parsed.selectedDifficultyId
          : DEFAULT_STATE.selectedDifficultyId,
      selectedOriginId:
        typeof parsed.selectedOriginId === 'string'
          ? parsed.selectedOriginId
          : null,
      selectedPowersOriginId:
        typeof parsed.selectedPowersOriginId === 'string'
          ? parsed.selectedPowersOriginId
          : null,
      selectedScenarioId:
        typeof parsed.selectedScenarioId === 'string'
          ? parsed.selectedScenarioId
          : null,
      selectedMetaIds: stringArrayOrEmpty(parsed.selectedMetaIds),
      selectedCharacterIds: stringArrayOrEmpty(parsed.selectedCharacterIds),
      selectedPowerIds: stringArrayOrEmpty(parsed.selectedPowerIds),
      selectedSkillIds: stringArrayOrEmpty(parsed.selectedSkillIds),
      selectedItemIds: stringArrayOrEmpty(parsed.selectedItemIds),
      selectedCompanionIds: stringArrayOrEmpty(parsed.selectedCompanionIds),
      selectedMissionIds: stringArrayOrEmpty(parsed.selectedMissionIds),
      selectedSettingModifierIds: stringArrayOrEmpty(parsed.selectedSettingModifierIds),
      selectedOptionIds: stringArrayOrEmpty(parsed.selectedOptionIds),
      optionRanks:
        parsed.optionRanks && typeof parsed.optionRanks === 'object'
          ? parsed.optionRanks
          : {},
      customInputs:
        parsed.customInputs && typeof parsed.customInputs === 'object'
          ? parsed.customInputs
          : {},
      customGroups: Array.isArray(parsed.customGroups)
        ? parsed.customGroups
        : [],
      customSectionEntries: Array.isArray(parsed.customSectionEntries)
        ? parsed.customSectionEntries
        : [],
      customDifficulties: Array.isArray(parsed.customDifficulties)
        ? parsed.customDifficulties
        : [],
      customScenarios: Array.isArray(parsed.customScenarios)
        ? parsed.customScenarios
        : [],
      customPowers: Array.isArray(parsed.customPowers) ? parsed.customPowers : [],
      customSettingModifiers: Array.isArray(parsed.customSettingModifiers)
        ? parsed.customSettingModifiers
        : [],
      fusionPicks:
        parsed.fusionPicks && typeof parsed.fusionPicks === 'object'
          ? parsed.fusionPicks
          : {},
      fusedItems: Array.isArray(parsed.fusedItems) ? parsed.fusedItems : [],
      entryOverrides:
        parsed.entryOverrides && typeof parsed.entryOverrides === 'object'
          ? parsed.entryOverrides
          : {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [buildState, setBuildState] = useState<BuildState>(() =>
    pruneOrphanedStateKeys(loadInitialState(), CYOA_GROUPS)
  );
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceTab>('deck');
  const [activeSection, setActiveSection] = useState<SectionId>('drawbacks');
  const [expandOriginsInAll, setExpandOriginsInAll] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [idListOpen, setIdListOpen] = useState(false);
  const [uiPrefs, setUiPrefs] = useState<UiPrefs>(loadUiPrefs);
  const [notice, setNotice] = useState<string | null>(null);
  const [filters, setFilters] = useState<CompendiumFilters>({
    searchQuery: '',
    selectedTag: 'All',
    ratingFilter: 'all',
    selectionFilter: 'all',
    chapterFilter: 'All',
    polarityFilter: 'drawbacks',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(buildState));
    } catch {
      // Ignore storage quota errors
    }
  }, [buildState]);

  useEffect(() => {
    try {
      localStorage.setItem(UI_PREFS_KEY, JSON.stringify(uiPrefs));
    } catch {
      // Ignore storage quota errors
    }
    document.documentElement.style.fontSize = `${uiPrefs.textScale}%`;
  }, [uiPrefs]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const metrics = useMemo(
    () => calculateBuildMetrics(buildState, CYOA_GROUPS, FRANCHISE_ORIGINS),
    [buildState]
  );

  const activeOriginHit = useMemo(
    () =>
      findOriginById(
        buildState.selectedOriginId,
        FRANCHISE_ORIGINS,
        buildState.entryOverrides
      ),
    [buildState.selectedOriginId, buildState.entryOverrides]
  );

  const activeDifficulty = useMemo(
    () =>
      findDifficultyById(buildState.selectedDifficultyId, buildState.entryOverrides),
    [buildState.selectedDifficultyId, buildState.entryOverrides]
  );

  const allGroups = useMemo(
    () => [...CYOA_GROUPS, ...buildState.customGroups],
    [buildState.customGroups]
  );

  const optionIndex = useMemo(
    () => buildOptionIndex(allGroups, buildState.entryOverrides),
    [allGroups, buildState.entryOverrides]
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
    const originFound = findOriginById(id, FRANCHISE_ORIGINS, buildState.entryOverrides);
    if (originFound) return originFound.origin.title;
    return (
      findSectionEntryById(id, buildState.entryOverrides, buildState.customSectionEntries)
        ?.title ?? id
    );
  };

  const handleSelectSection = (section: SectionId) => {
    setActiveWorkspace('deck');
    setActiveSection(section);
    if (section === 'perks') {
      setFilters((prev) => ({
        ...prev,
        polarityFilter: 'perks',
        chapterFilter: 'All',
      }));
    } else if (section === 'drawbacks') {
      setFilters((prev) => ({
        ...prev,
        polarityFilter: 'drawbacks',
        chapterFilter: 'All',
      }));
    } else if (section === 'all') {
      setFilters((prev) => ({
        ...prev,
        polarityFilter: 'all',
        chapterFilter: 'All',
      }));
    }
  };

  const handleSelectDifficulty = (difficultyId: string) => {
    setBuildState((prev) => selectDifficulty(prev, difficultyId));
  };

  const handleToggleSectionEntry = (entryId: string) => {
    const result = toggleSectionEntry(
      buildState,
      entryId,
      CYOA_GROUPS,
      FRANCHISE_ORIGINS
    );
    if (result.blockedReason) {
      setNotice(result.blockedReason);
      return;
    }
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(result.nextState);
  };

  const handleClearPowersOrigin = () => {
    const result = selectPowersOrigin(
      buildState,
      null,
      CYOA_GROUPS,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(result.nextState);
  };

  const handleToggleOption = (optionId: string) => {
    const result = toggleOptionSelection(
      buildState,
      optionId,
      CYOA_GROUPS,
      FRANCHISE_ORIGINS
    );
    if (result.blockedReason) {
      setNotice(result.blockedReason);
      return;
    }
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(result.nextState);
  };

  const handleTogglePower = (powerId: string) => {
    const result = togglePowerSelection(
      buildState,
      powerId,
      CYOA_GROUPS,
      FRANCHISE_ORIGINS
    );
    if (result.blockedReason) {
      setNotice(result.blockedReason);
      return;
    }
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(result.nextState);
  };

  const handleToggleSettingModifier = (modifierId: string) => {
    setBuildState((prev) =>
      toggleSettingModifierSelection(prev, modifierId, CYOA_GROUPS, FRANCHISE_ORIGINS)
    );
  };

  const handleSelectScenario = (scenarioId: string | null) => {
    setBuildState((prev) =>
      selectScenario(prev, scenarioId, CYOA_GROUPS, FRANCHISE_ORIGINS)
    );
  };

  const handleChangeRank = (optionId: string, rank: number) => {
    setBuildState((prev) =>
      setOptionRank(prev, optionId, rank, CYOA_GROUPS, FRANCHISE_ORIGINS)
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

  const handleSelectOrigin = (originId: string | null) => {
    const result = selectOrigin(
      buildState,
      originId,
      CYOA_GROUPS,
      FRANCHISE_ORIGINS
    );
    if (result.blockedReason) {
      setNotice(result.blockedReason);
      return;
    }
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setNotice(
        `Origin updated; cleared traits missing prerequisites: ${removedNames}`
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
      CYOA_GROUPS,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setNotice(
        `Prerequisite update cleared dependent selections: ${removedNames}`
      );
    }
    setBuildState(result.nextState);
  };

  const handleClearEntryOverride = (entryId: string) => {
    const result = clearEntryOverride(
      buildState,
      entryId,
      CYOA_GROUPS,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setNotice(`Card edits reset; cleared dependent selections: ${removedNames}`);
    } else {
      setNotice('Restored original card text and prerequisites.');
    }
    setBuildState(result.nextState);
  };

  const handleResetBuild = () => {
    setBuildState((prev) => ({
      ...DEFAULT_STATE,
      customGroups: prev.customGroups,
    }));
    setNotice('Character build reset to Standard 50 CP baseline.');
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
      const baseGroup = CYOA_GROUPS.find((g) => g.id === targetGroupId);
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
        title: `${baseGroup?.title ?? 'Custom'} — House Rules`,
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

  const handleAddCustomGroup = (group: CyoaGroup) => {
    setBuildState((prev) => ({
      ...prev,
      customGroups: [...prev.customGroups, group],
    }));
  };

  const handleRemoveCustomGroup = (groupId: string) => {
    const result = removeCustomGroup(
      buildState,
      groupId,
      CYOA_GROUPS,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(result.nextState);
  };

  const handleUpdateCustomOption = (groupId: string, option: CyoaOption) => {
    const result = updateCustomGroupOption(
      buildState,
      groupId,
      option,
      CYOA_GROUPS,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setNotice(
        `Prerequisite update cleared dependent selections: ${removedNames}`
      );
    }
    setBuildState(result.nextState);
  };

  const handleDeleteCustomOption = (groupId: string, optionId: string) => {
    const result = deleteCustomGroupOption(
      buildState,
      groupId,
      optionId,
      CYOA_GROUPS,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(result.nextState);
  };

  const handleAddForgedEntry = (forged: ForgedEntry): string | null => {
    const result = addForgedEntry(buildState, forged);
    if (result.error) return result.error;
    setBuildState(result.nextState);
    return null;
  };

  const handleDeleteForgedEntry = (kind: ForgedEntryKind, entryId: string) => {
    const result = deleteForgedEntry(
      buildState,
      kind,
      entryId,
      CYOA_GROUPS,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(result.nextState);
  };

  const handleRenameCustomEntryId = (oldId: string, newId: string): string | null => {
    const result = renameCustomEntryId(buildState, oldId, newId);
    if (result.error) return result.error;
    if (result.nextState !== buildState) {
      setBuildState(result.nextState);
      setNotice(`Renamed entry ID "${oldId}" → "${newId.trim()}".`);
    }
    return null;
  };

  const handleSetFusionPicks = (key: string, picks: string[]) => {
    setBuildState((prev) => setFusionPicks(prev, key, picks));
  };

  const handleAddFusedItem = (
    name: string,
    sourceIds: string[],
    notes?: string
  ): string | null => {
    const result = addFusedItem(buildState, name, sourceIds, notes);
    if (result.error) return result.error;
    setBuildState(result.nextState);
    return null;
  };

  const handleRemoveFusedItem = (fusedItemId: string) => {
    setBuildState((prev) => removeFusedItem(prev, fusedItemId));
  };

  const handleChangeUiPrefs = (patch: Partial<UiPrefs>) => {
    setUiPrefs((prev) => ({ ...prev, ...patch }));
  };

  const isAll = activeSection === 'all';

  return (
    <UiPrefsProvider value={uiPrefs}>
    <div className="min-h-screen bg-black text-[#F3F4F6] pb-16 lg:pb-0">
      <Header
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={setActiveWorkspace}
        onOpenExport={() => setExportOpen(true)}
        uiPrefs={uiPrefs}
        onChangeUiPrefs={handleChangeUiPrefs}
        onOpenIdList={() => setIdListOpen(true)}
      />

      {activeWorkspace === 'deck' && (
        <HeroSection
          characterName={buildState.characterName}
          startingBudget={buildState.startingBudget}
          metrics={metrics}
          activeOriginLabel={
            activeOriginHit
              ? `${activeOriginHit.origin.title} (${activeOriginHit.franchise.name})`
              : null
          }
          difficultyLabel={
            activeDifficulty
              ? `${activeDifficulty.title} · ${metrics.drawbackMultiplier}×`
              : 'Custom Pool'
          }
          onChangeCharacterName={(name) =>
            setBuildState((prev) => ({ ...prev, characterName: name }))
          }
          onChangeBudget={(budget) =>
            setBuildState((prev) => ({ ...prev, startingBudget: budget }))
          }
          onNavigateCharacter={() => handleSelectSection('character')}
        />
      )}

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="mx-auto mt-4 max-w-[1440px] px-4 sm:px-8"
        >
          <div className="rounded border border-[#FACC15]/70 bg-[#1B2B5C] px-4 py-2.5 text-xs font-medium text-[#FACC15]">
            {notice}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8 xl:col-span-9">
            {activeWorkspace === 'deck' && (
              <>
                <SectionsHub
                  activeSection={activeSection}
                  state={buildState}
                  onSelectSection={handleSelectSection}
                />

                {(isAll || activeSection === 'meta') && (
                  <EntrySectionPanel
                    section="meta"
                    eyebrow="Meta · Continuity & Knowledge"
                    title="Meta"
                    subtitle="Who will be affected by the choices and their knowledge about it?"
                    state={buildState}
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    onToggleEntry={handleToggleSectionEntry}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                  />
                )}

                {(isAll || activeSection === 'difficulty') && (
                  <DifficultySectionPanel
                    state={buildState}
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    onSelectDifficulty={handleSelectDifficulty}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                  />
                )}

                {(isAll || activeSection === 'scenario') && (
                  <ScenarioPanel
                    state={buildState}
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    onSelectScenario={handleSelectScenario}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                  />
                )}

                {(isAll || activeSection === 'character') && (
                  <div className="space-y-6">
                    <EntrySectionPanel
                      section="character"
                      eyebrow="Character · Identity & Physiology"
                      title="Character"
                      subtitle="Who you will be."
                      state={buildState}
                      groups={CYOA_GROUPS}
                      franchises={FRANCHISE_ORIGINS}
                      onToggleEntry={handleToggleSectionEntry}
                      onChangeCustomInput={handleChangeCustomInput}
                      onUpdateOverride={handleUpdateEntryOverride}
                      onClearOverride={handleClearEntryOverride}
                      onSetFusionPicks={handleSetFusionPicks}
                    />

                    {isAll && !expandOriginsInAll ? (
                      <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#CA8A04] bg-[#060910] p-5">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-widest text-[#CA8A04]">
                            Franchise Origins Atlas · 32 Worlds
                          </p>
                          <h3 className="font-display mt-1 text-2xl font-semibold text-[#FACC15]">
                            {activeOriginHit
                              ? `${activeOriginHit.origin.title} (${activeOriginHit.franchise.name})`
                              : 'Choose a Franchise Origin'}
                          </h3>
                          <p className="mt-1 text-xs text-[#CBD5E1]">
                            Select one of 3 SFW or 3 Mature origins across 32 franchises.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setExpandOriginsInAll(true)}
                            className="rounded border border-[#856414] bg-black px-3.5 py-2 text-xs font-medium text-[#EAB308] hover:border-[#FACC15]"
                          >
                            Expand Inline
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectSection('character')}
                            className="rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-xs font-semibold text-[#FACC15] hover:bg-[#1E3A8A]"
                          >
                            Open Character Section
                          </button>
                        </div>
                      </div>
                    ) : (
                      <FranchiseOriginsView
                        franchises={FRANCHISE_ORIGINS}
                        state={buildState}
                        groups={CYOA_GROUPS}
                        onSelectOrigin={(originId) => handleSelectOrigin(originId)}
                        onUpdateOverride={handleUpdateEntryOverride}
                        onClearOverride={handleClearEntryOverride}
                      />
                    )}
                  </div>
                )}

                {(isAll || activeSection === 'perks' || activeSection === 'drawbacks') && (
                  <CompendiumView
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    state={buildState}
                    filters={filters}
                    headingOverride={
                      activeSection === 'perks'
                        ? {
                            eyebrow: 'Perks · Chapter Traits That Cost CP',
                            title: 'Perks',
                            subtitle: 'Things that help you and cost points.',
                          }
                        : activeSection === 'drawbacks'
                        ? {
                            eyebrow: 'Drawbacks & Drawbacks Meta · Complications That Grant CP',
                            title: 'Drawbacks',
                            subtitle: 'Things that harm you but give you points.',
                          }
                        : undefined
                    }
                    onUpdateFilters={(next) =>
                      setFilters((prev) => ({ ...prev, ...next }))
                    }
                    onToggleOption={handleToggleOption}
                    onChangeRank={handleChangeRank}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                  />
                )}

                {(isAll || activeSection === 'powers-origin') && (
                  <EntrySectionPanel
                    section="powers-origin"
                    eyebrow="Powers Origin · Source Conduit"
                    title="Powers Origin"
                    subtitle="What is giving you your powers?"
                    state={buildState}
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    onToggleEntry={handleToggleSectionEntry}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                  />
                )}

                {(isAll || activeSection === 'powers') && (
                  <PowersView
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    state={buildState}
                    onTogglePower={handleTogglePower}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                  />
                )}

                {(isAll || activeSection === 'skills') && (
                  <EntrySectionPanel
                    section="skills"
                    eyebrow="Skills · Neural Matrix Imprints"
                    title="Skills"
                    subtitle="Skills that you can have uploaded to your brain like the Matrix."
                    state={buildState}
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    onToggleEntry={handleToggleSectionEntry}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                  />
                )}

                {(isAll || activeSection === 'items') && (
                  <EntrySectionPanel
                    section="items"
                    eyebrow="Items · Equipment & Regalia"
                    title="Items"
                    subtitle="Costume and Items."
                    state={buildState}
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    onToggleEntry={handleToggleSectionEntry}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                    onAddFusedItem={handleAddFusedItem}
                    onRemoveFusedItem={handleRemoveFusedItem}
                  />
                )}

                {(isAll || activeSection === 'companions') && (
                  <EntrySectionPanel
                    section="companions"
                    eyebrow="Companions · Allies & Entourage"
                    title="Companions"
                    subtitle="Companions."
                    state={buildState}
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    onToggleEntry={handleToggleSectionEntry}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                  />
                )}

                {(isAll || activeSection === 'missions') && (
                  <EntrySectionPanel
                    section="missions"
                    eyebrow="Missions · Optional Challenges"
                    title="Missions"
                    subtitle="Those are challenges you can take to make your story more interesting if you want."
                    state={buildState}
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    onToggleEntry={handleToggleSectionEntry}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                  />
                )}

                {(isAll || activeSection === 'setting') && (
                  <SettingPanel
                    state={buildState}
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    activeOriginLabel={
                      activeOriginHit
                        ? `${activeOriginHit.origin.title} (${activeOriginHit.franchise.name})`
                        : null
                    }
                    onToggleSettingModifier={handleToggleSettingModifier}
                    onOpenCharacterOrigins={() => handleSelectSection('character')}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                  />
                )}
              </>
            )}

            {activeWorkspace === 'forge' && (
              <CustomForgeView
                state={buildState}
                baseGroups={CYOA_GROUPS}
                customGroups={buildState.customGroups}
                onAddCustomOption={handleAddCustomOption}
                onAddCustomGroup={handleAddCustomGroup}
                onRemoveCustomGroup={handleRemoveCustomGroup}
                onUpdateCustomOption={handleUpdateCustomOption}
                onDeleteCustomOption={handleDeleteCustomOption}
                onAddForgedEntry={handleAddForgedEntry}
                onDeleteForgedEntry={handleDeleteForgedEntry}
              />
            )}

            {activeWorkspace === 'summary' && (
              <BuildSummaryView
                state={buildState}
                groups={CYOA_GROUPS}
                franchises={FRANCHISE_ORIGINS}
                metrics={metrics}
                onRemoveOption={handleToggleOption}
                onRemovePower={handleTogglePower}
                onRemoveSettingModifier={handleToggleSettingModifier}
                onRemoveSectionEntry={handleToggleSectionEntry}
                onClearPowersOrigin={handleClearPowersOrigin}
                onClearOrigin={() => handleSelectOrigin(null)}
                onClearScenario={() => handleSelectScenario(null)}
                onOpenExport={() => setExportOpen(true)}
                onNavigateSection={handleSelectSection}
              />
            )}
          </div>

          <div className="hidden lg:block lg:col-span-4 xl:col-span-3">
            <div className="sticky top-6">
              <BuildLedgerSidebar
                state={buildState}
                groups={CYOA_GROUPS}
                franchises={FRANCHISE_ORIGINS}
                metrics={metrics}
                onRemoveOption={handleToggleOption}
                onRemovePower={handleTogglePower}
                onRemoveSettingModifier={handleToggleSettingModifier}
                onRemoveSectionEntry={handleToggleSectionEntry}
                onClearPowersOrigin={handleClearPowersOrigin}
                onClearOrigin={() => handleSelectOrigin(null)}
                onClearScenario={() => handleSelectScenario(null)}
                onResetBuild={handleResetBuild}
                onOpenExport={() => setExportOpen(true)}
                onOpenDifficulty={() => handleSelectSection('difficulty')}
                onOpenScenario={() => handleSelectSection('scenario')}
                onOpenCharacter={() => handleSelectSection('character')}
                onOpenPowersOrigin={() => handleSelectSection('powers-origin')}
                onOpenSummary={() => setActiveWorkspace('summary')}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Compact mobile bottom summary strip (< 15% viewport height) */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-between border-t border-[#856414] bg-[#05070C] px-4 lg:hidden">
        <div className="flex items-center gap-3 text-xs">
          <span
            className={`font-mono font-semibold ${
              metrics.remainingCP < 0 ? 'text-[#FB923C]' : 'text-[#FACC15]'
            }`}
          >
            {metrics.remainingCP} CP
          </span>
          <span aria-hidden="true" className="text-[#856414]">
            ·
          </span>
          <span className="text-[#CBD5E1]">
            {metrics.selectedCount} {metrics.selectedCount === 1 ? 'selection' : 'selections'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveWorkspace('summary')}
            className="rounded border border-[#CA8A04] bg-black px-3 py-1.5 text-xs font-medium text-[#FACC15]"
          >
            Summary
          </button>
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="rounded border border-[#FACC15] bg-[#1B2B5C] px-3 py-1.5 text-xs font-semibold text-[#FACC15]"
          >
            Export
          </button>
        </div>
      </div>

      <ExportSheetModal
        isOpen={exportOpen}
        state={buildState}
        groups={CYOA_GROUPS}
        franchises={FRANCHISE_ORIGINS}
        onClose={() => setExportOpen(false)}
        onImportState={(imported) => {
          setBuildState(imported);
          setNotice('Imported character build from JSON.');
        }}
      />

      <IdNameListModal
        isOpen={idListOpen}
        state={buildState}
        groups={CYOA_GROUPS}
        franchises={FRANCHISE_ORIGINS}
        onClose={() => setIdListOpen(false)}
        onRenameCustomEntryId={handleRenameCustomEntryId}
      />
    </div>
    </UiPrefsProvider>
  );
}
