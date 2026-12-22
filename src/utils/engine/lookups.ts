import type {
  BuildState,
  CyoaGroup,
  CyoaOption,
  DifficultyOption,
  EntryOverride,
  FranchiseEntry,
  FranchiseOrigin,
  PowerOption,
  ScenarioOption,
  SectionEntryOption,
  SettingModifierOption,
} from '../../types/cyoa';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../../data/powersAndSetting';
import { DIFFICULTY_OPTIONS, SECTION_ENTRIES } from '../../data/sectionsCatalog';
import { FRANCHISE_ORIGINS } from '../../data/franchiseOrigins';
import { evaluatePrerequisiteList, formatBlockedReason } from '../prereqLogic';
import { normalizeToken, type RequirementCheck } from './formatting';
import {
  applyDifficultyOverride,
  applyOptionOverride,
  applyOriginOverride,
  applyOverridesToGroups,
  applyPowerOverride,
  applyScenarioOverride,
  applySectionEntryOverride,
  applySettingOverride,
  resolveOverrideId,
} from './overrides';

export function findOriginById(
  originId: string | null,
  franchises: FranchiseEntry[],
  overrides?: Record<string, EntryOverride>
): { franchise: FranchiseEntry; origin: FranchiseOrigin } | null {
  if (!originId) return null;
  for (const franchise of franchises) {
    const all = franchise.origins;
    const match = all.find((o) => resolveOverrideId(o.id, overrides) === originId);
    if (match) {
      return { franchise, origin: applyOriginOverride(match, overrides) };
    }
  }
  return null;
}

export function findScenarioById(
  scenarioId: string | null,
  overrides?: Record<string, EntryOverride>
): ScenarioOption | null {
  if (!scenarioId) return null;
  const found =
    SCENARIO_OPTIONS.find((s) => resolveOverrideId(s.id, overrides) === scenarioId) ?? null;
  return found ? applyScenarioOverride(found, overrides) : null;
}

export function findDifficultyById(
  difficultyId: string | null,
  overrides?: Record<string, EntryOverride>
): DifficultyOption | null {
  if (!difficultyId) return null;
  const found =
    DIFFICULTY_OPTIONS.find((d) => resolveOverrideId(d.id, overrides) === difficultyId) ?? null;
  return found ? applyDifficultyOverride(found, overrides) : null;
}

export function findSectionEntryById(
  entryId: string | null,
  overrides?: Record<string, EntryOverride>
): SectionEntryOption | null {
  if (!entryId) return null;
  const found =
    SECTION_ENTRIES.find((e) => resolveOverrideId(e.id, overrides) === entryId) ?? null;
  return found ? applySectionEntryOverride(found, overrides) : null;
}


export function buildOptionIndex(
  groups: CyoaGroup[],
  overrides?: Record<string, EntryOverride>
): Map<string, CyoaOption> {
  const map = new Map<string, CyoaOption>();
  for (const group of groups) {
    for (const option of group.options) {
      const applied = applyOptionOverride(option, overrides);
      map.set(option.id, applied);
      if (applied.id !== option.id) {
        map.set(applied.id, applied);
      }
    }
  }
  return map;
}

export function buildPowerIndex(
  powers: PowerOption[] = POWER_OPTIONS,
  overrides?: Record<string, EntryOverride>
): Map<string, PowerOption> {
  const map = new Map<string, PowerOption>();
  for (const p of powers) {
    const applied = applyPowerOverride(p, overrides);
    map.set(p.id, applied);
    if (applied.id !== p.id) {
      map.set(applied.id, applied);
    }
  }
  return map;
}

export function buildSettingIndex(
  modifiers: SettingModifierOption[] = SETTING_MODIFIER_OPTIONS,
  overrides?: Record<string, EntryOverride>
): Map<string, SettingModifierOption> {
  const map = new Map<string, SettingModifierOption>();
  for (const m of modifiers) {
    const applied = applySettingOverride(m, overrides);
    map.set(m.id, applied);
    if (applied.id !== m.id) {
      map.set(applied.id, applied);
    }
  }
  return map;
}

export function buildSectionEntryIndex(
  entries: SectionEntryOption[] = SECTION_ENTRIES,
  overrides?: Record<string, EntryOverride>
): Map<string, SectionEntryOption> {
  const map = new Map<string, SectionEntryOption>();
  for (const entry of entries) {
    const applied = applySectionEntryOverride(entry, overrides);
    map.set(entry.id, applied);
    if (applied.id !== entry.id) {
      map.set(applied.id, applied);
    }
  }
  return map;
}

export function collectAllSelectedEntryIds(state: BuildState): string[] {
  return [
    ...state.selectedMetaIds,
    ...state.selectedCharacterIds,
    ...(state.selectedPowersOriginId ? [state.selectedPowersOriginId] : []),
    ...state.selectedSkillIds,
    ...state.selectedItemIds,
    ...state.selectedCompanionIds,
    ...state.selectedMissionIds,
  ];
}

