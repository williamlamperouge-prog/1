import type {
  BuildState,
  CyoaGroup,
  FranchiseEntry,
} from '../../types/cyoa';
import { POWER_OPTIONS, SETTING_MODIFIER_OPTIONS } from '../../data/powersAndSetting';
import { SECTION_ENTRIES } from '../../data/sectionsCatalog';
import { formatCpDelta } from './formatting';
import {
  applyOverridesToGroups,
  applyPowerOverride,
  applySectionEntryOverride,
  applySettingOverride,
} from './overrides';
import {
  buildPowerIndex,
  buildSectionEntryIndex,
  buildSettingIndex,
  combineGroups,
  findCustomSectionEntry,
  findDifficultyById,
  findScenarioById,
  findSectionEntryById,
  getActiveOriginHits,
  getActiveOrigins,
} from './lookups';
import { calculateBuildMetrics } from './metrics';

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
  const rawCustomScenario = scenario
    ? null
    : state.customSectionEntries.find(
        (e) => e.id === state.selectedScenarioId && e.section === 'scenario'
      ) ?? null;
  const customScenario = rawCustomScenario
    ? applySectionEntryOverride(rawCustomScenario, state.entryOverrides)
    : null;
  const difficulty = findDifficultyById(state.selectedDifficultyId, state.entryOverrides);
  const rawCustomDifficulty = difficulty
    ? null
    : state.customSectionEntries.find(
        (e) => e.id === state.selectedDifficultyId && e.section === 'difficulty'
      ) ?? null;
  const customDifficulty = rawCustomDifficulty
    ? applySectionEntryOverride(rawCustomDifficulty, state.entryOverrides)
    : null;
  const rawCustomPowersOrigin = state.customSectionEntries.find(
    (e) => e.id === state.selectedPowersOriginId && e.section === 'powers-origin'
  );
  const powersOrigin =
    findSectionEntryById(state.selectedPowersOriginId, state.entryOverrides) ??
    (rawCustomPowersOrigin
      ? applySectionEntryOverride(rawCustomPowersOrigin, state.entryOverrides)
      : null);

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
      const rawCustomMod = state.customSectionEntries.find(
        (e) => e.id === id && e.section === 'setting'
      );
      if (rawCustomMod) {
        const customMod = applySectionEntryOverride(rawCustomMod, state.entryOverrides);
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
      const rawCustomPower = state.customSectionEntries.find(
        (e) => e.id === id && e.section === 'powers'
      );
      if (rawCustomPower) {
        const customPower = applySectionEntryOverride(rawCustomPower, state.entryOverrides);
        lines.push(
          `- **${customPower.title}** (${customPower.category ?? 'Custom'} · custom) · ${formatCpDelta(customPower.cpDelta)}`
        );
      }
    }
    lines.push('');
  }

  lines.push('## Perks & Drawbacks');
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

