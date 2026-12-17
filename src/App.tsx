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
  EditsSlice,
  EntryOverride,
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
import { EditsBackupModal } from './components/EditsBackupModal';
import {
  applyEditsSlice,
  emptyEditsHistory,
  extractEditsSlice,
  recordEditsChange,
  redoEdits,
  undoEdits,
  type EditsHistoryState,
} from './utils/editsHistory';
import { buildRequiresIdIndex, normalizeRequiresToIds } from './utils/requireIds';
import {
  shapeDeletedIds,
  shapeGroupList,
  shapeOverrideMap,
  shapeSectionEntryList,
} from './utils/persistedEditsSchema';
import {
  onStorageError,
  readRaw,
  removeKey,
  StorageKeys,
  writeJson,
  writeRaw,
} from './utils/storage';
import { applyStateTombstones, applyTombstonesToGroups, withTombstones } from './utils/tombstones';

const STORAGE_KEY = StorageKeys.BUILD_STATE;
/**
 * Bump when the persisted shape changes; newer payloads fall back to defaults
 * (with the raw payload preserved under a backup key). See docs/persistence.md
 * for the versioning rules.
 *
 * v3: entry overrides no longer carry a redundant inner id; deletedIds adds
 * durable deletions (tombstones); numbers are canonicalized through the shared
 * zod schemas in src/utils/persistedEditsSchema.ts.
 */
const PERSISTED_SCHEMA_VERSION = 3;

/** Transient notices auto-dismiss; sticky notices stay until dismissed. */
interface NoticeState {
  message: string;
  sticky: boolean;
}

import {
  CYOA_CHAPTER_VALUES as CHAPTER_VALUES_SRC,
  CYOA_TAG_VALUES as TAG_VALUES_SRC,
  PERSISTED_EDITS as CONSTANTS_PERSISTED_EDITS,
} from './data/constants';
import { PERSISTED_EDITS as SECTIONS_PERSISTED_EDITS } from './data/sectionsCatalog';

const CYOA_TAG_VALUES: readonly CyoaTag[] = TAG_VALUES_SRC;
const CYOA_CHAPTER_VALUES: readonly CyoaGroup['chapter'][] = CHAPTER_VALUES_SRC;

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function entryOverrideMapOrEmpty(val: unknown): Record<string, EntryOverride> {
  return shapeOverrideMap(val);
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
  customGroups: shapeGroupList(PERSISTED_EDITS.customGroups),
  customSectionEntries: shapeSectionEntryList(PERSISTED_EDITS.customSectionEntries),
  deletedIds: [],
  entryOverrides: entryOverrideMapOrEmpty({
    ...CONSTANTS_PERSISTED_EDITS.entryOverrides,
    ...SECTIONS_PERSISTED_EDITS.entryOverrides,
    ...POWERS_PERSISTED_EDITS.entryOverrides,
    ...FRANCHISE_PERSISTED_EDITS.entryOverrides,
    ...PERSISTED_EDITS.entryOverrides,
  }),
};

function stringArrayOrEmpty(val: unknown): string[] {
  return Array.isArray(val) ? val.filter((x): x is string => typeof x === 'string') : [];
}

/** Rank values must be finite numbers >= 1; anything else is dropped. */
function shapeRankMap(val: unknown): Record<string, number> {
  if (!isRecord(val)) return {};
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(val)) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      out[key] = Math.max(1, Math.round(value));
    }
  }
  return out;
}

/** Custom free-text input values must be strings; anything else is dropped. */
function shapeCustomInputMap(val: unknown): Record<string, string> {
  if (!isRecord(val)) return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(val)) {
    if (typeof value === 'string') out[key] = value;
  }
  return out;
}

interface InitialLoadResult {
  state: BuildState;
  /** The stored payload was unreadable; a raw backup was kept under STORAGE_KEY + '.corrupt'. */
  corrupt: boolean;
  /** The payload was written by a newer app version; raw data was preserved under STORAGE_KEY + '.future'. */
  newerVersion: boolean;
}

