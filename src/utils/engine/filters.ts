import type { BuildState, CyoaGroup, CyoaOption, FranchiseEntry } from '../../types/cyoa';
import { matchesNormalizedQuery } from '../searchNorm';
import { applyTombstonesById, applyTombstonesToGroups } from '../tombstones';
import type { CompendiumFilters } from './formatting';
import {
  collectAllSelectedEntryIds,
  collectGrantedTokens,
  evaluateRequirementsWithTokens,
  getActiveOrigins,
} from './lookups';
import { applyOverridesToGroups } from './overrides';

export function filterGroups(
  groups: CyoaGroup[],
  state: BuildState,
  franchises: FranchiseEntry[],
  filters: CompendiumFilters
): CyoaGroup[] {
  const liveGroups = applyTombstonesToGroups(groups, state.deletedIds);
  const effectiveGroups = applyOverridesToGroups(liveGroups, state.entryOverrides);
  const selectedOptionIdSet = new Set(state.selectedOptionIds);
  const query = filters.searchQuery;
  const trimmedQuery = query.trim();
  const needsLockCheck =
    filters.selectionFilter === 'unlocked' || filters.selectionFilter === 'locked';

  let grantedTokens: Set<string> | null = null;
  if (needsLockCheck) {
    // Build optionIndex directly from already-overridden live groups instead of re-applying overrides.
    const optionIndex = new Map<string, CyoaOption>();
    for (const group of effectiveGroups) {
      for (const option of group.options) {
        optionIndex.set(option.id, option);
      }
    }
    const activeOrigin = getActiveOrigins(state, franchises);
    const entryIds = collectAllSelectedEntryIds(state);
    const liveCustomEntries = applyTombstonesById(state.customSectionEntries, state.deletedIds);
    grantedTokens = collectGrantedTokens(
      state.selectedOptionIds,
      optionIndex,
      activeOrigin,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      liveCustomEntries,
      state.deletedIds
    );
  }

  return effectiveGroups
    .filter((g) => {
      if (filters.polarityFilter === 'drawbacks-meta') {
        return g.chapter === 'Drawbacks Meta';
      }
      if (filters.chapterFilter !== 'All' && g.chapter !== filters.chapterFilter) {
        return false;
      }
      return true;
    })
    .map((group) => {
      const filteredOptions = group.options.filter((opt) => {
        if (filters.polarityFilter === 'perks' && opt.cpDelta > 0) {
          return false;
        }
        if (filters.polarityFilter === 'drawbacks' && opt.cpDelta <= 0) {
          return false;
        }
        if (filters.selectedTag !== 'All' && !opt.tags.includes(filters.selectedTag)) {
          return false;
        }
        const isSelected = selectedOptionIdSet.has(opt.id);
        if (filters.selectionFilter === 'selected' && !isSelected) {
          return false;
        }
        if (needsLockCheck && grantedTokens) {
          const check = evaluateRequirementsWithTokens(opt, grantedTokens);
          if (filters.selectionFilter === 'unlocked' && !check.met) return false;
          if (filters.selectionFilter === 'locked' && check.met) return false;
        }
        if (trimmedQuery) {
          // Accent-folded, punctuation-insensitive matching (see searchNorm.ts).
          const matches = matchesNormalizedQuery(trimmedQuery, [
            opt.id,
            opt.title,
            opt.originalTitle ?? '',
            opt.universe,
            opt.description,
            group.title,
            ...opt.tags,
            ...(opt.requires ?? []),
          ]);
          if (!matches) return false;
        }
        return true;
      });
      return { ...group, options: filteredOptions };
    })
    .filter(
      (group) =>
        group.options.length > 0 ||
        (group.isCustom === true &&
          !trimmedQuery &&
          filters.selectedTag === 'All' &&
          filters.selectionFilter === 'all')
    );
}


