import type {
  CyoaGroup,
  CyoaOption,
  CyoaTag,
  DifficultyOption,
  EntryOverride,
  FranchiseOrigin,
  PowerOption,
  ScenarioOption,
  SectionEntryOption,
  SettingModifierOption,
} from '../../types/cyoa';

export function resolveOverrideId(originalId: string, _overrides?: Record<string, EntryOverride>): string {
  // EntryOverride no longer stores a redundant inner id: the override map key
  // is the id, so resolution is the identity function (kept for call sites).
  return originalId;
}

export function applyOriginOverride(
  origin: FranchiseOrigin,
  overrides?: Record<string, EntryOverride>
): FranchiseOrigin {
  const ov = overrides?.[origin.id];
  if (!ov) return origin;
  return {
    ...origin,
    id: resolveOverrideId(origin.id, overrides),
    title: ov.title !== undefined ? ov.title : origin.title,
    originalTitle: origin.originalTitle ?? (ov.title !== undefined ? origin.title : undefined),
    universe: ov.universe !== undefined ? ov.universe : origin.universe,
    primaryTag: ov.primaryTag !== undefined ? ov.primaryTag : origin.primaryTag,
    requires:
      ov.requires !== undefined
        ? ov.requires.length > 0
          ? ov.requires
          : undefined
        : origin.requires,
    cpDelta: ov.cpDelta !== undefined ? ov.cpDelta : origin.cpDelta,
    summary: ov.description !== undefined ? ov.description : origin.summary,
  };
}

export function applyDifficultyOverride(
  diff: DifficultyOption,
  overrides?: Record<string, EntryOverride>
): DifficultyOption {
  const ov = overrides?.[diff.id];
  if (!ov) return diff;
  return {
    ...diff,
    id: resolveOverrideId(diff.id, overrides),
    title: ov.title !== undefined ? ov.title : diff.title,
    originalTitle: diff.originalTitle ?? (ov.title !== undefined ? diff.title : undefined),
    universe: ov.universe !== undefined ? ov.universe : diff.universe,
    primaryTag: ov.primaryTag !== undefined ? ov.primaryTag : diff.primaryTag,
    requires:
      ov.requires !== undefined
        ? ov.requires.length > 0
          ? ov.requires
          : undefined
        : diff.requires,
    startingCP: ov.cpDelta !== undefined ? ov.cpDelta : diff.startingCP,
    summary: ov.description !== undefined ? ov.description : diff.summary,
  };
}


export function applyOptionOverride(
  option: CyoaOption,
  overrides?: Record<string, EntryOverride>
): CyoaOption {
  const ov = overrides?.[option.id];
  if (!ov) return option;
  const nextTags = [...option.tags];
  if (ov.primaryTag !== undefined && ov.primaryTag.trim()) {
    nextTags[0] = ov.primaryTag.trim() as CyoaTag;
  }
  return {
    ...option,
    id: resolveOverrideId(option.id, overrides),
    title: ov.title !== undefined ? ov.title : option.title,
    originalTitle: option.originalTitle ?? (ov.title !== undefined ? option.title : undefined),
    universe: ov.universe !== undefined ? ov.universe : option.universe,
    tags: nextTags,
    requires: ov.requires !== undefined ? (ov.requires.length > 0 ? ov.requires : undefined) : option.requires,
    cpDelta: ov.cpDelta !== undefined ? ov.cpDelta : option.cpDelta,
    description: ov.description !== undefined ? ov.description : option.description,
    maxRank: ov.maxRank !== undefined ? ov.maxRank : option.maxRank,
    rankLabels: ov.rankLabels !== undefined ? ov.rankLabels : option.rankLabels,
  };
}

export function applyOverridesToGroups(
  groups: CyoaGroup[],
  overrides?: Record<string, EntryOverride>
): CyoaGroup[] {
  if (!overrides || Object.keys(overrides).length === 0) return groups;
  return groups.map((group) => ({
    ...group,
    options: group.options.map((opt) => applyOptionOverride(opt, overrides)),
  }));
}