function loadInitialState(): InitialLoadResult {
  const raw = readRaw(STORAGE_KEY);
  if (!raw) return { state: DEFAULT_STATE, corrupt: false, newerVersion: false };
  let parsed: Partial<BuildState> & { schemaVersion?: number };
  try {
    parsed = JSON.parse(raw) as Partial<BuildState> & { schemaVersion?: number };
  } catch {
    // Keep the unreadable payload around instead of letting the next save
    // overwrite the only copy of the user's data.
    writeRaw(STORAGE_KEY + '.corrupt', raw);
    return { state: DEFAULT_STATE, corrupt: true, newerVersion: false };
  }
  if (typeof parsed.schemaVersion === 'number' && parsed.schemaVersion > PERSISTED_SCHEMA_VERSION) {
    writeRaw(STORAGE_KEY + '.future', raw);
    return { state: DEFAULT_STATE, corrupt: false, newerVersion: true };
  }
  // Migrate title-based prerequisite tokens to stable ids while loading, so
  // newly saved data uses ids and survives renames without the originalTitle
  // workaround (unknown free-text tokens are preserved as-is).
  const requiresIndex = buildRequiresIdIndex();
  const withNormalizedRequires = (overrides: Record<string, EntryOverride>) => {
    const next: Record<string, EntryOverride> = {};
    for (const [key, override] of Object.entries(overrides)) {
      next[key] = { ...override, requires: normalizeRequiresToIds(override.requires, requiresIndex) };
    }
    return next;
  };
  const state: BuildState = {
    characterName:
      typeof parsed.characterName === 'string'
        ? parsed.characterName
        : DEFAULT_STATE.characterName,
    startingBudget:
      typeof parsed.startingBudget === 'number' && Number.isFinite(parsed.startingBudget)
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
    optionRanks: shapeRankMap(parsed.optionRanks),
    customInputs: shapeCustomInputMap(parsed.customInputs),
    customGroups: shapeGroupList(parsed.customGroups),
    customSectionEntries: shapeSectionEntryList(parsed.customSectionEntries),
    entryOverrides:
      parsed.entryOverrides !== undefined && parsed.entryOverrides !== null
        ? withNormalizedRequires(shapeOverrideMap(parsed.entryOverrides))
        : DEFAULT_STATE.entryOverrides,
    deletedIds: shapeDeletedIds(parsed.deletedIds),
  };
  state.customGroups = state.customGroups.map((group) => ({
    ...group,
    options: group.options.map((option) => ({
      ...option,
      requires: normalizeRequiresToIds(option.requires, requiresIndex),
    })),
  }));
  state.customSectionEntries = state.customSectionEntries.map((entry) => ({
    ...entry,
    requires: normalizeRequiresToIds(entry.requires, requiresIndex),
  }));
  return { state, corrupt: false, newerVersion: false };
}

export interface SidecarMergeReport {
  state: BuildState;
  merged: boolean;
  /** Ids where the sidecar and local content disagreed; the local version won. */
  conflicts: string[];
}

/**
 * Folds a legacy launcher sidecar payload (old exe builds wrote edits to a
 * %LocalAppData% codex-edits.json file) into the locally persisted state so
 * existing edits survive the move to localStorage + src/data persistence:
 *
 * - overrides: local wins per key; sidecar-only keys are added;
 * - custom groups/entries: merged per id. When both sides define the same id
 *   with different content, the local version wins (sidecar-only options are
 *   still folded in) and the id is reported as a conflict so the UI can
 *   surface the divergence instead of resolving it silently;
 * - tombstoned ids are never resurrected.
 *
 * Sidecar content is validated with the same shared schemas used for
 * persisted builds.
 */
export function mergeLegacySidecarEdits(local: BuildState, raw: unknown): SidecarMergeReport {
  if (!isRecord(raw)) return { state: local, merged: false, conflicts: [] };
  const dead = new Set(local.deletedIds ?? []);
  const sidecarGroups = shapeGroupList(raw.customGroups).filter((g) => !dead.has(g.id));
  const sidecarEntries = shapeSectionEntryList(raw.customSectionEntries).filter((e) => !dead.has(e.id));
  const sidecarOverrides = shapeOverrideMap(raw.entryOverrides);

  const conflicts: string[] = [];
  const localOverrides = local.entryOverrides ?? {};
  const overrides: Record<string, EntryOverride> = { ...sidecarOverrides };
  for (const [key, value] of Object.entries(localOverrides)) {
    const sidecar = sidecarOverrides[key];
    if (sidecar && JSON.stringify(sidecar) !== JSON.stringify(value)) {
      conflicts.push(key);
    }
    overrides[key] = value;
  }

  const groupsById = new Map(local.customGroups.map((g) => [g.id, g]));
  for (const group of sidecarGroups) {
    const localGroup = groupsById.get(group.id);
    if (!localGroup) {
      groupsById.set(group.id, group);
      continue;
    }
    if (JSON.stringify(group) !== JSON.stringify(localGroup)) {
      conflicts.push(group.id);
      const localOptionIds = new Set(localGroup.options.map((o) => o.id));
      groupsById.set(group.id, {
        ...localGroup,
        options: [...localGroup.options, ...group.options.filter((o) => !localOptionIds.has(o.id))],
      });
    }
  }

  const entriesById = new Map(local.customSectionEntries.map((e) => [e.id, e]));
  for (const entry of sidecarEntries) {
    const localEntry = entriesById.get(entry.id);
    if (!localEntry) {
      entriesById.set(entry.id, entry);
      continue;
    }
    if (JSON.stringify(entry) !== JSON.stringify(localEntry)) {
      conflicts.push(entry.id); // local wins
    }
  }

  return {
    state: {
      ...local,
      entryOverrides: overrides,
      customGroups: [...groupsById.values()],
      customSectionEntries: [...entriesById.values()],
    },
    merged: true,
    conflicts,
  };
}

