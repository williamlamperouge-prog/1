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

  const selectedOriginKey = state.selectedOriginId ?? '';
  const selectedExtraOrigins = state.selectedExtraOriginIds;
  const selectedPowersOriginId = state.selectedPowersOriginId;
  const selectedDifficultyId = state.selectedDifficultyId;
  const selectedScenarioId = state.selectedScenarioId;
  const selectedOptionIds = state.selectedOptionIds;
  const selectedPowerIds = state.selectedPowerIds;
  const selectedSettingModifierIds = state.selectedSettingModifierIds;
  const selectedMetaIds = state.selectedMetaIds;
  const selectedCharacterIds = state.selectedCharacterIds;
  const selectedSkillIds = state.selectedSkillIds;
  const selectedItemIds = state.selectedItemIds;
  const selectedCompanionIds = state.selectedCompanionIds;
  const selectedMissionIds = state.selectedMissionIds;
  const entryOverrides = state.entryOverrides;

  return useMemo(() => {
    const selectionState: BuildState = {
      ...state,
      selectedOriginId: selectedOriginKey || null,
      selectedExtraOriginIds: selectedExtraOrigins,
      selectedPowersOriginId,
      selectedDifficultyId,
      selectedScenarioId,
      selectedOptionIds,
      selectedPowerIds,
      selectedSettingModifierIds,
      selectedMetaIds,
      selectedCharacterIds,
      selectedSkillIds,
      selectedItemIds,
      selectedCompanionIds,
      selectedMissionIds,
      entryOverrides,
    };
    const activeOrigins = getActiveOrigins(selectionState, franchises);
    const activeOriginIds = getAllSelectedOriginIds(selectionState);
    const entryIds = collectAllSelectedEntryIds(selectionState);
    const grantedTokens = collectGrantedTokensFromIndexes(
      indexes,
      selectedOptionIds,
      activeOrigins,
      selectedPowerIds,
      entryIds,
      entryOverrides,
      selectedSettingModifierIds,
      selectedScenarioId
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
  }, [
    allGroups,
    indexes,
    franchises,
    state,
    entryOverrides,
    selectedOriginKey,
    selectedExtraOrigins,
    selectedPowersOriginId,
    selectedDifficultyId,
    selectedScenarioId,
    selectedOptionIds,
    selectedPowerIds,
    selectedSettingModifierIds,
    selectedMetaIds,
    selectedCharacterIds,
    selectedSkillIds,
    selectedItemIds,
    selectedCompanionIds,
    selectedMissionIds,
  ]);
}
