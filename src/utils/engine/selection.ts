import type {
  BuildState,
  CyoaGroup,
  CyoaOption,
  EntryOverride,
  EntrySectionType,
  FranchiseEntry,
  FranchiseOrigin,
  SectionEntryOption,
} from '../../types/cyoa';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../../data/powersAndSetting';
import { DIFFICULTY_OPTIONS, SECTION_ENTRIES } from '../../data/sectionsCatalog';
import { FRANCHISE_ORIGINS } from '../../data/franchiseOrigins';
import { formatBlockedReason, rewritePrerequisiteExpression } from '../prereqLogic';
import { isSafeRecordKey } from '../persistedEditsSchema';
import { applyTombstonesById } from '../tombstones';
import {
  applyOverridesToGroups,
  applyPowerOverride,
  applyScenarioOverride,
  applySectionEntryOverride,
  applySettingOverride,
} from './overrides';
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
} from './lookups';
import { normalizeToken } from './formatting';

function applyPrunedEntryIds(state: BuildState, keptEntryIds: string[]) {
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

export function toggleOptionSelection(
  state: BuildState,
  optionId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const option = optionIndex.get(optionId);
  if (!option) {
    return { nextState: state, cascadedIds: [] };
  }

  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);
  const isSelected = state.selectedOptionIds.includes(optionId);

  if (!isSelected) {
    const check = areRequirementsMet(
      option,
      state.selectedOptionIds,
      optionIndex,
      activeOrigin,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds);
    if (!check.met) {
      return {
        nextState: state,
        blockedReason: formatBlockedReason(check),
        cascadedIds: [],
      };
    }

    const nextRanks = { ...state.optionRanks };
    if (option.maxRank && option.maxRank > 1) {
      nextRanks[optionId] = nextRanks[optionId] ?? 1;
    }

    const nextSelectedIds = [...state.selectedOptionIds, optionId];
    const prunedAfterAdd = pruneInvalidSelections(
      nextSelectedIds,
      nextRanks,
      optionIndex,
      activeOrigin,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds
    );

    return {
      nextState: {
        ...state,
        ...applyPrunedEntryIds(state, prunedAfterAdd.selectedEntryIds),
        selectedOptionIds: prunedAfterAdd.selectedOptionIds,
        selectedPowerIds: prunedAfterAdd.selectedPowerIds,
        selectedSettingModifierIds: prunedAfterAdd.selectedSettingModifierIds,
        selectedScenarioId: prunedAfterAdd.selectedScenarioId,
        optionRanks: prunedAfterAdd.optionRanks,
      },
      cascadedIds: prunedAfterAdd.removedIds,
    };
  }

  const withoutId = state.selectedOptionIds.filter((id) => id !== optionId);
  const nextMaxOriginSlots = getMaxOriginSlots({
    selectedOptionIds: withoutId,
    optionRanks: state.optionRanks,
  });
  const trimmedOrigins = trimOriginsToSlots(
    state.selectedOriginId,
    state.selectedExtraOriginIds,
    nextMaxOriginSlots
  );
  const nextActiveOrigins = getActiveOrigins(
    {
      selectedOriginId: trimmedOrigins.selectedOriginId,
      selectedExtraOriginIds: trimmedOrigins.selectedExtraOriginIds,
      entryOverrides: state.entryOverrides,
    },
    franchises
  );
  const pruned = pruneInvalidSelections(
    withoutId,
    state.optionRanks,
    optionIndex,
    nextActiveOrigins,
    state.selectedPowerIds,
    entryIds,
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds
  );

  return {
    nextState: {
      ...state,
      ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
      selectedOriginId: trimmedOrigins.selectedOriginId,
      selectedExtraOriginIds: trimmedOrigins.selectedExtraOriginIds,
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: [...trimmedOrigins.removedOriginIds, ...pruned.removedIds],
  };
}

export function togglePowerSelection(
  state: BuildState,
  powerId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const powerIndex = buildPowerIndex(
    applyTombstonesById(POWER_OPTIONS, state.deletedIds),
    state.entryOverrides
  );
  const power = powerIndex.get(powerId);
  if (!power) {
    return { nextState: state, cascadedIds: [] };
  }

  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);
  const isSelected = state.selectedPowerIds.includes(powerId);

  if (!isSelected) {
    const check = areRequirementsMet(
      power,
      state.selectedOptionIds,
      optionIndex,
      activeOrigin,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds);
    if (!check.met) {
      return {
        nextState: state,
        blockedReason: formatBlockedReason(check),
        cascadedIds: [],
      };
    }
    const nextPowerIds = [...state.selectedPowerIds, powerId];
    const prunedAfterAdd = pruneInvalidSelections(
      state.selectedOptionIds,
      state.optionRanks,
      optionIndex,
      activeOrigin,
      nextPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds
    );
    return {
      nextState: {
        ...state,
        ...applyPrunedEntryIds(state, prunedAfterAdd.selectedEntryIds),
        selectedOptionIds: prunedAfterAdd.selectedOptionIds,
        selectedPowerIds: prunedAfterAdd.selectedPowerIds,
        selectedSettingModifierIds: prunedAfterAdd.selectedSettingModifierIds,
        selectedScenarioId: prunedAfterAdd.selectedScenarioId,
        optionRanks: prunedAfterAdd.optionRanks,
      },
      cascadedIds: prunedAfterAdd.removedIds,
    };
  }

  const withoutId = state.selectedPowerIds.filter((id) => id !== powerId);
  const pruned = pruneInvalidSelections(
    state.selectedOptionIds,
    state.optionRanks,
    optionIndex,
    activeOrigin,
    withoutId,
    entryIds,
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds
  );

  return {
    nextState: {
      ...state,
      ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
  };
}


function toggleCustomSectionEntry(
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

function hasOwn(record: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key);
}

function renameRecordKey<T>(
  record: Record<string, T>,
  from: string,
  to: string
): Record<string, T> {
  if (!hasOwn(record, from) || hasOwn(record, to)) return record;
  const next: Record<string, T> = {};
  for (const [key, value] of Object.entries(record)) {
    next[key === from ? to : key] = value;
  }
  return next;
}

function isBuiltInOrTombstonedId(state: BuildState, id: string): boolean {
  if ((state.deletedIds ?? []).includes(id)) return true;
  if (POWER_OPTIONS.some((p) => p.id === id)) return true;
  if (SETTING_MODIFIER_OPTIONS.some((m) => m.id === id)) return true;
  if (SECTION_ENTRIES.some((e) => e.id === id)) return true;
  if (DIFFICULTY_OPTIONS.some((d) => d.id === id)) return true;
  if (SCENARIO_OPTIONS.some((s) => s.id === id)) return true;
  if (FRANCHISE_ORIGINS.some((f) => f.origins.some((o) => o.id === id))) return true;
  return false;
}

function rewriteRequiresForRename(
  requires: string[] | undefined,
  from: string,
  to: string
): string[] | undefined {
  if (!requires || requires.length === 0) return requires;
  const fromNorm = normalizeToken(from);
  let changed = false;
  const next = requires.map((entry) => {
    const rewritten = rewritePrerequisiteExpression(entry, (term) =>
      normalizeToken(term) === fromNorm ? to : term
    );
    if (rewritten !== entry) changed = true;
    return rewritten;
  });
  return changed ? next : requires;
}

function rewriteStateRequires(
  state: BuildState,
  from: string,
  to: string
): Pick<BuildState, 'customGroups' | 'customSectionEntries' | 'entryOverrides'> {
  const nextCustomGroups = state.customGroups.map((g) => ({
    ...g,
    options: g.options.map((o) => {
      const nextReq = rewriteRequiresForRename(o.requires, from, to);
      return nextReq === o.requires ? o : { ...o, requires: nextReq };
    }),
  }));
  const nextCustomEntries = state.customSectionEntries.map((e) => {
    const nextReq = rewriteRequiresForRename(e.requires, from, to);
    return nextReq === e.requires ? e : { ...e, requires: nextReq };
  });
  let nextOverrides = state.entryOverrides;
  if (state.entryOverrides) {
    let anyOverrideChanged = false;
    const mapped: Record<string, EntryOverride> = {};
    for (const [key, ov] of Object.entries(state.entryOverrides)) {
      const nextReq = rewriteRequiresForRename(ov.requires, from, to);
      if (nextReq !== ov.requires) {
        anyOverrideChanged = true;
        mapped[key] = { ...ov, requires: nextReq };
      } else {
        mapped[key] = ov;
      }
    }
    if (anyOverrideChanged) nextOverrides = mapped;
  }
  return {
    customGroups: nextCustomGroups,
    customSectionEntries: nextCustomEntries,
    entryOverrides: nextOverrides,
  };
}

export function renameCustomSectionEntry(
  state: BuildState,
  entryId: string,
  newId: string
): BuildState {
  const trimmed = newId.trim();
  if (!trimmed || trimmed === entryId || !isSafeRecordKey(trimmed)) return state;
  if (state.customSectionEntries.some((e) => e.id === trimmed)) return state;
  if (state.customGroups.some((g) => g.id === trimmed || g.options.some((o) => o.id === trimmed))) {
    return state;
  }
  if (isBuiltInOrTombstonedId(state, trimmed)) return state;
  const swap = (ids: string[]) => ids.map((id) => (id === entryId ? trimmed : id));
  const rewritten = rewriteStateRequires(
    {
      ...state,
      customSectionEntries: state.customSectionEntries.map((e) =>
        e.id === entryId ? { ...e, id: trimmed } : e
      ),
      entryOverrides: state.entryOverrides
        ? renameRecordKey(state.entryOverrides, entryId, trimmed)
        : state.entryOverrides,
    },
    entryId,
    trimmed
  );
  return {
    ...state,
    ...rewritten,
    selectedMetaIds: swap(state.selectedMetaIds),
    selectedCharacterIds: swap(state.selectedCharacterIds),
    selectedSkillIds: swap(state.selectedSkillIds),
    selectedItemIds: swap(state.selectedItemIds),
    selectedCompanionIds: swap(state.selectedCompanionIds),
    selectedMissionIds: swap(state.selectedMissionIds),
    selectedPowerIds: swap(state.selectedPowerIds),
    selectedSettingModifierIds: swap(state.selectedSettingModifierIds),
    selectedOriginId:
      state.selectedOriginId === entryId ? trimmed : state.selectedOriginId,
    selectedExtraOriginIds: state.selectedExtraOriginIds
      ? swap(state.selectedExtraOriginIds)
      : state.selectedExtraOriginIds,
    selectedScenarioId:
      state.selectedScenarioId === entryId ? trimmed : state.selectedScenarioId,
    selectedPowersOriginId:
      state.selectedPowersOriginId === entryId ? trimmed : state.selectedPowersOriginId,
    selectedDifficultyId:
      state.selectedDifficultyId === entryId ? trimmed : state.selectedDifficultyId,
    optionRanks: renameRecordKey(state.optionRanks, entryId, trimmed),
    customInputs: renameRecordKey(state.customInputs, entryId, trimmed),
  };
}

export function renameCustomOption(
  state: BuildState,
  optionId: string,
  newId: string
): BuildState {
  const trimmed = newId.trim();
  if (!trimmed || trimmed === optionId || !isSafeRecordKey(trimmed)) return state;
  if (state.customGroups.some((g) => g.id === trimmed || g.options.some((o) => o.id === trimmed))) {
    return state;
  }
  if (state.customSectionEntries.some((e) => e.id === trimmed)) return state;
  if (isBuiltInOrTombstonedId(state, trimmed)) return state;
  const rewritten = rewriteStateRequires(
    {
      ...state,
      customGroups: state.customGroups.map((g) => ({
        ...g,
        options: g.options.map((o) => (o.id === optionId ? { ...o, id: trimmed } : o)),
      })),
      entryOverrides: state.entryOverrides
        ? renameRecordKey(state.entryOverrides, optionId, trimmed)
        : state.entryOverrides,
    },
    optionId,
    trimmed
  );
  return {
    ...state,
    ...rewritten,
    selectedOptionIds: state.selectedOptionIds.map((id) =>
      id === optionId ? trimmed : id
    ),
    optionRanks: renameRecordKey(state.optionRanks, optionId, trimmed),
    customInputs: renameRecordKey(state.customInputs, optionId, trimmed),
  };
}

export function toggleSectionEntry(
  state: BuildState,
  entryId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const customEntry = state.customSectionEntries.find((e) => e.id === entryId);
  if (customEntry) {
    return toggleCustomSectionEntry(state, customEntry, groups, franchises);
  }

  if ((state.deletedIds ?? []).includes(entryId)) {
    return { nextState: state, cascadedIds: [] };
  }
  const entry = findSectionEntryById(entryId, state.entryOverrides);
  if (!entry) return { nextState: state, cascadedIds: [] };

  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);

  if (entry.section === 'powers-origin') {
    return selectPowersOrigin(state, entry.id, groups, franchises);
  }

  const listKeyMap: Partial<Record<EntrySectionType, ListKey>> = {
    meta: 'selectedMetaIds',
    character: 'selectedCharacterIds',
    skills: 'selectedSkillIds',
    items: 'selectedItemIds',
    companions: 'selectedCompanionIds',
    missions: 'selectedMissionIds',
  } as const;

  const listKey = listKeyMap[entry.section];
  if (!listKey) return { nextState: state, cascadedIds: [] };
  const currentList = state[listKey];
  const exists = currentList.includes(entryId);

  if (!exists) {
    const check = areRequirementsMet(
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
      state.deletedIds);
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
        [listKey]: [...currentList, entryId],
      },
      cascadedIds: [],
    };
  }

  const nextStatePrePrune: BuildState = {
    ...state,
    [listKey]: currentList.filter((id) => id !== entryId),
  };
  const pruned = pruneInvalidSelections(
    nextStatePrePrune.selectedOptionIds,
    nextStatePrePrune.optionRanks,
    optionIndex,
    activeOrigin,
    nextStatePrePrune.selectedPowerIds,
    collectAllSelectedEntryIds(nextStatePrePrune),
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);

  return {
    nextState: {
      ...nextStatePrePrune,
      ...applyPrunedEntryIds(nextStatePrePrune, pruned.selectedEntryIds),
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
  };
}

