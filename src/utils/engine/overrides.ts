import { CYOA_TAG_VALUES } from '../../data/constants';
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

const VALID_CYOA_TAG_SET: ReadonlySet<string> = new Set(CYOA_TAG_VALUES);

function resolveOriginalTitle(
  baseTitle: string,
  existingOriginalTitle: string | undefined,
  nextTitle: string | undefined
): string | undefined {
  if (nextTitle === undefined) return existingOriginalTitle;
  const effectiveBase = existingOriginalTitle ?? baseTitle;
  if (nextTitle === effectiveBase) return undefined;
  return effectiveBase;
}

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
    originalTitle: resolveOriginalTitle(origin.title, origin.originalTitle, ov.title),
    universe: ov.universe !== undefined ? ov.universe : origin.universe,
    primaryTag: ov.primaryTag !== undefined ? ov.primaryTag : origin.primaryTag,
    requires:
      ov.requires !== undefined
        ? ov.requires.length > 0
          ? ov.requires
          : undefined
        : origin.requires,
    grantsTags:
      ov.grantsTags !== undefined
        ? ov.grantsTags.length > 0
          ? ov.grantsTags
          : undefined
        : origin.grantsTags,
    cpDelta: ov.cpDelta !== undefined ? ov.cpDelta : origin.cpDelta,
    maxRank: ov.maxRank !== undefined ? ov.maxRank : origin.maxRank,
    rankLabels: ov.rankLabels !== undefined ? ov.rankLabels : origin.rankLabels,
    summary: ov.description !== undefined ? ov.description : origin.summary,
  };
}

export function applyDifficultyOverride(
  diff: DifficultyOption,
  overrides?: Record<string, EntryOverride>
): DifficultyOption {
  const ov = overrides?.[diff.id];
  if (!ov) return diff;
  const nextStartingCP =
    ov.cpDelta !== undefined && Number.isFinite(ov.cpDelta)
      ? Math.max(0, Math.round(ov.cpDelta))
      : diff.startingCP;
  return {
    ...diff,
    id: resolveOverrideId(diff.id, overrides),
    title: ov.title !== undefined ? ov.title : diff.title,
    originalTitle: resolveOriginalTitle(diff.title, diff.originalTitle, ov.title),
    universe: ov.universe !== undefined ? ov.universe : diff.universe,
    primaryTag: ov.primaryTag !== undefined ? ov.primaryTag : diff.primaryTag,
    requires:
      ov.requires !== undefined
        ? ov.requires.length > 0
          ? ov.requires
          : undefined
        : diff.requires,
    startingCP: nextStartingCP,
    drawbackMultiplier:
      ov.drawbackMultiplier !== undefined && Number.isFinite(ov.drawbackMultiplier) && ov.drawbackMultiplier >= 0
        ? ov.drawbackMultiplier
        : diff.drawbackMultiplier,
    scenarioMultiplier:
      ov.scenarioMultiplier !== undefined && Number.isFinite(ov.scenarioMultiplier) && ov.scenarioMultiplier >= 0
        ? ov.scenarioMultiplier
        : diff.scenarioMultiplier,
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
  const candidateTag = ov.primaryTag?.trim();
  if (candidateTag && VALID_CYOA_TAG_SET.has(candidateTag)) {
    nextTags[0] = candidateTag as CyoaTag;
  }
  return {
    ...option,
    id: resolveOverrideId(option.id, overrides),
    title: ov.title !== undefined ? ov.title : option.title,
    originalTitle: resolveOriginalTitle(option.title, option.originalTitle, ov.title),
    universe: ov.universe !== undefined ? ov.universe : option.universe,
    tags: nextTags,
    requires: ov.requires !== undefined ? (ov.requires.length > 0 ? ov.requires : undefined) : option.requires,
    grantsTags:
      ov.grantsTags !== undefined
        ? ov.grantsTags.length > 0
          ? ov.grantsTags
          : undefined
        : option.grantsTags,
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
  let anyGroupChanged = false;
  const nextGroups = groups.map((group) => {
    let anyOptionChanged = false;
    const nextOptions = group.options.map((opt) => {
      const overridden = applyOptionOverride(opt, overrides);
      if (overridden !== opt) anyOptionChanged = true;
      return overridden;
    });
    if (!anyOptionChanged) return group;
    anyGroupChanged = true;
    return { ...group, options: nextOptions };
  });
  return anyGroupChanged ? nextGroups : groups;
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
    originalTitle: resolveOriginalTitle(power.title, power.originalTitle, ov.title),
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
    originalTitle: resolveOriginalTitle(entry.title, entry.originalTitle, ov.title),
    universe: ov.universe !== undefined ? ov.universe : entry.universe,
    categoryLabel:
      ov.primaryTag !== undefined && ov.primaryTag.trim()
        ? ov.primaryTag.trim()
        : entry.categoryLabel,
    requires: ov.requires !== undefined ? (ov.requires.length > 0 ? ov.requires : undefined) : entry.requires,
    grantsTags:
      ov.grantsTags !== undefined
        ? ov.grantsTags.length > 0
          ? ov.grantsTags
          : undefined
        : entry.grantsTags,
    maxRank: ov.maxRank !== undefined && Number.isFinite(ov.maxRank) ? Math.max(1, Math.round(ov.maxRank)) : entry.maxRank,
    rankLabels: ov.rankLabels !== undefined ? ov.rankLabels : entry.rankLabels,
    drawbackMultiplier:
      ov.drawbackMultiplier !== undefined && Number.isFinite(ov.drawbackMultiplier) && ov.drawbackMultiplier >= 0
        ? ov.drawbackMultiplier
        : entry.drawbackMultiplier,
    scenarioMultiplier:
      ov.scenarioMultiplier !== undefined && Number.isFinite(ov.scenarioMultiplier) && ov.scenarioMultiplier >= 0
        ? ov.scenarioMultiplier
        : entry.scenarioMultiplier,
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
    originalTitle: resolveOriginalTitle(mod.title, mod.originalTitle, ov.title),
    universe: ov.universe !== undefined ? ov.universe : mod.universe,
    primaryTag: ov.primaryTag !== undefined ? ov.primaryTag : mod.primaryTag,
    requires: ov.requires !== undefined ? (ov.requires.length > 0 ? ov.requires : undefined) : mod.requires,
    grantsTags:
      ov.grantsTags !== undefined
        ? ov.grantsTags.length > 0
          ? ov.grantsTags
          : undefined
        : mod.grantsTags,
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
    originalTitle: resolveOriginalTitle(scenario.title, scenario.originalTitle, ov.title),
    universe: ov.universe !== undefined ? ov.universe : scenario.universe,
    primaryTag: ov.primaryTag !== undefined ? ov.primaryTag : scenario.primaryTag,
    requires: ov.requires !== undefined ? (ov.requires.length > 0 ? ov.requires : undefined) : scenario.requires,
    cpDelta: ov.cpDelta !== undefined ? ov.cpDelta : scenario.cpDelta,
    summary: ov.description !== undefined ? ov.description : scenario.summary,
  };
}

