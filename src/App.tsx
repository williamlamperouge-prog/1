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
    if (!result.slice) return;
    setEditsHistory(result.history);
    prevEditsSliceRef.current = result.slice;
    setBuildState((prev) => applyEditsSlice(prev, result.slice as EditsSlice));
    setTransientNotice('Undid last edit.');
  };

  const handleRedo = () => {
    const result = redoEdits(editsHistory, extractEditsSlice(buildStateRef.current));
    if (!result.slice) return;
    setEditsHistory(result.history);
    prevEditsSliceRef.current = result.slice;
    setBuildState((prev) => applyEditsSlice(prev, result.slice as EditsSlice));
    setTransientNotice('Redid edit.');
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === 'z' && !event.shiftKey) {
        event.preventDefault();
        handleUndo();
      } else if ((key === 'z' && event.shiftKey) || key === 'y') {
        event.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editsHistory, buildState]);

  useEffect(() => {
    if (initialLoad.corrupt) {
      setStickyNotice(
        'Saved edits could not be read (corrupt data). A raw backup was kept and defaults were loaded; use Edits Backup to restore.'
      );
    } else if (initialLoad.newerVersion) {
      setStickyNotice(
        'Saved edits were written by a newer app version; the raw data was kept in a backup and defaults were loaded.'
      );
    } else if (initialLoad.prunedIds.length > 0) {
      setTransientNotice('Removed stale edits for: ' + initialLoad.prunedIds.join(', '));
    }
    if (readRaw(StorageKeys.UNSAVED_CHANGES) === '1') {
      // A previous session died inside the save debounce window.
      setStickyNotice(
        'The previous session closed before all changes finished saving; check your edits.'
      );
    }
    removeKey(StorageKeys.UNSAVED_CHANGES);
    // Mount-only: initialLoad comes from a lazy useState initializer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist in-app edits through the /__codex-save endpoint: the dev server
  // writes the PERSISTED_EDITS blocks in src/data/*.ts, and the offline exe
  // launcher (run from a checkout) does the same. Other hosts 404 or fail
  // silently; localStorage remains the fallback everywhere. A failure only
  // disables the endpoint until the next successful heartbeat or visibility
  // change, so a transient hiccup (laptop sleep, dev server restart) no
  // longer kills file write-back for the whole session.
  const saveEndpointUnavailable = useRef(false);

  const saveEditsToEndpoint = (state: BuildState) => {
    if (saveEndpointUnavailable.current) return;
    const payload = JSON.stringify({
      entryOverrides: state.entryOverrides ?? {},
      customGroups: state.customGroups,
      customSectionEntries: state.customSectionEntries,
      deletedIds: state.deletedIds ?? [],
    });
    fetch('__codex-save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    })
      .then(async (res) => {
        if (res.ok) return;
        // Endpoint refused the write (e.g. production web deploy, or the exe
        // run outside a checkout): edits stay browser-only here. The notice is
        // sticky and points at the Edits Backup escape hatch.
        saveEndpointUnavailable.current = true;
        let detail = '';
        try {
          const data = await res.json();
          if (data && typeof data.error === 'string') detail = ' (' + data.error + ')';
        } catch {
          // Response body was not JSON; keep the generic notice
        }
        setStickyNotice(
          'Edits could not be saved to the data files; they remain in this browser only. Use "Edits Backup" to export them.' +
            detail
        );
      })
      .catch(() => {
        // Network-level failure (e.g. file:// page): stop retrying for now;
        // localStorage still holds the edits. The latch resets on visibility
        // change or a successful launcher heartbeat.
        saveEndpointUnavailable.current = true;
      });
  };

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        saveEndpointUnavailable.current = false;
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

    // Close flush: the debounced saves above die with the page when the window
  // closes within the debounce window. On pagehide/beforeunload, write
  // localStorage synchronously and fire the endpoint save as a beacon (or a
  // keepalive fetch fallback) so the last edits survive closing.
  useEffect(() => {
    const flushOnClose = () => {
      const state = buildStateRef.current;
      writeRaw(StorageKeys.UNSAVED_CHANGES, '1');
      const saved = writeJson(STORAGE_KEY, {
        schemaVersion: PERSISTED_SCHEMA_VERSION,
        ...state,
      });
      if (saved) removeKey(StorageKeys.UNSAVED_CHANGES);
      const payload = JSON.stringify({
        entryOverrides: state.entryOverrides ?? {},
        customGroups: state.customGroups,
        customSectionEntries: state.customSectionEntries,
        deletedIds: state.deletedIds ?? [],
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
      fetch('__codex-ping')
        .then((res) => {
          // A successful heartbeat also re-arms the data-file save endpoint
          // after a transient failure (laptop sleep, server restart).
          if (res.ok) saveEndpointUnavailable.current = false;
        })
        .catch(() => {
          // Server not running (file:// fallback): nothing to keep alive.
        });
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  // One-time legacy migration: older exe builds stored edits in a
  // %LocalAppData% codex-edits.json sidecar. Fold that file into the
  // localStorage-backed build exactly once (flagged in localStorage), so a
  // stale sidecar on disk can never re-import old edits over newer ones.
  // Tombstoned ids are never resurrected by the merge.
  useEffect(() => {
    if (import.meta.env.DEV) return;
    if (readRaw(StorageKeys.SIDECAR_MIGRATED) === 'done') return;
    let cancelled = false;
    fetch('codex-edits.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        writeRaw(StorageKeys.SIDECAR_MIGRATED, 'done');
        if (!data) return;
        setBuildState((prev) => {
          const report = mergeLegacySidecarEdits(prev, data);
          if (report.conflicts.length > 0) {
            setTransientNotice(
              'Legacy sidecar edits merged; kept local versions for: ' +
                report.conflicts.join(', ')
            );
          }
          return pruneOrphanedStateKeys(
            applyStateTombstones(report.state),
            applyTombstonesToGroups(liveGroups, report.state.deletedIds)
          );
        });
      })
      .catch(() => {
        // No sidecar endpoint (web deploy / file://): localStorage only.
        writeRaw(StorageKeys.SIDECAR_MIGRATED, 'done');
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

    useEffect(() => {
    if (!notice || notice.sticky) return;
    // Transient notices auto-dismiss; sticky notices (save failures, corrupt
    // data) stay until the user dismisses them.
    const timer = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(timer);
  }, [notice]);

  const metrics = useMemo(
    () => calculateBuildMetrics(buildState, liveGroups, FRANCHISE_ORIGINS),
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
    () => combineGroups(liveGroups, buildState.customGroups),
    [buildState.customGroups]
  );
  const standaloneCustomGroups = useMemo(
    () =>
      buildState.customGroups.filter((g) => {
        if (!g.id.endsWith('-custom')) return true;
        const baseId = g.id.slice(0, -'-custom'.length);
        return !liveGroups.some((base) => base.id === baseId);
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
      liveGroups,
      FRANCHISE_ORIGINS
    );
    if (result.blockedReason) {
      setTransientNotice(result.blockedReason);
      return;
    }
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setTransientNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(result.nextState);
  };

  const handleClearPowersOrigin = () => {
    const result = selectPowersOrigin(
      buildState,
      null,
      liveGroups,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setTransientNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(result.nextState);
  };

  const handleToggleOption = (optionId: string) => {
    const result = toggleOptionSelection(
      buildState,
      optionId,
      liveGroups,
      FRANCHISE_ORIGINS
    );
    if (result.blockedReason) {
      setTransientNotice(result.blockedReason);
      return;
    }
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setTransientNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(result.nextState);
  };

  const handleTogglePower = (powerId: string) => {
    const result = togglePowerSelection(
      buildState,
      powerId,
      liveGroups,
      FRANCHISE_ORIGINS
    );
    if (result.blockedReason) {
      setTransientNotice(result.blockedReason);
      return;
    }
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setTransientNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(result.nextState);
  };

  const handleToggleSettingModifier = (modifierId: string) => {
    setBuildState((prev) =>
      toggleSettingModifierSelection(prev, modifierId, liveGroups, FRANCHISE_ORIGINS)
    );
  };

  const handleSelectScenario = (scenarioId: string | null) => {
    setBuildState((prev) =>
      selectScenario(prev, scenarioId, liveGroups, FRANCHISE_ORIGINS)
    );
  };

  const handleChangeRank = (optionId: string, rank: number) => {
    setBuildState((prev) =>
      setOptionRank(prev, optionId, rank, liveGroups, FRANCHISE_ORIGINS)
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
      liveGroups,
      FRANCHISE_ORIGINS
    );
    if (result.blockedReason) {
      setTransientNotice(result.blockedReason);
      return;
    }
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setTransientNotice(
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
      liveGroups,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setTransientNotice(
        `Prerequisite update cleared dependent selections: ${removedNames}`
      );
    }
    setBuildState(result.nextState);
  };

  const handleClearEntryOverride = (entryId: string) => {
    const result = clearEntryOverride(
      buildState,
      entryId,
      liveGroups,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setTransientNotice(`Card edits reset; cleared dependent selections: ${removedNames}`);
    } else {
      setTransientNotice('Restored original card text and prerequisites.');
    }
    setBuildState(result.nextState);
  };

  const handleResetBuild = () => {
    setBuildState((prev) => ({
      ...DEFAULT_STATE,
      customGroups: prev.customGroups,
    }));
    setTransientNotice('Character build reset to Standard 50 CP baseline.');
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
      liveGroups,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setTransientNotice(`Dependent selection removed: ${removedNames}`);
    }
    // Tombstone the id so stale data files or the legacy sidecar cannot
    // resurrect the deleted group on a future load.
    setBuildState(withTombstones(result.nextState, [groupId]));
  };

  const handleUpdateCustomOption = (groupId: string, option: CyoaOption) => {
    const result = updateCustomGroupOption(
      buildState,
      groupId,
      option,
      liveGroups,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setTransientNotice(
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
      liveGroups,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setTransientNotice(
        `Entry update cleared dependent selections: ${removedNames}`
      );
    }
    setBuildState(result.nextState);
  };

  const handleDeleteCustomSectionEntry = (entryId: string) => {
    const result = deleteCustomSectionEntry(
      buildState,
      entryId,
      liveGroups,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setTransientNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(withTombstones(result.nextState, [entryId]));
  };

  const handleMoveCustomOption = (groupId: string, optionId: string, offset: -1 | 1) => {
    setBuildState((prev) => moveCustomGroupOption(prev, groupId, optionId, offset));
  };

  const handleMoveCustomSectionEntry = (entryId: string, offset: -1 | 1) => {
    setBuildState((prev) => moveCustomSectionEntry(prev, entryId, offset));
  };

  const handleRenameCustomSectionEntry = (entryId: string, newId: string) => {
    setBuildState((prev) => renameCustomSectionEntry(prev, entryId, newId));
    setTransientNotice(`Renamed entry ID to "${newId.trim()}".`);
  };

  const handleRenameCustomOption = (optionId: string, newId: string) => {
    setBuildState((prev) => renameCustomOption(prev, optionId, newId));
    setTransientNotice(`Renamed entry ID to "${newId.trim()}".`);
  };

  const handleDeleteCustomOption = (groupId: string, optionId: string) => {
    const result = deleteCustomGroupOption(
      buildState,
      groupId,
      optionId,
      liveGroups,
      FRANCHISE_ORIGINS
    );
    if (result.cascadedIds.length > 0) {
      const removedNames = result.cascadedIds.map(getTitleById).join(', ');
      setTransientNotice(`Dependent selection removed: ${removedNames}`);
    }
    setBuildState(withTombstones(result.nextState, [optionId]));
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
        onOpenEditsBackup={() => setBackupOpen(true)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={canUndo}
        canRedo={canRedo}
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
          <div className="flex items-start justify-between gap-3 rounded border border-[#FACC15]/70 bg-[#1B2B5C] px-4 py-2.5 text-xs font-medium text-[#FACC15]">
            <span>{notice.message}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notice"
              className="shrink-0 rounded border border-[#FACC15]/50 px-1.5 leading-none hover:border-[#FACC15]"
            >
              &times;
            </button>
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
                    groups={liveGroups}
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
                    groups={liveGroups}
                    franchises={FRANCHISE_ORIGINS}
                    onSelectDifficulty={handleSelectDifficulty}
                    onToggleCustomEntry={handleToggleSectionEntry}
                    onDeleteCustomEntry={handleDeleteCustomSectionEntry}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                    onAddCustomSectionEntry={handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
                  />
                )}

                {(isAll || activeSection === 'scenario') && (
                  <ScenarioPanel
                    state={buildState}
                    groups={liveGroups}
                    franchises={FRANCHISE_ORIGINS}
                    onSelectScenario={handleSelectScenario}
                    onToggleCustomEntry={handleToggleSectionEntry}
                    onDeleteCustomEntry={handleDeleteCustomSectionEntry}
                    onUpdateOverride={handleUpdateEntryOverride}
                    onClearOverride={handleClearEntryOverride}
                    onAddCustomSectionEntry={handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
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
                      groups={liveGroups}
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
                        groups={liveGroups}
                        onSelectOrigin={(originId) => handleSelectOrigin(originId)}
                        onUpdateOverride={handleUpdateEntryOverride}
                        onClearOverride={handleClearEntryOverride}
                      />
                    )}
                  </div>
                )}

                {(isAll || activeSection === 'perks' || activeSection === 'drawbacks') && (
                  <CompendiumView
                    groups={liveGroups}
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
                    groups={liveGroups}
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
                    groups={liveGroups}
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
                    groups={liveGroups}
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
                    groups={liveGroups}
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
                    groups={liveGroups}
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
                    groups={liveGroups}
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
                    groups={liveGroups}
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
                    onAddCustomSectionEntry={handleCreateCustomSectionEntry}
                    onUpdateCustomSectionEntry={handleUpdateCustomSectionEntry}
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
                groups={liveGroups}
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
                groups={liveGroups}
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
        groups={liveGroups}
        franchises={FRANCHISE_ORIGINS}
        onClose={() => setExportOpen(false)}
        onImportState={(imported) => {
          setBuildState((prev) =>
            pruneOrphanedStateKeys(
              applyStateTombstones(imported),
              applyTombstonesToGroups(liveGroups, imported.deletedIds)
            )
          );
          setTransientNotice('Imported character build from JSON.');
        }}
      />

      <EditsBackupModal
        isOpen={backupOpen}
        slice={extractEditsSlice(buildState)}
        onImport={(slice) => {
          setBuildState((prev) =>
            pruneOrphanedStateKeys(
              applyStateTombstones(applyEditsSlice(prev, slice)),
              applyTombstonesToGroups(liveGroups, slice.deletedIds)
            )
          );
          setTransientNotice('Imported persisted edits from backup file.');
        }}
        onClose={() => setBackupOpen(false)}
      />

      <IdRegistryModal
        isOpen={idModalMode !== null}
        mode={idModalMode ?? 'list'}
        state={buildState}
        groups={liveGroups}
        onClose={() => setIdModalMode(null)}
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
