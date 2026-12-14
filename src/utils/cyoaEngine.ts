import type {
  BuildMetrics,
  BuildState,
  ContentRating,
  CyoaGroup,
  CyoaOption,
  CyoaTag,
  DifficultyOption,
  EntryOverride,
  FranchiseEntry,
  FranchiseOrigin,
  PowerOption,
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

export interface RequirementCheck {
  met: boolean;
  missing: string[];
}

export function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

export function applyOriginOverride(
  origin: FranchiseOrigin,
  overrides?: Record<string, EntryOverride>
): FranchiseOrigin {
  const ov = overrides?.[origin.id];
  if (!ov) return origin;
  return {
    ...origin,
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
    const all = [...franchise.sfwOrigins, ...franchise.matureOrigins];
    const match = all.find((o) => o.id === originId);
    if (match) {
      return { franchise, origin: applyOriginOverride(match, overrides) };
    }
  }
  return null;
}

export function findScenarioById(
  scenarioId: string | null,
  overrides?: Record<string, EntryOverride>,
  customScenarios: ScenarioOption[] = []
): ScenarioOption | null {
  if (!scenarioId) return null;
  const found =
    SCENARIO_OPTIONS.find((s) => s.id === scenarioId) ??
    customScenarios.find((s) => s.id === scenarioId) ??
    null;
  return found ? applyScenarioOverride(found, overrides) : null;
}

export function findDifficultyById(
  difficultyId: string | null,
  overrides?: Record<string, EntryOverride>,
  customDifficulties: DifficultyOption[] = []
): DifficultyOption | null {
  if (!difficultyId) return null;
  const found =
    DIFFICULTY_OPTIONS.find((d) => d.id === difficultyId) ??
    customDifficulties.find((d) => d.id === difficultyId) ??
    null;
  return found ? applyDifficultyOverride(found, overrides) : null;
}

export function findSectionEntryById(
  entryId: string | null,
  overrides?: Record<string, EntryOverride>,
  customEntries: SectionEntryOption[] = []
): SectionEntryOption | null {
  if (!entryId) return null;
  const found =
    SECTION_ENTRIES.find((e) => e.id === entryId) ??
    customEntries.find((e) => e.id === entryId) ??
    null;
  return found ? applySectionEntryOverride(found, overrides) : null;
}

export interface CustomCatalog {
  sectionEntries: SectionEntryOption[];
  powers: PowerOption[];
  settingModifiers: SettingModifierOption[];
  scenarios: ScenarioOption[];
  difficulties: DifficultyOption[];
}

export const EMPTY_CUSTOM_CATALOG: CustomCatalog = {
  sectionEntries: [],
  powers: [],
  settingModifiers: [],
  scenarios: [],
  difficulties: [],
};

export function buildCustomCatalog(state: BuildState): CustomCatalog {
  return {
    sectionEntries: state.customSectionEntries ?? [],
    powers: state.customPowers ?? [],
    settingModifiers: state.customSettingModifiers ?? [],
    scenarios: state.customScenarios ?? [],
    difficulties: state.customDifficulties ?? [],
  };
}

export function getAllSectionEntries(
  state: Pick<BuildState, 'customSectionEntries'>,
  overrides?: Record<string, EntryOverride>
): SectionEntryOption[] {
  return [...SECTION_ENTRIES, ...(state.customSectionEntries ?? [])].map((e) =>
    applySectionEntryOverride(e, overrides)
  );
}

export function parsePrerequisitesInput(raw: string): string[] {
  return raw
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
    title: ov.title !== undefined ? ov.title : option.title,
    originalTitle: option.originalTitle ?? (ov.title !== undefined ? option.title : undefined),
    universe: ov.universe !== undefined ? ov.universe : option.universe,
    tags: nextTags,
    requires: ov.requires !== undefined ? (ov.requires.length > 0 ? ov.requires : undefined) : option.requires,
    cpDelta: ov.cpDelta !== undefined ? ov.cpDelta : option.cpDelta,
    description: ov.description !== undefined ? ov.description : option.description,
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

export function applyPowerOverride(
  power: PowerOption,
  overrides?: Record<string, EntryOverride>
): PowerOption {
  const ov = overrides?.[power.id];
  if (!ov) return power;
  return {
    ...power,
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
      map.set(option.id, applyOptionOverride(option, overrides));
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
    map.set(p.id, applyPowerOverride(p, overrides));
  }
  return map;
}

export function buildSettingIndex(
  modifiers: SettingModifierOption[] = SETTING_MODIFIER_OPTIONS,
  overrides?: Record<string, EntryOverride>
): Map<string, SettingModifierOption> {
  const map = new Map<string, SettingModifierOption>();
  for (const m of modifiers) {
    map.set(m.id, applySettingOverride(m, overrides));
  }
  return map;
}

export function buildSectionEntryIndex(
  entries: SectionEntryOption[] = SECTION_ENTRIES,
  overrides?: Record<string, EntryOverride>
): Map<string, SectionEntryOption> {
  const map = new Map<string, SectionEntryOption>();
  for (const entry of entries) {
    map.set(entry.id, applySectionEntryOverride(entry, overrides));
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

export function collectGrantedTokens(
  selectedOptionIds: string[],
  optionIndex: Map<string, CyoaOption>,
  activeOrigin: FranchiseOrigin | null,
  selectedPowerIds: string[] = [],
  selectedEntryIds: string[] = [],
  overrides?: Record<string, EntryOverride>,
  selectedSettingModifierIds: string[] = [],
  selectedScenarioId: string | null = null,
  customCatalog: CustomCatalog = EMPTY_CUSTOM_CATALOG
): Set<string> {
  const tokens = new Set<string>();

  if (activeOrigin) {
    const resolvedOrigin = applyOriginOverride(activeOrigin, overrides);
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

  const powerIndex = buildPowerIndex(
    [...POWER_OPTIONS, ...customCatalog.powers],
    overrides
  );
  for (const id of selectedPowerIds) {
    const pwr = powerIndex.get(id);
    if (!pwr) continue;
    tokens.add(normalizeToken(pwr.id));
    tokens.add(normalizeToken(pwr.title));
    if (pwr.originalTitle) {
      tokens.add(normalizeToken(pwr.originalTitle));
    }
  }

  const entryIndex = buildSectionEntryIndex(
    [...SECTION_ENTRIES, ...customCatalog.sectionEntries],
    overrides
  );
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

  const settingIndex = buildSettingIndex(
    [...SETTING_MODIFIER_OPTIONS, ...customCatalog.settingModifiers],
    overrides
  );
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
    const scen = findScenarioById(selectedScenarioId, overrides, customCatalog.scenarios);
    if (scen) {
      tokens.add(normalizeToken(scen.id));
      tokens.add(normalizeToken(scen.title));
      if (scen.originalTitle) {
        tokens.add(normalizeToken(scen.originalTitle));
      }
    }
  }

  return tokens;
}

export function areRequirementsMet(
  option: Pick<CyoaOption, 'requires'>,
  selectedOptionIds: string[],
  optionIndex: Map<string, CyoaOption>,
  activeOrigin: FranchiseOrigin | null,
  selectedPowerIds: string[] = [],
  selectedEntryIds: string[] = [],
  overrides?: Record<string, EntryOverride>,
  selectedSettingModifierIds: string[] = [],
  selectedScenarioId: string | null = null,
  customCatalog: CustomCatalog = EMPTY_CUSTOM_CATALOG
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
    customCatalog
  );
  const missing = reqs.filter((req) => !tokens.has(normalizeToken(req)));
  return {
    met: missing.length === 0,
    missing,
  };
}

export function pruneInvalidSelections(
  selectedOptionIds: string[],
  optionRanks: Record<string, number>,
  optionIndex: Map<string, CyoaOption>,
  activeOrigin: FranchiseOrigin | null,
  selectedPowerIds: string[] = [],
  selectedEntryIds: string[] = [],
  overrides?: Record<string, EntryOverride>,
  selectedSettingModifierIds: string[] = [],
  selectedScenarioId: string | null = null,
  customCatalog: CustomCatalog = EMPTY_CUSTOM_CATALOG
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
  const powerIndex = buildPowerIndex(
    [...POWER_OPTIONS, ...customCatalog.powers],
    overrides
  );
  const settingIndex = buildSettingIndex(
    [...SETTING_MODIFIER_OPTIONS, ...customCatalog.settingModifiers],
    overrides
  );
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
        currentScenarioId,
        customCatalog
      );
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
        currentScenarioId,
        customCatalog
      );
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
        currentScenarioId,
        customCatalog
      );
      if (check.met) {
        nextSettingIds.push(id);
      } else {
        removedIds.push(id);
        changed = true;
      }
    }
    currentSettingIds = nextSettingIds;

    if (currentScenarioId) {
      const scen = findScenarioById(currentScenarioId, overrides, customCatalog.scenarios);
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
          currentScenarioId,
          customCatalog
        );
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

