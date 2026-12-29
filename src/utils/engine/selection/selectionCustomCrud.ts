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
import { applyPrunedEntryIds, pruneAfterCustomChange, pruneInvalidSelections } from './selectionPruning';
import { selectOrigin, selectPowersOrigin } from './selectionToggles';

export function toggleCustomSectionEntry(
  state: BuildState,
  entry: SectionEntryOption,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);

  const requirementCheck = () =>
    areRequirementsMet(
      entry,
      state.selectedOptionIds,
      optionIndex,
      activeOrigin,
      state.selectedPowerIds,
      collectAllSelectedEntryIds(state),
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds
    );

  if (entry.section === 'difficulty') {
    if (state.selectedDifficultyId === entry.id) {
      return { nextState: { ...state, selectedDifficultyId: null }, cascadedIds: [] };
    }
    const check = requirementCheck();
    if (!check.met) {
      return {
        nextState: state,
        blockedReason: formatBlockedReason(check),
        cascadedIds: [],
      };
    }
    return {
      nextState: {
        ...state,
        selectedDifficultyId: entry.id,
        startingBudget: Math.max(0, entry.cpDelta),
      },
      cascadedIds: [],
    };
  }

  if (entry.section === 'scenario') {
    if (state.selectedScenarioId === entry.id) {
      return { nextState: { ...state, selectedScenarioId: null }, cascadedIds: [] };
    }
    const check = requirementCheck();
    if (!check.met) {
      return {
        nextState: state,
        blockedReason: formatBlockedReason(check),
        cascadedIds: [],
      };
    }
    return { nextState: { ...state, selectedScenarioId: entry.id }, cascadedIds: [] };
  }

  if (entry.section === 'powers-origin') {
    return selectPowersOrigin(state, entry.id, groups, franchises);
  }

  if (entry.section === 'origin') {
    return selectOrigin(state, entry.id, groups, franchises);
  }

  const listKeyMap: Partial<Record<EntrySectionType, ListKey>> = {
    meta: 'selectedMetaIds',
    character: 'selectedCharacterIds',
    skills: 'selectedSkillIds',
    items: 'selectedItemIds',
    companions: 'selectedCompanionIds',
    missions: 'selectedMissionIds',
    powers: 'selectedPowerIds',
    setting: 'selectedSettingModifierIds',
  } as const;

  const listKey = listKeyMap[entry.section];
  if (!listKey) return { nextState: state, cascadedIds: [] };
  const currentList = state[listKey];
  const exists = currentList.includes(entry.id);

  if (!exists) {
    const check = requirementCheck();
    if (!check.met) {
      return {
        nextState: state,
        blockedReason: formatBlockedReason(check),
        cascadedIds: [],
      };
    }
    return {
      nextState: {
        ...state,
        [listKey]: [...currentList, entry.id],
      },
      cascadedIds: [],
    };
  }

  const nextStatePrePrune: BuildState = {
    ...state,
    [listKey]: currentList.filter((id) => id !== entry.id),
  };
  const pruned = pruneInvalidSelections(
    nextStatePrePrune.selectedOptionIds,
    nextStatePrePrune.optionRanks,
    optionIndex,
    activeOrigin,
    nextStatePrePrune.selectedPowerIds,
    collectAllSelectedEntryIds(nextStatePrePrune),
    state.entryOverrides,
    nextStatePrePrune.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds
  );

  let current: BuildState = {
    ...nextStatePrePrune,
    ...applyPrunedEntryIds(nextStatePrePrune, pruned.selectedEntryIds),
    selectedOptionIds: pruned.selectedOptionIds,
    selectedPowerIds: pruned.selectedPowerIds,
    selectedSettingModifierIds: pruned.selectedSettingModifierIds,
    selectedScenarioId: pruned.selectedScenarioId,
    optionRanks: pruned.optionRanks,
  };
  const cascadedIds = [...pruned.removedIds];

  const customEntryLists: ListKey[] = [
    'selectedMetaIds',
    'selectedCharacterIds',
    'selectedSkillIds',
    'selectedItemIds',
    'selectedCompanionIds',
    'selectedMissionIds',
    'selectedPowerIds',
    'selectedSettingModifierIds',
  ];
  const liveCustomEntries = applyTombstonesById(current.customSectionEntries, current.deletedIds);
  const customIndex = buildSectionEntryIndex(liveCustomEntries, current.entryOverrides);
  const liveScenarios = applyTombstonesById(SCENARIO_OPTIONS, current.deletedIds);
  const scenarioIndex = new Map(
    liveScenarios.map((s) => {
      const applied = applyScenarioOverride(s, current.entryOverrides);
      return [applied.id, applied] as const;
    })
  );
  const tokenIndexes: GrantedTokenIndexes = {
    optionIndex,
    powerIndex: buildPowerIndex(applyTombstonesById(POWER_OPTIONS, current.deletedIds), current.entryOverrides),
    entryIndex: buildSectionEntryIndex(applyTombstonesById(SECTION_ENTRIES, current.deletedIds), current.entryOverrides),
    settingIndex: buildSettingIndex(applyTombstonesById(SETTING_MODIFIER_OPTIONS, current.deletedIds), current.entryOverrides),
    customIndex,
    scenarioIndex,
  };
  let changed = true;
  while (changed) {
    changed = false;
    const grantedTokens = collectGrantedTokensFromIndexes(
      tokenIndexes,
      current.selectedOptionIds,
      activeOrigin,
      current.selectedPowerIds,
      collectAllSelectedEntryIds(current),
      current.entryOverrides,
      current.selectedSettingModifierIds,
      current.selectedScenarioId
    );
    for (const key of customEntryLists) {
      const nextIds: string[] = [];
      for (const id of current[key]) {
        const custom = customIndex.get(id);
        if (!custom) {
          nextIds.push(id);
          continue;
        }
        const check = evaluateRequirementsWithTokens(custom, grantedTokens);
        if (check.met) {
          nextIds.push(id);
        } else {
          cascadedIds.push(id);
          changed = true;
        }
      }
      if (nextIds.length !== current[key].length) {
        current = { ...current, [key]: nextIds };
      }
    }
  }

  return {
    nextState: current,
    cascadedIds,
  };
}


