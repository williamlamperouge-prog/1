import { useEffect, useMemo, useRef, useState } from 'react';
import { pruneOrphanedStateKeysWithReport } from './utils/cyoaEngine';
import { CYOA_GROUPS, PERSISTED_EDITS } from './data/cyoaGroups';
import { FRANCHISE_ORIGINS, PERSISTED_EDITS as FRANCHISE_PERSISTED_EDITS } from './data/franchiseOrigins';
import {
  POWER_OPTIONS,
  PERSISTED_EDITS as POWERS_PERSISTED_EDITS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from './data/powersAndSetting';
import type {
  BuildState,
  CyoaGroup,
  CyoaOption,
  CyoaTag,
  EntryOverride,
  EntrySectionType,
  SectionEntryOption,
  SectionId,
} from './types/cyoa';
import {
  applyPowerOverride,
  applyScenarioOverride,
  applySettingOverride,
  buildOptionIndex,
  calculateBuildMetrics,
  clearEntryOverride,
  deleteCustomGroupOption,
  findDifficultyById,
  findOriginById,
  findSectionEntryById,
  pruneOrphanedStateKeys,
  removeCustomGroup,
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
  updateEntryOverride,
  addCustomSectionEntry,
  updateCustomSectionEntry,
  deleteCustomSectionEntry,
  moveCustomGroupOption,
  moveCustomSectionEntry,
  renameCustomSectionEntry,
  renameCustomOption,
  combineGroups,
  type CompendiumFilters,
} from './utils/cyoaEngine';
import { UiPreferencesProvider, useUiPreferences } from './components/UiPreferences';
import { IdRegistryModal } from './components/IdRegistryModal';
import { Header, type WorkspaceTab } from './components/Header';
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
/** Bump when the persisted shape changes; newer payloads fall back to defaults. */
const PERSISTED_SCHEMA_VERSION = 2;

import {
  CYOA_CHAPTER_VALUES as CHAPTER_VALUES_SRC,
  CYOA_TAG_VALUES as TAG_VALUES_SRC,
  ENTRY_SECTIONS,
  PERSISTED_EDITS as CONSTANTS_PERSISTED_EDITS,
} from './data/constants';
import { PERSISTED_EDITS as SECTIONS_PERSISTED_EDITS } from './data/sectionsCatalog';

const CYOA_TAG_VALUES: readonly CyoaTag[] = TAG_VALUES_SRC;
const CYOA_CHAPTER_VALUES: readonly CyoaGroup['chapter'][] = CHAPTER_VALUES_SRC;

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function entryOverrideOrEmpty(val: unknown): EntryOverride {
  if (!isRecord(val)) return {};
  const override: EntryOverride = {};
  if (typeof val.id === 'string') override.id = val.id;
  if (typeof val.title === 'string') override.title = val.title;
  if (typeof val.universe === 'string') override.universe = val.universe;
  if (typeof val.primaryTag === 'string') override.primaryTag = val.primaryTag;
  if (Array.isArray(val.requires)) override.requires = stringArrayOrEmpty(val.requires);
  if (typeof val.description === 'string') override.description = val.description;
  if (typeof val.cpDelta === 'number') override.cpDelta = val.cpDelta;
  if (typeof val.maxRank === 'number') override.maxRank = val.maxRank;
  if (Array.isArray(val.rankLabels)) override.rankLabels = stringArrayOrEmpty(val.rankLabels);
  return override;
}

function entryOverrideMapOrEmpty(val: unknown): Record<string, EntryOverride> {
  if (!isRecord(val)) return {};
  const map: Record<string, EntryOverride> = {};
  for (const [key, value] of Object.entries(val)) {
    map[key] = entryOverrideOrEmpty(value);
  }
  return map;
}

function cyoaOptionsOrEmpty(val: unknown): CyoaOption[] {
  if (!Array.isArray(val)) return [];
  const options: CyoaOption[] = [];
  for (const item of val) {
    if (!isRecord(item)) continue;
    if (
      typeof item.id !== 'string' ||
      typeof item.title !== 'string' ||
      typeof item.universe !== 'string' ||
      typeof item.description !== 'string' ||
      typeof item.cpDelta !== 'number'
    ) {
      continue;
    }
    const option: CyoaOption = {
      id: item.id,
      title: item.title,
      universe: item.universe,
      tags: Array.isArray(item.tags)
        ? item.tags.filter(
            (tag): tag is CyoaTag => typeof tag === 'string' && CYOA_TAG_VALUES.includes(tag as CyoaTag)
          )
        : [],
      cpDelta: item.cpDelta,
      description: item.description,
    };
    if (typeof item.originalTitle === 'string') option.originalTitle = item.originalTitle;
    if (Array.isArray(item.requires)) option.requires = stringArrayOrEmpty(item.requires);
    if (Array.isArray(item.grantsTags)) option.grantsTags = stringArrayOrEmpty(item.grantsTags);
    if (typeof item.maxRank === 'number') option.maxRank = item.maxRank;
    if (Array.isArray(item.rankLabels)) option.rankLabels = stringArrayOrEmpty(item.rankLabels);
    if (typeof item.customInputLabel === 'string') option.customInputLabel = item.customInputLabel;
    if (typeof item.customInputPlaceholder === 'string') {
      option.customInputPlaceholder = item.customInputPlaceholder;
    }
    if (item.isCustom === true) option.isCustom = true;
    options.push(option);
  }
  return options;
}

function customGroupsOrEmpty(val: unknown): CyoaGroup[] {
  if (!Array.isArray(val)) return [];
  const groups: CyoaGroup[] = [];
  for (const item of val) {
    if (!isRecord(item)) continue;
    if (
      typeof item.id !== 'string' ||
      typeof item.number !== 'string' ||
      typeof item.title !== 'string' ||
      typeof item.subtitle !== 'string' ||
      !CYOA_CHAPTER_VALUES.includes(item.chapter as CyoaGroup['chapter']) ||
      !Array.isArray(item.options)
    ) {
      continue;
    }
    const group: CyoaGroup = {
      id: item.id,
      number: item.number,
      title: item.title,
      subtitle: item.subtitle,
      chapter: item.chapter as CyoaGroup['chapter'],
      options: cyoaOptionsOrEmpty(item.options),
    };
    if (item.polarity === 'perk' || item.polarity === 'drawback' || item.polarity === 'mixed') {
      group.polarity = item.polarity;
    }
    if (item.isCustom === true) group.isCustom = true;
    groups.push(group);
  }
  return groups;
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
  customGroups: customGroupsOrEmpty(PERSISTED_EDITS.customGroups),
  customSectionEntries: customSectionEntriesOrEmpty(PERSISTED_EDITS.customSectionEntries),
  entryOverrides: entryOverrideMapOrEmpty({
    ...CONSTANTS_PERSISTED_EDITS.entryOverrides,
    ...SECTIONS_PERSISTED_EDITS.entryOverrides,
    ...POWERS_PERSISTED_EDITS.entryOverrides,
    ...FRANCHISE_PERSISTED_EDITS.entryOverrides,
    ...PERSISTED_EDITS.entryOverrides,
  }),
};

const VALID_ENTRY_SECTIONS: readonly EntrySectionType[] = ENTRY_SECTIONS;

function customSectionEntriesOrEmpty(val: unknown): SectionEntryOption[] {
  if (!Array.isArray(val)) return [];
  return val.filter(
    (item): item is SectionEntryOption =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as SectionEntryOption).id === 'string' &&
      typeof (item as SectionEntryOption).title === 'string' &&
      VALID_ENTRY_SECTIONS.includes((item as SectionEntryOption).section)
  );
}

