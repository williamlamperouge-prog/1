import type { BuildState, CyoaGroup, FranchiseEntry } from '../../types/cyoa';
import { matchesNormalizedQuery } from '../searchNorm';
import type { CompendiumFilters } from './formatting';
import {
  areRequirementsMet,
  buildOptionIndex,
  collectAllSelectedEntryIds,
  getActiveOrigins,
} from './lookups';
import { applyOverridesToGroups } from './overrides';

export function filterGroups(
  groups: CyoaGroup[],
  state: BuildState,
  franchises: FranchiseEntry[],
  filters: CompendiumFilters
): CyoaGroup[] {
  const effectiveGroups = applyOverridesToGroups(groups, state.entryOverrides);
  const optionIndex = buildOptionIndex(effectiveGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);
  const query = filters.searchQuery;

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
        if (filters.polarityFilter === 'perks' && opt.cpDelta >= 0) {
          return false;
        }
        if (filters.polarityFilter === 'drawbacks' && opt.cpDelta <= 0) {
          return false;
        }
        if (filters.selectedTag !== 'All' && !opt.tags.includes(filters.selectedTag)) {
          return false;
        }
        const isSelected = state.selectedOptionIds.includes(opt.id);
        if (filters.selectionFilter === 'selected' && !isSelected) {
          return false;
        }
        if (filters.selectionFilter === 'unlocked' || filters.selectionFilter === 'locked') {
          const check = areRequirementsMet(
            opt,
            state.selectedOptionIds,
            optionIndex,
            activeOrigin,
            state.selectedPowerIds,
            entryIds,
            state.entryOverrides,
            state.selectedSettingModifierIds,
            state.selectedScenarioId, state.customSectionEntries);
          if (filters.selectionFilter === 'unlocked' && !check.met) return false;
          if (filters.selectionFilter === 'locked' && check.met) return false;
        }
        if (query.trim()) {
          // Accent-folded, punctuation-insensitive matching (see searchNorm.ts).
          const matches = matchesNormalizedQuery(query, [
            opt.title,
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
          !query.trim() &&
          filters.selectedTag === 'All' &&
          filters.selectionFilter === 'all')
    );
}


