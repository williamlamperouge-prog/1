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
import { pruneAfterCustomChange } from './selectionPruning';
import { resolveCustomGroup } from './selectionCustomCrud';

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

