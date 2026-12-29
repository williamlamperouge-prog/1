import type {
  BuildState,
  CyoaGroup,
  CyoaOption,
  EntryOverride,
  EntrySectionType,
  FranchiseEntry,
  FranchiseOrigin,
  SectionEntryOption,
} from '../../../types/cyoa';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../../../data/powersAndSetting';
import { DIFFICULTY_OPTIONS, SECTION_ENTRIES } from '../../../data/sectionsCatalog';
import { FRANCHISE_ORIGINS } from '../../../data/franchiseOrigins';
import { formatBlockedReason, rewritePrerequisiteExpression } from '../../prereqLogic';
import { isSafeRecordKey } from '../../persistedEditsSchema';
import { applyTombstonesById } from '../../tombstones';
import {
  applyOverridesToGroups,
  applyPowerOverride,
  applyScenarioOverride,
  applySectionEntryOverride,
  applySettingOverride,
} from '../overrides';
import {
  areRequirementsMet,
  buildOptionIndex,
  buildPowerIndex,
  buildSectionEntryIndex,
  buildSettingIndex,
  collectAllSelectedEntryIds,
  collectGrantedTokensFromIndexes,
  combineGroups,
  evaluateRequirementsWithTokens,
  findCustomSectionEntry,
  findDifficultyById,
  findOriginById,
  findScenarioById,
  findSectionEntryById,
  getActiveOrigins,
  getAllSelectedOriginIds,
  getMaxOriginSlots,
  trimOriginsToSlots,
  type GrantedTokenIndexes,
  type ListKey,
} from '../lookups';
import { normalizeToken } from '../formatting';

export function applyPrunedEntryIds(state: BuildState, keptEntryIds: string[]) {
  const kept = new Set(keptEntryIds);
  return {
    selectedMetaIds: state.selectedMetaIds.filter((id) => kept.has(id)),
    selectedCharacterIds: state.selectedCharacterIds.filter((id) => kept.has(id)),
    selectedSkillIds: state.selectedSkillIds.filter((id) => kept.has(id)),
    selectedItemIds: state.selectedItemIds.filter((id) => kept.has(id)),
    selectedCompanionIds: state.selectedCompanionIds.filter((id) => kept.has(id)),
    selectedMissionIds: state.selectedMissionIds.filter((id) => kept.has(id)),
  };
}

const PRUNABLE_ENTRY_SECTIONS = new Set<EntrySectionType>([
  'meta',
  'character',
  'skills',
  'items',
  'companions',
  'missions',
]);

