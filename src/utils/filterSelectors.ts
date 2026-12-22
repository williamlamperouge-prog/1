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
  applyOriginOverride,
  areRequirementsMet,
  buildOptionIndex,
  collectAllSelectedEntryIds,
  combineGroups,
  filterGroups,
  getActiveOrigins,
  getAllSelectedOriginIds,
  type CompendiumFilters,
} from './cyoaEngine';
import { matchesNormalizedQuery } from './searchNorm';
import {
  matchesLockStateFilter,
  type LockStateFilter,
} from '../components/LockStateFilterBar';

export { filterGroups, type CompendiumFilters };

export interface CatalogSelectionContext {
  allGroups: CyoaGroup[];
  optionIndex: Map<string, CyoaOption>;
  activeOrigins: FranchiseOrigin[];
  activeOriginIds: string[];
  entryIds: string[];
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
  const allGroups = combineGroups(groups, state.customGroups);
  return {
    allGroups,
    optionIndex: buildOptionIndex(allGroups, state.entryOverrides),
    activeOrigins: getActiveOrigins(state, franchises),
    activeOriginIds: getAllSelectedOriginIds(state),
    entryIds: collectAllSelectedEntryIds(state),
  };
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
  return franchises.filter((franchise) => {
    const visibleOrigins = franchise.origins.filter((rawOrigin) => {
      const origin = applyOriginOverride(rawOrigin, state.entryOverrides);
      if (listedOnly && !origin.isListedArchetype) return false;
      if (lockFilter === 'all') return true;
      const isSelected = ctx.activeOriginIds.includes(origin.id);
      const reqCheck = areRequirementsMet(
        origin,
        state.selectedOptionIds,
        ctx.optionIndex,
        ctx.activeOrigins.filter((o) => o.id !== origin.id),
        state.selectedPowerIds,
        ctx.entryIds,
        state.entryOverrides,
        state.selectedSettingModifierIds,
        state.selectedScenarioId,
        state.customSectionEntries
      );
      return matchesLockStateFilter(lockFilter, isSelected, reqCheck.met);
    });
    if (visibleOrigins.length === 0) return false;
    if (!trimmed) return true;

    const overridden = visibleOrigins.map((o) =>
      applyOriginOverride(o, state.entryOverrides)
    );
    return matchesSearchFields(trimmed, [
      franchise.name,
      franchise.genre,
      ...overridden.flatMap((o) => [
        o.title,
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
  return powers.filter((power) => {
    if (lockFilter !== 'all') {
      const isSelected = state.selectedPowerIds.includes(power.id);
      const reqCheck = areRequirementsMet(
        power,
        state.selectedOptionIds,
        ctx.optionIndex,
        ctx.activeOrigins,
        state.selectedPowerIds,
        ctx.entryIds,
        state.entryOverrides,
        state.selectedSettingModifierIds,
        state.selectedScenarioId,
        state.customSectionEntries
      );
      if (!matchesLockStateFilter(lockFilter, isSelected, reqCheck.met)) return false;
    }
    return matchesSearchFields(query, [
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
  return modifiers.filter((mod) => {
    if (lockFilter !== 'all') {
      const isSelected = state.selectedSettingModifierIds.includes(mod.id);
      const reqCheck = areRequirementsMet(
        mod,
        state.selectedOptionIds,
        ctx.optionIndex,
        ctx.activeOrigins,
        state.selectedPowerIds,
        ctx.entryIds,
        state.entryOverrides,
        state.selectedSettingModifierIds,
        state.selectedScenarioId,
        state.customSectionEntries
      );
      if (!matchesLockStateFilter(lockFilter, isSelected, reqCheck.met)) return false;
    }
    return matchesSearchFields(query, [
      mod.title,
      mod.universe,
      mod.category,
      mod.primaryTag,
      ...(mod.requires ?? []),
      mod.description,
    ]);
  });
}
