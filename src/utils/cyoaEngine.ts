import type {
  BuildMetrics,
  BuildState,
  CyoaGroup,
  CyoaOption,
  CyoaTag,
  DifficultyOption,
  EntryOverride,
  FranchiseEntry,
  FranchiseOrigin,
  PowerOption,
  EntrySectionType,
  ScenarioOption,
  SectionEntryOption,
  SettingModifierOption,
} from '../types/cyoa';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../data/powersAndSetting';
import { DIFFICULTY_OPTIONS, SECTION_ENTRIES } from '../data/sectionsCatalog';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import { matchesNormalizedQuery } from './searchNorm';
import {
  evaluatePrerequisiteList,
  formatBlockedReason,
  hasBooleanOperatorsInString,
} from './prereqLogic';

export interface RequirementCheck {
  met: boolean;
  missing: string[];
  forbidden?: string[];
  summary?: string;
}

export function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

function resolveOverrideId(originalId: string, _overrides?: Record<string, EntryOverride>): string {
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

export function parsePrerequisitesInput(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (hasBooleanOperatorsInString(trimmed)) {
    return [trimmed];
  }
  return trimmed
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseCpInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const costMatch = trimmed.match(/^cost\s*([+-]?\d+)\s*(?:cp)?$/i);
  if (costMatch) {
    const val = Number(costMatch[1]);
    return Number.isFinite(val) ? -Math.abs(Math.round(val)) : null;
  }
  const gainMatch = trimmed.match(/^gain\s*([+-]?\d+)\s*(?:cp)?$/i);
  if (gainMatch) {
    const val = Number(gainMatch[1]);
    return Number.isFinite(val) ? Math.abs(Math.round(val)) : null;
  }
  const cleaned = trimmed.replace(/\s*(?:cp|pts?)\s*$/i, '');
  if (!/^[+-]?\d+$/.test(cleaned)) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? Math.round(parsed) : null;
}

export function parseStartingCpInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s*(?:start\s*cp|cp|pts?)\s*$/i, '');
  if (!/^[+-]?\d+$/.test(cleaned)) return null;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return null;
  return Math.max(0, Math.round(parsed));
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
export function formatRankEditValue(maxRank?: number, rankLabels?: string[]): string {
  const rank = maxRank && maxRank > 1 ? maxRank : 1;
  const labels = (rankLabels ?? []).slice(0, rank);
  return [String(rank), ...labels].join('; ');
}

/**
 * Parses the double-click rank editor format "N; Label; ..." into an override
 * patch. Empty input resets to single-rank; invalid ranks return null.
 */
export function parseRankEditValue(
  value: string
): { maxRank: number; rankLabels: string[] } | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { maxRank: 1, rankLabels: [] };
  }
  const parts = trimmed.split(';').map((part) => part.trim());
  const rank = Number(parts[0]);
  if (!Number.isInteger(rank) || rank < 1 || rank > 20) return null;
  const labels = parts.slice(1).filter((label) => label.length > 0);
  return { maxRank: rank, rankLabels: labels.slice(0, rank) };
}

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

