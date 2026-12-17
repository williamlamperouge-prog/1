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

/** Drops tombstoned groups and group options. Returns the input array untouched when empty. */
export function applyTombstonesToGroups(
  groups: CyoaGroup[],
  deletedIds: string[] | undefined
): CyoaGroup[] {
  const dead = tombstoneSet(deletedIds);
  if (dead.size === 0) return groups;
  return groups
    .filter((group) => !dead.has(group.id))
    .map((group) =>
      group.options.some((option) => dead.has(option.id))
        ? { ...group, options: group.options.filter((option) => !dead.has(option.id)) }
        : group
    );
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
  const next = [...existing];
  for (const id of ids) {
    if (id && !next.includes(id)) next.push(id);
  }
  return next.length === existing.length ? state : { ...state, deletedIds: next };
}