export function selectPowersOrigin(
  state: BuildState,
  powersOriginId: string | null,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const nextId =
    state.selectedPowersOriginId === powersOriginId ? null : powersOriginId;
  const nextStatePrePrune: BuildState = {
    ...state,
    selectedPowersOriginId: nextId,
  };
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);

  const pruned = pruneInvalidSelections(
    nextStatePrePrune.selectedOptionIds,
    nextStatePrePrune.optionRanks,
    optionIndex,
    activeOrigin,
    nextStatePrePrune.selectedPowerIds,
    collectAllSelectedEntryIds(nextStatePrePrune),
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);

  return {
    nextState: {
      ...nextStatePrePrune,
      ...applyPrunedEntryIds(nextStatePrePrune, pruned.selectedEntryIds),
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
  };
}

export function updateEntryOverride(
  state: BuildState,
  entryId: string,
  patch: Partial<EntryOverride>,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const prevOverrides = state.entryOverrides ?? {};
  const existing = prevOverrides[entryId] ?? {};
  const now = new Date().toISOString();
  const merged: EntryOverride = {
    ...existing,
    ...patch,
    // Provenance timestamps, persisted through the shared schema so every
    // layer keeps them.
    createdAt: existing.createdAt ?? now,
    updatedAt: now,
  };
  const nextOverrides: Record<string, EntryOverride> = {
    ...prevOverrides,
    [entryId]: merged,
  };
  const shouldSyncDifficultyBudget =
    patch.cpDelta !== undefined &&
    state.selectedDifficultyId === entryId &&
    DIFFICULTY_OPTIONS.some((d) => d.id === entryId);
  const nextStatePrePrune: BuildState = {
    ...state,
    startingBudget: shouldSyncDifficultyBudget
      ? Math.max(0, Math.round(patch.cpDelta!))
      : state.startingBudget,
    entryOverrides: nextOverrides,
  };
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, nextOverrides);
  const activeOrigin = getActiveOrigins(
    { ...state, entryOverrides: nextOverrides },
    franchises
  );

  const pruned = pruneInvalidSelections(
    nextStatePrePrune.selectedOptionIds,
    nextStatePrePrune.optionRanks,
    optionIndex,
    activeOrigin,
    nextStatePrePrune.selectedPowerIds,
    collectAllSelectedEntryIds(nextStatePrePrune),
    nextOverrides,
    nextStatePrePrune.selectedSettingModifierIds,
    nextStatePrePrune.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);

  return {
    nextState: {
      ...nextStatePrePrune,
      ...applyPrunedEntryIds(nextStatePrePrune, pruned.selectedEntryIds),
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
  };
}

