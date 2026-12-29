import { useCallback, useEffect, useRef, useState } from 'react';
import { CYOA_GROUPS, PERSISTED_EDITS } from '../data/cyoaGroups';
import { PERSISTED_EDITS as CONSTANTS_PERSISTED_EDITS } from '../data/constants';
import { PERSISTED_EDITS as FRANCHISE_PERSISTED_EDITS } from '../data/franchiseOrigins';
import { PERSISTED_EDITS as POWERS_PERSISTED_EDITS } from '../data/powersAndSetting';
import { PERSISTED_EDITS as SECTIONS_PERSISTED_EDITS } from '../data/sectionsCatalog';
import type { BuildState, CyoaGroup, EntryOverride } from '../types/cyoa';
import {
  pruneOrphanedStateKeys,
  pruneOrphanedStateKeysWithReport,
} from '../utils/cyoaEngine';
import { extractEditsSlice } from '../utils/editsHistory';
import { stripMetaOverridePrefix } from '../utils/editsBlock';
import {
  isSafeRecordKey,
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
import { getCodexWriteToken, withCodexWriteTokenHeader } from '../utils/writeToken';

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

function stableSerialize(value: unknown): string {
  if (typeof value === 'number') {
    return Object.is(value, -0) ? '0' : JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    const parts: string[] = [];
    for (let i = 0; i < value.length; i++) {
      const item = value[i];
      parts.push(item === undefined ? 'null' : stableSerialize(item));
    }
    return '[' + parts.join(',') + ']';
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return (
      '{' +
      Object.keys(record)
        .sort()
        .map((k) => JSON.stringify(k) + ':' + stableSerialize(record[k]))
        .join(',') +
      '}'
    );
  }
  return JSON.stringify(value);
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
const DEV_SAVE_MAX_RETRIES = 3;
const DEV_SAVE_BASE_BACKOFF_MS = 1000;

export interface PendingSyncConflict {
  source: 'files' | 'tab';
  incomingState: BuildState;
  changedCount: number;
  message: string;
}

function parseTimestampMs(value: unknown): number {
  if (typeof value !== 'string' || !value) return 0;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : 0;
}

function getRecordUpdatedAt(record: unknown): number {
  if (!record || typeof record !== 'object') return 0;
  const obj = record as Record<string, unknown>;
  return parseTimestampMs(obj.updatedAt) || parseTimestampMs(obj.createdAt);
}

/**
 * Compares the browser's saved edits against the file-backed catalog edits and
 * reports items that exist in the data files (not deleted locally) or carry a
 * strictly newer updatedAt timestamp.
 */
export function detectFileEditsConflict(
  local: BuildState,
  fileBaseline: BuildState
): { hasConflict: boolean; changedCount: number } {
  const localDeleted = new Set(local.deletedIds ?? []);
  let changedCount = 0;

  const localOverrides = local.entryOverrides ?? {};
  for (const [key, fileOverride] of Object.entries(fileBaseline.entryOverrides ?? {})) {
    if (!isSafeRecordKey(key)) continue;
    const rawId = stripMetaOverridePrefix(key);
    if (localDeleted.has(key) || localDeleted.has(rawId)) continue;
    const localOverride = localOverrides[key];
    if (!localOverride) {
      changedCount += 1;
    } else if (getRecordUpdatedAt(fileOverride) > getRecordUpdatedAt(localOverride)) {
      changedCount += 1;
    }
  }

  const localEntriesById = new Map(local.customSectionEntries.map((e) => [e.id, e]));
  for (const fileEntry of fileBaseline.customSectionEntries) {
    if (localDeleted.has(fileEntry.id)) continue;
    const localEntry = localEntriesById.get(fileEntry.id);
    if (!localEntry) {
      changedCount += 1;
    } else if (getRecordUpdatedAt(fileEntry) > getRecordUpdatedAt(localEntry)) {
      changedCount += 1;
    }
  }

  const localGroupsById = new Map(local.customGroups.map((g) => [g.id, g]));
  for (const fileGroup of fileBaseline.customGroups) {
    if (localDeleted.has(fileGroup.id)) continue;
    const localGroup = localGroupsById.get(fileGroup.id);
    if (!localGroup) {
      changedCount += 1;
      continue;
    }
    const localOpts = new Map(localGroup.options.map((o) => [o.id, o]));
    for (const fileOpt of fileGroup.options) {
      if (localDeleted.has(fileOpt.id)) continue;
      const localOpt = localOpts.get(fileOpt.id);
      if (!localOpt || getRecordUpdatedAt(fileOpt) > getRecordUpdatedAt(localOpt)) {
        changedCount += 1;
      }
    }
  }

  for (const id of fileBaseline.deletedIds ?? []) {
    if (!localDeleted.has(id)) {
      changedCount += 1;
    }
  }

  return { hasConflict: changedCount > 0, changedCount };
}

function pickByTimestamp<T>(
  current: T,
  incoming: T,
  preferIncomingOnTie: boolean
): T {
  const currentTs = getRecordUpdatedAt(current);
  const incomingTs = getRecordUpdatedAt(incoming);
  if (incomingTs > currentTs) return incoming;
  if (currentTs > incomingTs) return current;
  return preferIncomingOnTie ? incoming : current;
}

/**
 * Merges two BuildState edits slices by ID and updatedAt timestamp without
 * silently discarding either side's distinct entries.
 */
export function mergeEditsByTimestamp(
  current: BuildState,
  incoming: BuildState,
  source: 'files' | 'tab'
): BuildState {
  const preferIncomingOnTie = source === 'tab';
  const mergedDeleted = Array.from(
    new Set([...(current.deletedIds ?? []), ...(incoming.deletedIds ?? [])])
  );
  const dead = new Set(mergedDeleted);

  const currentOverrides = current.entryOverrides ?? {};
  const incomingOverrides = incoming.entryOverrides ?? {};
  const mergedOverrides: Record<string, EntryOverride> = { ...currentOverrides };
  for (const [key, inc] of Object.entries(incomingOverrides)) {
    if (!isSafeRecordKey(key)) continue;
    const rawId = stripMetaOverridePrefix(key);
    if (dead.has(key) || dead.has(rawId)) continue;
    const cur = mergedOverrides[key];
    mergedOverrides[key] = cur ? pickByTimestamp(cur, inc, preferIncomingOnTie) : inc;
  }

  const entriesById = new Map(current.customSectionEntries.map((e) => [e.id, e]));
  for (const inc of incoming.customSectionEntries) {
    if (dead.has(inc.id)) continue;
    const cur = entriesById.get(inc.id);
    entriesById.set(inc.id, cur ? pickByTimestamp(cur, inc, preferIncomingOnTie) : inc);
  }

  const groupsById = new Map<string, CyoaGroup>(
    current.customGroups.map((g) => [g.id, g])
  );
  for (const incGroup of incoming.customGroups) {
    if (dead.has(incGroup.id)) continue;
    const curGroup = groupsById.get(incGroup.id);
    if (!curGroup) {
      groupsById.set(incGroup.id, {
        ...incGroup,
        options: incGroup.options.filter((o) => !dead.has(o.id)),
      });
      continue;
    }
    const optsById = new Map(curGroup.options.map((o) => [o.id, o]));
    for (const incOpt of incGroup.options) {
      if (dead.has(incOpt.id)) continue;
      const curOpt = optsById.get(incOpt.id);
      optsById.set(incOpt.id, curOpt ? pickByTimestamp(curOpt, incOpt, preferIncomingOnTie) : incOpt);
    }
    groupsById.set(incGroup.id, {
      ...curGroup,
      options: Array.from(optsById.values()),
    });
  }

  const sameEdits =
    stableSerialize(extractEditsSlice(current)) === stableSerialize(extractEditsSlice(incoming));
  const baseForSelections = source === 'tab' && sameEdits ? incoming : current;

  const merged: BuildState = {
    ...baseForSelections,
    entryOverrides: mergedOverrides,
    customGroups: Array.from(groupsById.values()),
    customSectionEntries: Array.from(entriesById.values()),
    deletedIds: mergedDeleted,
  };
  return pruneOrphanedStateKeys(
    applyStateTombstones(merged),
    applyTombstonesToGroups(CYOA_GROUPS, merged.deletedIds)
  );
}

interface InitialLoadResult {
  state: BuildState;
  /** True when state came from persisted localStorage rather than fresh defaults. */
  hadSavedState: boolean;
  /** The stored payload was unreadable; a raw backup was kept under STORAGE_KEY + '.corrupt'. */
  corrupt: boolean;
  /** The payload was written by a newer app version; raw data was preserved under STORAGE_KEY + '.future'. */
  newerVersion: boolean;
}

function parseBuildStateJson(raw: string): BuildState | 'corrupt' | 'future' {
  let parsed: Partial<BuildState> & { schemaVersion?: number };
  try {
    parsed = JSON.parse(raw) as Partial<BuildState> & { schemaVersion?: number };
  } catch {
    return 'corrupt';
  }
  if (!isRecord(parsed)) return 'corrupt';
  if (typeof parsed.schemaVersion === 'number' && parsed.schemaVersion > PERSISTED_SCHEMA_VERSION) {
    return 'future';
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
  return state;
}

function loadInitialState(): InitialLoadResult {
  const raw = readRaw(STORAGE_KEY);
  if (!raw) {
    return { state: DEFAULT_BUILD_STATE, hadSavedState: false, corrupt: false, newerVersion: false };
  }
  const parsed = parseBuildStateJson(raw);
  if (parsed === 'corrupt') {
    saveRecoveryPayload('corrupt', raw);
    return { state: DEFAULT_BUILD_STATE, hadSavedState: false, corrupt: true, newerVersion: false };
  }
  if (parsed === 'future') {
    saveRecoveryPayload('future', raw);
    return { state: DEFAULT_BUILD_STATE, hadSavedState: false, corrupt: false, newerVersion: true };
  }
  const state = parsed;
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
  return { state, hadSavedState: true, corrupt: false, newerVersion: false };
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
    const fileConflict = loaded.hadSavedState
      ? detectFileEditsConflict(pruned.nextState, DEFAULT_BUILD_STATE)
      : { hasConflict: false, changedCount: 0 };
    return {
      ...pruned,
      corrupt: loaded.corrupt,
      newerVersion: loaded.newerVersion,
      fileConflict,
    };
  });

  const [buildState, setBuildState] = useState<BuildState>(initialLoad.nextState);
  const [pendingConflict, setPendingConflict] = useState<PendingSyncConflict | null>(() => {
    if (!initialLoad.fileConflict.hasConflict) return null;
    const count = initialLoad.fileConflict.changedCount;
    return {
      source: 'files',
      incomingState: DEFAULT_BUILD_STATE,
      changedCount: count,
      message: `Data files contain ${count} newer or additional ${count === 1 ? 'edit' : 'edits'} not in your browser save. Choose whether to merge them in or keep your current browser state.`,
    };
  });
  const buildStateRef = useRef(buildState);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const devRetryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const devRetryAttemptRef = useRef(0);
  const saveEndpointUnavailable = useRef(false);
  const staticHostConfirmedRef = useRef(false);
  const needsEndpointFlushRef = useRef(false);
  const saveSeqRef = useRef(0);
  const lastCompletedSaveSeqRef = useRef(0);
  const saveEditsToEndpointRef = useRef<((state: BuildState) => void) | null>(null);
  const lastSavedEditsRef = useRef<string>(
    JSON.stringify(extractEditsSlice(initialLoad.nextState))
  );
  const lastAttemptedEditsRef = useRef<string>(lastSavedEditsRef.current);
  const cachedEditsPayloadRef = useRef<string>(lastSavedEditsRef.current);
  const cachedEditsBytesRef = useRef<number>(
    typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(lastSavedEditsRef.current).length
      : lastSavedEditsRef.current.length
  );
  const cachedEditsSlicesRef = useRef({
    entryOverrides: initialLoad.nextState.entryOverrides,
    customGroups: initialLoad.nextState.customGroups,
    customSectionEntries: initialLoad.nextState.customSectionEntries,
    deletedIds: initialLoad.nextState.deletedIds,
  });
  const cachedFullStateRef = useRef<BuildState>(initialLoad.nextState);
  const editsDirtySinceSaveRef = useRef<boolean>(false);

  useEffect(() => {
    buildStateRef.current = buildState;
    const prev = cachedEditsSlicesRef.current;
    if (
      prev.entryOverrides !== buildState.entryOverrides ||
      prev.customGroups !== buildState.customGroups ||
      prev.customSectionEntries !== buildState.customSectionEntries ||
      prev.deletedIds !== buildState.deletedIds
    ) {
      editsDirtySinceSaveRef.current = true;
    }
  }, [buildState]);

  const resolveConflictMerge = useCallback(() => {
    setPendingConflict((conflict) => {
      if (!conflict) return null;
      setBuildState((prev) =>
        mergeEditsByTimestamp(prev, conflict.incomingState, conflict.source)
      );
      setTransientNotice(
        conflict.source === 'files'
          ? 'Merged newer data-file edits into your current build.'
          : 'Merged changes from the other browser tab.'
      );
      return null;
    });
  }, [setTransientNotice]);

  const resolveConflictKeep = useCallback(() => {
    setPendingConflict((conflict) => {
      if (!conflict) return null;
      setTransientNotice(
        conflict.source === 'files'
          ? 'Kept your current browser state.'
          : 'Kept this tab’s current state.'
      );
      return null;
    });
  }, [setTransientNotice]);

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

    const scheduleDevRetry = (detail: string) => {
      if (!import.meta.env.DEV || staticHostConfirmedRef.current) return false;
      if (devRetryAttemptRef.current >= DEV_SAVE_MAX_RETRIES) return false;
      const delay = DEV_SAVE_BASE_BACKOFF_MS * 2 ** devRetryAttemptRef.current;
      devRetryAttemptRef.current += 1;
      if (devRetryTimerRef.current) clearTimeout(devRetryTimerRef.current);
      devRetryTimerRef.current = setTimeout(() => {
        devRetryTimerRef.current = null;
        if (staticHostConfirmedRef.current || saveEndpointUnavailable.current) return;
        saveEditsToEndpoint(buildStateRef.current);
      }, delay);
      void detail;
      return true;
    };

    const saveEditsToEndpoint = (state: BuildState) => {
      if (!isSaveEndpointOrigin()) return;
      if (saveEndpointUnavailable.current) {
        needsEndpointFlushRef.current = true;
        return;
      }
      const editsKey =
        editsDirtySinceSaveRef.current
          ? JSON.stringify(extractEditsSlice(state))
          : cachedEditsPayloadRef.current;
      const payload = editsKey;
      cachedEditsPayloadRef.current = payload;
      cachedEditsBytesRef.current =
        typeof TextEncoder !== 'undefined'
          ? new TextEncoder().encode(payload).length
          : payload.length;
      cachedEditsSlicesRef.current = {
        entryOverrides: state.entryOverrides,
        customGroups: state.customGroups,
        customSectionEntries: state.customSectionEntries,
        deletedIds: state.deletedIds,
      };
      editsDirtySinceSaveRef.current = false;
      const requestSeq = ++saveSeqRef.current;
      fetch('/__codex-save', {
        method: 'POST',
        headers: withCodexWriteTokenHeader({ 'Content-Type': 'application/json' }),
        body: payload,
      })
        .then(async (res) => {
          if (res.ok) {
            devRetryAttemptRef.current = 0;
            if (devRetryTimerRef.current) {
              clearTimeout(devRetryTimerRef.current);
              devRetryTimerRef.current = null;
            }
            if (requestSeq >= lastCompletedSaveSeqRef.current) {
              lastCompletedSaveSeqRef.current = requestSeq;
              lastSavedEditsRef.current = editsKey;
            }
            if (requestSeq === saveSeqRef.current) {
              needsEndpointFlushRef.current = false;
            }
            return;
          }
          if (res.status === 404 || res.status === 405) {
            staticHostConfirmedRef.current = true;
            saveEndpointUnavailable.current = true;
          }
          needsEndpointFlushRef.current = true;
          let detail = '';
          try {
            const data = await res.json();
            if (data && typeof data.error === 'string') detail = ' (' + data.error + ')';
          } catch {
            // Response body was not JSON; keep the generic notice.
          }
          if (import.meta.env.DEV && res.status >= 500 && scheduleDevRetry(detail)) {
            return;
          }
          saveEndpointUnavailable.current = true;
          setStickyNotice(
            'Edits could not be saved to the data files; they remain in this browser only. Use "Edits Backup" to export them.' +
              detail
          );
        })
        .catch((err) => {
          needsEndpointFlushRef.current = true;
          const detail =
            err instanceof Error && err.message ? ' (' + err.message + ')' : ' (network error)';
          if (import.meta.env.DEV && scheduleDevRetry(detail)) {
            return;
          }
          saveEndpointUnavailable.current = true;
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
      if (saved) {
        removeKey(StorageKeys.UNSAVED_CHANGES);
        cachedFullStateRef.current = state;
      }
      const editsKey = editsDirtySinceSaveRef.current
        ? JSON.stringify(extractEditsSlice(state))
        : cachedEditsPayloadRef.current;
      cachedEditsPayloadRef.current = editsKey;
      cachedEditsBytesRef.current =
        typeof TextEncoder !== 'undefined'
          ? new TextEncoder().encode(editsKey).length
          : editsKey.length;
      cachedEditsSlicesRef.current = {
        entryOverrides: state.entryOverrides,
        customGroups: state.customGroups,
        customSectionEntries: state.customSectionEntries,
        deletedIds: state.deletedIds,
      };
      editsDirtySinceSaveRef.current = false;
      if (editsKey === lastAttemptedEditsRef.current) return;
      lastAttemptedEditsRef.current = editsKey;
      devRetryAttemptRef.current = 0;
      if (devRetryTimerRef.current) {
        clearTimeout(devRetryTimerRef.current);
        devRetryTimerRef.current = null;
      }
      saveEditsToEndpoint(state);
    };

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(runSave, 450);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [buildState, setStickyNotice]);

  useEffect(() => {
    return () => {
      if (devRetryTimerRef.current) {
        clearTimeout(devRetryTimerRef.current);
        devRetryTimerRef.current = null;
      }
    };
  }, []);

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
          devRetryAttemptRef.current = 0;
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
      if (state !== cachedFullStateRef.current) {
        writeRaw(StorageKeys.UNSAVED_CHANGES, '1');
        const saved = writeJson(STORAGE_KEY, {
          schemaVersion: PERSISTED_SCHEMA_VERSION,
          ...state,
        });
        if (saved) {
          removeKey(StorageKeys.UNSAVED_CHANGES);
          cachedFullStateRef.current = state;
        }
      }
      if (saveEndpointUnavailable.current || staticHostConfirmedRef.current) return;
      // Avoid synchronous JSON.stringify on large catalogs during unload by using
      // the precomputed payload & byte size cached during debounced saves.
      const hasPendingEdits =
        editsDirtySinceSaveRef.current ||
        cachedEditsPayloadRef.current !== lastSavedEditsRef.current ||
        needsEndpointFlushRef.current;
      if (!hasPendingEdits) {
        if (!import.meta.env.DEV && typeof navigator.sendBeacon === 'function') {
          navigator.sendBeacon('/__codex-shutdown');
        }
        return;
      }
      if (editsDirtySinceSaveRef.current) {
        const serialized = JSON.stringify(extractEditsSlice(state));
        cachedEditsPayloadRef.current = serialized;
        cachedEditsBytesRef.current =
          typeof TextEncoder !== 'undefined'
            ? new TextEncoder().encode(serialized).length
            : serialized.length;
        cachedEditsSlicesRef.current = {
          entryOverrides: state.entryOverrides,
          customGroups: state.customGroups,
          customSectionEntries: state.customSectionEntries,
          deletedIds: state.deletedIds,
        };
        editsDirtySinceSaveRef.current = false;
      }
      const payload = cachedEditsPayloadRef.current;
      const payloadBytes = cachedEditsBytesRef.current;
      try {
        // sendBeacon cannot attach custom headers like x-codex-write-token and
        // silently fails over ~64 KB; use fetch(keepalive) whenever a session
        // token is active or the payload exceeds the beacon budget.
        const writeToken = getCodexWriteToken();
        const sentBeacon =
          !writeToken &&
          payloadBytes <= MAX_BEACON_BYTES &&
          typeof navigator.sendBeacon === 'function'
            ? navigator.sendBeacon('/__codex-save', new Blob([payload], { type: 'application/json' }))
            : false;
        if (!sentBeacon) {
          const headers = withCodexWriteTokenHeader({ 'Content-Type': 'application/json' });
          fetch('/__codex-save', {
            method: 'POST',
            headers,
            body: payload,
            keepalive: true,
          }).catch(() => {
            // Best effort only; localStorage already holds the edits.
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
    if (typeof window !== 'undefined' && window.location) {
      const { protocol, hostname } = window.location;
      if (protocol !== 'http:' && protocol !== 'https:') return;
      const isLoopback =
        hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
      if (!isLoopback) return;
    }
    let stopped = false;
    const timer = setInterval(() => {
      if (stopped) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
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
    fetch('./codex-edits.json')
      .then((res) => {
        if (res.status === 404 || res.status === 405) return { done: true, data: null };
        if (!res.ok) return { done: false, data: null };
        return res.json().then((data) => ({ done: true, data }));
      })
      .then((result) => {
        if (cancelled) return;
        if (result.done) writeRaw(StorageKeys.SIDECAR_MIGRATED, 'done');
        const data = result.data;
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
        // Leave migration flag unset on transient network failures so it can retry later.
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      const incoming = parseBuildStateJson(event.newValue);
      if (incoming === 'corrupt' || incoming === 'future') return;
      const current = buildStateRef.current;
      const quickMismatch =
        incoming.characterName !== current.characterName ||
        incoming.startingBudget !== current.startingBudget ||
        incoming.selectedOriginId !== current.selectedOriginId ||
        incoming.selectedPowersOriginId !== current.selectedPowersOriginId ||
        incoming.selectedScenarioId !== current.selectedScenarioId ||
        incoming.selectedDifficultyId !== current.selectedDifficultyId ||
        (incoming.deletedIds?.length ?? 0) !== (current.deletedIds?.length ?? 0) ||
        incoming.customGroups.length !== current.customGroups.length ||
        incoming.customSectionEntries.length !== current.customSectionEntries.length ||
        incoming.selectedOptionIds.length !== current.selectedOptionIds.length ||
        incoming.selectedPowerIds.length !== current.selectedPowerIds.length ||
        incoming.selectedSettingModifierIds.length !== current.selectedSettingModifierIds.length;
      if (!quickMismatch && stableSerialize(incoming) === stableSerialize(current)) return;
      const diff = detectFileEditsConflict(current, incoming);
      setPendingConflict({
        source: 'tab',
        incomingState: incoming,
        changedCount: diff.changedCount,
        message:
          'Another browser tab saved changes to your build. Choose whether to merge them into this tab or keep your current state.',
      });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return {
    buildState,
    setBuildState,
    buildStateRef,
    pendingConflict,
    resolveConflictMerge,
    resolveConflictKeep,
  };
}