function trimOriginsToSlots(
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
  customEntries: SectionEntryOption[] = []
): {
  selectedOptionIds: string[];
  selectedPowerIds: string[];
  selectedSettingModifierIds: string[];
  selectedScenarioId: string | null;
  optionRanks: Record<string, number>;
  removedIds: string[];
} {
  let currentIds = [...selectedOptionIds];
  let currentPowerIds = [...selectedPowerIds];
  let currentSettingIds = [...selectedSettingModifierIds];
  let currentScenarioId = selectedScenarioId;
  const powerIndex = buildPowerIndex(POWER_OPTIONS, overrides);
  const settingIndex = buildSettingIndex(SETTING_MODIFIER_OPTIONS, overrides);
  const removedIds: string[] = [];

  let changed = true;
  while (changed) {
    changed = false;
    const nextIds: string[] = [];
    for (const id of currentIds) {
      const opt = optionIndex.get(id);
      if (!opt) continue;
      const check = areRequirementsMet(
        opt,
        currentIds,
        optionIndex,
        activeOrigin,
        currentPowerIds,
        selectedEntryIds,
        overrides,
        currentSettingIds,
        currentScenarioId, customEntries);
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
      const pwr = powerIndex.get(id);
      if (!pwr) continue;
      const check = areRequirementsMet(
        pwr,
        currentIds,
        optionIndex,
        activeOrigin,
        currentPowerIds,
        selectedEntryIds,
        overrides,
        currentSettingIds,
        currentScenarioId, customEntries);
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
      const mod = settingIndex.get(id);
      if (!mod) continue;
      const check = areRequirementsMet(
        mod,
        currentIds,
        optionIndex,
        activeOrigin,
        currentPowerIds,
        selectedEntryIds,
        overrides,
        currentSettingIds,
        currentScenarioId, customEntries);
      if (check.met) {
        nextSettingIds.push(id);
      } else {
        removedIds.push(id);
        changed = true;
      }
    }
    currentSettingIds = nextSettingIds;

    if (currentScenarioId) {
      const scen = findScenarioById(currentScenarioId, overrides);
      if (scen) {
        const check = areRequirementsMet(
          scen,
          currentIds,
          optionIndex,
          activeOrigin,
          currentPowerIds,
          selectedEntryIds,
          overrides,
          currentSettingIds,
          currentScenarioId, customEntries);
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
  const allGroups = [...groups, ...state.customGroups];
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
      state.selectedScenarioId, state.customSectionEntries);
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
      state.customSectionEntries
    );

    return {
      nextState: {
        ...state,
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
    state.selectedScenarioId, state.customSectionEntries);

  return {
    nextState: {
      ...state,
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
  const allGroups = [...groups, ...state.customGroups];
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const powerIndex = buildPowerIndex(POWER_OPTIONS, state.entryOverrides);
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
      state.selectedScenarioId, state.customSectionEntries);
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
      state.customSectionEntries
    );
    return {
      nextState: {
        ...state,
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
    state.selectedScenarioId, state.customSectionEntries);

  return {
    nextState: {
      ...state,
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    cascadedIds: pruned.removedIds,
  };
}

type ListKey =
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

function toggleCustomSectionEntry(
  state: BuildState,
  entry: SectionEntryOption,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const allGroups = [...groups, ...state.customGroups];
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
      state.customSectionEntries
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
    state.customSectionEntries
  );

  let current: BuildState = {
    ...nextStatePrePrune,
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
  let changed = true;
  while (changed) {
    changed = false;
    const customIndex = buildSectionEntryIndex(
      current.customSectionEntries,
      current.entryOverrides
    );
    for (const key of customEntryLists) {
      const nextIds: string[] = [];
      for (const id of current[key]) {
        const custom = customIndex.get(id);
        if (!custom) {
          nextIds.push(id);
          continue;
        }
        const check = areRequirementsMet(
          custom,
          current.selectedOptionIds,
          optionIndex,
          activeOrigin,
          current.selectedPowerIds,
          collectAllSelectedEntryIds(current),
          current.entryOverrides,
          current.selectedSettingModifierIds,
          current.selectedScenarioId,
          current.customSectionEntries
        );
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
    selectedScenarioId: state.selectedScenarioId === entryId ? null : state.selectedScenarioId,
    selectedPowersOriginId:
      state.selectedPowersOriginId === entryId ? null : state.selectedPowersOriginId,
    selectedDifficultyId:
      state.selectedDifficultyId === entryId ? null : state.selectedDifficultyId,
  };
  return pruneAfterCustomChange(preState, groups, franchises);
}

function renameRecordKey<T>(
  record: Record<string, T>,
  from: string,
  to: string
): Record<string, T> {
  if (!(from in record)) return record;
  const next: Record<string, T> = {};
  for (const [key, value] of Object.entries(record)) {
    next[key === from ? to : key] = value;
  }
  return next;
}

export function renameCustomSectionEntry(
  state: BuildState,
  entryId: string,
  newId: string
): BuildState {
  const trimmed = newId.trim();
  if (!trimmed || trimmed === entryId) return state;
  if (state.customSectionEntries.some((e) => e.id === trimmed)) return state;
  const swap = (ids: string[]) => ids.map((id) => (id === entryId ? trimmed : id));
  return {
    ...state,
    customSectionEntries: state.customSectionEntries.map((e) =>
      e.id === entryId ? { ...e, id: trimmed } : e
    ),
    selectedMetaIds: swap(state.selectedMetaIds),
    selectedCharacterIds: swap(state.selectedCharacterIds),
    selectedSkillIds: swap(state.selectedSkillIds),
    selectedItemIds: swap(state.selectedItemIds),
    selectedCompanionIds: swap(state.selectedCompanionIds),
    selectedMissionIds: swap(state.selectedMissionIds),
    selectedPowerIds: swap(state.selectedPowerIds),
    selectedSettingModifierIds: swap(state.selectedSettingModifierIds),
    selectedScenarioId:
      state.selectedScenarioId === entryId ? trimmed : state.selectedScenarioId,
    selectedPowersOriginId:
      state.selectedPowersOriginId === entryId ? trimmed : state.selectedPowersOriginId,
    selectedDifficultyId:
      state.selectedDifficultyId === entryId ? trimmed : state.selectedDifficultyId,
    customInputs: renameRecordKey(state.customInputs, entryId, trimmed),
  };
}

export function renameCustomOption(
  state: BuildState,
  optionId: string,
  newId: string
): BuildState {
  const trimmed = newId.trim();
  if (!trimmed || trimmed === optionId) return state;
  if (state.customGroups.some((g) => g.options.some((o) => o.id === trimmed))) return state;
  return {
    ...state,
    customGroups: state.customGroups.map((g) => ({
      ...g,
      options: g.options.map((o) => (o.id === optionId ? { ...o, id: trimmed } : o)),
    })),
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

  const entry = findSectionEntryById(entryId, state.entryOverrides);
  if (!entry) return { nextState: state, cascadedIds: [] };

  const allGroups = [...groups, ...state.customGroups];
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
      state.selectedScenarioId, state.customSectionEntries);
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
    state.selectedScenarioId, state.customSectionEntries);

  return {
    nextState: {
      ...nextStatePrePrune,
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
  const allGroups = [...groups, ...state.customGroups];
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
    state.selectedScenarioId, state.customSectionEntries);

  return {
    nextState: {
      ...nextStatePrePrune,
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
  const allGroups = [...groups, ...state.customGroups];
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
    nextStatePrePrune.selectedScenarioId, state.customSectionEntries);

  return {
    nextState: {
      ...nextStatePrePrune,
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
  const allGroups = [...groups, ...state.customGroups];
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
    nextStatePrePrune.selectedScenarioId, state.customSectionEntries);

  return {
    nextState: {
      ...nextStatePrePrune,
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
  const allGroups = [...groups, ...state.customGroups];
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);

  if (!exists) {
    const settingIndex = buildSettingIndex(SETTING_MODIFIER_OPTIONS, state.entryOverrides);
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
        state.selectedScenarioId, state.customSectionEntries);
      if (!check.met) return state;
    }
    return {
      ...state,
      selectedSettingModifierIds: [...state.selectedSettingModifierIds, modifierId],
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
    state.selectedScenarioId, state.customSectionEntries);
  return {
    ...state,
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
  if (nextId) {
    const scen = findScenarioById(nextId, state.entryOverrides);
    if (scen?.requires && scen.requires.length > 0) {
      const allGroups = [...groups, ...state.customGroups];
      const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
      const activeOrigin = getActiveOrigins(state, franchises);
      const check = areRequirementsMet(
        scen,
        state.selectedOptionIds,
        optionIndex,
        activeOrigin,
        state.selectedPowerIds,
        collectAllSelectedEntryIds(state),
        state.entryOverrides,
        state.selectedSettingModifierIds,
        state.selectedScenarioId, state.customSectionEntries);
      if (!check.met) return state;
    }
  }
  return {
    ...state,
    selectedScenarioId: nextId,
  };
}

export function setOptionRank(
  state: BuildState,
  optionId: string,
  rank: number,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): BuildState {
  const allGroups = [...groups, ...state.customGroups];
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const option = optionIndex.get(optionId);
  if (!option) return state;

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
      state.selectedScenarioId, state.customSectionEntries);
    return {
      ...state,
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
    state.selectedScenarioId, state.customSectionEntries);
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
          state.customSectionEntries
        )
      : null;

  return {
    ...state,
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
  const allGroups = [...groups, ...state.customGroups];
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
        state.customSectionEntries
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
    state.customSectionEntries
  );

  return {
    nextState: {
      ...state,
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

export function calculateBuildMetrics(
  state: BuildState,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): BuildMetrics {
  const allGroups = [...groups, ...state.customGroups];
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const powerIndex = buildPowerIndex(POWER_OPTIONS, state.entryOverrides);
  const settingIndex = buildSettingIndex(SETTING_MODIFIER_OPTIONS, state.entryOverrides);
  const entryIndex = buildSectionEntryIndex(
    [...SECTION_ENTRIES, ...state.customSectionEntries],
    state.entryOverrides
  );

  const difficulty = findDifficultyById(state.selectedDifficultyId, state.entryOverrides);
  const drawbackMultiplier = difficulty?.drawbackMultiplier ?? 1.0;
  const scenarioMultiplier = difficulty?.scenarioMultiplier ?? 1.0;

  const activeOriginHits = getActiveOriginHits(state, franchises);
  const originDelta = activeOriginHits.reduce((sum, hit) => sum + hit.origin.cpDelta, 0);

  const scenario = findScenarioById(state.selectedScenarioId, state.entryOverrides);
  let rawScenarioDelta = scenario?.cpDelta ?? 0;
  if (!scenario && state.selectedScenarioId) {
    const customScenario = state.customSectionEntries.find(
      (e) => e.id === state.selectedScenarioId && e.section === 'scenario'
    );
    if (customScenario) rawScenarioDelta = customScenario.cpDelta;
  }
  const scenarioDelta =
    rawScenarioDelta > 0
      ? Math.round(rawScenarioDelta * scenarioMultiplier)
      : rawScenarioDelta;

  let spentCP = 0;
  let gainedCP = 0;
  let perkCount = 0;
  let drawbackCount = 0;

  const tallyDelta = (delta: number, countAsOption: boolean, gainMult = 1.0) => {
    if (delta < 0) {
      spentCP += Math.abs(delta);
      if (countAsOption) perkCount += 1;
    } else if (delta > 0) {
      gainedCP += Math.round(delta * gainMult);
      if (countAsOption) drawbackCount += 1;
    } else if (countAsOption) {
      perkCount += 1;
    }
  };

  for (const hit of activeOriginHits) {
    tallyDelta(hit.origin.cpDelta, false, 1.0);
  }
  tallyDelta(scenarioDelta, false, 1.0);

  for (const id of state.selectedOptionIds) {
    const opt = optionIndex.get(id);
    if (!opt) continue;
    const rank = opt.maxRank && opt.maxRank > 1 ? state.optionRanks[id] ?? 1 : 1;
    tallyDelta(opt.cpDelta * rank, true, drawbackMultiplier);
  }

  for (const id of state.selectedPowerIds) {
    const pwr = powerIndex.get(id);
    if (!pwr) continue;
    tallyDelta(pwr.cpDelta, true, drawbackMultiplier);
  }

  for (const id of state.selectedSettingModifierIds) {
    const mod = settingIndex.get(id);
    if (!mod) continue;
    tallyDelta(mod.cpDelta, true, drawbackMultiplier);
  }

  const allEntryIds = collectAllSelectedEntryIds(state);
  for (const id of allEntryIds) {
    const entry = entryIndex.get(id);
    if (!entry) continue;
    const mult =
      entry.section === 'powers-origin'
        ? 1.0
        : entry.section === 'scenario' && entry.cpDelta > 0
        ? scenarioMultiplier
        : drawbackMultiplier;
    tallyDelta(entry.cpDelta, true, mult);
  }

  for (const id of state.selectedPowerIds) {
    if (powerIndex.has(id)) continue;
    const customPower = state.customSectionEntries.find(
      (e) => e.id === id && e.section === 'powers'
    );
    if (!customPower) continue;
    tallyDelta(customPower.cpDelta, true, drawbackMultiplier);
  }

  for (const id of state.selectedSettingModifierIds) {
    if (settingIndex.has(id)) continue;
    const customSetting = state.customSectionEntries.find(
      (e) => e.id === id && e.section === 'setting'
    );
    if (!customSetting) continue;
    tallyDelta(customSetting.cpDelta, true, drawbackMultiplier);
  }

  const remainingCP = state.startingBudget + gainedCP - spentCP;
  const selectedCount =
    state.selectedOptionIds.length +
    state.selectedPowerIds.length +
    state.selectedSettingModifierIds.length +
    allEntryIds.length;

  return {
    startingBudget: state.startingBudget,
    drawbackMultiplier,
    scenarioMultiplier,
    originDelta,
    scenarioDelta,
    spentCP,
    gainedCP,
    remainingCP,
    selectedCount,
    perkCount,
    drawbackCount,
  };
}

export interface CompendiumFilters {
  searchQuery: string;
  selectedTag: CyoaTag | 'All';
  selectionFilter: 'all' | 'selected' | 'unlocked' | 'locked';
  chapterFilter: CyoaGroup['chapter'] | 'All';
  polarityFilter: 'all' | 'perks' | 'drawbacks' | 'drawbacks-meta';
}

export function filterGroups(
  groups: CyoaGroup[],
  state: BuildState,
  franchises: FranchiseEntry[],
  filters: CompendiumFilters
): CyoaGroup[] {
  const effectiveGroups = applyOverridesToGroups(groups, state.entryOverrides);
  const optionIndex = buildOptionIndex(effectiveGroups, state.entryOverrides);
  const activeOrigin = getActiveOrigins(state, franchises);
  const entryIds = collectAllSelectedEntryIds(state);
  const query = filters.searchQuery;

  return effectiveGroups
    .filter((g) => {
      if (filters.polarityFilter === 'drawbacks-meta') {
        return g.chapter === 'Drawbacks Meta';
      }
      if (filters.chapterFilter !== 'All' && g.chapter !== filters.chapterFilter) {
        return false;
      }
      return true;
    })
    .map((group) => {
      const filteredOptions = group.options.filter((opt) => {
        if (filters.polarityFilter === 'perks' && opt.cpDelta >= 0) {
          return false;
        }
        if (filters.polarityFilter === 'drawbacks' && opt.cpDelta <= 0) {
          return false;
        }
        if (filters.selectedTag !== 'All' && !opt.tags.includes(filters.selectedTag)) {
          return false;
        }
        const isSelected = state.selectedOptionIds.includes(opt.id);
        if (filters.selectionFilter === 'selected' && !isSelected) {
          return false;
        }
        if (filters.selectionFilter === 'unlocked' || filters.selectionFilter === 'locked') {
          const check = areRequirementsMet(
            opt,
            state.selectedOptionIds,
            optionIndex,
            activeOrigin,
            state.selectedPowerIds,
            entryIds,
            state.entryOverrides,
            state.selectedSettingModifierIds,
            state.selectedScenarioId, state.customSectionEntries);
          if (filters.selectionFilter === 'unlocked' && !check.met) return false;
          if (filters.selectionFilter === 'locked' && check.met) return false;
        }
        if (query.trim()) {
          // Accent-folded, punctuation-insensitive matching (see searchNorm.ts).
          const matches = matchesNormalizedQuery(query, [
            opt.title,
            opt.universe,
            opt.description,
            group.title,
            ...opt.tags,
            ...(opt.requires ?? []),
          ]);
          if (!matches) return false;
        }
        return true;
      });
      return { ...group, options: filteredOptions };
    })
    .filter(
      (group) =>
        group.options.length > 0 ||
        (group.isCustom === true &&
          !query.trim() &&
          filters.selectedTag === 'All' &&
          filters.selectionFilter === 'all')
    );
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
  const allGroups = [...groups, ...state.customGroups];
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
    state.selectedScenarioId, state.customSectionEntries);
  const nextState: BuildState = {
    ...state,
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

export function formatCpDelta(cpDelta: number): string {
  if (cpDelta < 0) return `Cost ${Math.abs(cpDelta)} CP`;
  if (cpDelta > 0) return `Gain +${cpDelta} CP`;
  return '0 CP';
}

export function exportBuildMarkdown(
  state: BuildState,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): string {
  const allGroups = applyOverridesToGroups(
    [...groups, ...state.customGroups],
    state.entryOverrides
  );
  const powerIndex = buildPowerIndex(POWER_OPTIONS, state.entryOverrides);
  const settingIndex = buildSettingIndex(SETTING_MODIFIER_OPTIONS, state.entryOverrides);
  const entryIndex = buildSectionEntryIndex(
    [...SECTION_ENTRIES, ...state.customSectionEntries],
    state.entryOverrides
  );
  const metrics = calculateBuildMetrics(state, groups, franchises);
  const activeOriginHits = getActiveOriginHits(state, franchises);
  const scenario = findScenarioById(state.selectedScenarioId, state.entryOverrides);
  const customScenario = scenario
    ? null
    : state.customSectionEntries.find(
        (e) => e.id === state.selectedScenarioId && e.section === 'scenario'
      ) ?? null;
  const difficulty = findDifficultyById(state.selectedDifficultyId, state.entryOverrides);
  const customDifficulty = difficulty
    ? null
    : state.customSectionEntries.find(
        (e) => e.id === state.selectedDifficultyId && e.section === 'difficulty'
      ) ?? null;
  const powersOrigin =
    findSectionEntryById(state.selectedPowersOriginId, state.entryOverrides) ??
    state.customSectionEntries.find(
      (e) => e.id === state.selectedPowersOriginId && e.section === 'powers-origin'
    ) ??
    null;

  const lines: string[] = [];
  lines.push(`# ${state.characterName.trim() || 'Unnamed Character'} — Multiverse Codex Build`);
  lines.push('');
  if (difficulty) {
    lines.push(
      `- **Difficulty:** ${difficulty.title} (${difficulty.drawbackMultiplier}× Drawbacks / ${difficulty.scenarioMultiplier}× Scenario)`
    );
  } else if (customDifficulty) {
    lines.push(`- **Difficulty:** ${customDifficulty.title} (custom)`);
  }
  lines.push(`- **Starting Budget:** ${metrics.startingBudget} CP`);
  lines.push(`- **Gained from Drawbacks, Scenario & Origin:** +${metrics.gainedCP} CP`);
  lines.push(`- **Spent on Perks, Powers, Skills & Gear:** -${metrics.spentCP} CP`);
  lines.push(`- **Remaining Balance:** ${metrics.remainingCP} CP`);
  lines.push('');

  if (scenario) {
    lines.push(`## Scenario: ${scenario.title} · ${formatCpDelta(metrics.scenarioDelta)}`);
    lines.push(scenario.summary);
    lines.push('');
  } else if (customScenario) {
    lines.push(`## Scenario: ${customScenario.title} · ${formatCpDelta(metrics.scenarioDelta)}`);
    lines.push(customScenario.description);
    lines.push('');
  }

  if (activeOriginHits.length > 0) {
    if (activeOriginHits.length === 1) {
      const originHit = activeOriginHits[0];
      lines.push(
        `## Character Origin: ${originHit.origin.title} (${originHit.franchise.name})`
      );
      lines.push(`${originHit.origin.summary}`);
      lines.push('');
    } else {
      lines.push(`## Character Origins (${activeOriginHits.length})`);
      for (const hit of activeOriginHits) {
        lines.push(
          `- **${hit.origin.title}** (${hit.franchise.name}) · ${formatCpDelta(hit.origin.cpDelta)}`
        );
        lines.push(`  ${hit.origin.summary}`);
      }
      lines.push('');
    }
  } else {
    lines.push('## Character Origin: Unassigned');
    lines.push('');
  }

  if (powersOrigin) {
    lines.push(`## Powers Origin: ${powersOrigin.title} · ${formatCpDelta(powersOrigin.cpDelta)}`);
    lines.push(powersOrigin.description);
    lines.push('');
  }

  const entrySections: { label: string; ids: string[] }[] = [
    { label: 'Meta Rules', ids: state.selectedMetaIds },
    { label: 'Character Traits', ids: state.selectedCharacterIds },
    { label: 'Uploaded Skills', ids: state.selectedSkillIds },
    { label: 'Costume & Items', ids: state.selectedItemIds },
    { label: 'Companions', ids: state.selectedCompanionIds },
    { label: 'Missions', ids: state.selectedMissionIds },
  ];

  for (const sec of entrySections) {
    if (sec.ids.length === 0) continue;
    lines.push(`## ${sec.label}`);
    for (const id of sec.ids) {
      const item = entryIndex.get(id);
      if (!item) continue;
      const customNote = state.customInputs[id]?.trim()
        ? ` — "${state.customInputs[id].trim()}"`
        : '';
      lines.push(`- **${item.title}** · ${formatCpDelta(item.cpDelta)}${customNote}`);
    }
    lines.push('');
  }

  if (state.selectedSettingModifierIds.length > 0) {
    lines.push('## Setting & Franchise Universes');
    for (const id of state.selectedSettingModifierIds) {
      const mod = settingIndex.get(id);
      if (mod) {
        const tagNote = mod.primaryTag ? ` · ${mod.primaryTag}` : '';
        lines.push(`- **${mod.title}** (${mod.category}${tagNote}) · ${formatCpDelta(mod.cpDelta)}`);
        continue;
      }
      const customMod = state.customSectionEntries.find(
        (e) => e.id === id && e.section === 'setting'
      );
      if (customMod) {
        lines.push(
          `- **${customMod.title}** (${customMod.category ?? 'Custom'} · custom) · ${formatCpDelta(customMod.cpDelta)}`
        );
      }
    }
    lines.push('');
  }

  if (state.selectedPowerIds.length > 0) {
    lines.push('## Powers');
    for (const id of state.selectedPowerIds) {
      const pwr = powerIndex.get(id);
      if (pwr) {
        lines.push(`- **${pwr.title}** (${pwr.category}) · ${formatCpDelta(pwr.cpDelta)}`);
        continue;
      }
      const customPower = state.customSectionEntries.find(
        (e) => e.id === id && e.section === 'powers'
      );
      if (customPower) {
        lines.push(
          `- **${customPower.title}** (${customPower.category ?? 'Custom'} · custom) · ${formatCpDelta(customPower.cpDelta)}`
        );
      }
    }
    lines.push('');
  }

  lines.push('## Perks, Drawbacks & Drawbacks Meta');
  if (state.selectedOptionIds.length === 0) {
    lines.push('No perks or drawbacks selected yet.');
  } else {
    for (const group of allGroups) {
      const picked = group.options.filter((o) => state.selectedOptionIds.includes(o.id));
      if (picked.length === 0) continue;
      lines.push(`### ${group.number}. ${group.title}`);
      for (const opt of picked) {
        const rank = opt.maxRank && opt.maxRank > 1 ? state.optionRanks[opt.id] ?? 1 : 1;
        const delta = opt.cpDelta * rank;
        const rankLabel =
          opt.maxRank && opt.maxRank > 1
            ? ` (Rank ${rank}${opt.rankLabels?.[rank - 1] ? ` — ${opt.rankLabels[rank - 1]}` : ''})`
            : '';
        const customNote = state.customInputs[opt.id]?.trim()
          ? ` — Custom choice: "${state.customInputs[opt.id].trim()}"`
          : '';
        lines.push(
          `- **${opt.title}**${rankLabel} (${opt.universe}) · ${formatCpDelta(delta)}${customNote}`
        );
      }
      lines.push('');
    }
  }

  return lines.join('\n').trim();
}