export function addCustomSectionEntry(state: BuildState, entry: SectionEntryOption): BuildState {
  return {
    ...state,
    customSectionEntries: [...state.customSectionEntries, entry],
  };
}

export function updateCustomSectionEntry(
  state: BuildState,
  entry: SectionEntryOption,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const existing = state.customSectionEntries.find((e) => e.id === entry.id);
  if (!existing) return { nextState: state, cascadedIds: [] };
  const merged: SectionEntryOption =
    entry.title !== existing.title
      ? { ...entry, originalTitle: existing.originalTitle ?? existing.title }
      : entry;
  const nextState: BuildState = {
    ...state,
    customSectionEntries: state.customSectionEntries.map((e) =>
      e.id === entry.id ? merged : e
    ),
  };
  return pruneAfterCustomChange(nextState, groups, franchises);
}

export function deleteCustomSectionEntry(
  state: BuildState,
  entryId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  if (!state.customSectionEntries.some((e) => e.id === entryId)) {
    return { nextState: state, cascadedIds: [] };
  }
  const remainingOriginIds = getAllSelectedOriginIds(state).filter((id) => id !== entryId);
  const preState: BuildState = {
    ...state,
    customSectionEntries: state.customSectionEntries.filter((e) => e.id !== entryId),
    selectedMetaIds: state.selectedMetaIds.filter((id) => id !== entryId),
    selectedCharacterIds: state.selectedCharacterIds.filter((id) => id !== entryId),
    selectedSkillIds: state.selectedSkillIds.filter((id) => id !== entryId),
    selectedItemIds: state.selectedItemIds.filter((id) => id !== entryId),
    selectedCompanionIds: state.selectedCompanionIds.filter((id) => id !== entryId),
    selectedMissionIds: state.selectedMissionIds.filter((id) => id !== entryId),
    selectedPowerIds: state.selectedPowerIds.filter((id) => id !== entryId),
    selectedSettingModifierIds: state.selectedSettingModifierIds.filter((id) => id !== entryId),
    selectedOriginId: remainingOriginIds[0] ?? null,
    selectedExtraOriginIds: remainingOriginIds.slice(1),
    selectedScenarioId: state.selectedScenarioId === entryId ? null : state.selectedScenarioId,
    selectedPowersOriginId:
      state.selectedPowersOriginId === entryId ? null : state.selectedPowersOriginId,
    selectedDifficultyId:
      state.selectedDifficultyId === entryId ? null : state.selectedDifficultyId,
  };
  const nextFranchises = franchises.map((f) =>
    f.origins.some((o) => o.id === entryId)
      ? { ...f, origins: f.origins.filter((o) => o.id !== entryId) }
      : f
  );
  return pruneAfterCustomChange(preState, groups, nextFranchises);
}


export function resolveCustomGroup(
  state: BuildState,
  groupId: string
): CyoaGroup | undefined {
  const direct = state.customGroups.find((g) => g.id === groupId);
  if (direct) return direct;
  return state.customGroups.find((g) => g.id === `${groupId}-custom`);
}


export function updateCustomGroupOption(
  state: BuildState,
  groupId: string,
  option: CyoaOption,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const target = resolveCustomGroup(state, groupId);
  const existing = target?.options.find((o) => o.id === option.id);
  if (!target || !existing) {
    return { nextState: state, cascadedIds: [] };
  }
  const mergedOption: CyoaOption =
    option.title !== existing.title
      ? { ...option, originalTitle: existing.originalTitle ?? existing.title }
      : option;
  const nextGroups = state.customGroups.map((g) =>
    g.id === target.id
      ? { ...g, options: g.options.map((o) => (o.id === option.id ? mergedOption : o)) }
      : g
  );
  return pruneAfterCustomChange(
    { ...state, customGroups: nextGroups },
    groups,
    franchises
  );
}

/**
 * Moves a forged option one slot up (-1) or down (+1) inside its custom group.
 * Returns the state unchanged when the group or option does not exist or the
 * option is already at the edge.
 */

export function deleteCustomGroupOption(
  state: BuildState,
  groupId: string,
  optionId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const target = resolveCustomGroup(state, groupId);
  if (!target || !target.options.some((o) => o.id === optionId)) {
    return { nextState: state, cascadedIds: [] };
  }
  const nextGroups = state.customGroups.map((g) =>
    g.id === target.id ? { ...g, options: g.options.filter((o) => o.id !== optionId) } : g
  );
  const preState: BuildState = {
    ...state,
    customGroups: nextGroups,
    selectedOptionIds: state.selectedOptionIds.filter((id) => id !== optionId),
  };
  return pruneAfterCustomChange(preState, groups, franchises);
}

export function removeCustomGroup(
  state: BuildState,
  groupId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const target = state.customGroups.find((g) => g.id === groupId);
  if (!target) return { nextState: state, cascadedIds: [] };
  const removedOptionIds = new Set(target.options.map((o) => o.id));
  const preState: BuildState = {
    ...state,
    customGroups: state.customGroups.filter((g) => g.id !== groupId),
    selectedOptionIds: state.selectedOptionIds.filter(
      (id) => !removedOptionIds.has(id)
    ),
  };
  return pruneAfterCustomChange(preState, groups, franchises);
}


