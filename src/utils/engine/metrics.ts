import type {
  BuildMetrics,
  BuildState,
  CyoaGroup,
  FranchiseEntry,
} from '../../types/cyoa';
import { POWER_OPTIONS, SETTING_MODIFIER_OPTIONS } from '../../data/powersAndSetting';
import { SECTION_ENTRIES } from '../../data/sectionsCatalog';
import { applyTombstonesById } from '../tombstones';
import {
  applyOverridesToGroups,
  applyPowerOverride,
  applySectionEntryOverride,
  applySettingOverride,
} from './overrides';
import {
  buildOptionIndex,
  buildPowerIndex,
  buildSectionEntryIndex,
  buildSettingIndex,
  collectAllSelectedEntryIds,
  combineGroups,
  findCustomSectionEntry,
  findDifficultyById,
  findScenarioById,
  getActiveOriginHits,
  getActiveOrigins,
  type GrantedTokenIndexes,
} from './lookups';

export function normalizeRank(raw: number | undefined, maxRank: number | undefined): number {
  if (!maxRank || maxRank <= 1) return 1;
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 1;
  return Math.min(Math.floor(maxRank), Math.max(1, Math.floor(raw)));
}

export function calculateBuildMetrics(
  state: BuildState,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[],
  precomputedIndexes?: Partial<GrantedTokenIndexes>
): BuildMetrics {
  const deadSet = new Set(state.deletedIds ?? []);
  const allGroups = combineGroups(groups, state.customGroups);
  const optionIndex = precomputedIndexes?.optionIndex ?? buildOptionIndex(allGroups, state.entryOverrides);
  const liveCustomEntries = applyTombstonesById(state.customSectionEntries, state.deletedIds);
  const powerIndex =
    precomputedIndexes?.powerIndex ??
    buildPowerIndex(applyTombstonesById(POWER_OPTIONS, state.deletedIds), state.entryOverrides);
  const settingIndex =
    precomputedIndexes?.settingIndex ??
    buildSettingIndex(
      applyTombstonesById(SETTING_MODIFIER_OPTIONS, state.deletedIds),
      state.entryOverrides
    );
  const builtInEntryIndex =
    precomputedIndexes?.entryIndex ??
    buildSectionEntryIndex(
      applyTombstonesById(SECTION_ENTRIES, state.deletedIds),
      state.entryOverrides
    );
  const customIndex =
    precomputedIndexes?.customIndex ??
    buildSectionEntryIndex(liveCustomEntries, state.entryOverrides);
  const entryIndex = new Map(builtInEntryIndex);
  for (const [id, entry] of customIndex.entries()) {
    entryIndex.set(id, entry);
  }
  const customPowerIndex = new Map();
  const customSettingIndex = new Map();
  for (const [id, entry] of customIndex.entries()) {
    if (entry.section === 'powers') customPowerIndex.set(id, entry);
    else if (entry.section === 'setting') customSettingIndex.set(id, entry);
  }

  const validDifficultyId =
    state.selectedDifficultyId && !deadSet.has(state.selectedDifficultyId)
      ? state.selectedDifficultyId
      : null;
  const difficulty = validDifficultyId
    ? findDifficultyById(validDifficultyId, state.entryOverrides)
    : null;
  const rawCustomDifficulty =
    !difficulty && validDifficultyId
      ? liveCustomEntries.find(
          (e) => e.id === validDifficultyId && e.section === 'difficulty'
        ) ?? null
      : null;
  const customDifficulty = rawCustomDifficulty
    ? applySectionEntryOverride(rawCustomDifficulty, state.entryOverrides)
    : null;
  const hasResolvedDifficulty = Boolean(difficulty || customDifficulty);
  const drawbackMultiplier =
    difficulty?.drawbackMultiplier ?? customDifficulty?.drawbackMultiplier ?? 1.0;
  const scenarioMultiplier =
    difficulty?.scenarioMultiplier ?? customDifficulty?.scenarioMultiplier ?? 1.0;

  const activeOriginHits = getActiveOriginHits(state, franchises).filter(
    (hit) => !deadSet.has(hit.origin.id)
  );
  const originDeltas = activeOriginHits.map(
    (hit) => hit.origin.cpDelta * normalizeRank(state.optionRanks[hit.origin.id], hit.origin.maxRank)
  );
  const originDelta = originDeltas.reduce((sum, d) => sum + d, 0);

  const validScenarioId =
    state.selectedScenarioId && !deadSet.has(state.selectedScenarioId)
      ? state.selectedScenarioId
      : null;
  const scenario = validScenarioId
    ? findScenarioById(validScenarioId, state.entryOverrides)
    : null;
  const rawCustomScenario =
    !scenario && validScenarioId
      ? liveCustomEntries.find(
          (e) => e.id === validScenarioId && e.section === 'scenario'
        ) ?? null
      : null;
  const customScenario = rawCustomScenario
    ? applySectionEntryOverride(rawCustomScenario, state.entryOverrides)
    : null;
  const hasResolvedScenario = Boolean(scenario || customScenario);
  const rawScenarioDelta = scenario?.cpDelta ?? customScenario?.cpDelta ?? 0;
  const scenarioDelta =
    rawScenarioDelta > 0
      ? Math.round(rawScenarioDelta * scenarioMultiplier)
      : rawScenarioDelta;

  let spentCP = 0;
  let gainedCP = 0;
  let perkCount = 0;
  let drawbackCount = 0;
  let resolvedCount = 0;

  const tallyDelta = (delta: number, countAsOption: boolean, gainMult = 1.0) => {
    if (countAsOption) resolvedCount += 1;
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

  for (const delta of originDeltas) {
    tallyDelta(delta, false, 1.0);
  }
  tallyDelta(scenarioDelta, false, 1.0);

  for (const id of state.selectedOptionIds) {
    if (deadSet.has(id)) continue;
    const opt = optionIndex.get(id);
    if (!opt) continue;
    const rank = normalizeRank(state.optionRanks[id], opt.maxRank);
    tallyDelta(opt.cpDelta * rank, true, drawbackMultiplier);
  }

  for (const id of state.selectedPowerIds) {
    if (deadSet.has(id)) continue;
    const pwr = powerIndex.get(id) ?? customPowerIndex.get(id);
    if (!pwr) continue;
    tallyDelta(pwr.cpDelta, true, drawbackMultiplier);
  }

  for (const id of state.selectedSettingModifierIds) {
    if (deadSet.has(id)) continue;
    const mod = settingIndex.get(id) ?? customSettingIndex.get(id);
    if (!mod) continue;
    tallyDelta(mod.cpDelta, true, drawbackMultiplier);
  }

  const allEntryIds = collectAllSelectedEntryIds(state);
  for (const id of allEntryIds) {
    if (deadSet.has(id)) continue;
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

  const safeStartingBudget =
    typeof state.startingBudget === 'number' && Number.isFinite(state.startingBudget)
      ? Math.max(0, Math.round(state.startingBudget))
      : 0;
  const remainingCP = safeStartingBudget + gainedCP - spentCP;
  const selectedCount =
    resolvedCount +
    activeOriginHits.length +
    (hasResolvedScenario ? 1 : 0) +
    (hasResolvedDifficulty ? 1 : 0);

  return {
    startingBudget: safeStartingBudget,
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

