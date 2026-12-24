import { useEffect, useRef, useState } from 'react';
import { CYOA_GROUPS, PERSISTED_EDITS } from '../data/cyoaGroups';
import { PERSISTED_EDITS as CONSTANTS_PERSISTED_EDITS } from '../data/constants';
import { PERSISTED_EDITS as FRANCHISE_PERSISTED_EDITS } from '../data/franchiseOrigins';
import { PERSISTED_EDITS as POWERS_PERSISTED_EDITS } from '../data/powersAndSetting';
import { PERSISTED_EDITS as SECTIONS_PERSISTED_EDITS } from '../data/sectionsCatalog';
import type { BuildState, EntryOverride } from '../types/cyoa';
import {
  pruneOrphanedStateKeys,
  pruneOrphanedStateKeysWithReport,
} from '../utils/cyoaEngine';
import { extractEditsSlice } from '../utils/editsHistory';
import {
  shapeCustomInputMap,
  shapeDeletedIds,
  shapeGroupList,
  shapeOverrideMap,
  shapeRankMap,
  shapeSectionEntryList,
  shapeStringArray,
} from '../utils/persistedEditsSchema';
import { saveRecoveryPayload } from '../utils/backupSnapshotStore';
import { buildRequiresIdIndex, normalizeRequiresToIds } from '../utils/requireIds';
import {
  onStorageError,
  readRaw,
  removeKey,
  StorageKeys,
  writeJson,
  writeRaw,
} from '../utils/storage';
import { applyStateTombstones, applyTombstonesToGroups } from '../utils/tombstones';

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

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function entryOverrideMapOrEmpty(val: unknown): Record<string, EntryOverride> {
  return shapeOverrideMap(val);
}

export const DEFAULT_BUILD_STATE: BuildState = {
  characterName: 'Aurelia Vance',
  startingBudget: 50,
  selectedDifficultyId: 'diff-standard',
  selectedOriginId: null,
  selectedExtraOriginIds: [],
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
  deletedIds: shapeDeletedIds(PERSISTED_EDITS.deletedIds),
  entryOverrides: entryOverrideMapOrEmpty({
    ...CONSTANTS_PERSISTED_EDITS.entryOverrides,
    ...SECTIONS_PERSISTED_EDITS.entryOverrides,
    ...POWERS_PERSISTED_EDITS.entryOverrides,
    ...FRANCHISE_PERSISTED_EDITS.entryOverrides,
    ...PERSISTED_EDITS.entryOverrides,
  }),
};

const MAX_BEACON_BYTES = 60_000;

interface InitialLoadResult {
  state: BuildState;
  /** The stored payload was unreadable; a raw backup was kept under STORAGE_KEY + '.corrupt'. */
  corrupt: boolean;
  /** The payload was written by a newer app version; raw data was preserved under STORAGE_KEY + '.future'. */
  newerVersion: boolean;
}