export function clearEntryOverride(
  state: BuildState,
  entryId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const prevOverrides = state.entryOverrides ?? {};
  if (!(entryId in prevOverrides)) {
    return { nextState: state, cascadedIds: [] };
  }
  const nextOverrides = { ...prevOverrides };
  delete nextOverrides[entryId];
  const baseDiff =
    state.selectedDifficultyId === entryId
      ? DIFFICULTY_OPTIONS.find((d) => d.id === entryId)
      : undefined;
  const nextStatePrePrune: BuildState = {
    ...state,
    startingBudget: baseDiff ? baseDiff.startingCP : state.startingBudget,
    entryOverrides: nextOverrides,
  };
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, nextOverrides);
  const activeOrigin = getActiveOrigins(
    { ...state, entryOverrides: nextOverrides },
    franchises
  );

  const pruned = pruneInvalidSelections(
    nextStatePrePrune.selectedOptionIds,
    nextStatePrePrune.optionRanks,
    optionIndex,
    activeOrigin,
    nextStatePrePrune.selectedPowerIds,
    collectAllSelectedEntryIds(nextStatePrePrune),
    nextOverrides,
    nextStatePrePrune.selectedSettingModifierIds,
    nextStatePrePrune.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);

  return {
    nextState: {
      ...nextStatePrePrune,
      ...applyPrunedEntryIds(nextStatePrePrune, pruned.selectedEntryIds),
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
  };
}