export function pruneSelectedSectionEntries(
  lists: {
    selectedMetaIds: string[];
    selectedCharacterIds: string[];
    selectedSkillIds: string[];
    selectedItemIds: string[];
    selectedCompanionIds: string[];
    selectedMissionIds: string[];
  },
  selectedOptionIds: string[],
  optionIndex: Map<string, CyoaOption>,
  activeOrigin: FranchiseOrigin | null,
  selectedPowerIds: string[],
  overrides: Record<string, EntryOverride> | undefined,
  selectedSettingModifierIds: string[],
  selectedScenarioId: string | null,
  customCatalog: CustomCatalog
): { lists: typeof lists; cascadedIds: string[] } {
  let currentLists = { ...lists };
  const cascadedIds: string[] = [];
  const entryIndex = buildSectionEntryIndex(
    [...SECTION_ENTRIES, ...customCatalog.sectionEntries],
    overrides
  );

  let changed = true;
  while (changed) {
    changed = false;
    const selectedEntryIds = [
      ...currentLists.selectedMetaIds,
      ...currentLists.selectedCharacterIds,
      ...currentLists.selectedSkillIds,
      ...currentLists.selectedItemIds,
      ...currentLists.selectedCompanionIds,
      ...currentLists.selectedMissionIds,
    ];
    for (const key of [
      'selectedMetaIds',
      'selectedCharacterIds',
      'selectedSkillIds',
      'selectedItemIds',
      'selectedCompanionIds',
      'selectedMissionIds',
    ] as const) {
      const nextIds: string[] = [];
      for (const id of currentLists[key]) {
        const entry = entryIndex.get(id);
        if (!entry) {
          nextIds.push(id);
          continue;
        }
        const check = areRequirementsMet(
          entry,
          selectedOptionIds,
          optionIndex,
          activeOrigin,
          selectedPowerIds,
          selectedEntryIds,
          overrides,
          selectedSettingModifierIds,
          selectedScenarioId,
          customCatalog
        );
        if (check.met) {
          nextIds.push(id);
        } else {
          cascadedIds.push(id);
          changed = true;
        }
      }
      currentLists = { ...currentLists, [key]: nextIds };
    }
  }

  return { lists: currentLists, cascadedIds };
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

  const originHit = findOriginById(state.selectedOriginId, franchises, state.entryOverrides);
  const activeOrigin = originHit?.origin ?? null;
  const entryIds = collectAllSelectedEntryIds(state);
  const customCatalog = buildCustomCatalog(state);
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
      customCatalog
    );
    if (!check.met) {
      return {
        nextState: state,
        blockedReason: `Requires ${check.missing.join(', ')}`,
        cascadedIds: [],
      };
    }

    const nextRanks = { ...state.optionRanks };
    if (option.maxRank && option.maxRank > 1) {
      nextRanks[optionId] = nextRanks[optionId] ?? 1;
    }

    return {
      nextState: {
        ...state,
        selectedOptionIds: [...state.selectedOptionIds, optionId],
        optionRanks: nextRanks,
      },
      cascadedIds: [],
    };
  }

  const withoutId = state.selectedOptionIds.filter((id) => id !== optionId);
  const pruned = pruneInvalidSelections(
    withoutId,
    state.optionRanks,
    optionIndex,
    activeOrigin,
    state.selectedPowerIds,
    entryIds,
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId,
    customCatalog
  );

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

