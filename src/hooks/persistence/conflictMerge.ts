import { CYOA_GROUPS } from '../../data/cyoaGroups';
import type { BuildState, CyoaGroup, EntryOverride } from '../../types/cyoa';
import { pruneOrphanedStateKeys } from '../../utils/cyoaEngine';
import { stripMetaOverridePrefix } from '../../utils/editsBlock';
import { extractEditsSlice } from '../../utils/editsHistory';
import {
  isSafeRecordKey,
  shapeGroupList,
  shapeOverrideMap,
  shapeSectionEntryList,
} from '../../utils/persistedEditsSchema';
import { canonicalStringify, isRecord } from '../../utils/serialization';
import { applyStateTombstones, applyTombstonesToGroups } from '../../utils/tombstones';

function parseTimestampMs(value: unknown): number {
  if (typeof value !== 'string' || !value) return 0;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : 0;
}

function getRecordUpdatedAt(record: unknown): number {
  if (!isRecord(record)) return 0;
  return parseTimestampMs(record.updatedAt) || parseTimestampMs(record.createdAt);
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
    canonicalStringify(extractEditsSlice(current)) === canonicalStringify(extractEditsSlice(incoming));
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
    if (sidecar && canonicalStringify(sidecar) !== canonicalStringify(value)) {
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
    if (canonicalStringify(group) !== canonicalStringify(localGroup)) {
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
    if (canonicalStringify(entry) !== canonicalStringify(localEntry)) {
      conflicts.push(entry.id);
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