export function selectDifficulty(
  state: BuildState,
  difficultyId: string
): BuildState {
  const diff = findDifficultyById(difficultyId, state.entryOverrides);
  if (!diff) return state;
  return {
    ...state,
    selectedDifficultyId: diff.id,
    startingBudget: diff.startingCP,
  };
}

export function toggleSettingModifierSelection(
  state: BuildState,
  modifierId: string,
  groups: CyoaGroup[] = [],
  franchises: FranchiseEntry[] = []
): BuildState {
  const exists = state.selectedSettingModifierIds.includes(modifierId);
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);

  if (!exists) {
    const settingIndex = buildSettingIndex(
      applyTombstonesById(SETTING_MODIFIER_OPTIONS, state.deletedIds),
      state.entryOverrides
    );
    const mod = settingIndex.get(modifierId);
    if (mod?.requires && mod.requires.length > 0) {
      const check = areRequirementsMet(
        mod,
        state.selectedOptionIds,
        optionIndex,
        activeOrigin,
        state.selectedPowerIds,
        entryIds,
        state.entryOverrides,
        state.selectedSettingModifierIds,
        state.selectedScenarioId,
        state.customSectionEntries,
        state.deletedIds);
      if (!check.met) return state;
    }
    const nextSettingIds = [...state.selectedSettingModifierIds, modifierId];
    const prunedAfterAdd = pruneInvalidSelections(
      state.selectedOptionIds,
      state.optionRanks,
      optionIndex,
      activeOrigin,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      nextSettingIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds
    );
    return {
      ...state,
      ...applyPrunedEntryIds(state, prunedAfterAdd.selectedEntryIds),
      selectedSettingModifierIds: prunedAfterAdd.selectedSettingModifierIds,
      selectedOptionIds: prunedAfterAdd.selectedOptionIds,
      selectedPowerIds: prunedAfterAdd.selectedPowerIds,
      selectedScenarioId: prunedAfterAdd.selectedScenarioId,
      optionRanks: prunedAfterAdd.optionRanks,
    };
  }

  const nextSettingIds = state.selectedSettingModifierIds.filter((id) => id !== modifierId);
  const pruned = pruneInvalidSelections(
    state.selectedOptionIds,
    state.optionRanks,
    optionIndex,
    activeOrigin,
    state.selectedPowerIds,
    entryIds,
    state.entryOverrides,
    nextSettingIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);
  return {
    ...state,
    ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
    selectedSettingModifierIds: pruned.selectedSettingModifierIds,
    selectedOptionIds: pruned.selectedOptionIds,
    selectedPowerIds: pruned.selectedPowerIds,
    selectedScenarioId: pruned.selectedScenarioId,
    optionRanks: pruned.optionRanks,
  };
}

