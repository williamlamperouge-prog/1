/**
 * Durable deletions (tombstones). When the user deletes a forged group,
 * option, or section entry, its id is recorded in state.deletedIds. Loaders
 * and merges consult tombstones so stale data files or a legacy sidecar
 * cannot silently resurrect the deleted entry.
 */
import type { BuildState, CyoaGroup } from '../types/cyoa';

export function tombstoneSet(deletedIds: string[] | undefined): Set<string> {
  return new Set(deletedIds ?? []);
}

/** Drops any item whose id is recorded in deletedIds. Returns the input array untouched when empty. */
export function applyTombstonesById<T extends { id: string }>(
  items: readonly T[],
  deletedIds: readonly string[] | undefined
): T[] {
  if (!deletedIds || deletedIds.length === 0) return items as T[];
  const dead = new Set(deletedIds);
  return items.filter((item) => !dead.has(item.id));
}

/** Drops tombstoned groups and group options. Returns the input array untouched when empty. */
export function applyTombstonesToGroups(
  groups: CyoaGroup[],
  deletedIds: string[] | undefined
): CyoaGroup[] {
  const dead = tombstoneSet(deletedIds);
  if (dead.size === 0) return groups;
  const result: CyoaGroup[] = [];
  let anyChanged = false;
  for (const group of groups) {
    if (dead.has(group.id)) {
      anyChanged = true;
      continue;
    }
    const filteredOptions = group.options.filter((option) => !dead.has(option.id));
    if (filteredOptions.length !== group.options.length) {
      anyChanged = true;
      result.push({ ...group, options: filteredOptions });
    } else {
      result.push(group);
    }
  }
  return anyChanged ? result : groups;
}

/** Applies tombstones to the custom-content slices of a build state. */
export function applyStateTombstones(state: BuildState): BuildState {
  const dead = tombstoneSet(state.deletedIds);
  if (dead.size === 0) return state;
  return {
    ...state,
    customGroups: applyTombstonesToGroups(state.customGroups, state.deletedIds),
    customSectionEntries: state.customSectionEntries.filter((entry) => !dead.has(entry.id)),
  };
}

/** Records ids as deleted (deduplicated, ignoring ids already present). */
export function withTombstones(state: BuildState, ids: string[]): BuildState {
  const existing = state.deletedIds ?? [];
  const seen = new Set(existing);
  const next = [...existing];
  for (const id of ids) {
    if (id && !seen.has(id)) {
      seen.add(id);
      next.push(id);
    }
  }
  return next.length === existing.length ? state : { ...state, deletedIds: next };
}