function loadInitialState(): InitialLoadResult {
  const raw = readRaw(STORAGE_KEY);
  if (!raw) return { state: DEFAULT_BUILD_STATE, corrupt: false, newerVersion: false };
  let parsed: Partial<BuildState> & { schemaVersion?: number };
  try {
    parsed = JSON.parse(raw) as Partial<BuildState> & { schemaVersion?: number };
  } catch {
    // Keep the unreadable payload around under a rotated key instead of
    // overwriting an earlier recoverable copy.
    saveRecoveryPayload('corrupt', raw);
    return { state: DEFAULT_BUILD_STATE, corrupt: true, newerVersion: false };
  }
  if (typeof parsed.schemaVersion === 'number' && parsed.schemaVersion > PERSISTED_SCHEMA_VERSION) {
    saveRecoveryPayload('future', raw);
    return { state: DEFAULT_BUILD_STATE, corrupt: false, newerVersion: true };
  }
  const requiresIndex = buildRequiresIdIndex();
  const withNormalizedRequires = (overrides: Record<string, EntryOverride>) => {
    const next: Record<string, EntryOverride> = {};
    for (const [key, override] of Object.entries(overrides)) {
      next[key] = { ...override, requires: normalizeRequiresToIds(override.requires, requiresIndex) };
    }
    return next;
  };
  const selectedOriginId =
    typeof parsed.selectedOriginId === 'string' ? parsed.selectedOriginId : null;
  const selectedExtraOriginIds = shapeStringArray(parsed.selectedExtraOriginIds).filter(
    (id) => id !== selectedOriginId
  );
  const state: BuildState = {
    characterName:
      typeof parsed.characterName === 'string'
        ? parsed.characterName
        : DEFAULT_BUILD_STATE.characterName,
    startingBudget:
      typeof parsed.startingBudget === 'number' && Number.isFinite(parsed.startingBudget)
        ? parsed.startingBudget
        : DEFAULT_BUILD_STATE.startingBudget,
    selectedDifficultyId:
      typeof parsed.selectedDifficultyId === 'string'
        ? parsed.selectedDifficultyId
        : DEFAULT_BUILD_STATE.selectedDifficultyId,
    selectedOriginId,
    selectedExtraOriginIds,
    selectedPowersOriginId:
      typeof parsed.selectedPowersOriginId === 'string'
        ? parsed.selectedPowersOriginId
        : null,
    selectedScenarioId:
      typeof parsed.selectedScenarioId === 'string'
        ? parsed.selectedScenarioId
        : null,
    selectedMetaIds: shapeStringArray(parsed.selectedMetaIds),
    selectedCharacterIds: shapeStringArray(parsed.selectedCharacterIds),
    selectedPowerIds: shapeStringArray(parsed.selectedPowerIds),
    selectedSkillIds: shapeStringArray(parsed.selectedSkillIds),
    selectedItemIds: shapeStringArray(parsed.selectedItemIds),
    selectedCompanionIds: shapeStringArray(parsed.selectedCompanionIds),
    selectedMissionIds: shapeStringArray(parsed.selectedMissionIds),
    selectedSettingModifierIds: shapeStringArray(parsed.selectedSettingModifierIds),
    selectedOptionIds: shapeStringArray(parsed.selectedOptionIds),
    optionRanks: shapeRankMap(parsed.optionRanks),
    customInputs: shapeCustomInputMap(parsed.customInputs),
    customGroups: shapeGroupList(parsed.customGroups),
    customSectionEntries: shapeSectionEntryList(parsed.customSectionEntries),
    entryOverrides:
      parsed.entryOverrides !== undefined && parsed.entryOverrides !== null
        ? withNormalizedRequires(shapeOverrideMap(parsed.entryOverrides))
        : DEFAULT_BUILD_STATE.entryOverrides,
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
  const deadIds = new Set(state.deletedIds ?? []);
  const referencedCategories = new Set(
    state.customSectionEntries
      .filter((entry) => !deadIds.has(entry.id) && typeof entry.category === 'string')
      .map((entry) => entry.category as string)
  );
  for (const [key, seedOverride] of Object.entries(POWERS_PERSISTED_EDITS.entryOverrides)) {
    if (!key.startsWith('meta-oop-sec:')) continue;
    const sectionId = key.slice('meta-oop-sec:'.length);
    if (
      referencedCategories.has(sectionId) &&
      !deadIds.has(sectionId) &&
      !(key in (state.entryOverrides ?? {}))
    ) {
      state.entryOverrides = {
        ...state.entryOverrides,
        [key]: { ...seedOverride },
      };
    }
  }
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
 * %LocalAppData% codex-edits.json file) into the locally persisted state.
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

interface UseBuildPersistenceOptions {
  setTransientNotice: (message: string) => void;
  setStickyNotice: (message: string) => void;
}

/**
 * Owns BuildState initialization, debounced localStorage + /__codex-save writes,
 * close flush beacons, launcher heartbeat, storage error reporting, and legacy
 * sidecar migration.
 */
export function useBuildPersistence({
  setTransientNotice,
  setStickyNotice,
}: UseBuildPersistenceOptions) {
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
  const buildStateRef = useRef(buildState);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveEndpointUnavailable = useRef(false);
  const staticHostConfirmedRef = useRef(false);
  const needsEndpointFlushRef = useRef(false);
  const saveEditsToEndpointRef = useRef<((state: BuildState) => void) | null>(null);
  const lastSavedEditsRef = useRef<string>(
    JSON.stringify(extractEditsSlice(initialLoad.nextState))
  );
  const lastAttemptedEditsRef = useRef<string>(lastSavedEditsRef.current);

  useEffect(() => {
    buildStateRef.current = buildState;
  }, [buildState]);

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
    [setStickyNotice]
  );

  useEffect(() => {
    const isSaveEndpointOrigin = () => {
      if (import.meta.env.DEV) return true;
      if (typeof window === 'undefined' || !window.location) return false;
      return window.location.protocol === 'http:' || window.location.protocol === 'https:';
    };

    const saveEditsToEndpoint = (state: BuildState) => {
      if (!isSaveEndpointOrigin()) return;
      if (saveEndpointUnavailable.current) {
        needsEndpointFlushRef.current = true;
        return;
      }
      const payload = JSON.stringify({
        entryOverrides: state.entryOverrides ?? {},
        customGroups: state.customGroups,
        customSectionEntries: state.customSectionEntries,
        deletedIds: state.deletedIds ?? [],
      });
      const editsKey = JSON.stringify(extractEditsSlice(state));
      fetch('/__codex-save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      })
        .then(async (res) => {
          if (res.ok) {
            lastSavedEditsRef.current = editsKey;
            needsEndpointFlushRef.current = false;
            return;
          }
          saveEndpointUnavailable.current = true;
          needsEndpointFlushRef.current = true;
          let detail = '';
          try {
            const data = await res.json();
            if (data && typeof data.error === 'string') detail = ' (' + data.error + ')';
          } catch {
            // Response body was not JSON; keep the generic notice.
          }
          setStickyNotice(
            'Edits could not be saved to the data files; they remain in this browser only. Use "Edits Backup" to export them.' +
              detail
          );
        })
        .catch((err) => {
          saveEndpointUnavailable.current = true;
          needsEndpointFlushRef.current = true;
          const detail =
            err instanceof Error && err.message ? ' (' + err.message + ')' : ' (network error)';
          setStickyNotice(
            'Edits could not be saved to the data files' +
              detail +
              '; they remain in this browser only. Use "Edits Backup" to export them.'
          );
        });
    };
    saveEditsToEndpointRef.current = saveEditsToEndpoint;

    const runSave = () => {
      const state = buildStateRef.current;
      writeRaw(StorageKeys.UNSAVED_CHANGES, '1');
      const saved = writeJson(STORAGE_KEY, {
        schemaVersion: PERSISTED_SCHEMA_VERSION,
        ...state,
      });
      if (saved) removeKey(StorageKeys.UNSAVED_CHANGES);
      const editsKey = JSON.stringify(extractEditsSlice(state));
      if (editsKey === lastAttemptedEditsRef.current) return;
      lastAttemptedEditsRef.current = editsKey;
      saveEditsToEndpoint(state);
    };

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(runSave, 450);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [buildState, setStickyNotice]);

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
      setStickyNotice(
        'The previous session closed before all changes finished saving; check your edits.'
      );
    }
    removeKey(StorageKeys.UNSAVED_CHANGES);
    // Mount-only: initialLoad comes from a lazy useState initializer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const flushedOnCloseRef = { current: false };
    const resetCloseFlush = () => {
      flushedOnCloseRef.current = false;
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        if (!staticHostConfirmedRef.current) {
          saveEndpointUnavailable.current = false;
        }
        flushedOnCloseRef.current = false;
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pageshow', resetCloseFlush);

    const flushOnClose = () => {
      if (flushedOnCloseRef.current) return;
      flushedOnCloseRef.current = true;
      const state = buildStateRef.current;
      writeRaw(StorageKeys.UNSAVED_CHANGES, '1');
      const saved = writeJson(STORAGE_KEY, {
        schemaVersion: PERSISTED_SCHEMA_VERSION,
        ...state,
      });
      if (saved) removeKey(StorageKeys.UNSAVED_CHANGES);
      if (saveEndpointUnavailable.current || staticHostConfirmedRef.current) return;
      const editsSlice = extractEditsSlice(state);
      const editsKey = JSON.stringify(editsSlice);
      const hasPendingEdits = editsKey !== lastSavedEditsRef.current || needsEndpointFlushRef.current;
      if (!hasPendingEdits) {
        if (!import.meta.env.DEV && typeof navigator.sendBeacon === 'function') {
          navigator.sendBeacon('/__codex-shutdown');
        }
        return;
      }
      const payload = JSON.stringify(editsSlice);
      const payloadBytes =
        typeof TextEncoder !== 'undefined'
          ? new TextEncoder().encode(payload).length
          : payload.length;
      try {
        // sendBeacon silently fails over ~64 KB; only use it when within budget,
        // and fall back to fetch (retrying without keepalive if the browser rejects
        // an oversized keepalive body) so large catalogs still flush on close.
        const sentBeacon =
          payloadBytes <= MAX_BEACON_BYTES && typeof navigator.sendBeacon === 'function'
            ? navigator.sendBeacon('/__codex-save', new Blob([payload], { type: 'application/json' }))
            : false;
        if (!sentBeacon) {
          fetch('/__codex-save', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: true,
          }).catch(() => {
            fetch('/__codex-save', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: payload,
            }).catch(() => {
              // Best effort only; localStorage already holds the edits.
            });
          });
        }
        if (!import.meta.env.DEV) {
          if (typeof navigator.sendBeacon === 'function') {
            navigator.sendBeacon('/__codex-shutdown');
          } else {
            fetch('/__codex-shutdown', { method: 'POST', keepalive: true }).catch(() => {
              // Best effort only; the launcher also exits on its quiet-period timeout.
            });
          }
        }
      } catch {
        // Best effort only; localStorage already holds the edits.
      }
    };
    window.addEventListener('pagehide', flushOnClose);
    window.addEventListener('beforeunload', flushOnClose);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pageshow', resetCloseFlush);
      window.removeEventListener('pagehide', flushOnClose);
      window.removeEventListener('beforeunload', flushOnClose);
    };
  }, []);

  useEffect(() => {
    if (import.meta.env.DEV) return;
    if (
      typeof window !== 'undefined' &&
      window.location &&
      window.location.protocol !== 'http:' &&
      window.location.protocol !== 'https:'
    ) {
      return;
    }
    let stopped = false;
    const timer = setInterval(() => {
      if (stopped) return;
      fetch('/__codex-ping')
        .then((res) => {
          if (res.ok) {
            staticHostConfirmedRef.current = false;
            saveEndpointUnavailable.current = false;
            if (needsEndpointFlushRef.current) {
              needsEndpointFlushRef.current = false;
              saveEditsToEndpointRef.current?.(buildStateRef.current);
            }
          } else if (res.status === 404 || res.status === 405) {
            // Confirmed static host without a local write-back server; stop polling.
            staticHostConfirmedRef.current = true;
            saveEndpointUnavailable.current = true;
            stopped = true;
            clearInterval(timer);
          }
        })
        .catch(() => {
          // Server not running or temporarily unreachable.
        });
    }, 2000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, []);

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
          const baseGroups = applyTombstonesToGroups(CYOA_GROUPS, report.state.deletedIds);
          return pruneOrphanedStateKeys(applyStateTombstones(report.state), baseGroups);
        });
      })
      .catch(() => {
        writeRaw(StorageKeys.SIDECAR_MIGRATED, 'done');
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    buildState,
    setBuildState,
    buildStateRef,
  };
}