export function pruneInvalidSelections(
  selectedOptionIds: string[],
  optionRanks: Record<string, number>,
  optionIndex: Map<string, CyoaOption>,
  activeOrigin: FranchiseOrigin | FranchiseOrigin[] | null,
  selectedPowerIds: string[] = [],
  selectedEntryIds: string[] = [],
  overrides?: Record<string, EntryOverride>,
  selectedSettingModifierIds: string[] = [],
  selectedScenarioId: string | null = null,
  customEntries: SectionEntryOption[] = [],
  deletedIds?: string[]
): {
  selectedOptionIds: string[];
  selectedPowerIds: string[];
  selectedSettingModifierIds: string[];
  selectedEntryIds: string[];
  selectedScenarioId: string | null;
  optionRanks: Record<string, number>;
  removedIds: string[];
} {
  let currentIds = [...selectedOptionIds];
  let currentPowerIds = [...selectedPowerIds];
  let currentSettingIds = [...selectedSettingModifierIds];
  let currentEntryIds = [...selectedEntryIds];
  let currentScenarioId = selectedScenarioId;
  const livePowers = applyTombstonesById(POWER_OPTIONS, deletedIds);
  const liveSettings = applyTombstonesById(SETTING_MODIFIER_OPTIONS, deletedIds);
  const liveSectionEntries = applyTombstonesById(SECTION_ENTRIES, deletedIds);
  const liveScenarios = applyTombstonesById(SCENARIO_OPTIONS, deletedIds);
  const liveCustomEntries = applyTombstonesById(customEntries, deletedIds);
  const powerIndex = buildPowerIndex(livePowers, overrides);
  const settingIndex = buildSettingIndex(liveSettings, overrides);
  const builtInEntryIndex = buildSectionEntryIndex(liveSectionEntries, overrides);
  const scenarioIndex = new Map(
    liveScenarios.map((s) => {
      const applied = applyScenarioOverride(s, overrides);
      return [applied.id, applied] as const;
    })
  );
  const customIndex = buildSectionEntryIndex(liveCustomEntries, overrides);
  const sectionEntryIndex = new Map<string, SectionEntryOption>(builtInEntryIndex);
  for (const [id, entry] of customIndex.entries()) {
    sectionEntryIndex.set(id, entry);
  }
  const customPowerIndex = new Map<string, SectionEntryOption>();
  const customSettingIndex = new Map<string, SectionEntryOption>();
  const customScenarioIndex = new Map<string, SectionEntryOption>();
  for (const raw of liveCustomEntries) {
    const resolved = customIndex.get(raw.id) ?? raw;
    if (resolved.section === 'powers') customPowerIndex.set(resolved.id, resolved);
    else if (resolved.section === 'setting') customSettingIndex.set(resolved.id, resolved);
    else if (resolved.section === 'scenario') customScenarioIndex.set(resolved.id, resolved);
  }
  const tokenIndexes: GrantedTokenIndexes = {
    optionIndex,
    powerIndex,
    entryIndex: builtInEntryIndex,
    settingIndex,
    customIndex,
    scenarioIndex,
  };
  const removedIds: string[] = [];

  let changed = true;
  while (changed) {
    changed = false;
    // Build the granted token set once per fixpoint iteration instead of once per item.
    const grantedTokens = collectGrantedTokensFromIndexes(
      tokenIndexes,
      currentIds,
      activeOrigin,
      currentPowerIds,
      currentEntryIds,
      overrides,
      currentSettingIds,
      currentScenarioId
    );
    const nextIds: string[] = [];
    for (const id of currentIds) {
      const opt = optionIndex.get(id);
      if (!opt) continue;
      const check = evaluateRequirementsWithTokens(opt, grantedTokens);
      if (check.met) {
        nextIds.push(id);
      } else {
        removedIds.push(id);
        changed = true;
      }
    }
    currentIds = nextIds;

    const nextPowerIds: string[] = [];
    for (const id of currentPowerIds) {
      const pwr = powerIndex.get(id) ?? customPowerIndex.get(id);
      if (!pwr) continue;
      const check = evaluateRequirementsWithTokens(pwr, grantedTokens);
      if (check.met) {
        nextPowerIds.push(id);
      } else {
        removedIds.push(id);
        changed = true;
      }
    }
    currentPowerIds = nextPowerIds;

    const nextSettingIds: string[] = [];
    for (const id of currentSettingIds) {
      const mod = settingIndex.get(id) ?? customSettingIndex.get(id);
      if (!mod) continue;
      const check = evaluateRequirementsWithTokens(mod, grantedTokens);
      if (check.met) {
        nextSettingIds.push(id);
      } else {
        removedIds.push(id);
        changed = true;
      }
    }
    currentSettingIds = nextSettingIds;

    const nextEntryIds: string[] = [];
    for (const id of currentEntryIds) {
      const entry = sectionEntryIndex.get(id);
      if (!entry || !PRUNABLE_ENTRY_SECTIONS.has(entry.section)) {
        nextEntryIds.push(id);
        continue;
      }
      const check = evaluateRequirementsWithTokens(entry, grantedTokens);
      if (check.met) {
        nextEntryIds.push(id);
      } else {
        removedIds.push(id);
        changed = true;
      }
    }
    currentEntryIds = nextEntryIds;

    if (currentScenarioId) {
      const scen =
        scenarioIndex.get(currentScenarioId) ??
        customScenarioIndex.get(currentScenarioId) ??
        null;
      if (scen) {
        const check = evaluateRequirementsWithTokens(scen, grantedTokens);
        if (!check.met) {
          removedIds.push(currentScenarioId);
          currentScenarioId = null;
          changed = true;
        }
      }
    }
  }

  const nextRanks: Record<string, number> = {};
  for (const id of currentIds) {
    if (optionRanks[id] !== undefined) {
      nextRanks[id] = optionRanks[id];
    }
  }

  return {
    selectedOptionIds: currentIds,
    selectedPowerIds: currentPowerIds,
    selectedSettingModifierIds: currentSettingIds,
    selectedEntryIds: currentEntryIds,
    selectedScenarioId: currentScenarioId,
    optionRanks: nextRanks,
    removedIds,
  };
}


export interface PruneReport {
  nextState: BuildState;
  /** Persisted keys (ranks/inputs/overrides) that were removed because nothing references them. */
  prunedIds: string[];
}