/** Serializes maxRank + rankLabels into the double-click rank editor format "N; Label; ...". */

export function applyIdOverrideToId(
  originalId: string,
  overrides?: Record<string, EntryOverride>
): string {
  return resolveOverrideId(originalId, overrides);
}

export function applyPowerOverride(
  power: PowerOption,
  overrides?: Record<string, EntryOverride>
): PowerOption {
  const ov = overrides?.[power.id];
  if (!ov) return power;
  return {
    ...power,
    id: resolveOverrideId(power.id, overrides),
    title: ov.title !== undefined ? ov.title : power.title,
    originalTitle: power.originalTitle ?? (ov.title !== undefined ? power.title : undefined),
    universe: ov.universe !== undefined ? ov.universe : power.universe,
    primaryTag: ov.primaryTag !== undefined ? ov.primaryTag : power.primaryTag,
    requires: ov.requires !== undefined ? (ov.requires.length > 0 ? ov.requires : undefined) : power.requires,
    cpDelta: ov.cpDelta !== undefined ? ov.cpDelta : power.cpDelta,
    description: ov.description !== undefined ? ov.description : power.description,
  };
}

export function applySectionEntryOverride(
  entry: SectionEntryOption,
  overrides?: Record<string, EntryOverride>
): SectionEntryOption {
  const ov = overrides?.[entry.id];
  if (!ov) return entry;
  return {
    ...entry,
    id: resolveOverrideId(entry.id, overrides),
    title: ov.title !== undefined ? ov.title : entry.title,
    originalTitle: entry.originalTitle ?? (ov.title !== undefined ? entry.title : undefined),
    universe: ov.universe !== undefined ? ov.universe : entry.universe,
    categoryLabel:
      ov.primaryTag !== undefined && ov.primaryTag.trim()
        ? ov.primaryTag.trim()
        : entry.categoryLabel,
    requires: ov.requires !== undefined ? (ov.requires.length > 0 ? ov.requires : undefined) : entry.requires,
    cpDelta: ov.cpDelta !== undefined ? ov.cpDelta : entry.cpDelta,
    description: ov.description !== undefined ? ov.description : entry.description,
  };
}

export function applySettingOverride(
  mod: SettingModifierOption,
  overrides?: Record<string, EntryOverride>
): SettingModifierOption {
  const ov = overrides?.[mod.id];
  if (!ov) return mod;
  return {
    ...mod,
    id: resolveOverrideId(mod.id, overrides),
    title: ov.title !== undefined ? ov.title : mod.title,
    originalTitle: mod.originalTitle ?? (ov.title !== undefined ? mod.title : undefined),
    universe: ov.universe !== undefined ? ov.universe : mod.universe,
    primaryTag: ov.primaryTag !== undefined ? ov.primaryTag : mod.primaryTag,
    requires: ov.requires !== undefined ? (ov.requires.length > 0 ? ov.requires : undefined) : mod.requires,
    cpDelta: ov.cpDelta !== undefined ? ov.cpDelta : mod.cpDelta,
    description: ov.description !== undefined ? ov.description : mod.description,
  };
}

export function applyScenarioOverride(
  scenario: ScenarioOption,
  overrides?: Record<string, EntryOverride>
): ScenarioOption {
  const ov = overrides?.[scenario.id];
  if (!ov) return scenario;
  return {
    ...scenario,
    id: resolveOverrideId(scenario.id, overrides),
    title: ov.title !== undefined ? ov.title : scenario.title,
    originalTitle: scenario.originalTitle ?? (ov.title !== undefined ? scenario.title : undefined),
    universe: ov.universe !== undefined ? ov.universe : scenario.universe,
    primaryTag: ov.primaryTag !== undefined ? ov.primaryTag : scenario.primaryTag,
    requires: ov.requires !== undefined ? (ov.requires.length > 0 ? ov.requires : undefined) : scenario.requires,
    cpDelta: ov.cpDelta !== undefined ? ov.cpDelta : scenario.cpDelta,
    summary: ov.description !== undefined ? ov.description : scenario.summary,
  };
}

