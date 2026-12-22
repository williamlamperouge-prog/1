import { useMemo } from 'react';
import type { BuildState, CyoaGroup, FranchiseEntry } from '../types/cyoa';
import {
  buildSelectionContext,
  type CatalogSelectionContext,
} from '../utils/filterSelectors';

/**
 * Memoized catalog selection context hook shared by Compendium, Powers,
 * Setting, and FranchiseOrigins views.
 */
export function useCatalogSelectionContext(
  state: BuildState,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): CatalogSelectionContext {
  return useMemo(
    () => buildSelectionContext(state, groups, franchises),
    [
      groups,
      franchises,
      state.customGroups,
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
      state.customSectionEntries,
    ]
  );
}