function stringArrayOrEmpty(val: unknown): string[] {
  return Array.isArray(val) ? val.filter((x): x is string => typeof x === 'string') : [];
}

function loadInitialState(): BuildState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<BuildState> & { schemaVersion?: number };
    if (typeof parsed.schemaVersion === 'number' && parsed.schemaVersion > PERSISTED_SCHEMA_VERSION) {
      return DEFAULT_STATE; // Saved by a newer version of the app.
    }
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
        ? customGroupsOrEmpty(parsed.customGroups)
        : DEFAULT_STATE.customGroups,
      customSectionEntries: Array.isArray(parsed.customSectionEntries)
        ? customSectionEntriesOrEmpty(parsed.customSectionEntries)
        : DEFAULT_STATE.customSectionEntries,
      entryOverrides:
        parsed.entryOverrides !== undefined && parsed.entryOverrides !== null
          ? entryOverrideMapOrEmpty(parsed.entryOverrides)
          : DEFAULT_STATE.entryOverrides,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

/**
 * Folds a legacy launcher sidecar payload (old exe builds wrote edits to a
 * %LocalAppData% codex-edits.json file) into the locally persisted state so
 * existing edits survive the move to localStorage + src/data persistence:
 * local data wins per key, sidecar entries missing locally are added. Sidecar
 * content is validated with the same shapers used for persisted builds.
 */
