import type {
  BuildState,
  CyoaGroup,
  CyoaOption,
  FranchiseEntry,
  FranchiseOrigin,
  PowerOption,
  SettingModifierOption,
} from '../types/cyoa';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../data/powersAndSetting';
import { SECTION_ENTRIES } from '../data/sectionsCatalog';
import {
  applyOriginOverride,
  applyScenarioOverride,
  buildOptionIndex,
  buildPowerIndex,
  buildSectionEntryIndex,
  buildSettingIndex,
  collectAllSelectedEntryIds,
  collectGrantedTokens,
  collectGrantedTokensFromIndexes,
  combineGroups,
  evaluateRequirementsWithTokens,
  filterGroups,
  getActiveOrigins,
  getAllSelectedOriginIds,
  type CompendiumFilters,
  type GrantedTokenIndexes,
} from './cyoaEngine';
import { applyTombstonesById } from './tombstones';
import { matchesNormalizedQuery } from './searchNorm';
import {
  matchesLockStateFilter,
  type LockStateFilter,
} from '../components/LockStateFilterBar';
import { franchiseOverrideKey, resolveSectionHeader } from './sectionLayout';

export { filterGroups, type CompendiumFilters };

export interface CatalogSelectionContext {
  allGroups: CyoaGroup[];
  optionIndex: Map<string, CyoaOption>;
  activeOrigins: FranchiseOrigin[];
  activeOriginIds: string[];
  entryIds: string[];
  indexes?: GrantedTokenIndexes;
  grantedTokens?: ReadonlySet<string>;
}

export function buildCatalogIndexes(
  groups: CyoaGroup[],
  customGroups: CyoaGroup[],
  customSectionEntries: BuildState['customSectionEntries'],
  entryOverrides: BuildState['entryOverrides'],
  deletedIds?: string[]
): { allGroups: CyoaGroup[]; indexes: GrantedTokenIndexes } {
  const allGroups = combineGroups(groups, customGroups);
  const livePowers = applyTombstonesById(POWER_OPTIONS, deletedIds);
  const liveSettings = applyTombstonesById(SETTING_MODIFIER_OPTIONS, deletedIds);
  const liveEntries = applyTombstonesById(SECTION_ENTRIES, deletedIds);
  const liveScenarios = applyTombstonesById(SCENARIO_OPTIONS, deletedIds);
  const liveCustom = applyTombstonesById(customSectionEntries, deletedIds);
  const scenarioIndex = new Map(
    liveScenarios.map((s) => {
      const applied = applyScenarioOverride(s, entryOverrides);
      return [applied.id, applied] as const;
    })
  );
  return {
    allGroups,
    indexes: {
      optionIndex: buildOptionIndex(allGroups, entryOverrides),
      powerIndex: buildPowerIndex(livePowers, entryOverrides),
      entryIndex: buildSectionEntryIndex(liveEntries, entryOverrides),
      settingIndex: buildSettingIndex(liveSettings, entryOverrides),
      customIndex: buildSectionEntryIndex(liveCustom, entryOverrides),
      scenarioIndex,
    },
  };
}

/**
 * Builds the shared prerequisite & selection lookup context used by
 * Compendium, Powers, Setting, and Origins views so none duplicate this wiring.
 */
export function buildSelectionContext(
  state: BuildState,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): CatalogSelectionContext {
  const { allGroups, indexes } = buildCatalogIndexes(
    groups,
    state.customGroups,
    state.customSectionEntries,
    state.entryOverrides,
    state.deletedIds
  );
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
}

function resolveTokensForCtx(
  state: BuildState,
  ctx: CatalogSelectionContext,
  overrideOrigins?: FranchiseOrigin[]
): ReadonlySet<string> {
  if (!overrideOrigins && ctx.grantedTokens) return ctx.grantedTokens;
  const origins = overrideOrigins ?? ctx.activeOrigins;
  if (ctx.indexes) {
    return collectGrantedTokensFromIndexes(
      ctx.indexes,
      state.selectedOptionIds,
      origins,
      state.selectedPowerIds,
      ctx.entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId
    );
  }
  return collectGrantedTokens(
    state.selectedOptionIds,
    ctx.optionIndex,
    origins,
    state.selectedPowerIds,
    ctx.entryIds,
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    state.customSectionEntries
  );
}

/**
 * Normalized search helper shared across Compendium, Powers, Setting, and Origins.
 */
export function matchesSearchFields(
  query: string,
  fields: (string | undefined | null)[]
): boolean {
  const trimmed = query.trim();
  if (!trimmed) return true;
  return matchesNormalizedQuery(trimmed, fields);
}