/** ID of the Meta Perk granting extra Franchise Origin slots (1 slot per rank). */
export const MULTI_ORIGIN_PERK_ID = 'meta-multiversal-roots';

export function getMaxOriginSlots(
  state: Pick<BuildState, 'selectedOptionIds' | 'optionRanks'>
): number {
  if (!state.selectedOptionIds.includes(MULTI_ORIGIN_PERK_ID)) {
    return 1;
  }
  const rank = state.optionRanks[MULTI_ORIGIN_PERK_ID] ?? 1;
  return 1 + Math.max(1, Math.floor(rank));
}

export function getAllSelectedOriginIds(
  state: Pick<BuildState, 'selectedOriginId' | 'selectedExtraOriginIds'>
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  if (state.selectedOriginId) {
    seen.add(state.selectedOriginId);
    out.push(state.selectedOriginId);
  }
  for (const id of state.selectedExtraOriginIds ?? []) {
    if (typeof id === 'string' && id && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

export function getActiveOriginHits(
  state: Pick<BuildState, 'selectedOriginId' | 'selectedExtraOriginIds' | 'entryOverrides'>,
  franchises: FranchiseEntry[]
): { franchise: FranchiseEntry; origin: FranchiseOrigin }[] {
  const hits: { franchise: FranchiseEntry; origin: FranchiseOrigin }[] = [];
  for (const id of getAllSelectedOriginIds(state)) {
    const hit = findOriginById(id, franchises, state.entryOverrides);
    if (hit) hits.push(hit);
  }
  return hits;
}

export function getActiveOrigins(
  state: Pick<BuildState, 'selectedOriginId' | 'selectedExtraOriginIds' | 'entryOverrides'>,
  franchises: FranchiseEntry[]
): FranchiseOrigin[] {
  return getActiveOriginHits(state, franchises).map((hit) => hit.origin);
}

export function trimOriginsToSlots(
  selectedOriginId: string | null,
  selectedExtraOriginIds: string[] | undefined,
  maxSlots: number
): {
  selectedOriginId: string | null;
  selectedExtraOriginIds: string[];
  removedOriginIds: string[];
} {
  const ordered = getAllSelectedOriginIds({
    selectedOriginId,
    selectedExtraOriginIds,
  });
  const kept = ordered.slice(0, Math.max(1, maxSlots));
  const removedOriginIds = ordered.slice(kept.length);
  return {
    selectedOriginId: kept[0] ?? null,
    selectedExtraOriginIds: kept.slice(1),
    removedOriginIds,
  };
}


export function collectGrantedTokens(
  selectedOptionIds: string[],
  optionIndex: Map<string, CyoaOption>,
  activeOrigin: FranchiseOrigin | FranchiseOrigin[] | null,
  selectedPowerIds: string[] = [],
  selectedEntryIds: string[] = [],
  overrides?: Record<string, EntryOverride>,
  selectedSettingModifierIds: string[] = [],
  selectedScenarioId: string | null = null,
  customEntries: SectionEntryOption[] = []
): Set<string> {
  const tokens = new Set<string>();

  const origins = Array.isArray(activeOrigin)
    ? activeOrigin
    : activeOrigin
    ? [activeOrigin]
    : [];
  for (const origin of origins) {
    const resolvedOrigin = applyOriginOverride(origin, overrides);
    tokens.add(normalizeToken(resolvedOrigin.id));
    tokens.add(normalizeToken(resolvedOrigin.title));
    if (resolvedOrigin.originalTitle) {
      tokens.add(normalizeToken(resolvedOrigin.originalTitle));
    }
    for (const tag of resolvedOrigin.grantsTags ?? []) {
      tokens.add(normalizeToken(tag));
    }
  }

  for (const id of selectedOptionIds) {
    const opt = optionIndex.get(id);
    if (!opt) continue;
    tokens.add(normalizeToken(opt.id));
    tokens.add(normalizeToken(opt.title));
    if (opt.originalTitle) {
      tokens.add(normalizeToken(opt.originalTitle));
    }
    for (const tag of opt.grantsTags ?? []) {
      tokens.add(normalizeToken(tag));
    }
  }

  const powerIndex = buildPowerIndex(POWER_OPTIONS, overrides);
  for (const id of selectedPowerIds) {
    const pwr = powerIndex.get(id);
    if (!pwr) continue;
    tokens.add(normalizeToken(pwr.id));
    tokens.add(normalizeToken(pwr.title));
    if (pwr.originalTitle) {
      tokens.add(normalizeToken(pwr.originalTitle));
    }
  }

  const entryIndex = buildSectionEntryIndex(SECTION_ENTRIES, overrides);
  for (const id of selectedEntryIds) {
    const entry = entryIndex.get(id);
    if (!entry) continue;
    tokens.add(normalizeToken(entry.id));
    tokens.add(normalizeToken(entry.title));
    if (entry.originalTitle) {
      tokens.add(normalizeToken(entry.originalTitle));
    }
    for (const tag of entry.grantsTags ?? []) {
      tokens.add(normalizeToken(tag));
    }
  }

  const settingIndex = buildSettingIndex(SETTING_MODIFIER_OPTIONS, overrides);
  for (const id of selectedSettingModifierIds) {
    const mod = settingIndex.get(id);
    if (!mod) continue;
    tokens.add(normalizeToken(mod.id));
    tokens.add(normalizeToken(mod.title));
    if (mod.originalTitle) {
      tokens.add(normalizeToken(mod.originalTitle));
    }
    if (mod.universe) {
      tokens.add(normalizeToken(mod.universe));
    }
  }

  if (selectedScenarioId) {
    const scen = findScenarioById(selectedScenarioId, overrides);
    if (scen) {
      tokens.add(normalizeToken(scen.id));
      tokens.add(normalizeToken(scen.title));
      if (scen.originalTitle) {
        tokens.add(normalizeToken(scen.originalTitle));
      }
    }
  }

  const customIndex = buildSectionEntryIndex(customEntries, overrides);
  if (customIndex.size > 0) {
    const grantCustom = (id: string) => {
      const entry = customIndex.get(id);
      if (!entry) return;
      tokens.add(normalizeToken(entry.id));
      tokens.add(normalizeToken(entry.title));
      if (entry.originalTitle) {
        tokens.add(normalizeToken(entry.originalTitle));
      }
      if (entry.category) {
        tokens.add(normalizeToken(entry.category));
      }
      for (const tag of entry.grantsTags ?? []) {
        tokens.add(normalizeToken(tag));
      }
    };
    for (const id of selectedOptionIds) {
      if (!optionIndex.has(id)) grantCustom(id);
    }
    for (const id of selectedPowerIds) {
      if (!powerIndex.has(id)) grantCustom(id);
    }
    for (const id of selectedEntryIds) {
      if (!entryIndex.has(id)) grantCustom(id);
    }
    for (const id of selectedSettingModifierIds) {
      if (!settingIndex.has(id)) grantCustom(id);
    }
    if (selectedScenarioId && !findScenarioById(selectedScenarioId, overrides)) {
      grantCustom(selectedScenarioId);
    }
  }

  return tokens;
}

export function areRequirementsMet(
  option: Pick<CyoaOption, 'requires'>,
  selectedOptionIds: string[],
  optionIndex: Map<string, CyoaOption>,
  activeOrigin: FranchiseOrigin | FranchiseOrigin[] | null,
  selectedPowerIds: string[] = [],
  selectedEntryIds: string[] = [],
  overrides?: Record<string, EntryOverride>,
  selectedSettingModifierIds: string[] = [],
  selectedScenarioId: string | null = null,
  customEntries: SectionEntryOption[] = []
): RequirementCheck {
  const reqs = option.requires ?? [];
  if (reqs.length === 0) {
    return { met: true, missing: [] };
  }
  const tokens = collectGrantedTokens(
    selectedOptionIds,
    optionIndex,
    activeOrigin,
    selectedPowerIds,
    selectedEntryIds,
    overrides,
    selectedSettingModifierIds,
    selectedScenarioId,
    customEntries
  );
  const result = evaluatePrerequisiteList(reqs, (req) => tokens.has(normalizeToken(req)));
  return {
    met: result.met,
    missing: result.missing,
    ...(result.forbidden.length > 0 ? { forbidden: result.forbidden } : {}),
    ...(result.summary ? { summary: result.summary } : {}),
  };
}


export type ListKey =
  | 'selectedMetaIds'
  | 'selectedCharacterIds'
  | 'selectedSkillIds'
  | 'selectedItemIds'
  | 'selectedCompanionIds'
  | 'selectedMissionIds'
  | 'selectedPowerIds'
  | 'selectedSettingModifierIds';

export function findCustomSectionEntry(
  state: BuildState,
  entryId: string | null
): SectionEntryOption | null {
  if (!entryId) return null;
  return state.customSectionEntries.find((e) => e.id === entryId) ?? null;
}


export function combineGroups(
  baseGroups: CyoaGroup[],
  customGroups: CyoaGroup[]
): CyoaGroup[] {
  const merged = baseGroups.map((g) => ({ ...g, options: [...g.options] }));
  const byId = new Map(merged.map((g) => [g.id, g]));
  const standalone: CyoaGroup[] = [];
  const mirrorSuffix = '-custom';
  for (const cg of customGroups) {
    const baseGroup = cg.id.endsWith(mirrorSuffix)
      ? byId.get(cg.id.slice(0, -mirrorSuffix.length))
      : undefined;
    if (baseGroup) {
      baseGroup.options.push(...cg.options);
    } else {
      standalone.push(cg);
    }
  }
  return [...merged, ...standalone];
}

/**
 * Resolve a custom group either by its own id or by the mirrored
 * "<baseGroupId>-custom" group that holds forge entries for a base chapter.
 */
