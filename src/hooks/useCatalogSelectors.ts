import { useMemo } from 'react';
import type { BuildState, CyoaGroup, FranchiseEntry } from '../types/cyoa';
import {
  collectAllSelectedEntryIds,
  collectGrantedTokensFromIndexes,
  getActiveOrigins,
  getAllSelectedOriginIds,
} from '../utils/cyoaEngine';
import {
  buildCatalogIndexes,
  type CatalogSelectionContext,
} from '../utils/filterSelectors';

/**
 * Memoized catalog selection context hook shared by Compendium, Powers,
 * Setting, and FranchiseOrigins views.
 *
 * Indexes are memoized separately from selection arrays so clicking cards
 * only recomputes the granted token set instead of rebuilding every catalog Map.
 */
export function useCatalogSelectionContext(
  state: BuildState,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): CatalogSelectionContext {
  const { allGroups, indexes } = useMemo(
    () =>
      buildCatalogIndexes(
        groups,
        state.customGroups,
        state.customSectionEntries,
        state.entryOverrides,
        state.deletedIds
      ),
    [
      groups,
      state.customGroups,
      state.customSectionEntries,
      state.entryOverrides,
      state.deletedIds,
    ]
  );

  return useMemo(() => {
    const activeOrigins = getActiveOrigins(state, franchises);
    const activeOriginIds = getAllSelectedOriginIds(state);
    const entryIds = collectAllSelectedEntryIds(state);
    const grantedTokens = collectGrantedTokensFromIndexes(
      indexes,
      state.selectedOptionIds,
      activeOrigins,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId
    );
    return {
      allGroups,
      optionIndex: indexes.optionIndex,
      activeOrigins,
      activeOriginIds,
      entryIds,
      indexes,
      grantedTokens,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    allGroups,
    indexes,
    franchises,
    state.entryOverrides,
    state.selectedOptionIds,
    state.selectedPowerIds,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.selectedOriginId,
    state.selectedExtraOriginIds,
    state.selectedMetaIds,
    state.selectedCharacterIds,
    state.selectedSkillIds,
    state.selectedItemIds,
    state.selectedCompanionIds,
    state.selectedMissionIds,
    state.selectedPowersOriginId,
    state.selectedDifficultyId,
  ]);
}