export function selectScenario(
  state: BuildState,
  scenarioId: string | null,
  groups: CyoaGroup[] = [],
  franchises: FranchiseEntry[] = []
): BuildState {
  const nextId = state.selectedScenarioId === scenarioId ? null : scenarioId;
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);

  if (nextId) {
    const customScenario = state.customSectionEntries.find(
      (e) => e.id === nextId && e.section === 'scenario'
    );
    const scen =
      findScenarioById(nextId, state.entryOverrides) ??
      (customScenario ? applySectionEntryOverride(customScenario, state.entryOverrides) : null);
    if (scen?.requires && scen.requires.length > 0) {
      const check = areRequirementsMet(
        scen,
        state.selectedOptionIds,
        optionIndex,
        activeOrigin,
        state.selectedPowerIds,
        entryIds,
        state.entryOverrides,
        state.selectedSettingModifierIds,
        state.selectedScenarioId,
        state.customSectionEntries,
        state.deletedIds
      );
      if (!check.met) return state;
    }
  }

  const pruned = pruneInvalidSelections(
    state.selectedOptionIds,
    state.optionRanks,
    optionIndex,
    activeOrigin,
    state.selectedPowerIds,
    entryIds,
    state.entryOverrides,
    state.selectedSettingModifierIds,
    nextId,
    state.customSectionEntries,
    state.deletedIds
  );
  return {
    ...state,
    ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
    selectedScenarioId: pruned.selectedScenarioId,
    selectedOptionIds: pruned.selectedOptionIds,
    selectedPowerIds: pruned.selectedPowerIds,
    selectedSettingModifierIds: pruned.selectedSettingModifierIds,
    optionRanks: pruned.optionRanks,
  };
}

