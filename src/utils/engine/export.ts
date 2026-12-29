import type {
  BuildState,
  CyoaGroup,
  CyoaOption,
  FranchiseEntry,
} from '../../types/cyoa';
import { POWER_OPTIONS, SETTING_MODIFIER_OPTIONS } from '../../data/powersAndSetting';
import { SECTION_ENTRIES } from '../../data/sectionsCatalog';
import { applyTombstonesById } from '../tombstones';
import { formatCpDelta } from './formatting';
import {
  applyOverridesToGroups,
  applySectionEntryOverride,
} from './overrides';
import {
  buildPowerIndex,
  buildSectionEntryIndex,
  buildSettingIndex,
  combineGroups,
  findDifficultyById,
  findScenarioById,
  findSectionEntryById,
  getActiveOriginHits,
} from './lookups';
import { calculateBuildMetrics, normalizeRank } from './metrics';

function sanitizeMdInline(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export function exportBuildMarkdown(
  state: BuildState,
  groups: CyoaGroup[],
  franchises: FranchiseEntry[]
): string {
  const deadSet = new Set(state.deletedIds ?? []);
  const liveCustomEntries = applyTombstonesById(state.customSectionEntries, state.deletedIds);
  const allGroups = applyOverridesToGroups(
    combineGroups(groups, state.customGroups),
    state.entryOverrides
  );
  const optionIndex = new Map<string, CyoaOption>();
  for (const group of allGroups) {
    for (const opt of group.options) {
      optionIndex.set(opt.id, opt);
    }
  }
  const powerIndex = buildPowerIndex(
    applyTombstonesById(POWER_OPTIONS, state.deletedIds),
    state.entryOverrides
  );
  const settingIndex = buildSettingIndex(
    applyTombstonesById(SETTING_MODIFIER_OPTIONS, state.deletedIds),
    state.entryOverrides
  );
  const builtInEntryIndex = buildSectionEntryIndex(
    applyTombstonesById(SECTION_ENTRIES, state.deletedIds),
    state.entryOverrides
  );
  const customIndex = buildSectionEntryIndex(liveCustomEntries, state.entryOverrides);
  const entryIndex = new Map(builtInEntryIndex);
  for (const [id, entry] of customIndex.entries()) {
    entryIndex.set(id, entry);
  }
  const metrics = calculateBuildMetrics(state, groups, franchises, {
    optionIndex,
    powerIndex,
    settingIndex,
    entryIndex: builtInEntryIndex,
    customIndex,
  });
  const selectedOptionIdSet = new Set(state.selectedOptionIds);
  const activeOriginHits = getActiveOriginHits(state, franchises).filter(
    (hit) => !deadSet.has(hit.origin.id)
  );
  const validScenarioId =
    state.selectedScenarioId && !deadSet.has(state.selectedScenarioId)
      ? state.selectedScenarioId
      : null;
  const scenario = validScenarioId
    ? findScenarioById(validScenarioId, state.entryOverrides)
    : null;
  const rawCustomScenario = scenario || !validScenarioId
    ? null
    : liveCustomEntries.find(
        (e) => e.id === validScenarioId && e.section === 'scenario'
      ) ?? null;
  const customScenario = rawCustomScenario
    ? applySectionEntryOverride(rawCustomScenario, state.entryOverrides)
    : null;
  const validDifficultyId =
    state.selectedDifficultyId && !deadSet.has(state.selectedDifficultyId)
      ? state.selectedDifficultyId
      : null;
  const difficulty = validDifficultyId
    ? findDifficultyById(validDifficultyId, state.entryOverrides)
    : null;
  const rawCustomDifficulty = difficulty || !validDifficultyId
    ? null
    : liveCustomEntries.find(
        (e) => e.id === validDifficultyId && e.section === 'difficulty'
      ) ?? null;
  const customDifficulty = rawCustomDifficulty
    ? applySectionEntryOverride(rawCustomDifficulty, state.entryOverrides)
    : null;
  const validPowersOriginId =
    state.selectedPowersOriginId && !deadSet.has(state.selectedPowersOriginId)
      ? state.selectedPowersOriginId
      : null;
  const rawCustomPowersOrigin = validPowersOriginId
    ? liveCustomEntries.find(
        (e) => e.id === validPowersOriginId && e.section === 'powers-origin'
      )
    : null;
  const powersOrigin = validPowersOriginId
    ? findSectionEntryById(validPowersOriginId, state.entryOverrides) ??
      (rawCustomPowersOrigin
        ? applySectionEntryOverride(rawCustomPowersOrigin, state.entryOverrides)
        : null)
    : null;

  const lines: string[] = [];
  lines.push(`# ${sanitizeMdInline(state.characterName) || 'Unnamed Character'} — Multiverse Codex Build`);
  lines.push('');
  const scalePositive = (raw: number, mult = metrics.drawbackMultiplier) =>
    raw > 0 ? Math.round(raw * mult) : raw;

  if (difficulty) {
    lines.push(
      `- **Difficulty:** ${sanitizeMdInline(difficulty.title)} (${difficulty.drawbackMultiplier}× Drawbacks / ${difficulty.scenarioMultiplier}× Scenario)`
    );
  } else if (customDifficulty) {
    lines.push(
      `- **Difficulty:** ${sanitizeMdInline(customDifficulty.title)} (${metrics.drawbackMultiplier}× Drawbacks / ${metrics.scenarioMultiplier}× Scenario · custom)`
    );
  }
  lines.push(`- **Starting Budget:** ${metrics.startingBudget} CP`);
  lines.push(`- **Gained from Drawbacks, Scenario & Origin:** +${metrics.gainedCP} CP`);
  lines.push(`- **Spent on Perks, Powers, Skills & Gear:** -${metrics.spentCP} CP`);
  lines.push(`- **Remaining Balance:** ${metrics.remainingCP} CP`);
  lines.push('');

  if (scenario) {
    lines.push(`## Scenario: ${sanitizeMdInline(scenario.title)} · ${formatCpDelta(metrics.scenarioDelta)}`);
    lines.push(scenario.summary);
    lines.push('');
  } else if (customScenario) {
    lines.push(`## Scenario: ${sanitizeMdInline(customScenario.title)} · ${formatCpDelta(metrics.scenarioDelta)}`);
    lines.push(customScenario.description);
    lines.push('');
  }

  if (activeOriginHits.length > 0) {
    const formatOriginLine = (hit: (typeof activeOriginHits)[number]) => {
      const rank = normalizeRank(state.optionRanks[hit.origin.id], hit.origin.maxRank);
      const rankLabel =
        hit.origin.maxRank && hit.origin.maxRank > 1
          ? ` (Rank ${rank}${hit.origin.rankLabels?.[rank - 1] ? ` — ${sanitizeMdInline(hit.origin.rankLabels[rank - 1])}` : ''})`
          : '';
      return {
        rankLabel,
        delta: formatCpDelta(hit.origin.cpDelta * rank),
      };
    };
    if (activeOriginHits.length === 1) {
      const originHit = activeOriginHits[0];
      const { rankLabel, delta } = formatOriginLine(originHit);
      lines.push(
        `## Character Origin: ${sanitizeMdInline(originHit.origin.title)}${rankLabel} (${sanitizeMdInline(originHit.franchise.name)}) · ${delta}`
      );
      lines.push(`${originHit.origin.summary}`);
      lines.push('');
    } else {
      lines.push(`## Character Origins (${activeOriginHits.length})`);
      for (const hit of activeOriginHits) {
        const { rankLabel, delta } = formatOriginLine(hit);
        lines.push(
          `- **${sanitizeMdInline(hit.origin.title)}**${rankLabel} (${sanitizeMdInline(hit.franchise.name)}) · ${delta}`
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
    lines.push(`## Powers Origin: ${sanitizeMdInline(powersOrigin.title)} · ${formatCpDelta(powersOrigin.cpDelta)}`);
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
      if (deadSet.has(id)) continue;
      const item = entryIndex.get(id);
      if (!item) continue;
      const sanitizedInput = state.customInputs[id] ? sanitizeMdInline(state.customInputs[id]) : '';
      const customNote = sanitizedInput ? ` — "${sanitizedInput}"` : '';
      const mult =
        item.section === 'powers-origin'
          ? 1.0
          : item.section === 'scenario' && item.cpDelta > 0
            ? metrics.scenarioMultiplier
            : metrics.drawbackMultiplier;
      lines.push(`- **${sanitizeMdInline(item.title)}** · ${formatCpDelta(scalePositive(item.cpDelta, mult))}${customNote}`);
    }
    lines.push('');
  }

  if (state.selectedSettingModifierIds.length > 0) {
    lines.push('## Setting & Franchise Universes');
    for (const id of state.selectedSettingModifierIds) {
      if (deadSet.has(id)) continue;
      const mod = settingIndex.get(id);
      if (mod) {
        const tagNote = mod.primaryTag ? ` · ${sanitizeMdInline(mod.primaryTag)}` : '';
        lines.push(`- **${sanitizeMdInline(mod.title)}** (${sanitizeMdInline(mod.category)}${tagNote}) · ${formatCpDelta(scalePositive(mod.cpDelta))}`);
        continue;
      }
      const rawCustomMod = liveCustomEntries.find(
        (e) => e.id === id && e.section === 'setting'
      );
      if (rawCustomMod) {
        const customMod = applySectionEntryOverride(rawCustomMod, state.entryOverrides);
        lines.push(
          `- **${sanitizeMdInline(customMod.title)}** (${sanitizeMdInline(customMod.category ?? 'Custom')} · custom) · ${formatCpDelta(scalePositive(customMod.cpDelta))}`
        );
      }
    }
    lines.push('');
  }

  if (state.selectedPowerIds.length > 0) {
    lines.push('## Powers');
    for (const id of state.selectedPowerIds) {
      if (deadSet.has(id)) continue;
      const pwr = powerIndex.get(id);
      if (pwr) {
        lines.push(`- **${sanitizeMdInline(pwr.title)}** (${sanitizeMdInline(pwr.category)}) · ${formatCpDelta(scalePositive(pwr.cpDelta))}`);
        continue;
      }
      const rawCustomPower = liveCustomEntries.find(
        (e) => e.id === id && e.section === 'powers'
      );
      if (rawCustomPower) {
        const customPower = applySectionEntryOverride(rawCustomPower, state.entryOverrides);
        lines.push(
          `- **${sanitizeMdInline(customPower.title)}** (${sanitizeMdInline(customPower.category ?? 'Custom')} · custom) · ${formatCpDelta(scalePositive(customPower.cpDelta))}`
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
      const picked = group.options.filter(
        (o) => !deadSet.has(o.id) && selectedOptionIdSet.has(o.id)
      );
      if (picked.length === 0) continue;
      lines.push(`### ${sanitizeMdInline(group.number)}. ${sanitizeMdInline(group.title)}`);
      for (const opt of picked) {
        const rank = normalizeRank(state.optionRanks[opt.id], opt.maxRank);
        const delta = scalePositive(opt.cpDelta * rank);
        const rankLabel =
          opt.maxRank && opt.maxRank > 1
            ? ` (Rank ${rank}${opt.rankLabels?.[rank - 1] ? ` — ${sanitizeMdInline(opt.rankLabels[rank - 1])}` : ''})`
            : '';
        const sanitizedInput = state.customInputs[opt.id] ? sanitizeMdInline(state.customInputs[opt.id]) : '';
        const customNote = sanitizedInput
          ? ` — Custom choice: "${sanitizedInput}"`
          : '';
        lines.push(
          `- **${sanitizeMdInline(opt.title)}**${rankLabel} (${sanitizeMdInline(opt.universe)}) · ${formatCpDelta(delta)}${customNote}`
        );
      }
      lines.push('');
    }
  }

  return lines.join('\n').trim();
}