export function togglePowerSelection(
  state: BuildState,
  powerId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const allGroups = [...groups, ...state.customGroups];
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const customCatalog = buildCustomCatalog(state);
  const powerIndex = buildPowerIndex([...POWER_OPTIONS, ...customCatalog.powers], state.entryOverrides);
  const power = powerIndex.get(powerId);
  if (!power) {
    return { nextState: state, cascadedIds: [] };
  }

  const originHit = findOriginById(state.selectedOriginId, franchises, state.entryOverrides);
  const activeOrigin = originHit?.origin ?? null;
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
      customCatalog
    );
    if (!check.met) {
      return {
        nextState: state,
        blockedReason: `Requires ${check.missing.join(', ')}`,
        cascadedIds: [],
      };
    }
    return {
      nextState: {
        ...state,
        selectedPowerIds: [...state.selectedPowerIds, powerId],
      },
      cascadedIds: [],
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
    customCatalog
  );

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

export function toggleSectionEntry(
  state: BuildState,
  entryId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const customCatalog = buildCustomCatalog(state);
  const entry = findSectionEntryById(entryId, state.entryOverrides, customCatalog.sectionEntries);
  if (!entry) return { nextState: state, cascadedIds: [] };

  const allGroups = [...groups, ...state.customGroups];
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const originHit = findOriginById(state.selectedOriginId, franchises, state.entryOverrides);
  const activeOrigin = originHit?.origin ?? null;

  if (entry.section === 'powers-origin') {
    return selectPowersOrigin(state, entry.id, groups, franchises);
  }

  const listKeyMap = {
    meta: 'selectedMetaIds',
    character: 'selectedCharacterIds',
    skills: 'selectedSkillIds',
    items: 'selectedItemIds',
    companions: 'selectedCompanionIds',
    missions: 'selectedMissionIds',
  } as const;

  const listKey = listKeyMap[entry.section];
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
      customCatalog
    );
    if (!check.met) {
      return {
        nextState: state,
        blockedReason: `Requires ${check.missing.join(', ')}`,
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
    buildCustomCatalog(state)
  );
  const entryPrune = pruneSelectedSectionEntries(
    {
      selectedMetaIds: nextStatePrePrune.selectedMetaIds,
      selectedCharacterIds: nextStatePrePrune.selectedCharacterIds,
      selectedSkillIds: nextStatePrePrune.selectedSkillIds,
      selectedItemIds: nextStatePrePrune.selectedItemIds,
      selectedCompanionIds: nextStatePrePrune.selectedCompanionIds,
      selectedMissionIds: nextStatePrePrune.selectedMissionIds,
    },
    pruned.selectedOptionIds,
    optionIndex,
    activeOrigin,
    pruned.selectedPowerIds,
    state.entryOverrides,
    pruned.selectedSettingModifierIds,
    pruned.selectedScenarioId,
    customCatalog
  );

  return {
    nextState: {
      ...nextStatePrePrune,
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
      ...entryPrune.lists,
    },
    cascadedIds: [...pruned.removedIds, ...entryPrune.cascadedIds],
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
  const originHit = findOriginById(state.selectedOriginId, franchises, state.entryOverrides);
  const activeOrigin = originHit?.origin ?? null;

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
    buildCustomCatalog(state)
  );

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
  const merged: EntryOverride = {
    ...existing,
    ...patch,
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
  const originHit = findOriginById(state.selectedOriginId, franchises, nextOverrides);
  const activeOrigin = originHit?.origin ?? null;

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
    buildCustomCatalog(state)
  );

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
  const originHit = findOriginById(state.selectedOriginId, franchises, nextOverrides);
  const activeOrigin = originHit?.origin ?? null;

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
    buildCustomCatalog(state)
  );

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
  const diff = findDifficultyById(
    difficultyId,
    state.entryOverrides,
    state.customDifficulties ?? []
  );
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
  const originHit = findOriginById(state.selectedOriginId, franchises, state.entryOverrides);
  const activeOrigin = originHit?.origin ?? null;
  const entryIds = collectAllSelectedEntryIds(state);
  const customCatalog = buildCustomCatalog(state);

  if (!exists) {
    const settingIndex = buildSettingIndex(
      [...SETTING_MODIFIER_OPTIONS, ...customCatalog.settingModifiers],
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
        customCatalog
      );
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
    state.selectedScenarioId,
    customCatalog
  );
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
  const customCatalog = buildCustomCatalog(state);
  if (nextId) {
    const scen = findScenarioById(nextId, state.entryOverrides, customCatalog.scenarios);
    if (scen?.requires && scen.requires.length > 0) {
      const allGroups = [...groups, ...state.customGroups];
      const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
      const originHit = findOriginById(state.selectedOriginId, franchises, state.entryOverrides);
      const check = areRequirementsMet(
        scen,
        state.selectedOptionIds,
        optionIndex,
        originHit?.origin ?? null,
        state.selectedPowerIds,
        collectAllSelectedEntryIds(state),
        state.entryOverrides,
        state.selectedSettingModifierIds,
        state.selectedScenarioId,
        customCatalog
      );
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
  const originHit = findOriginById(state.selectedOriginId, franchises, state.entryOverrides);
  const activeOrigin = originHit?.origin ?? null;
  const entryIds = collectAllSelectedEntryIds(state);

  if (clamped === 0) {
    const withoutId = state.selectedOptionIds.filter((id) => id !== optionId);
    const pruned = pruneInvalidSelections(
      withoutId,
      state.optionRanks,
      optionIndex,
      activeOrigin,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      buildCustomCatalog(state)
    );
    return {
      ...state,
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
    buildCustomCatalog(state)
  );
  if (!check.met) return state;

  const nextSelected = state.selectedOptionIds.includes(optionId)
    ? state.selectedOptionIds
    : [...state.selectedOptionIds, optionId];

  return {
    ...state,
    selectedOptionIds: nextSelected,
    optionRanks: {
      ...state.optionRanks,
      [optionId]: clamped,
    },
  };
}

export function selectOrigin(
  state: BuildState,
  originId: string | null,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; blockedReason?: string; cascadedIds: string[] } {
  const nextOriginId = state.selectedOriginId === originId ? null : originId;
  const originHit = findOriginById(nextOriginId, franchises, state.entryOverrides);
  const activeOrigin = originHit?.origin ?? null;

  const allGroups = [...groups, ...state.customGroups];
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const entryIds = collectAllSelectedEntryIds(state);

  if (activeOrigin?.requires && activeOrigin.requires.length > 0) {
    const check = areRequirementsMet(
      activeOrigin,
      state.selectedOptionIds,
      optionIndex,
      null,
      state.selectedPowerIds,
      entryIds,
      state.entryOverrides,
      state.selectedSettingModifierIds,
      state.selectedScenarioId,
      buildCustomCatalog(state)
    );
    if (!check.met) {
      return {
        nextState: state,
        blockedReason: `Requires ${check.missing.join(', ')}`,
        cascadedIds: [],
      };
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
    state.selectedScenarioId,
    buildCustomCatalog(state)
  );

  return {
    nextState: {
      ...state,
      selectedOriginId: nextOriginId,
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
  const customCatalog = buildCustomCatalog(state);
  const allGroups = [...groups, ...state.customGroups];
  const optionIndex = buildOptionIndex(allGroups, state.entryOverrides);
  const powerIndex = buildPowerIndex(
    [...POWER_OPTIONS, ...customCatalog.powers],
    state.entryOverrides
  );
  const settingIndex = buildSettingIndex(
    [...SETTING_MODIFIER_OPTIONS, ...customCatalog.settingModifiers],
    state.entryOverrides
  );
  const entryIndex = buildSectionEntryIndex(
    [...SECTION_ENTRIES, ...customCatalog.sectionEntries],
    state.entryOverrides
  );

  const difficulty = findDifficultyById(
    state.selectedDifficultyId,
    state.entryOverrides,
    customCatalog.difficulties
  );
  const drawbackMultiplier = difficulty?.drawbackMultiplier ?? 1.0;
  const scenarioMultiplier = difficulty?.scenarioMultiplier ?? 1.0;

  const originHit = findOriginById(state.selectedOriginId, franchises, state.entryOverrides);
  const originDelta = originHit?.origin.cpDelta ?? 0;

  const scenario = findScenarioById(
    state.selectedScenarioId,
    state.entryOverrides,
    customCatalog.scenarios
  );
  const rawScenarioDelta = scenario?.cpDelta ?? 0;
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

  tallyDelta(originDelta, false, 1.0);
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
    const mult = entry.section === 'powers-origin' ? 1.0 : drawbackMultiplier;
    tallyDelta(entry.cpDelta, true, mult);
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
  ratingFilter: 'all' | ContentRating;
  selectionFilter: 'all' | 'selected' | 'unlocked';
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
  const originHit = findOriginById(state.selectedOriginId, franchises, state.entryOverrides);
  const activeOrigin = originHit?.origin ?? null;
  const entryIds = collectAllSelectedEntryIds(state);
  const query = filters.searchQuery.trim().toLowerCase();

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
        if (filters.ratingFilter !== 'all' && opt.rating !== filters.ratingFilter) {
          return false;
        }
        if (filters.selectedTag !== 'All' && !opt.tags.includes(filters.selectedTag)) {
          return false;
        }
        const isSelected = state.selectedOptionIds.includes(opt.id);
        if (filters.selectionFilter === 'selected' && !isSelected) {
          return false;
        }
        if (filters.selectionFilter === 'unlocked') {
          const check = areRequirementsMet(
            opt,
            state.selectedOptionIds,
            optionIndex,
            activeOrigin,
            state.selectedPowerIds,
            entryIds,
            state.entryOverrides,
            state.selectedSettingModifierIds,
            state.selectedScenarioId,
            buildCustomCatalog(state)
          );
          if (!check.met) return false;
        }
        if (query) {
          const haystack = [
            opt.title,
            opt.universe,
            opt.description,
            group.title,
            ...opt.tags,
            ...(opt.requires ?? []),
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      });
      return { ...group, options: filteredOptions };
    })
    .filter((group) => group.options.length > 0);
}

export function pruneOrphanedStateKeys(
  state: BuildState,
  groups: CyoaGroup[]
): BuildState {
  const knownIds = new Set<string>();
  for (const group of groups) {
    for (const opt of group.options) knownIds.add(opt.id);
  }
  for (const pwr of POWER_OPTIONS) knownIds.add(pwr.id);
  for (const mod of SETTING_MODIFIER_OPTIONS) knownIds.add(mod.id);
  for (const entry of SECTION_ENTRIES) knownIds.add(entry.id);
  for (const diff of DIFFICULTY_OPTIONS) knownIds.add(diff.id);
  for (const scen of SCENARIO_OPTIONS) knownIds.add(scen.id);
  for (const entry of state.customSectionEntries ?? []) knownIds.add(entry.id);
  for (const diff of state.customDifficulties ?? []) knownIds.add(diff.id);
  for (const scen of state.customScenarios ?? []) knownIds.add(scen.id);
  for (const pwr of state.customPowers ?? []) knownIds.add(pwr.id);
  for (const mod of state.customSettingModifiers ?? []) knownIds.add(mod.id);
  for (const item of state.fusedItems ?? []) knownIds.add(item.id);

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
    if (knownIds.has(id)) {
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
  const originHit = findOriginById(state.selectedOriginId, franchises, state.entryOverrides);
  const pruned = pruneInvalidSelections(
    state.selectedOptionIds,
    state.optionRanks,
    optionIndex,
    originHit?.origin ?? null,
    state.selectedPowerIds,
    collectAllSelectedEntryIds(state),
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId
  );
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

export function updateCustomGroupOption(
  state: BuildState,
  groupId: string,
  option: CyoaOption,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const target = state.customGroups.find((g) => g.id === groupId);
  const existing = target?.options.find((o) => o.id === option.id);
  if (!target || !existing) {
    return { nextState: state, cascadedIds: [] };
  }
  const mergedOption: CyoaOption =
    option.title !== existing.title
      ? { ...option, originalTitle: existing.originalTitle ?? existing.title }
      : option;
  const nextGroups = state.customGroups.map((g) =>
    g.id === groupId
      ? { ...g, options: g.options.map((o) => (o.id === option.id ? mergedOption : o)) }
      : g
  );
  return pruneAfterCustomChange(
    { ...state, customGroups: nextGroups },
    groups,
    franchises
  );
}

export function deleteCustomGroupOption(
  state: BuildState,
  groupId: string,
  optionId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const target = state.customGroups.find((g) => g.id === groupId);
  if (!target || !target.options.some((o) => o.id === optionId)) {
    return { nextState: state, cascadedIds: [] };
  }
  const nextGroups = state.customGroups.map((g) =>
    g.id === groupId ? { ...g, options: g.options.filter((o) => o.id !== optionId) } : g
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
  const customCatalog = buildCustomCatalog(state);
  const powerIndex = buildPowerIndex(
    [...POWER_OPTIONS, ...customCatalog.powers],
    state.entryOverrides
  );
  const settingIndex = buildSettingIndex(
    [...SETTING_MODIFIER_OPTIONS, ...customCatalog.settingModifiers],
    state.entryOverrides
  );
  const entryIndex = buildSectionEntryIndex(
    [...SECTION_ENTRIES, ...customCatalog.sectionEntries],
    state.entryOverrides
  );
  const metrics = calculateBuildMetrics(state, groups, franchises);
  const originHit = findOriginById(state.selectedOriginId, franchises, state.entryOverrides);
  const scenario = findScenarioById(
    state.selectedScenarioId,
    state.entryOverrides,
    customCatalog.scenarios
  );
  const difficulty = findDifficultyById(
    state.selectedDifficultyId,
    state.entryOverrides,
    customCatalog.difficulties
  );
  const powersOrigin = findSectionEntryById(
    state.selectedPowersOriginId,
    state.entryOverrides,
    customCatalog.sectionEntries
  );

  const lines: string[] = [];
  lines.push(`# ${state.characterName.trim() || 'Unnamed Character'} — Multiverse Codex Build`);
  lines.push('');
  if (difficulty) {
    lines.push(
      `- **Difficulty:** ${difficulty.title} (${difficulty.drawbackMultiplier}× Drawbacks / ${difficulty.scenarioMultiplier}× Scenario)`
    );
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
  }

  if (originHit) {
    lines.push(
      `## Character Origin: ${originHit.origin.title} (${originHit.franchise.name}) [${
        originHit.origin.rating === 'sfw' ? 'SFW' : 'Mature / NSFW'
      }]`
    );
    lines.push(`${originHit.origin.summary}`);
    lines.push('');
  } else {
    lines.push('## Character Origin: Unassigned');
    lines.push('');
  }

  if (powersOrigin) {
    lines.push(`## Powers Origin: ${powersOrigin.title} · ${formatCpDelta(powersOrigin.cpDelta)}`);
    lines.push(powersOrigin.description);
    lines.push('');
  }

  const fusionOptionIndex = buildOptionIndex(
    [...groups, ...state.customGroups],
    state.entryOverrides
  );
  const hybridPicks = state.fusionPicks?.['meta-hybrid'] ?? [];
  if (state.selectedMetaIds.includes('meta-hybrid') && hybridPicks.length > 0) {
    const parentLabels = hybridPicks
      .map((id) => fusionOptionIndex.get(id)?.title)
      .filter(Boolean);
    const fusionName = state.customInputs['meta-hybrid']?.trim();
    lines.push('## Species Fusion (Hybrid)');
    lines.push(
      `- **Fusion parents:** ${parentLabels.join(' + ')}${fusionName ? ` — "${fusionName}"` : ''}`
    );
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
      if (!mod) continue;
      const tagNote = mod.primaryTag ? ` · ${mod.primaryTag}` : '';
      lines.push(`- **${mod.title}** (${mod.category}${tagNote}) · ${formatCpDelta(mod.cpDelta)}`);
    }
    lines.push('');
  }

  if (state.selectedPowerIds.length > 0) {
    lines.push('## Powers');
    for (const id of state.selectedPowerIds) {
      const pwr = powerIndex.get(id);
      if (!pwr) continue;
      lines.push(`- **${pwr.title}** (${pwr.category}) · ${formatCpDelta(pwr.cpDelta)}`);
    }
    lines.push('');
  }

  if ((state.fusedItems ?? []).length > 0) {
    lines.push('## Fused Items (Item Fusion)');
    for (const fused of state.fusedItems) {
      const parents = fused.sourceIds
        .map((id) => entryIndex.get(id)?.title ?? fusionOptionIndex.get(id)?.title ?? id)
        .join(' + ');
      const notes = fused.notes?.trim() ? ` — "${fused.notes.trim()}"` : '';
      lines.push(`- **${fused.name}** (${parents})${notes}`);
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

export type ForgedEntryKind =
  | 'section-entry'
  | 'difficulty'
  | 'scenario'
  | 'power'
  | 'setting';

export type ForgedEntry =
  | { kind: 'section-entry'; entry: SectionEntryOption }
  | { kind: 'difficulty'; entry: DifficultyOption }
  | { kind: 'scenario'; entry: ScenarioOption }
  | { kind: 'power'; entry: PowerOption }
  | { kind: 'setting'; entry: SettingModifierOption };

function forgedListKey(kind: ForgedEntryKind): keyof Pick<
  BuildState,
  'customSectionEntries' | 'customDifficulties' | 'customScenarios' | 'customPowers' | 'customSettingModifiers'
> {
  switch (kind) {
    case 'section-entry':
      return 'customSectionEntries';
    case 'difficulty':
      return 'customDifficulties';
    case 'scenario':
      return 'customScenarios';
    case 'power':
      return 'customPowers';
    case 'setting':
      return 'customSettingModifiers';
  }
}

function forgedEntryId(entry: ForgedEntry): string {
  return entry.entry.id;
}

function collectKnownIds(state: BuildState): Set<string> {
  const known = new Set<string>();
  for (const pwr of POWER_OPTIONS) known.add(pwr.id);
  for (const mod of SETTING_MODIFIER_OPTIONS) known.add(mod.id);
  for (const entry of SECTION_ENTRIES) known.add(entry.id);
  for (const diff of DIFFICULTY_OPTIONS) known.add(diff.id);
  for (const scen of SCENARIO_OPTIONS) known.add(scen.id);
  for (const group of state.customGroups) {
    for (const opt of group.options) known.add(opt.id);
  }
  for (const entry of state.customSectionEntries ?? []) known.add(entry.id);
  for (const diff of state.customDifficulties ?? []) known.add(diff.id);
  for (const scen of state.customScenarios ?? []) known.add(scen.id);
  for (const pwr of state.customPowers ?? []) known.add(pwr.id);
  for (const mod of state.customSettingModifiers ?? []) known.add(mod.id);
  for (const item of state.fusedItems ?? []) known.add(item.id);
  for (const id of Object.keys(state.entryOverrides ?? {})) known.add(id);
  return known;
}

export function addForgedEntry(
  state: BuildState,
  forged: ForgedEntry
): { nextState: BuildState; error?: string } {
  const known = collectKnownIds(state);
  const id = forgedEntryId(forged);
  if (known.has(id)) {
    return { nextState: state, error: `ID "${id}" is already used by another entry.` };
  }

  const listKey = forgedListKey(forged.kind);
  const currentList = state[listKey];
  const normalizedTitle = normalizeToken(forged.entry.title);
  const titleCollision = currentList.some(
    (e) => normalizeToken(e.title) === normalizedTitle
  );
  if (titleCollision) {
    return {
      nextState: state,
      error: `An entry titled "${forged.entry.title}" already exists in that section.`,
    };
  }

  return {
    nextState: {
      ...state,
      [listKey]: [...currentList, forged.entry],
    },
  };
}

export function deleteForgedEntry(
  state: BuildState,
  kind: ForgedEntryKind,
  entryId: string,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): { nextState: BuildState; cascadedIds: string[] } {
  const listKey = forgedListKey(kind);
  const currentList = state[listKey];
  if (!currentList.some((e) => e.id === entryId)) {
    return { nextState: state, cascadedIds: [] };
  }

  const preState: BuildState = {
    ...state,
    [listKey]: currentList.filter((e) => e.id !== entryId),
  };

  let prepared = preState;
  if (kind === 'difficulty' && state.selectedDifficultyId === entryId) {
    prepared = {
      ...preState,
      selectedDifficultyId: 'diff-standard',
      startingBudget:
        DIFFICULTY_OPTIONS.find((d) => d.id === 'diff-standard')?.startingCP ??
        state.startingBudget,
    };
  } else if (kind === 'scenario' && state.selectedScenarioId === entryId) {
    prepared = { ...preState, selectedScenarioId: null };
  } else if (kind === 'power') {
    prepared = {
      ...preState,
      selectedPowerIds: preState.selectedPowerIds.filter((id) => id !== entryId),
    };
  } else if (kind === 'setting') {
    prepared = {
      ...preState,
      selectedSettingModifierIds: preState.selectedSettingModifierIds.filter(
        (id) => id !== entryId
      ),
    };
  } else if (kind === 'section-entry') {
    const section = (currentList as SectionEntryOption[]).find(
      (e) => e.id === entryId
    )?.section;
    const listKeyMap = {
      meta: 'selectedMetaIds',
      character: 'selectedCharacterIds',
      skills: 'selectedSkillIds',
      items: 'selectedItemIds',
      companions: 'selectedCompanionIds',
      missions: 'selectedMissionIds',
    } as const;
    const key = (
      section && section !== 'powers-origin' ? listKeyMap[section] : undefined
    ) as keyof BuildState | undefined;
    if (key) {
      prepared = {
        ...preState,
        [key]: (preState[key] as string[]).filter((id) => id !== entryId),
      };
    }
    if (state.selectedPowersOriginId === entryId) {
      prepared = { ...prepared, selectedPowersOriginId: null };
    }
  }

  const allGroups = [...groups, ...prepared.customGroups];
  const optionIndex = buildOptionIndex(allGroups, prepared.entryOverrides);
  const originHit = findOriginById(
    prepared.selectedOriginId,
    franchises,
    prepared.entryOverrides
  );
  const pruned = pruneInvalidSelections(
    prepared.selectedOptionIds,
    prepared.optionRanks,
    optionIndex,
    originHit?.origin ?? null,
    prepared.selectedPowerIds,
    collectAllSelectedEntryIds(prepared),
    prepared.entryOverrides,
    prepared.selectedSettingModifierIds,
    prepared.selectedScenarioId,
    buildCustomCatalog(prepared)
  );

  const nextState = pruneOrphanedStateKeys(
    {
      ...prepared,
      selectedOptionIds: pruned.selectedOptionIds,
      selectedPowerIds: pruned.selectedPowerIds,
      selectedSettingModifierIds: pruned.selectedSettingModifierIds,
      selectedScenarioId: pruned.selectedScenarioId,
      optionRanks: pruned.optionRanks,
    },
    allGroups
  );

  return { nextState, cascadedIds: pruned.removedIds };
}

export function isCustomEntryId(state: BuildState, entryId: string): boolean {
  return (
    (state.customSectionEntries ?? []).some((e) => e.id === entryId) ||
    (state.customDifficulties ?? []).some((d) => d.id === entryId) ||
    (state.customScenarios ?? []).some((s) => s.id === entryId) ||
    (state.customPowers ?? []).some((p) => p.id === entryId) ||
    (state.customSettingModifiers ?? []).some((m) => m.id === entryId) ||
    state.customGroups.some((g) => g.options.some((o) => o.id === entryId))
  );
}

export interface CatalogListingEntry {
  id: string;
  name: string;
  source: string;
  isCustom: boolean;
}

export function collectCatalogListing(
  state: BuildState,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): CatalogListingEntry[] {
  const listing: CatalogListingEntry[] = [];
  const push = (id: string, name: string, source: string, isCustom: boolean) => {
    listing.push({ id, name, source, isCustom });
  };

  for (const group of groups) {
    for (const opt of group.options) push(opt.id, opt.title, `${group.number}. ${group.title}`, false);
  }
  for (const group of state.customGroups) {
    for (const opt of group.options) push(opt.id, opt.title, `${group.number}. ${group.title} (custom)`, true);
  }
  for (const pwr of POWER_OPTIONS) push(pwr.id, pwr.title, 'Powers', false);
  for (const pwr of state.customPowers ?? []) push(pwr.id, pwr.title, 'Powers (custom)', true);
  for (const mod of SETTING_MODIFIER_OPTIONS) push(mod.id, mod.title, 'Setting Modifiers', false);
  for (const mod of state.customSettingModifiers ?? []) {
    push(mod.id, mod.title, 'Setting Modifiers (custom)', true);
  }
  for (const scen of SCENARIO_OPTIONS) push(scen.id, scen.title, 'Scenarios', false);
  for (const scen of state.customScenarios ?? []) push(scen.id, scen.title, 'Scenarios (custom)', true);
  for (const entry of SECTION_ENTRIES) push(entry.id, entry.title, 'Section Entries', false);
  for (const entry of state.customSectionEntries ?? []) {
    push(entry.id, entry.title, `Section Entries (${entry.section}, custom)`, true);
  }
  for (const diff of DIFFICULTY_OPTIONS) push(diff.id, diff.title, 'Difficulty', false);
  for (const diff of state.customDifficulties ?? []) {
    push(diff.id, diff.title, 'Difficulty (custom)', true);
  }
  for (const franchise of franchises) {
    for (const origin of [...franchise.sfwOrigins, ...franchise.matureOrigins]) {
      push(origin.id, origin.title, `${franchise.name} origin`, false);
    }
  }
  return listing;
}

const CUSTOM_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

function renameInRequires(requires: string[] | undefined, oldId: string, newId: string) {
  if (!requires || requires.length === 0) return requires;
  const oldToken = normalizeToken(oldId);
  let changed = false;
  const next = requires.map((req) => {
    if (normalizeToken(req) === oldToken) {
      changed = true;
      return newId;
    }
    return req;
  });
  return changed ? next : requires;
}

export function renameCustomEntryId(
  state: BuildState,
  oldId: string,
  newIdRaw: string
): { nextState: BuildState; error?: string } {
  const newId = newIdRaw.trim();
  if (!newId || !CUSTOM_ID_PATTERN.test(newId)) {
    return {
      nextState: state,
      error: 'IDs may only contain letters, numbers, dashes, and underscores.',
    };
  }
  if (newId === oldId) {
    return { nextState: state };
  }
  if (!isCustomEntryId(state, oldId)) {
    return { nextState: state, error: 'Only custom (forged) entries can be renamed.' };
  }
  if (collectKnownIds(state).has(newId)) {
    return { nextState: state, error: `ID "${newId}" is already used by another entry.` };
  }

  const remapId = (id: string) => (id === oldId ? newId : id);
  const remapList = (ids: string[]) => ids.map(remapId);
  const remapRecord = <T>(record: Record<string, T>) => {
    const next: Record<string, T> = {};
    for (const [key, value] of Object.entries(record)) {
      next[remapId(key)] = value;
    }
    return next;
  };

  const customSectionEntries = (state.customSectionEntries ?? []).map((e) =>
    e.id === oldId
      ? { ...e, id: newId, requires: renameInRequires(e.requires, oldId, newId) }
      : { ...e, requires: renameInRequires(e.requires, oldId, newId) }
  );
  const customDifficulties = (state.customDifficulties ?? []).map((d) =>
    d.id === oldId
      ? { ...d, id: newId, requires: renameInRequires(d.requires, oldId, newId) }
      : { ...d, requires: renameInRequires(d.requires, oldId, newId) }
  );
  const customScenarios = (state.customScenarios ?? []).map((s) =>
    s.id === oldId
      ? { ...s, id: newId, requires: renameInRequires(s.requires, oldId, newId) }
      : { ...s, requires: renameInRequires(s.requires, oldId, newId) }
  );
  const customPowers = (state.customPowers ?? []).map((p) =>
    p.id === oldId
      ? { ...p, id: newId, requires: renameInRequires(p.requires, oldId, newId) }
      : { ...p, requires: renameInRequires(p.requires, oldId, newId) }
  );
  const customSettingModifiers = (state.customSettingModifiers ?? []).map((m) =>
    m.id === oldId
      ? { ...m, id: newId, requires: renameInRequires(m.requires, oldId, newId) }
      : { ...m, requires: renameInRequires(m.requires, oldId, newId) }
  );
  const customGroups = state.customGroups.map((g) => ({
    ...g,
    options: g.options.map((o) =>
      o.id === oldId
        ? { ...o, id: newId, requires: renameInRequires(o.requires, oldId, newId) }
        : { ...o, requires: renameInRequires(o.requires, oldId, newId) }
    ),
  }));

  const entryOverrides: Record<string, EntryOverride> = {};
  for (const [key, override] of Object.entries(state.entryOverrides ?? {})) {
    entryOverrides[remapId(key)] = {
      ...override,
      requires: renameInRequires(override.requires, oldId, newId),
    };
  }

  const fusionPicks: Record<string, string[]> = {};
  for (const [key, ids] of Object.entries(state.fusionPicks ?? {})) {
    fusionPicks[key] = remapList(ids);
  }

  const nextState: BuildState = {
    ...state,
    customSectionEntries,
    customDifficulties,
    customScenarios,
    customPowers,
    customSettingModifiers,
    customGroups,
    selectedDifficultyId:
      state.selectedDifficultyId === oldId ? newId : state.selectedDifficultyId,
    selectedScenarioId:
      state.selectedScenarioId === oldId ? newId : state.selectedScenarioId,
    selectedPowersOriginId:
      state.selectedPowersOriginId === oldId ? newId : state.selectedPowersOriginId,
    selectedMetaIds: remapList(state.selectedMetaIds),
    selectedCharacterIds: remapList(state.selectedCharacterIds),
    selectedPowerIds: remapList(state.selectedPowerIds),
    selectedSkillIds: remapList(state.selectedSkillIds),
    selectedItemIds: remapList(state.selectedItemIds),
    selectedCompanionIds: remapList(state.selectedCompanionIds),
    selectedMissionIds: remapList(state.selectedMissionIds),
    selectedSettingModifierIds: remapList(state.selectedSettingModifierIds),
    selectedOptionIds: remapList(state.selectedOptionIds),
    optionRanks: remapRecord(state.optionRanks),
    customInputs: remapRecord(state.customInputs),
    entryOverrides,
    fusionPicks,
    fusedItems: (state.fusedItems ?? []).map((item) => ({
      ...item,
      sourceIds: remapList(item.sourceIds),
    })),
  };

  return { nextState };
}

export function setFusionPicks(
  state: BuildState,
  key: string,
  picks: string[]
): BuildState {
  return {
    ...state,
    fusionPicks: {
      ...(state.fusionPicks ?? {}),
      [key]: picks,
    },
  };
}

export function addFusedItem(
  state: BuildState,
  name: string,
  sourceIds: string[],
  notes?: string
): { nextState: BuildState; error?: string } {
  const trimmed = name.trim();
  if (!trimmed) {
    return { nextState: state, error: 'Give the fused item a name.' };
  }
  if (sourceIds.length !== 2) {
    return { nextState: state, error: 'Select exactly two parent items to fuse.' };
  }
  const fusedItem = {
    id: `fused-item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name: trimmed,
    sourceIds,
    notes: notes?.trim() || undefined,
  };
  return {
    nextState: {
      ...state,
      fusedItems: [...(state.fusedItems ?? []), fusedItem],
    },
  };
}

export function removeFusedItem(state: BuildState, fusedItemId: string): BuildState {
  return {
    ...state,
    fusedItems: (state.fusedItems ?? []).filter((item) => item.id !== fusedItemId),
  };
}