/**
 * Same as pruneOrphanedStateKeys, but also reports which persisted keys were removed,
 * so the UI can surface a notice ("Removed stale edits for: ...").
 */
export function pruneOrphanedStateKeysWithReport(
  state: BuildState,
  groups: CyoaGroup[],
  extraKnownIds: Iterable<string> = []
): PruneReport {
  const nextState = pruneOrphanedStateKeys(state, groups, extraKnownIds);
  const prunedIds: string[] = [];
  const collectRemoved = (before: Record<string, unknown>, after: Record<string, unknown>) => {
    for (const key of Object.keys(before)) {
      if (!(key in after)) prunedIds.push(key);
    }
  };
  collectRemoved(state.optionRanks ?? {}, nextState.optionRanks ?? {});
  collectRemoved(state.customInputs ?? {}, nextState.customInputs ?? {});
  collectRemoved(state.entryOverrides ?? {}, nextState.entryOverrides ?? {});
  return { nextState, prunedIds };
}

export function pruneOrphanedStateKeys(
  state: BuildState,
  groups: CyoaGroup[],
  extraKnownIds: Iterable<string> = []
): BuildState {
  const knownIds = new Set<string>(extraKnownIds);
  for (const group of groups) {
    for (const opt of group.options) knownIds.add(opt.id);
  }
  for (const group of state.customGroups) {
    for (const opt of group.options) knownIds.add(opt.id);
  }
  for (const franchise of FRANCHISE_ORIGINS) {
    for (const origin of franchise.origins) knownIds.add(origin.id);
  }
  for (const pwr of POWER_OPTIONS) knownIds.add(pwr.id);
  for (const mod of SETTING_MODIFIER_OPTIONS) knownIds.add(mod.id);
  for (const entry of SECTION_ENTRIES) knownIds.add(entry.id);
  for (const diff of DIFFICULTY_OPTIONS) knownIds.add(diff.id);
  for (const scen of SCENARIO_OPTIONS) knownIds.add(scen.id);
  for (const entry of state.customSectionEntries) knownIds.add(entry.id);
  // Entry overrides are keyed by entry id; there is no separate inner id to register.

  const selectedOptionIds = new Set(state.selectedOptionIds);

  const nextRanks: Record<string, number> = {};
  let ranksChanged = false;
  for (const [id, rank] of Object.entries(state.optionRanks)) {
    if (selectedOptionIds.has(id)) {
      nextRanks[id] = rank;
    } else {
      ranksChanged = true;
    }
  }

  const nextCustomInputs: Record<string, string> = {};
  let customInputsChanged = false;
  for (const [id, value] of Object.entries(state.customInputs)) {
    if (knownIds.has(id)) {
      nextCustomInputs[id] = value;
    } else {
      customInputsChanged = true;
    }
  }

  const nextOverrides: Record<string, EntryOverride> = {};
  let overridesChanged = false;
  for (const [id, override] of Object.entries(state.entryOverrides ?? {})) {
    if (knownIds.has(id) || id.startsWith('meta-')) {
      nextOverrides[id] = override;
    } else {
      overridesChanged = true;
    }
  }

  if (!ranksChanged && !customInputsChanged && !overridesChanged) return state;
  return {
    ...state,
    optionRanks: nextRanks,
    customInputs: nextCustomInputs,
    entryOverrides: nextOverrides,
  };
}


export function pruneAfterCustomChange(
  state: BuildState,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const pruned = pruneInvalidSelections(
    state.selectedOptionIds,
    state.optionRanks,
    optionIndex,
    activeOrigin,
    state.selectedPowerIds,
    collectAllSelectedEntryIds(state),
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);
  const nextState: BuildState = {
    ...state,
    ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
    selectedOptionIds: pruned.selectedOptionIds,
    selectedPowerIds: pruned.selectedPowerIds,
    selectedSettingModifierIds: pruned.selectedSettingModifierIds,
    selectedScenarioId: pruned.selectedScenarioId,
    optionRanks: pruned.optionRanks,
  };
  return {
    nextState: pruneOrphanedStateKeys(nextState, allGroups),
    cascadedIds: pruned.removedIds,
  };
}

/**
 * Merge custom forge groups back into their base chapters so entries authored
 * in the Custom Forge appear inside the existing chapter instead of a separate
 * mirrored chapter. Standalone custom chapters are kept as-is.
 */