export function setOptionRank(
  state: BuildState,
  optionId: string,
  rank: number,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): BuildState {
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const option = optionIndex.get(optionId);
  if (!option) return state;

  if (!Number.isFinite(rank)) return state;
  const maxRank = option.maxRank ?? 1;
  const clamped = Math.max(0, Math.min(maxRank, Math.floor(rank)));
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);

  if (clamped === 0) {
    const withoutId = state.selectedOptionIds.filter((id) => id !== optionId);
    const nextMaxOriginSlots = getMaxOriginSlots({
      selectedOptionIds: withoutId,
      optionRanks: state.optionRanks,
    });
    const trimmedOrigins = trimOriginsToSlots(
      state.selectedOriginId,
      state.selectedExtraOriginIds,
      nextMaxOriginSlots
    );
    const nextActiveOrigins = getActiveOrigins(
      {
        selectedOriginId: trimmedOrigins.selectedOriginId,
        selectedExtraOriginIds: trimmedOrigins.selectedExtraOriginIds,
        entryOverrides: state.entryOverrides,
      },
      franchises
    );
    const pruned = pruneInvalidSelections(
      withoutId,
      state.optionRanks,
      optionIndex,
      nextActiveOrigins,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      state.customSectionEntries,
      state.deletedIds);
    return {
      ...state,
      ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
      selectedOriginId: trimmedOrigins.selectedOriginId,
      selectedExtraOriginIds: trimmedOrigins.selectedExtraOriginIds,
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    };
  }

  const check = areRequirementsMet(
    option,
    state.selectedOptionIds,
    optionIndex,
    activeOrigin,
    state.selectedPowerIds,
    entryIds,
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds);
  if (!check.met) return state;

  const nextSelected = state.selectedOptionIds.includes(optionId)
    ? state.selectedOptionIds
    : [...state.selectedOptionIds, optionId];
  const nextRanks = {
    ...state.optionRanks,
    [optionId]: clamped,
  };
  const nextMaxOriginSlots = getMaxOriginSlots({
    selectedOptionIds: nextSelected,
    optionRanks: nextRanks,
  });
  const trimmedOrigins = trimOriginsToSlots(
    state.selectedOriginId,
    state.selectedExtraOriginIds,
    nextMaxOriginSlots
  );
  const nextActiveOrigins = getActiveOrigins(
    {
      selectedOriginId: trimmedOrigins.selectedOriginId,
      selectedExtraOriginIds: trimmedOrigins.selectedExtraOriginIds,
      entryOverrides: state.entryOverrides,
    },
    franchises
  );
  const pruned =
    trimmedOrigins.removedOriginIds.length > 0
      ? pruneInvalidSelections(
          nextSelected,
          nextRanks,
          optionIndex,
          nextActiveOrigins,
          state.selectedPowerIds,
          entryIds,
          state.entryOverrides,
          state.selectedSettingModifierIds,
          state.selectedScenarioId,
          state.customSectionEntries,
          state.deletedIds
        )
      : null;

  return {
    ...state,
    ...(pruned ? applyPrunedEntryIds(state, pruned.selectedEntryIds) : {}),
    selectedOriginId: trimmedOrigins.selectedOriginId,
    selectedExtraOriginIds: trimmedOrigins.selectedExtraOriginIds,
    selectedOptionIds: pruned ? pruned.selectedOptionIds : nextSelected,
    selectedPowerIds: pruned ? pruned.selectedPowerIds : state.selectedPowerIds,
    selectedSettingModifierIds: pruned
      ? pruned.selectedSettingModifierIds
      : state.selectedSettingModifierIds,
    selectedScenarioId: pruned ? pruned.selectedScenarioId : state.selectedScenarioId,
    optionRanks: pruned ? pruned.optionRanks : nextRanks,
  };
}

