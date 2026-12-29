/**
 * Barrel re-export for build selection, pruning, custom CRUD, renames, and moves.
 * Implementation lives in focused modules under `src/utils/engine/selection/`.
 */
export {
  pruneInvalidSelections,
  pruneOrphanedStateKeys,
  pruneOrphanedStateKeysWithReport,
} from './selection/selectionPruning';
export {
  addCustomSectionEntry,
  updateCustomSectionEntry,
  deleteCustomSectionEntry,
  updateCustomGroupOption,
  deleteCustomGroupOption,
  removeCustomGroup,
} from './selection/selectionCustomCrud';
export {
  renameCustomSectionEntry,
  renameCustomOption,
} from './selection/selectionRenames';
export {
  moveCustomGroupOption,
  moveCustomSectionEntry,
  moveCustomGroupOptionsToGroup,
  moveCustomEntriesToCategory,
  moveCustomOptionsToPowers,
  moveCustomPowersToCompendiumGroup,
} from './selection/selectionMoves';
export {
  toggleOptionSelection,
  togglePowerSelection,
  toggleSectionEntry,
  selectPowersOrigin,
  updateEntryOverride,
  clearEntryOverride,
  selectDifficulty,
  toggleSettingModifierSelection,
  selectScenario,
  setOptionRank,
  selectOrigin,
} from './selection/selectionToggles';
