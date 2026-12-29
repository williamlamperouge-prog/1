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