export function selectOrigin(
  state: BuildState,
  originId: string | null,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const entryIds = collectAllSelectedEntryIds(state);
  const currentIds = getAllSelectedOriginIds(state);
  const maxSlots = getMaxOriginSlots(state);

  let nextPrimaryId: string | null = state.selectedOriginId;
  let nextExtraIds: string[] = (state.selectedExtraOriginIds ?? []).filter(
    (id) => id !== state.selectedOriginId
  );

  if (originId === null) {
    // Clearing primary origin clears all origins when only one slot is used,
    // or promotes the next extra origin when multi-origin is active.
    const remaining = currentIds.slice(1);
    nextPrimaryId = remaining[0] ?? null;
    nextExtraIds = remaining.slice(1);
  } else if (currentIds.includes(originId)) {
    const remaining = currentIds.filter((id) => id !== originId);
    nextPrimaryId = remaining[0] ?? null;
    nextExtraIds = remaining.slice(1);
  } else {
    const originHit = findOriginById(originId, franchises, state.entryOverrides);
    const candidateOrigin = originHit?.origin ?? null;
    if (candidateOrigin?.requires && candidateOrigin.requires.length > 0) {
      const otherOrigins = getActiveOrigins(state, franchises).filter(
        (o) => o.id !== originId
      );
      const check = areRequirementsMet(
        candidateOrigin,
        state.selectedOptionIds,
        optionIndex,
        otherOrigins,
        state.selectedPowerIds,
        entryIds,
        state.entryOverrides,
        state.selectedSettingModifierIds,
        state.selectedScenarioId,
        state.customSectionEntries,
        state.deletedIds
      );
      if (!check.met) {
        return {
          nextState: state,
          blockedReason: formatBlockedReason(check),
          cascadedIds: [],
        };
      }
    }

    if (maxSlots === 1) {
      nextPrimaryId = originId;
      nextExtraIds = [];
    } else if (!nextPrimaryId) {
      nextPrimaryId = originId;
      nextExtraIds = [];
    } else if (currentIds.length < maxSlots) {
      nextExtraIds = [...nextExtraIds, originId];
    } else {
      return {
        nextState: state,
        blockedReason: `All ${maxSlots} Origin slots are full. Deselect an origin or raise Multiple Origins rank.`,
        cascadedIds: [],
      };
    }
  }

  const nextActiveOrigins = getActiveOrigins(
    {
      selectedOriginId: nextPrimaryId,
      selectedExtraOriginIds: nextExtraIds,
      entryOverrides: state.entryOverrides,
    },
    franchises
  );

  const pruned = pruneInvalidSelections(
    state.selectedOptionIds,
    state.optionRanks,
    optionIndex,
    nextActiveOrigins,
    state.selectedPowerIds,
    entryIds,
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries,
    state.deletedIds
  );

  return {
    nextState: {
      ...state,
      ...applyPrunedEntryIds(state, pruned.selectedEntryIds),
      selectedOriginId: nextPrimaryId,
      selectedExtraOriginIds: nextExtraIds,
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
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

function pruneAfterCustomChange(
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

function resolveCustomGroup(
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
export function moveCustomGroupOption(
  state: BuildState,
  groupId: string,
  optionId: string,
  offset: -1 | 1
): BuildState {
  const target = resolveCustomGroup(state, groupId);
  if (!target) return state;
  const index = target.options.findIndex((o) => o.id === optionId);
  const nextIndex = index + offset;
  if (index === -1 || nextIndex < 0 || nextIndex >= target.options.length) {
    return state;
  }
  const options = [...target.options];
  [options[index], options[nextIndex]] = [options[nextIndex], options[index]];
  return {
    ...state,
    customGroups: state.customGroups.map((g) =>
      g.id === target.id ? { ...g, options } : g
    ),
  };
}

/**
 * Moves a forged section entry one slot up (-1) or down (+1) in the forge's
 * entry list. Returns the state unchanged when the entry is missing or already
 * at the edge.
 */
export function moveCustomSectionEntry(
  state: BuildState,
  entryId: string,
  offset: -1 | 1
): BuildState {
  const index = state.customSectionEntries.findIndex((e) => e.id === entryId);
  const nextIndex = index + offset;
  if (
    index === -1 ||
    nextIndex < 0 ||
    nextIndex >= state.customSectionEntries.length
  ) {
    return state;
  }
  const entries = [...state.customSectionEntries];
  [entries[index], entries[nextIndex]] = [entries[nextIndex], entries[index]];
  return { ...state, customSectionEntries: entries };
}

/**
 * Moves one or more custom compendium options into `targetGroupId` (a standalone
 * custom group or a base group via its `<baseGroupId>-custom` mirror).
 */
export function moveCustomGroupOptionsToGroup(
  state: BuildState,
  optionIds: string[],
  targetGroupId: string,
  baseGroups: CyoaGroup[]
): BuildState {
  if (optionIds.length === 0) return state;
  const moveSet = new Set(optionIds);
  const moved: CyoaOption[] = [];

  const strippedGroups = state.customGroups.map((g) => {
    const remaining: CyoaOption[] = [];
    for (const opt of g.options) {
      if (moveSet.has(opt.id)) {
        moved.push(opt);
      } else {
        remaining.push(opt);
      }
    }
    return remaining.length === g.options.length ? g : { ...g, options: remaining };
  });

  if (moved.length === 0) return state;

  const isStandalone = strippedGroups.some((g) => g.id === targetGroupId);
  if (isStandalone) {
    return {
      ...state,
      customGroups: strippedGroups.map((g) =>
        g.id === targetGroupId ? { ...g, options: [...g.options, ...moved] } : g
      ),
    };
  }

  const mirrorId = `${targetGroupId}-custom`;
  const existingMirror = strippedGroups.find((g) => g.id === mirrorId);
  if (existingMirror) {
    return {
      ...state,
      customGroups: strippedGroups.map((g) =>
        g.id === mirrorId ? { ...g, options: [...g.options, ...moved] } : g
      ),
    };
  }

  const baseGroup = baseGroups.find((g) => g.id === targetGroupId);
  const newMirror: CyoaGroup = {
    id: mirrorId,
    number: baseGroup?.number ?? '32',
    title: baseGroup?.title ?? 'Custom',
    subtitle: 'User-authored additions to this chapter',
    chapter: baseGroup?.chapter ?? 'Fate & Systems',
    options: moved,
    isCustom: true,
  };
  return {
    ...state,
    customGroups: [...strippedGroups, newMirror],
  };
}

/**
 * Moves one or more custom section entries (such as custom powers) into a new
 * category/domain while keeping selections and metadata intact.
 */
export function moveCustomEntriesToCategory(
  state: BuildState,
  entryIds: string[],
  targetCategory: string
): BuildState {
  if (entryIds.length === 0) return state;
  const moveSet = new Set(entryIds);
  let changed = false;
  const nextEntries = state.customSectionEntries.map((entry) => {
    if (!moveSet.has(entry.id) || entry.category === targetCategory) return entry;
    changed = true;
    return { ...entry, category: targetCategory };
  });
  return changed ? { ...state, customSectionEntries: nextEntries } : state;
}

/**
 * Moves one or more custom Compendium options into a Powers domain (or Objects
 * of Power sub-section) while preserving each entry's exact ID, selection
 * state, CP delta, edits/overrides, prerequisites, and attached image.
 */
export function moveCustomOptionsToPowers(
  state: BuildState,
  optionIds: string[],
  targetCategory: string
): BuildState {
  if (optionIds.length === 0) return state;
  const moveSet = new Set(optionIds);
  const moved: CyoaOption[] = [];

  const strippedGroups = state.customGroups.map((g) => {
    const remaining: CyoaOption[] = [];
    for (const opt of g.options) {
      if (moveSet.has(opt.id)) {
        moved.push(opt);
      } else {
        remaining.push(opt);
      }
    }
    return remaining.length === g.options.length ? g : { ...g, options: remaining };
  });

  if (moved.length === 0) return state;

  const movedIds = new Set(moved.map((opt) => opt.id));
  const newPowerEntries: SectionEntryOption[] = moved.map((opt) => ({
    id: opt.id,
    section: 'powers',
    title: opt.title,
    ...(opt.originalTitle ? { originalTitle: opt.originalTitle } : {}),
    universe: opt.universe,
    category: targetCategory,
    categoryLabel: opt.tags[0] ?? 'Custom',
    cpDelta: opt.cpDelta,
    ...(opt.requires && opt.requires.length > 0 ? { requires: [...opt.requires] } : {}),
    ...(opt.grantsTags && opt.grantsTags.length > 0 ? { grantsTags: [...opt.grantsTags] } : {}),
    ...(opt.customInputLabel ? { customInputLabel: opt.customInputLabel } : {}),
    ...(opt.customInputPlaceholder ? { customInputPlaceholder: opt.customInputPlaceholder } : {}),
    description: opt.description,
    isCustom: true,
  }));

  const selectedPowerSet = new Set(state.selectedPowerIds);
  for (const id of state.selectedOptionIds) {
    if (movedIds.has(id)) selectedPowerSet.add(id);
  }

  return {
    ...state,
    customGroups: strippedGroups,
    customSectionEntries: [
      ...state.customSectionEntries.filter((e) => !movedIds.has(e.id)),
      ...newPowerEntries,
    ],
    selectedOptionIds: state.selectedOptionIds.filter((id) => !movedIds.has(id)),
    selectedPowerIds: [...selectedPowerSet],
  };
}

/**
 * Moves one or more custom Powers (or Objects of Power) entries into a
 * Compendium group while preserving each entry's exact ID, selection state,
 * CP delta, edits/overrides, prerequisites, and attached image.
 */
export function moveCustomPowersToCompendiumGroup(
  state: BuildState,
  entryIds: string[],
  targetGroupId: string,
  baseGroups: CyoaGroup[]
): BuildState {
  if (entryIds.length === 0) return state;
  const moveSet = new Set(entryIds);
  const moved: SectionEntryOption[] = [];
  const remainingEntries: SectionEntryOption[] = [];

  for (const entry of state.customSectionEntries) {
    if (moveSet.has(entry.id) && entry.section === 'powers') {
      moved.push(entry);
    } else {
      remainingEntries.push(entry);
    }
  }

  if (moved.length === 0) return state;

  const movedIds = new Set(moved.map((entry) => entry.id));
  const newOptions: CyoaOption[] = moved.map((entry) => ({
    id: entry.id,
    title: entry.title,
    ...(entry.originalTitle ? { originalTitle: entry.originalTitle } : {}),
    universe: entry.universe ?? 'Custom',
    tags: [],
    cpDelta: entry.cpDelta,
    ...(entry.requires && entry.requires.length > 0 ? { requires: [...entry.requires] } : {}),
    ...(entry.grantsTags && entry.grantsTags.length > 0 ? { grantsTags: [...entry.grantsTags] } : {}),
    ...(entry.customInputLabel ? { customInputLabel: entry.customInputLabel } : {}),
    ...(entry.customInputPlaceholder ? { customInputPlaceholder: entry.customInputPlaceholder } : {}),
    description: entry.description,
    isCustom: true,
  }));

  const isStandalone = state.customGroups.some((g) => g.id === targetGroupId);
  let nextGroups: CyoaGroup[];
  if (isStandalone) {
    nextGroups = state.customGroups.map((g) =>
      g.id === targetGroupId
        ? { ...g, options: [...g.options.filter((o) => !movedIds.has(o.id)), ...newOptions] }
        : g
    );
  } else {
    const mirrorId = `${targetGroupId}-custom`;
    const existingMirror = state.customGroups.find((g) => g.id === mirrorId);
    if (existingMirror) {
      nextGroups = state.customGroups.map((g) =>
        g.id === mirrorId
          ? { ...g, options: [...g.options.filter((o) => !movedIds.has(o.id)), ...newOptions] }
          : g
      );
    } else {
      const baseGroup = baseGroups.find((g) => g.id === targetGroupId);
      const newMirror: CyoaGroup = {
        id: mirrorId,
        number: baseGroup?.number ?? '32',
        title: baseGroup?.title ?? 'Custom',
        subtitle: 'User-authored additions to this chapter',
        chapter: baseGroup?.chapter ?? 'Fate & Systems',
        options: newOptions,
        isCustom: true,
      };
      nextGroups = [...state.customGroups, newMirror];
    }
  }

  const selectedOptionSet = new Set(state.selectedOptionIds);
  for (const id of state.selectedPowerIds) {
    if (movedIds.has(id)) selectedOptionSet.add(id);
  }

  return {
    ...state,
    customGroups: nextGroups,
    customSectionEntries: remainingEntries,
    selectedPowerIds: state.selectedPowerIds.filter((id) => !movedIds.has(id)),
    selectedOptionIds: [...selectedOptionSet],
  };
}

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