export interface FranchiseFilterOptions {
  search: string;
  listedOnly: boolean;
  lockFilter: LockStateFilter;
  state: BuildState;
  ctx: CatalogSelectionContext;
}

export function selectFilteredFranchises(
  franchises: FranchiseEntry[],
  { search, listedOnly, lockFilter, state, ctx }: FranchiseFilterOptions
): FranchiseEntry[] {
  const trimmed = search.trim();
  const hasOriginOnlyFilter = listedOnly || lockFilter !== 'all';
  const activeOriginIdSet = new Set(ctx.activeOriginIds);
  const baseTokens = lockFilter !== 'all' ? resolveTokensForCtx(state, ctx) : null;

  return franchises.filter((franchise) => {
    const visibleOverridden: FranchiseOrigin[] = [];
    for (const rawOrigin of franchise.origins) {
      const origin = applyOriginOverride(rawOrigin, state.entryOverrides);
      if (listedOnly && !origin.isListedArchetype) continue;
      if (lockFilter !== 'all') {
        const isSelected = activeOriginIdSet.has(origin.id);
        // Only recompute tokens without self when this origin is currently selected;
        // otherwise the shared baseTokens set is exact.
        const tokens = isSelected
          ? resolveTokensForCtx(
              state,
              ctx,
              ctx.activeOrigins.filter((o) => o.id !== origin.id)
            )
          : baseTokens!;
        const reqCheck = evaluateRequirementsWithTokens(origin, tokens);
        if (!matchesLockStateFilter(lockFilter, isSelected, reqCheck.met)) continue;
      }
      visibleOverridden.push(origin);
    }

    const header = resolveSectionHeader(state.entryOverrides, franchiseOverrideKey(franchise.id), {
      eyebrow: franchise.genre,
      title: franchise.name,
      subtitle: '',
    });

    if (franchise.origins.length === 0) {
      if (hasOriginOnlyFilter) return false;
      if (!trimmed) return true;
      return matchesSearchFields(trimmed, [header.title, header.eyebrow, franchise.name, franchise.genre]);
    }

    if (visibleOverridden.length === 0) return false;
    if (!trimmed) return true;

    return matchesSearchFields(trimmed, [
      header.title,
      header.eyebrow,
      franchise.name,
      franchise.genre,
      ...visibleOverridden.flatMap((o) => [
        o.title,
        o.originalTitle,
        o.universe,
        o.primaryTag,
        ...(o.requires ?? []),
        o.summary,
      ]),
    ]);
  });
}

export function selectFilteredPowers(
  powers: PowerOption[],
  query: string,
  lockFilter: LockStateFilter,
  state: BuildState,
  ctx: CatalogSelectionContext
): PowerOption[] {
  const trimmed = query.trim();
  const selectedPowerIdSet = lockFilter !== 'all' ? new Set(state.selectedPowerIds) : null;
  const grantedTokens = lockFilter !== 'all' ? resolveTokensForCtx(state, ctx) : null;
  return powers.filter((power) => {
    if (lockFilter !== 'all' && selectedPowerIdSet && grantedTokens) {
      const isSelected = selectedPowerIdSet.has(power.id);
      const reqCheck = evaluateRequirementsWithTokens(power, grantedTokens);
      if (!matchesLockStateFilter(lockFilter, isSelected, reqCheck.met)) return false;
    }
    if (!trimmed) return true;
    return matchesSearchFields(trimmed, [
      power.title,
      power.universe,
      power.category,
      power.primaryTag,
      ...(power.requires ?? []),
      power.description,
    ]);
  });
}

export function selectFilteredSettingModifiers(
  modifiers: SettingModifierOption[],
  query: string,
  lockFilter: LockStateFilter,
  state: BuildState,
  ctx: CatalogSelectionContext
): SettingModifierOption[] {
  const trimmed = query.trim();
  const selectedSettingIdSet =
    lockFilter !== 'all' ? new Set(state.selectedSettingModifierIds) : null;
  const grantedTokens = lockFilter !== 'all' ? resolveTokensForCtx(state, ctx) : null;
  return modifiers.filter((mod) => {
    if (lockFilter !== 'all' && selectedSettingIdSet && grantedTokens) {
      const isSelected = selectedSettingIdSet.has(mod.id);
      const reqCheck = evaluateRequirementsWithTokens(mod, grantedTokens);
      if (!matchesLockStateFilter(lockFilter, isSelected, reqCheck.met)) return false;
    }
    if (!trimmed) return true;
    return matchesSearchFields(trimmed, [
      mod.title,
      mod.universe,
      mod.category,
      mod.primaryTag,
      ...(mod.requires ?? []),
      mod.description,
    ]);
  });
}
