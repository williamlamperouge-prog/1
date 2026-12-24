import type {
  BuildMetrics,
  BuildState,
  CyoaGroup,
  FranchiseEntry,
} from '../../types/cyoa';
import { POWER_OPTIONS, SETTING_MODIFIER_OPTIONS } from '../../data/powersAndSetting';
import { SECTION_ENTRIES } from '../../data/sectionsCatalog';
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
} from './lookups';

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
    const rawCustomScenario = state.customSectionEntries.find(
      (e) => e.id === state.selectedScenarioId && e.section === 'scenario'
    );
    if (rawCustomScenario) {
      rawScenarioDelta = applySectionEntryOverride(
        rawCustomScenario,
        state.entryOverrides
      ).cpDelta;
    }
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
    const rawCustomPower = state.customSectionEntries.find(
      (e) => e.id === id && e.section === 'powers'
    );
    if (!rawCustomPower) continue;
    const customPower = applySectionEntryOverride(rawCustomPower, state.entryOverrides);
    tallyDelta(customPower.cpDelta, true, drawbackMultiplier);
  }

  for (const id of state.selectedSettingModifierIds) {
    if (settingIndex.has(id)) continue;
    const rawCustomSetting = state.customSectionEntries.find(
      (e) => e.id === id && e.section === 'setting'
    );
    if (!rawCustomSetting) continue;
    const customSetting = applySectionEntryOverride(rawCustomSetting, state.entryOverrides);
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