export function mergeLegacySidecarEdits(local: BuildState, raw: unknown): BuildState {
  if (!isRecord(raw)) return local;
  const sidecarGroups = customGroupsOrEmpty(raw.customGroups);
  const sidecarEntries = customSectionEntriesOrEmpty(raw.customSectionEntries);
  const sidecarOverrides = entryOverrideMapOrEmpty(raw.entryOverrides);
  const groupIds = new Set(local.customGroups.map((g) => g.id));
  const entryIds = new Set(local.customSectionEntries.map((e) => e.id));
  return {
    ...local,
    entryOverrides: { ...sidecarOverrides, ...(local.entryOverrides ?? {}) },
    customGroups: [
      ...local.customGroups,
      ...sidecarGroups.filter((g) => !groupIds.has(g.id)),
    ],
    customSectionEntries: [
      ...local.customSectionEntries,
      ...sidecarEntries.filter((e) => !entryIds.has(e.id)),
    ],
  };
}

function AppShell() {
  const { showLedger } = useUiPreferences();
  const [initialLoad] = useState(() =>
    pruneOrphanedStateKeysWithReport(loadInitialState(), CYOA_GROUPS)
  );
  const [buildState, setBuildState] = useState<BuildState>(initialLoad.nextState);
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceTab>('deck');
  const [activeSection, setActiveSection] = useState<SectionId>('drawbacks');
  const [expandOriginsInAll, setExpandOriginsInAll] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [idModalMode, setIdModalMode] = useState<'list' | 'editor' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filters, setFilters] = useState<CompendiumFilters>({
    searchQuery: '',
    selectedTag: 'All',
    selectionFilter: 'all',
    chapterFilter: 'All',
    polarityFilter: 'drawbacks',
  });

  useEffect(() => {
    // Debounced so rapid edits do not thrash localStorage.
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ schemaVersion: PERSISTED_SCHEMA_VERSION, ...buildState }),
        );
      } catch {
        // Ignore storage quota errors
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [buildState]);

  useEffect(() => {
    if (initialLoad.prunedIds.length > 0) {
      setNotice('Removed stale edits for: ' + initialLoad.prunedIds.join(', '));
    }
    // Mount-only: initialLoad comes from a lazy useState initializer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist in-app edits through the /__codex-save endpoint: the dev server
  // writes the PERSISTED_EDITS blocks in src/data/*.ts, and the offline exe
  // launcher (run from a checkout) does the same. Other hosts 404 or fail
  // silently; localStorage remains the fallback everywhere.
  const saveEndpointUnavailable = useRef(false);
  const stateRef = useRef(buildState);
  useEffect(() => {
    stateRef.current = buildState;
  }, [buildState]);
  useEffect(() => {
    if (saveEndpointUnavailable.current) return;
    const payload = JSON.stringify({
      entryOverrides: buildState.entryOverrides ?? {},
      customGroups: buildState.customGroups,
      customSectionEntries: buildState.customSectionEntries,
    });
    const timer = setTimeout(() => {
      fetch('__codex-save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      })
        .then(async (res) => {
          if (res.ok) return;
          // Endpoint refused the write (e.g. exe run outside a checkout).
          saveEndpointUnavailable.current = true;
          let detail = '';
          try {
            const data = await res.json();
            if (data && typeof data.error === 'string') detail = ' (' + data.error + ')';
          } catch {
            // Response body was not JSON; keep the generic notice
          }
          setNotice('Edits could not be saved to the data files; they remain in this browser only.' + detail);
        })
        .catch(() => {
          // Network-level failure (e.g. file:// page): stop retrying; localStorage still holds the edits
          saveEndpointUnavailable.current = true;
        });
    }, 600);
    return () => clearTimeout(timer);
  }, [buildState.entryOverrides, buildState.customGroups, buildState.customSectionEntries]);

  // Close flush: the debounced saves above die with the page when the window
  // closes within the debounce window. On pagehide/beforeunload, write
  // localStorage synchronously and fire the endpoint save as a beacon (or a
  // keepalive fetch fallback) so the last edits survive closing.
  useEffect(() => {
    const flushOnClose = () => {
      const state = stateRef.current;
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ schemaVersion: PERSISTED_SCHEMA_VERSION, ...state })
        );
      } catch {
        // Ignore storage quota errors
      }
      const payload = JSON.stringify({
        entryOverrides: state.entryOverrides ?? {},
        customGroups: state.customGroups,
        customSectionEntries: state.customSectionEntries,
      });
      try {
        const blob = new Blob([payload], { type: 'application/json' });
        if (typeof navigator.sendBeacon === 'function') {
          navigator.sendBeacon('__codex-save', blob);
          // Tells the exe launcher (default-browser mode) the app tab closed;
          // the launcher stays up while any open tab keeps heartbeating.
          if (!import.meta.env.DEV) {
            navigator.sendBeacon('__codex-shutdown');
          }
          return;
        }
        fetch('__codex-save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {
          // Best effort only; localStorage already holds the edits.
        });
        if (!import.meta.env.DEV) {
          fetch('__codex-shutdown', { method: 'POST', keepalive: true }).catch(() => {
            // Best effort only; the launcher also exits on its quiet-period timeout.
          });
        }
      } catch {
        // Best effort only; localStorage already holds the edits.
      }
    };
    window.addEventListener('pagehide', flushOnClose);
    window.addEventListener('beforeunload', flushOnClose);
    return () => {
      window.removeEventListener('pagehide', flushOnClose);
      window.removeEventListener('beforeunload', flushOnClose);
    };
  }, []);

  // Launcher heartbeat: tells the exe server (default-browser mode) that a
  // tab is still open, so closing one tab doesn't shut the server down while
  // another is in use. Dev runs on the Vite server and needs no heartbeat.
  useEffect(() => {
    if (import.meta.env.DEV) return;
    const timer = setInterval(() => {
      fetch('__codex-ping').catch(() => {
        // Server not running (file:// fallback): nothing to keep alive.
      });
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  // One-time legacy migration: older exe builds stored edits in a
  // %LocalAppData% codex-edits.json sidecar. Fold that file into the
  // localStorage-backed build once so nothing is lost; the sidecar is never
  // written again — edits persist to localStorage, and authored entries live
  // in the src/data/*.ts PERSISTED_EDITS blocks (dev write-back).
  useEffect(() => {
    if (import.meta.env.DEV) return;
    let cancelled = false;
    fetch('codex-edits.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setBuildState((prev) =>
          pruneOrphanedStateKeys(mergeLegacySidecarEdits(prev, data), CYOA_GROUPS)
        );
      })
      .catch(() => {
        // No sidecar endpoint (web deploy / file://): localStorage only.
      });
    return () => {
      cancelled = true;
    };
  }, []);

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

  const mergedGroups = useMemo(
    () => combineGroups(CYOA_GROUPS, buildState.customGroups),
    [buildState.customGroups]
  );
  const standaloneCustomGroups = useMemo(
    () =>
      buildState.customGroups.filter((g) => {
        if (!g.id.endsWith('-custom')) return true;
        const baseId = g.id.slice(0, -'-custom'.length);
        return !CYOA_GROUPS.some((base) => base.id === baseId);
      }),
    [buildState.customGroups]
  );
  const allGroups = mergedGroups;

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
    return findSectionEntryById(id, buildState.entryOverrides)?.title ?? id;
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

  const handleCreateCustomSectionEntry = (entry: SectionEntryOption) => {
    setBuildState((prev) => addCustomSectionEntry(prev, entry));
  };

  const handleUpdateCustomSectionEntry = (entry: SectionEntryOption) => {
    const result = updateCustomSectionEntry(
      buildState,
      entry,
      CYOA_GROUPS,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setNotice(
        `Entry update cleared dependent selections: ${removedNames}`
      );
    }
    setBuildState(result.nextState);
  };

  const handleDeleteCustomSectionEntry = (entryId: string) => {
    const result = deleteCustomSectionEntry(
      buildState,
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

  const handleMoveCustomOption = (groupId: string, optionId: string, offset: -1 | 1) => {
    setBuildState((prev) => moveCustomGroupOption(prev, groupId, optionId, offset));
  };

  const handleMoveCustomSectionEntry = (entryId: string, offset: -1 | 1) => {
    setBuildState((prev) => moveCustomSectionEntry(prev, entryId, offset));
  };

  const handleRenameCustomSectionEntry = (entryId: string, newId: string) => {
    setBuildState((prev) => renameCustomSectionEntry(prev, entryId, newId));
    setNotice(`Renamed entry ID to "${newId.trim()}".`);
  };

  const handleRenameCustomOption = (optionId: string, newId: string) => {
    setBuildState((prev) => renameCustomOption(prev, optionId, newId));
    setNotice(`Renamed entry ID to "${newId.trim()}".`);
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

  const isAll = activeSection === 'all';

  return (
    <div className="min-h-screen bg-black text-[#F3F4F6] pb-16 lg:pb-0">
      <Header
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={setActiveWorkspace}
        onOpenExport={() => setExportOpen(true)}
        onOpenIdList={() => setIdModalMode('list')}
        onOpenIdEditor={() => setIdModalMode('editor')}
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
          <div
            className={`space-y-8 ${
              showLedger ? 'lg:col-span-8 xl:col-span-9' : 'lg:col-span-12'
            }`}
          >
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
                    onToggleCustomEntry={handleToggleSectionEntry}
                    onDeleteCustomEntry={handleDeleteCustomSectionEntry}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                    onAddCustomSectionEntry={handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
                  />
                )}

                {(isAll || activeSection === 'difficulty') && (
                  <DifficultySectionPanel
                    state={buildState}
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    onSelectDifficulty={handleSelectDifficulty}
                    onToggleCustomEntry={handleToggleSectionEntry}
                    onDeleteCustomEntry={handleDeleteCustomSectionEntry}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                    onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
                  />
                )}

                {(isAll || activeSection === 'scenario') && (
                  <ScenarioPanel
                    state={buildState}
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    onSelectScenario={handleSelectScenario}
                    onToggleCustomEntry={handleToggleSectionEntry}
                    onDeleteCustomEntry={handleDeleteCustomSectionEntry}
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
                      onToggleCustomEntry={handleToggleSectionEntry}
                      onDeleteCustomEntry={handleDeleteCustomSectionEntry}
                      onChangeCustomInput={handleChangeCustomInput}
                      onUpdateOverride={handleUpdateEntryOverride}
                      onClearOverride={handleClearEntryOverride}
                      onAddCustomSectionEntry={handleCreateCustomSectionEntry}
                      onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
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
                            {`Select your origin from ${FRANCHISE_ORIGINS.reduce((n, f) => n + f.origins.length, 0)} origins across ${FRANCHISE_ORIGINS.length} franchises.`}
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
                    onAddCustomOption={handleAddCustomOption}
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
                    onToggleCustomEntry={handleToggleSectionEntry}
                    onDeleteCustomEntry={handleDeleteCustomSectionEntry}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                    onAddCustomSectionEntry={handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
                  />
                )}

                {(isAll || activeSection === 'powers') && (
                  <PowersView
                    groups={CYOA_GROUPS}
                    franchises={FRANCHISE_ORIGINS}
                    state={buildState}
                    onTogglePower={handleTogglePower}
                    onToggleCustomEntry={handleToggleSectionEntry}
                    onDeleteCustomEntry={handleDeleteCustomSectionEntry}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                    onAddCustomSectionEntry={handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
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
                    onToggleCustomEntry={handleToggleSectionEntry}
                    onDeleteCustomEntry={handleDeleteCustomSectionEntry}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                    onAddCustomSectionEntry={handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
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
                    onToggleCustomEntry={handleToggleSectionEntry}
                    onDeleteCustomEntry={handleDeleteCustomSectionEntry}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                    onAddCustomSectionEntry={handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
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
                    onToggleCustomEntry={handleToggleSectionEntry}
                    onDeleteCustomEntry={handleDeleteCustomSectionEntry}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                    onAddCustomSectionEntry={handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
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
                    onToggleCustomEntry={handleToggleSectionEntry}
                    onDeleteCustomEntry={handleDeleteCustomSectionEntry}
                    onChangeCustomInput={handleChangeCustomInput}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                    onAddCustomSectionEntry={handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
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
                    onToggleCustomEntry={handleToggleSectionEntry}
                    onDeleteCustomEntry={handleDeleteCustomSectionEntry}
                    onOpenCharacterOrigins={() => handleSelectSection('character')}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                  />
                )}
              </>
            )}

            {activeWorkspace === 'forge' && (
              <CustomForgeView
                baseGroups={mergedGroups}
                customGroups={standaloneCustomGroups}
                customSectionEntries={buildState.customSectionEntries}
                onAddCustomOption={handleAddCustomOption}
                onAddCustomGroup={handleAddCustomGroup}
                onRemoveCustomGroup={handleRemoveCustomGroup}
                onUpdateCustomOption={handleUpdateCustomOption}
                onDeleteCustomOption={handleDeleteCustomOption}
                onCreateCustomSectionEntry={handleCreateCustomSectionEntry}
                onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
                onDeleteCustomSectionEntry={handleDeleteCustomSectionEntry}
                onMoveCustomOption={handleMoveCustomOption}
                onMoveCustomSectionEntry={handleMoveCustomSectionEntry}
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

          {showLedger && (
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
          )}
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

      <IdRegistryModal
        isOpen={idModalMode !== null}
        mode={idModalMode ?? 'list'}
        state={buildState}
        groups={CYOA_GROUPS}
        onClose={() => setIdModalMode(null)}
        onUpdateEntryOverride={handleUpdateEntryOverride}
        onRenameCustomSectionEntry={handleRenameCustomSectionEntry}
        onRenameCustomOption={handleRenameCustomOption}
      />
    </div>
  );
}

export default function App() {
  return (
    <UiPreferencesProvider>
      <AppShell />
    </UiPreferencesProvider>
  );
}