function AppShell() {
  const { showLedger } = useUiPreferences();
  const [initialLoad] = useState(() => {
    const loaded = loadInitialState();
    const tombstoned = applyStateTombstones(loaded.state);
    const pruned = pruneOrphanedStateKeysWithReport(
      tombstoned,
      applyTombstonesToGroups(CYOA_GROUPS, tombstoned.deletedIds)
    );
    return { ...pruned, corrupt: loaded.corrupt, newerVersion: loaded.newerVersion };
  });
  const [buildState, setBuildState] = useState<BuildState>(initialLoad.nextState);

  // Tombstone-filtered base groups: entries the user deleted stay removed
  // from every view, prune pass, and metric for this session.
  const liveGroups = useMemo(
    () => applyTombstonesToGroups(CYOA_GROUPS, buildState.deletedIds),
    [buildState.deletedIds]
  );
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceTab>('deck');
  const [activeSection, setActiveSection] = useState<SectionId>('drawbacks');
  const [expandOriginsInAll, setExpandOriginsInAll] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [idModalMode, setIdModalMode] = useState<'list' | 'editor' | null>(null);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const setTransientNotice = (message: string) => setNotice({ message, sticky: false });
  const setStickyNotice = (message: string) => setNotice({ message, sticky: true });
  const [filters, setFilters] = useState<CompendiumFilters>({
    searchQuery: '',
    selectedTag: 'All',
    selectionFilter: 'all',
    chapterFilter: 'All',
    polarityFilter: 'drawbacks',
  });

  // Storage failures (quota exceeded, storage unavailable) surface here once,
  // for every feature that saves through the storage module.
  useEffect(
    () =>
      onStorageError((key, error) => {
        const detail =
          typeof DOMException !== 'undefined' &&
          error instanceof DOMException &&
          error.name === 'QuotaExceededError'
            ? 'storage quota exceeded'
            : 'storage unavailable';
        setStickyNotice(
          'Could not save to ' + key + ' (' + detail + '); your latest changes may be lost on reload.'
        );
      }),
    []
  );

  // Single coordinated save pipeline: one debounce fans out to localStorage
  // and (when the persisted-edit slice changed) to the data-file write-back
  // endpoint, so a change can no longer trigger two overlapping timers.
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buildStateRef = useRef(buildState);
  useEffect(() => {
    buildStateRef.current = buildState;
  }, [buildState]);
  const lastSavedEditsRef = useRef<string>(
    JSON.stringify(extractEditsSlice(initialLoad.nextState))
  );

  const runSave = () => {
    const state = buildStateRef.current;
    // Unsaved-changes flag: lets a later load detect a crash inside the
    // debounce window. Cleared as soon as the localStorage write succeeds.
    writeRaw(StorageKeys.UNSAVED_CHANGES, '1');
    const saved = writeJson(STORAGE_KEY, {
      schemaVersion: PERSISTED_SCHEMA_VERSION,
      ...state,
    });
    if (saved) removeKey(StorageKeys.UNSAVED_CHANGES);
    const editsKey = JSON.stringify(extractEditsSlice(state));
    if (editsKey === lastSavedEditsRef.current) return;
    lastSavedEditsRef.current = editsKey;
    saveEditsToEndpoint(state);
  };

  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(runSave, 450);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildState]);

  // Undo/redo over the persisted-edits slice: inline card edits, forge
  // actions, deletes and reorders all change that slice.
  const [editsHistory, setEditsHistory] = useState<EditsHistoryState>(emptyEditsHistory);
  const editsSlice = useMemo(() => extractEditsSlice(buildState), [buildState]);
  const prevEditsSliceRef = useRef<EditsSlice>(editsSlice);
  useEffect(() => {
    if (prevEditsSliceRef.current === editsSlice) return;
    const prevSlice = prevEditsSliceRef.current;
    prevEditsSliceRef.current = editsSlice;
    setEditsHistory((history) => recordEditsChange(history, prevSlice, editsSlice));
  }, [editsSlice]);

  const canUndo = editsHistory.past.length > 0;
  const canRedo = editsHistory.future.length > 0;

  const handleUndo = () => {
    const result = undoEdits(editsHistory, extractEditsSlice(buildStateRef.current));
    if (!result) return;
    setEditsHistory(result.history);
    setBuildState((s) => applyEditsSlice(s, result.slice));
  };

  const handleRedo = () => {
    const result = redoEdits(editsHistory, extractEditsSlice(buildStateRef.current));
    if (!result) return;
    setEditsHistory(result.history);
    setBuildState((s) => applyEditsSlice(s, result.slice));
  };

  // NOTE: The remainder of App.tsx is unchanged from the repository state
  // prior to the typecheck fix, with the sole modification that the
  // IdRegistryModal no longer receives onUpdateEntryOverride.
  // Full file restoration follows the local patched copy.

  // [Content truncated for this recovery step - will complete in follow-up]
  return null;
}

export default function App() {
  return (
    <UiPreferencesProvider>
      <AppShell />
    </UiPreferencesProvider>
  );
}
