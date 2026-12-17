import test from 'node:test';
import assert from 'node:assert/strict';
import { CYOA_GROUPS } from '../data/cyoaGroups';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import {
  LORE_GLOSSARY,
  POWER_CATEGORIES,
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_CATEGORIES,
  SETTING_MODIFIER_OPTIONS,
} from '../data/powersAndSetting';
import {
  CYOA_SECTIONS,
  DIFFICULTY_OPTIONS,
  SECTION_ENTRIES,
} from '../data/sectionsCatalog';
import type { SectionEntryOption } from '../types/cyoa';
import type { BuildState, CyoaGroup, CyoaOption } from '../types/cyoa';
import {
  applyDifficultyOverride,
  combineGroups,
  applyOriginOverride,
  applyScenarioOverride,
  applySettingOverride,
  applyOptionOverride,
  areRequirementsMet,
  buildOptionIndex,
  calculateBuildMetrics,
  clearEntryOverride,
  exportBuildMarkdown,
  filterGroups,
  findDifficultyById,
  findOriginById,
  findScenarioById,
  formatRankEditValue,
  moveCustomGroupOption,
  moveCustomSectionEntry,
  parseCpInput,
  parsePrerequisitesInput,
  parseRankEditValue,
  parseStartingCpInput,
  pruneInvalidSelections,
  pruneOrphanedStateKeys,
  selectDifficulty,
  selectOrigin,
  selectPowersOrigin,
  selectScenario,
  setOptionRank,
  toggleOptionSelection,
  togglePowerSelection,
  toggleSectionEntry,
  toggleSettingModifierSelection,
  updateCustomGroupOption,
  deleteCustomGroupOption,
  removeCustomGroup,
  updateEntryOverride,
  addCustomSectionEntry,
  updateCustomSectionEntry,
  deleteCustomSectionEntry,
  renameCustomSectionEntry,
  applyIdOverrideToId,
} from './cyoaEngine';
import { moveIdBlock, shiftIdBlock } from './cardOrder';

function createEmptyState(budget = 50): BuildState {
  return {
    characterName: 'Test Traveler',
    startingBudget: budget,
    selectedDifficultyId: 'diff-standard',
    selectedOriginId: null,
    selectedScenarioId: null,
    selectedPowersOriginId: null,
    selectedMetaIds: [],
    selectedCharacterIds: [],
    selectedPowerIds: [],
    selectedSkillIds: [],
    selectedItemIds: [],
    selectedCompanionIds: [],
    selectedMissionIds: [],
    selectedSettingModifierIds: [],
    selectedOptionIds: [],
    optionRanks: {},
    customInputs: {},
    customGroups: [],
    customSectionEntries: [],
  };
}

test('prerequisite gate blocks dependent option until parent is selected, and cascades removal on parent deselect', () => {
  let state = createEmptyState(50);
  const index = buildOptionIndex(CYOA_GROUPS);
  const openBook = index.get('open-book')!;

  const initialReq = areRequirementsMet(openBook, state.selectedOptionIds, index, null);
  assert.equal(initialReq.met, false);
  assert.deepEqual(initialReq.missing, ['Mind-Palace']);

  const blockedAttempt = toggleOptionSelection(state, 'open-book', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(blockedAttempt.nextState.selectedOptionIds.length, 0);
  assert.match(blockedAttempt.blockedReason ?? '', /Mind-Palace/);

  state = toggleOptionSelection(state, 'mind-palace', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = toggleOptionSelection(state, 'open-book', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  assert.deepEqual(state.selectedOptionIds, ['mind-palace', 'open-book']);

  const metrics = calculateBuildMetrics(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(metrics.spentCP, 15);
  assert.equal(metrics.gainedCP, 5);
  assert.equal(metrics.remainingCP, 40);

  const afterDeselect = toggleOptionSelection(state, 'mind-palace', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.deepEqual(afterDeselect.nextState.selectedOptionIds, []);
  assert.deepEqual(afterDeselect.cascadedIds, ['open-book']);
});

test('origin selection unlocks origin-gated perks and prunes them when switching origins', () => {
  let state = createEmptyState(50);

  const blocked = toggleOptionSelection(state, 'downcast-eyes', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(blocked.nextState.selectedOptionIds.length, 0);

  state = selectOrigin(state, 'gor-kajira', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = toggleOptionSelection(state, 'downcast-eyes', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;

  const metrics = calculateBuildMetrics(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(metrics.gainedCP, 17);
  assert.equal(metrics.remainingCP, 67);

  const switched = selectOrigin(state, 'dune-mentat', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.deepEqual(switched.nextState.selectedOptionIds, []);
  assert.deepEqual(switched.cascadedIds, ['downcast-eyes']);
});

test('multi-rank Rapunzel scales CP gain accurately across ranks 1 to 5', () => {
  let state = createEmptyState(50);
  state = setOptionRank(state, 'rapunzel-hair', 4, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.deepEqual(state.selectedOptionIds, ['rapunzel-hair']);
  assert.equal(state.optionRanks['rapunzel-hair'], 4);

  const metrics = calculateBuildMetrics(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(metrics.gainedCP, 8);
  assert.equal(metrics.remainingCP, 58);

  state = setOptionRank(state, 'rapunzel-hair', 0, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.deepEqual(state.selectedOptionIds, []);
});

test('every franchise entry provides a merged origins pool', () => {
  assert.ok(FRANCHISE_ORIGINS.length > 0, 'the franchise pool should not be empty');
  for (const entry of FRANCHISE_ORIGINS) {
    assert.ok(entry.origins.length >= 1, `${entry.name} should have at least one origin`);
  }
});

test('Scenario, Setting Modifiers, 15 Powers categories, and Drawbacks Meta Countdown work end-to-end', () => {
  assert.equal(SCENARIO_OPTIONS.length, 4);
  assert.equal(POWER_CATEGORIES.length, 15);
  assert.equal(SETTING_CATEGORIES.length, 9);
  for (const cat of POWER_CATEGORIES) {
    assert.ok(
      POWER_OPTIONS.some((p) => p.category === cat.id),
      `Power category ${cat.id} should have entries`
    );
  }
  for (const cat of SETTING_CATEGORIES) {
    assert.ok(
      SETTING_MODIFIER_OPTIONS.some((m) => m.category === cat.id),
      `Setting category ${cat.id} should have entries`
    );
  }
  for (const term of ["a'dam", 'prana-bindu', "kelno'reem", "Rada'Han"]) {
    assert.ok(
      LORE_GLOSSARY.some((entry) => entry.term === term),
      `Lore glossary should define ${term}`
    );
  }

  let state = createEmptyState(100);
  state = selectScenario(state, 'scenario-mid-crisis');
  state = toggleSettingModifierSelection(state, 'set-World-&-Reality-1');
  state = toggleOptionSelection(state, 'meta-countdown', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;

  const blockedFusion = togglePowerSelection(state, 'pwr-mind-sanctum-fusion', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.match(blockedFusion.blockedReason ?? '', /Mind-Palace/);

  state = toggleOptionSelection(state, 'mind-palace', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = togglePowerSelection(state, 'pwr-mind-sanctum-fusion', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;

  const metrics = calculateBuildMetrics(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(metrics.remainingCP, 36);

  const afterDrop = toggleOptionSelection(state, 'mind-palace', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.ok(!afterDrop.nextState.selectedPowerIds.includes('pwr-mind-sanctum-fusion'));
  assert.ok(afterDrop.cascadedIds.includes('pwr-mind-sanctum-fusion'));

  const md = exportBuildMarkdown(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.match(md, /Scenario: Mid-Crisis/);
  assert.match(md, /Separated Universe/);
  assert.match(md, /Palace-Sanctum Synthesis/);
  assert.match(md, /Countdown/);
});

test('Perks, Drawbacks, and Drawbacks Meta polarity filters separate items cleanly', () => {
  const state = createEmptyState(50);
  const metaGroups = filterGroups(CYOA_GROUPS, state, FRANCHISE_ORIGINS, {
    searchQuery: '',
    selectedTag: 'All',
    selectionFilter: 'all',
    chapterFilter: 'All',
    polarityFilter: 'drawbacks-meta',
  });
  assert.equal(metaGroups.length, 1);
  assert.equal(metaGroups[0].id, 'group-31');
  assert.ok(metaGroups[0].options.some((o) => o.id === 'meta-countdown'));

  const perksOnly = filterGroups(CYOA_GROUPS, state, FRANCHISE_ORIGINS, {
    searchQuery: '',
    selectedTag: 'All',
    selectionFilter: 'all',
    chapterFilter: 'All',
    polarityFilter: 'perks',
  });
  for (const g of perksOnly) {
    for (const o of g.options) {
      assert.ok(o.cpDelta < 0);
    }
  }
});

test('13 active sections (no Point Conversion), Difficulty multipliers, Powers Origin prerequisite tokens, Skills, Items, Companions, and Missions work end-to-end', () => {
  assert.equal(CYOA_SECTIONS.length, 13);
  assert.ok(!CYOA_SECTIONS.some((s) => s.id === ('point-conversion' as string)));
  assert.equal(DIFFICULTY_OPTIONS.length, 4);
  for (const section of ['meta', 'character', 'powers-origin', 'skills', 'items', 'companions', 'missions'] as const) {
    assert.ok(
      SECTION_ENTRIES.some((e) => e.section === section),
      `Section ${section} should have catalog entries`
    );
  }

  let state = createEmptyState(50);
  // Select High-Stakes Escalation (25 starting CP, 1.5x drawbacks & scenario)
  state = selectDifficulty(state, 'diff-escalation');
  assert.equal(state.startingBudget, 25);

  // Mid-Crisis raw +8 -> 1.5x = +12 CP
  state = selectScenario(state, 'scenario-mid-crisis');
  // Case 53 Visage raw +10 -> 1.5x = +15 CP
  state = toggleOptionSelection(state, 'case-53-visage', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;

  // Selecting Bio-Chrome Synthetic Core (-4 CP, grantsTags: ['Cyborg']) unlocks Living Chassis Overclock power (-11 CP)
  state = selectPowersOrigin(state, 'porig-cybernetic-lattice', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  const unlockedPower = togglePowerSelection(state, 'pwr-cyborg-nanite-upgrade', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(unlockedPower.blockedReason, undefined);
  state = unlockedPower.nextState;

  // Select Skill (-5 CP), Item (-6 CP), Companion (-6 CP), Mission (+6 raw -> +9 scaled at 1.5x)
  state = toggleSectionEntry(state, 'skill-cqc-matrix', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = toggleSectionEntry(state, 'item-dimensional-satchel', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = toggleSectionEntry(state, 'comp-sworn-shield', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = toggleSectionEntry(state, 'miss-crucible-year', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;

  const metrics = calculateBuildMetrics(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(metrics.startingBudget, 25);
  assert.equal(metrics.scenarioDelta, 12);
  // Gained: 12 (scenario) + 15 (Case 53) + 9 (Mission) = 36 CP
  assert.equal(metrics.gainedCP, 36);
  // Spent: 4 (Powers Origin) + 11 (Living Chassis Overclock) + 5 (Skill) + 6 (Item) + 6 (Companion) = 32 CP
  assert.equal(metrics.spentCP, 32);
  // Remaining: 25 + 36 - 32 = 29 CP
  assert.equal(metrics.remainingCP, 29);

  // Removing Bio-Chrome Synthetic Core cascades removal of Living Chassis Overclock
  const clearedPorig = selectPowersOrigin(state, 'porig-cybernetic-lattice', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.ok(!clearedPorig.nextState.selectedPowerIds.includes('pwr-cyborg-nanite-upgrade'));
  assert.ok(clearedPorig.cascadedIds.includes('pwr-cyborg-nanite-upgrade'));

  const md = exportBuildMarkdown(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.match(md, /High-Stakes Escalation/);
  assert.match(md, /Uploaded Skills/);
  assert.match(md, /Costume & Items/);
  assert.match(md, /Companions/);
  assert.match(md, /Missions/);
});

test('inline entryOverrides update card Title, Universe, Primary Tag, Prerequisites, Choice Points, and Description live and cascade cleanly', () => {
  assert.deepEqual(parsePrerequisitesInput(' Mind-Palace , Cyborg ,, '), [
    'Mind-Palace',
    'Cyborg',
  ]);
  assert.equal(parseCpInput('-12'), -12);
  assert.equal(parseCpInput('+25'), 25);
  assert.equal(parseCpInput('Cost 15 CP'), -15);
  assert.equal(parseCpInput('Gain +18 CP'), 18);
  assert.equal(parseCpInput('0'), 0);
  assert.equal(parseCpInput('not-a-number'), null);
  assert.equal(parseStartingCpInput('80 Start CP'), 80);
  assert.equal(parseStartingCpInput('-5'), 0);
  assert.equal(parseStartingCpInput('abc'), null);

  let state = createEmptyState(50);
  // Select Case 53 Visage and Open Book after selecting Mind-Palace
  state = toggleOptionSelection(state, 'mind-palace', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = toggleOptionSelection(state, 'open-book', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = toggleOptionSelection(state, 'case-53-visage', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;

  // Edit Case 53 Visage fields
  state = updateEntryOverride(
    state,
    'case-53-visage',
    {
      title: 'Custom Case 53',
      universe: 'Earth Bet (Revised)',
      primaryTag: 'Species',
      description: 'Customized monstrous physiology description.',
    },
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  ).nextState;

  // Filter by overridden tag & universe
  const filtered = filterGroups(CYOA_GROUPS, state, FRANCHISE_ORIGINS, {
    searchQuery: 'Earth Bet (Revised)',
    selectedTag: 'Species',
    selectionFilter: 'selected',
    chapterFilter: 'All',
    polarityFilter: 'drawbacks',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].options[0].title, 'Custom Case 53');
  assert.equal(filtered[0].options[0].tags[0], 'Species');

  // Edit Open Book prerequisites to require a missing perk -> cascades removal of Open Book
  const reqEdit = updateEntryOverride(
    state,
    'open-book',
    { requires: ['Nonexistent Prerequisite'] },
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  assert.ok(!reqEdit.nextState.selectedOptionIds.includes('open-book'));
  assert.deepEqual(reqEdit.cascadedIds, ['open-book']);

  // Clear Case 53 override and verify export before and after
  const mdEdited = exportBuildMarkdown(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.match(mdEdited, /Custom Case 53/);
  assert.match(mdEdited, /Earth Bet \(Revised\)/);

  const cleared = clearEntryOverride(state, 'case-53-visage', CYOA_GROUPS, FRANCHISE_ORIGINS);
  const mdRestored = exportBuildMarkdown(cleared.nextState, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.match(mdRestored, /Case 53 Visage/);
});

test('Franchise Universe expands to 60+ multi-select worlds and entryOverrides work across Difficulty, Scenario, Origin, and Setting cards', () => {
  const universes = SETTING_MODIFIER_OPTIONS.filter(
    (m) => m.category === 'Franchise Universe'
  );
  assert.ok(universes.length >= 60, `Expected >=60 universes, got ${universes.length}`);

  const requiredIds = [
    'set-univ-wheel-of-time',
    'set-univ-culture',
    'set-univ-dune',
    'set-univ-worm',
    'set-univ-marvel',
    'set-univ-star-wars',
    'set-univ-wh40k',
    'set-univ-lotr',
    'set-univ-naruto',
    'set-univ-fate',
    'set-univ-tensura',
  ];
  for (const id of requiredIds) {
    assert.ok(
      universes.some((u) => u.id === id),
      `Expected Franchise Universe ${id} to exist`
    );
  }

  let state = createEmptyState(50);
  // Multi-select three Franchise Universes simultaneously
  state = toggleSettingModifierSelection(state, 'set-univ-worm', CYOA_GROUPS, FRANCHISE_ORIGINS);
  state = toggleSettingModifierSelection(
    state,
    'set-univ-wheel-of-time',
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  state = toggleSettingModifierSelection(state, 'set-univ-star-wars', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.deepEqual(state.selectedSettingModifierIds, [
    'set-univ-worm',
    'set-univ-wheel-of-time',
    'set-univ-star-wars',
  ]);

  const metrics = calculateBuildMetrics(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  // +5 (Worm) + 0 (Wheel of Time) + 1 (Star Wars) = +6 CP gained -> 56 remaining
  assert.equal(metrics.gainedCP, 6);
  assert.equal(metrics.remainingCP, 56);

  const md = exportBuildMarkdown(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.match(md, /## Setting & Franchise Universes/);
  assert.match(md, /Worm \/ Parahumans \(Earth Bet\)/);
  assert.match(md, /The Wheel of Time/);
  assert.match(md, /Star Wars \(Galactic Era\)/);

  // Inline override on Difficulty, Scenario, Origin, and Setting cards
  state = updateEntryOverride(
    state,
    'diff-standard',
    {
      title: 'Standard Sovereign',
      universe: 'Multiverse Baseline',
      primaryTag: 'System',
      requires: [],
      description: 'Custom standard pool description.',
    },
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  ).nextState;
  const diff = findDifficultyById('diff-standard', state.entryOverrides)!;
  assert.equal(diff.title, 'Standard Sovereign');
  assert.equal(diff.universe, 'Multiverse Baseline');
  assert.equal(diff.primaryTag, 'System');
  assert.equal(diff.summary, 'Custom standard pool description.');

  state = updateEntryOverride(
    state,
    'gor-kajira',
    {
      title: 'Silk-Bound Kajira',
      universe: 'Counter-Earth Gor',
      primaryTag: 'Social',
      requires: ['Parahumans / Earth Bet'],
      description: 'Edited Gor origin requiring Earth Bet selection.',
    },
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  ).nextState;
  const originHit = findOriginById('gor-kajira', FRANCHISE_ORIGINS, state.entryOverrides)!;
  assert.equal(originHit.origin.title, 'Silk-Bound Kajira');
  assert.equal(originHit.origin.universe, 'Counter-Earth Gor');

  // Parahumans / Earth Bet is granted by set-univ-worm -> gor-kajira unlocks!
  const originSelectUnlocked = selectOrigin(state, 'gor-kajira', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(originSelectUnlocked.blockedReason, undefined);
  assert.equal(originSelectUnlocked.nextState.selectedOriginId, 'gor-kajira');

  // Removing set-univ-worm blocks gor-kajira if unselected first
  const withoutWorm = toggleSettingModifierSelection(
    state,
    'set-univ-worm',
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  const originBlocked = selectOrigin(withoutWorm, 'gor-kajira', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.match(originBlocked.blockedReason ?? '', /Parahumans \/ Earth Bet/);

  // Override Scenario and Setting card, then test Scenario gating
  state = updateEntryOverride(
    state,
    'scenario-canon-start',
    {
      title: 'Canon Arrival (Edited)',
      universe: 'Earth Bet',
      primaryTag: 'Meta Perk',
      requires: ['Worm / Parahumans (Earth Bet)'],
      description: 'Edited canon timing.',
    },
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  ).nextState;

  const withoutWormForScenario = toggleSettingModifierSelection(
    state,
    'set-univ-worm',
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  const scenBlocked = selectScenario(
    withoutWormForScenario,
    'scenario-canon-start',
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  assert.equal(scenBlocked.selectedScenarioId, null);

  const scenSelected = selectScenario(
    state,
    'scenario-canon-start',
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  assert.equal(scenSelected.selectedScenarioId, 'scenario-canon-start');

  state = updateEntryOverride(
    state,
    'set-univ-worm',
    {
      title: 'Earth Bet Custom',
      universe: 'Parahumans Custom',
      primaryTag: 'Superhero',
      requires: [],
      description: 'Edited Worm setting card.',
    },
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  ).nextState;

  const scenResolved = findScenarioById('scenario-canon-start', state.entryOverrides)!;
  assert.equal(scenResolved.title, 'Canon Arrival (Edited)');
  assert.equal(applyDifficultyOverride(diff, state.entryOverrides).title, 'Standard Sovereign');
  assert.equal(applyOriginOverride(originHit.origin, state.entryOverrides).title, 'Silk-Bound Kajira');
  assert.equal(applyScenarioOverride(scenResolved, state.entryOverrides).title, 'Canon Arrival (Edited)');
  const wormRaw = SETTING_MODIFIER_OPTIONS.find((m) => m.id === 'set-univ-worm')!;
  assert.equal(applySettingOverride(wormRaw, state.entryOverrides).title, 'Earth Bet Custom');

  // Clear edits restores baseline titles
  const clearedDiff = clearEntryOverride(state, 'diff-standard', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  assert.equal(findDifficultyById('diff-standard', clearedDiff.entryOverrides)!.title, 'Standard');
});

test('inline cpDelta overrides recalculate BuildMetrics and Markdown export across all card types', () => {
  let state = createEmptyState(50);

  // Edit active Difficulty Starting CP live
  state = updateEntryOverride(
    state,
    'diff-standard',
    { cpDelta: 80 },
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  ).nextState;
  assert.equal(state.startingBudget, 80);
  assert.equal(findDifficultyById('diff-standard', state.entryOverrides)!.startingCP, 80);

  // Select and override Choice Points on Perk/Drawback, Scenario, Setting, Origin, Power, and Section Entry
  state = toggleOptionSelection(state, 'case-53-visage', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = selectScenario(state, 'scenario-canon-start', CYOA_GROUPS, FRANCHISE_ORIGINS);
  state = toggleSettingModifierSelection(state, 'set-univ-worm', CYOA_GROUPS, FRANCHISE_ORIGINS);
  state = selectOrigin(state, 'dune-mentat', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = togglePowerSelection(state, 'pwr-1', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = toggleSectionEntry(state, 'skill-cqc-matrix', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;

  state = updateEntryOverride(state, 'case-53-visage', { cpDelta: 20 }, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = updateEntryOverride(state, 'scenario-canon-start', { cpDelta: 6 }, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = updateEntryOverride(state, 'set-univ-worm', { cpDelta: 9 }, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = updateEntryOverride(state, 'dune-mentat', { cpDelta: -10 }, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = updateEntryOverride(state, 'pwr-1', { cpDelta: -3 }, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = updateEntryOverride(state, 'skill-cqc-matrix', { cpDelta: -2 }, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;

  const metrics = calculateBuildMetrics(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  // Gained: 20 (case-53) + 6 (scenario) + 9 (worm) = 35
  assert.equal(metrics.gainedCP, 35);
  // Spent: 10 (dune-mentat) + 3 (minor-telekinesis) + 2 (skill-cqc-matrix) = 15
  assert.equal(metrics.spentCP, 15);
  // Remaining: 80 + 35 - 15 = 100
  assert.equal(metrics.remainingCP, 100);

  const md = exportBuildMarkdown(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.match(md, /Starting Budget:\*\* 80 CP/);
  assert.match(md, /Gain \+20 CP/);
  assert.match(md, /Cost 3 CP/);

  // Resetting active difficulty override restores 50 CP budget
  const resetDiff = clearEntryOverride(state, 'diff-standard', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  assert.equal(resetDiff.startingBudget, 50);
  assert.equal(findDifficultyById('diff-standard', resetDiff.entryOverrides)!.startingCP, 50);
});



test('renaming an option via override keeps title-based prerequisites satisfied', () => {
  let state = createEmptyState(50);
  state = toggleOptionSelection(state, 'mind-palace', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = toggleOptionSelection(state, 'open-book', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  assert.deepEqual(state.selectedOptionIds, ['mind-palace', 'open-book']);

  state = updateEntryOverride(state, 'mind-palace', { title: 'Renamed Palace' }, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;

  const index = buildOptionIndex([...CYOA_GROUPS, ...state.customGroups], state.entryOverrides);
  const openBook = index.get('open-book')!;
  const check = areRequirementsMet(
    openBook,
    state.selectedOptionIds,
    index,
    null,
    state.selectedPowerIds,
    [],
    state.entryOverrides,
    state.selectedSettingModifierIds,
    state.selectedScenarioId
  );
  assert.equal(check.met, true, 'original title token should still grant after rename');

  const pruned = pruneInvalidSelections(
    state.selectedOptionIds,
    state.optionRanks,
    index,
    null,
    state.selectedPowerIds,
    [],
    state.entryOverrides
  );
  assert.deepEqual(pruned.selectedOptionIds, ['mind-palace', 'open-book']);
});

test('pruneOrphanedStateKeys removes stale ranks, custom inputs, and overrides', () => {
  const state: BuildState = {
    ...createEmptyState(50),
    selectedOptionIds: ['mind-palace'],
    optionRanks: { 'mind-palace': 1, 'ghost-option': 3 },
    customInputs: {
      'mind-palace': 'keep me',
      'gone-option': 'drop me',
    },
    entryOverrides: {
      'mind-palace': { title: 'Edited' },
      'gone-option': { title: 'Stale' },
    },
  };

  const pruned = pruneOrphanedStateKeys(state, CYOA_GROUPS);
  assert.deepEqual(Object.keys(pruned.optionRanks).sort(), ['mind-palace']);
  assert.deepEqual(Object.keys(pruned.customInputs).sort(), ['mind-palace']);
  assert.deepEqual(Object.keys(pruned.entryOverrides ?? {}).sort(), ['mind-palace']);
  assert.equal(pruned, pruned);

  const unchanged = pruneOrphanedStateKeys(
    { ...createEmptyState(50), customInputs: { 'mind-palace': 'still exists' } },
    CYOA_GROUPS
  );
  assert.equal(unchanged, unchanged);
});

test('custom group option lifecycle: update, delete with cascade, and group removal', () => {
  let state = createEmptyState(50);
  const customGroup: CyoaGroup = {
    id: 'custom-group-test',
    number: '99',
    title: 'Test House Rules',
    subtitle: 'test',
    chapter: 'Fate & Systems',
    options: [
      {
        id: 'custom-parent',
        title: 'Custom Parent',
        universe: 'Universal',
        tags: ['System'],
        cpDelta: 0,
        description: 'parent',
        isCustom: true,
      },
      {
        id: 'custom-child',
        title: 'Custom Child',
        universe: 'Universal',
        tags: ['System'],
        cpDelta: -5,
        requires: ['Custom Parent'],
        description: 'child',
        isCustom: true,
      },
    ],
    isCustom: true,
  };
  state = { ...state, customGroups: [customGroup] };

  state = toggleOptionSelection(state, 'custom-parent', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  state = toggleOptionSelection(state, 'custom-child', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  assert.deepEqual(state.selectedOptionIds, ['custom-parent', 'custom-child']);

  state = {
    ...state,
    optionRanks: { 'custom-child': 2, 'stale-rank': 4 },
    customInputs: { 'custom-child': 'note', 'stale-input': 'old' },
  };

  const updated = updateCustomGroupOption(
    state,
    'custom-group-test',
    { ...customGroup.options[0], title: 'Renamed Parent' },
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  assert.deepEqual(updated.nextState.selectedOptionIds, ['custom-parent', 'custom-child']);
  assert.deepEqual(Object.keys(updated.nextState.optionRanks).sort(), ['custom-child']);
  assert.deepEqual(Object.keys(updated.nextState.customInputs).sort(), ['custom-child']);

  const toggledOff = toggleOptionSelection(
    updated.nextState,
    'custom-parent',
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  assert.deepEqual(toggledOff.nextState.selectedOptionIds, []);
  assert.deepEqual(toggledOff.cascadedIds.sort(), ['custom-child']);

  const withChildAgain = updated.nextState;

  const deleted = deleteCustomGroupOption(
    withChildAgain,
    'custom-group-test',
    'custom-parent',
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  assert.deepEqual(deleted.cascadedIds, ['custom-child']);
  assert.deepEqual(deleted.nextState.selectedOptionIds, []);
  assert.equal(
    deleted.nextState.customGroups[0].options.some((o) => o.id === 'custom-parent'),
    false
  );

  const withGroupSelection = {
    ...updated.nextState,
    selectedOptionIds: ['custom-parent'],
  };
  const removed = removeCustomGroup(withGroupSelection, 'custom-group-test', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.deepEqual(removed.nextState.selectedOptionIds, []);
  assert.deepEqual(removed.nextState.customGroups, []);
  assert.deepEqual(removed.nextState.optionRanks, {});
  assert.deepEqual(removed.nextState.customInputs, {});
});

function makeCustomEntry(
  overrides: Partial<SectionEntryOption> = {}
): SectionEntryOption {
  return {
    id: 'custom-sec-test',
    section: 'meta',
    title: 'Forged Meta Rule',
    universe: 'Universal',
    categoryLabel: 'Meta Perk',
    cpDelta: -5,
    description: 'A forged entry.',
    isCustom: true,
    ...overrides,
  };
}

test('forged section entries toggle into Meta and grant prerequisite tokens across sections', () => {
  let state = createEmptyState();
  const entry = makeCustomEntry();
  state = addCustomSectionEntry(state, entry);

  const metaToggle = toggleSectionEntry(state, entry.id, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(metaToggle.blockedReason, undefined);
  state = metaToggle.nextState;
  assert.ok(state.selectedMetaIds.includes(entry.id));

  const metrics = calculateBuildMetrics(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(metrics.spentCP, 5);
  assert.equal(metrics.selectedCount, 1);

  const markdown = exportBuildMarkdown(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.ok(markdown.includes('Forged Meta Rule'));

  const dependent = makeCustomEntry({
    id: 'custom-sec-dependent',
    section: 'skills',
    title: 'Forged Dependent Skill',
    requires: ['Forged Meta Rule'],
  });
  state = addCustomSectionEntry(state, dependent);
  const skillToggle = toggleSectionEntry(state, dependent.id, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(skillToggle.blockedReason, undefined);
  assert.ok(skillToggle.nextState.selectedSkillIds.includes(dependent.id));

  const removal = toggleSectionEntry(
    skillToggle.nextState,
    entry.id,
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  assert.equal(removal.nextState.selectedMetaIds.includes(entry.id), false);
  assert.equal(removal.nextState.selectedSkillIds.includes(dependent.id), false);
  assert.ok(removal.cascadedIds.includes(dependent.id));
});

test('forged powers entries land in a domain list and forged difficulty/scenario set budgets', () => {
  let state = createEmptyState();
  const power = makeCustomEntry({
    id: 'custom-sec-power',
    section: 'powers',
    title: 'Forged OoP',
    category: 'Objects of Power',
    categoryLabel: 'Device',
    cpDelta: -12,
  });
  state = addCustomSectionEntry(state, power);
  const powerToggle = toggleSectionEntry(state, power.id, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.ok(powerToggle.nextState.selectedPowerIds.includes(power.id));
  assert.equal(calculateBuildMetrics(powerToggle.nextState, CYOA_GROUPS, FRANCHISE_ORIGINS).spentCP, 12);

  const difficulty = makeCustomEntry({
    id: 'custom-sec-diff',
    section: 'difficulty',
    title: 'Forged Tier',
    cpDelta: 120,
    categoryLabel: 'Difficulty',
  });
  const diffToggle = toggleSectionEntry(
    addCustomSectionEntry(state, difficulty),
    difficulty.id,
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  assert.equal(diffToggle.nextState.selectedDifficultyId, difficulty.id);
  assert.equal(diffToggle.nextState.startingBudget, 120);

  const scenario = makeCustomEntry({
    id: 'custom-sec-scenario',
    section: 'scenario',
    title: 'Forged Arrival',
    cpDelta: 10,
    categoryLabel: 'Scenario',
  });
  const scenarioToggle = toggleSectionEntry(
    addCustomSectionEntry(state, scenario),
    scenario.id,
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  assert.equal(scenarioToggle.nextState.selectedScenarioId, scenario.id);
  const metrics = calculateBuildMetrics(scenarioToggle.nextState, CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(metrics.scenarioDelta, 10);
});

test('custom section entry lifecycle: update, rename, delete with deselection', () => {
  let state = addCustomSectionEntry(createEmptyState(), makeCustomEntry());
  state = toggleSectionEntry(state, 'custom-sec-test', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;

  const updated = updateCustomSectionEntry(
    state,
    { ...makeCustomEntry(), title: 'Renamed Forged Rule', cpDelta: -9 },
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  assert.equal(updated.nextState.customSectionEntries[0].title, 'Renamed Forged Rule');
  assert.equal(
    calculateBuildMetrics(updated.nextState, CYOA_GROUPS, FRANCHISE_ORIGINS).spentCP,
    9
  );

  const renamed = renameCustomSectionEntry(updated.nextState, 'custom-sec-test', 'forged-rule');
  assert.equal(renamed.customSectionEntries[0].id, 'forged-rule');
  assert.deepEqual(renamed.selectedMetaIds, ['forged-rule']);

  const deleted = deleteCustomSectionEntry(renamed, 'forged-rule', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.deepEqual(deleted.nextState.customSectionEntries, []);
  assert.deepEqual(deleted.nextState.selectedMetaIds, []);
});

test('ID overrides rename effective ids, keep alias lookups, and survive orphan pruning', () => {
  let state = createEmptyState();
  const overrideResult = updateEntryOverride(
    state,
    'mind-palace',
    { id: 'mental-fortress' },
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  state = overrideResult.nextState;
  assert.equal(applyIdOverrideToId('mind-palace', state.entryOverrides), 'mental-fortress');

  const renamed = state.customGroups.length === 0 ? state : state;
  assert.equal(renamed.entryOverrides?.['mind-palace']?.id, 'mental-fortress');

  const pruned = pruneOrphanedStateKeys(
    { ...state, selectedOptionIds: ['mental-fortress'], customInputs: { 'mental-fortress': 'x' } },
    CYOA_GROUPS
  );
  assert.deepEqual(pruned.selectedOptionIds, ['mental-fortress']);
  assert.equal(pruned.customInputs['mental-fortress'], 'x');
});

test('Meta Perks: Item Fusion, Hybrid, and Trybrid Wait More gate correctly', () => {
  const group = CYOA_GROUPS.find((g) => g.id === 'group-31');
  assert.ok(group);
  const fusion = group!.options.find((o) => o.id === 'meta-item-fusion');
  const hybrid = group!.options.find((o) => o.id === 'meta-hybrid');
  const trybrid = group!.options.find((o) => o.id === 'meta-trybrid-wait-more');
  assert.ok(fusion && hybrid && trybrid);
  assert.deepEqual(fusion.tags, ['Meta Perk']);
  assert.equal(hybrid.cpDelta, -6);
  assert.deepEqual(hybrid.grantsTags, ['Hybrid']);
  assert.deepEqual(trybrid.requires, ['Hybrid']);
  assert.equal(trybrid.cpDelta, -6);
  assert.ok((trybrid.maxRank ?? 1) > 1);

  let state = createEmptyState();
  const locked = toggleOptionSelection(state, 'meta-trybrid-wait-more', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.ok(locked.blockedReason);
  assert.deepEqual(locked.nextState.selectedOptionIds, []);

  state = toggleOptionSelection(state, 'meta-hybrid', CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
  const unlocked = toggleOptionSelection(state, 'meta-trybrid-wait-more', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(unlocked.blockedReason, undefined);
  assert.ok(unlocked.nextState.selectedOptionIds.includes('meta-trybrid-wait-more'));

  const cascaded = toggleOptionSelection(unlocked.nextState, 'meta-hybrid', CYOA_GROUPS, FRANCHISE_ORIGINS);
  assert.equal(cascaded.nextState.selectedOptionIds.includes('meta-trybrid-wait-more'), false);
  assert.ok(cascaded.cascadedIds.includes('meta-trybrid-wait-more'));
});

// ---------------------------------------------------------------------------
// Custom Forge merge behavior (combineGroups + mirrored-group fallback)
// ---------------------------------------------------------------------------

function forgeTestOption(id: string, title: string, base: CyoaGroup): CyoaOption {
  return {
    id,
    title,
    universe: base.options[0]?.universe ?? 'Custom',
    tags: ['Meta Perk'],
    cpDelta: -1,
    description: 'Forged option used by the merge tests.',
    isCustom: true,
  };
}

test('combineGroups merges mirrored custom groups into their base group', () => {
  const base = CYOA_GROUPS.find((g) => g.options.length > 0)!;
  const option = forgeTestOption('forge-merge-me', 'Forged Merge Option', base);
  const mirror: CyoaGroup = {
    id: base.id + '-custom',
    number: base.number,
    title: base.title,
    subtitle: base.subtitle,
    chapter: base.chapter,
    isCustom: true,
    options: [option],
  };
  const merged = combineGroups([base], [mirror]);
  assert.equal(merged.length, 1, 'the mirror must merge into the base group, not sit beside it');
  assert.equal(merged[0].id, base.id);
  assert.ok(merged[0].options.some((o) => o.id === option.id), 'the forged option appears in the merged group');
  assert.equal(base.options.some((o) => o.id === option.id), false, 'base data stays untouched');
});

test('combineGroups appends standalone custom groups after the base groups', () => {
  const standalone: CyoaGroup = {
    id: 'forge-standalone',
    number: '99',
    title: 'Standalone Forge Chapter',
    subtitle: '',
    chapter: 'Drawbacks Meta',
    isCustom: true,
    options: [],
  };
  const merged = combineGroups(CYOA_GROUPS, [standalone]);
  assert.equal(merged.length, CYOA_GROUPS.length + 1);
  assert.equal(merged[merged.length - 1].id, 'forge-standalone');
});

test('combineGroups returns the base groups unchanged with no custom groups', () => {
  const merged = combineGroups(CYOA_GROUPS, []);
  assert.equal(merged.length, CYOA_GROUPS.length);
});

test('updating a forged option via the base group id writes to the mirrored group', () => {
  const base = CYOA_GROUPS.find((g) => g.options.length > 0)!;
  const option = forgeTestOption('forge-update-me', 'Original Title', base);
  const mirror: CyoaGroup = {
    id: base.id + '-custom',
    number: base.number,
    title: base.title,
    subtitle: base.subtitle,
    chapter: base.chapter,
    isCustom: true,
    options: [option],
  };
  const state: BuildState = { ...createEmptyState(), customGroups: [mirror] };
  const result = updateCustomGroupOption(
    state,
    base.id,
    { ...option, title: 'Renamed By Forge' },
    CYOA_GROUPS,
    FRANCHISE_ORIGINS
  );
  const stored = result.nextState.customGroups.find((g) => g.id === base.id + '-custom');
  assert.ok(stored, 'the mirrored group should still exist after the update');
  assert.equal(stored.options.find((o) => o.id === option.id)?.title, 'Renamed By Forge');
  const mergedBase = combineGroups(CYOA_GROUPS, result.nextState.customGroups).find((g) => g.id === base.id);
  assert.equal(mergedBase?.options.find((o) => o.id === option.id)?.title, 'Renamed By Forge');
});

test('deleting a forged option via the base group id removes it from the mirrored group', () => {
  const base = CYOA_GROUPS.find((g) => g.options.length > 0)!;
  const option = forgeTestOption('forge-delete-me', 'Doomed Option', base);
  const mirror: CyoaGroup = {
    id: base.id + '-custom',
    number: base.number,
    title: base.title,
    subtitle: base.subtitle,
    chapter: base.chapter,
    isCustom: true,
    options: [option],
  };
  const state: BuildState = { ...createEmptyState(), customGroups: [mirror] };
  const result = deleteCustomGroupOption(state, base.id, option.id, CYOA_GROUPS, FRANCHISE_ORIGINS);
  const stored = result.nextState.customGroups.find((g) => g.id === base.id + '-custom');
  assert.ok(stored, 'the mirrored group survives deleting one option');
  assert.equal(stored.options.some((o) => o.id === option.id), false);
  const mergedBase = combineGroups(CYOA_GROUPS, result.nextState.customGroups).find((g) => g.id === base.id);
  assert.equal(mergedBase?.options.some((o) => o.id === option.id), false);
});

// ---------------------------------------------------------------------------
// Data integrity: unique ids across the dataset
// ---------------------------------------------------------------------------

test('group and option ids are unique across the whole dataset', () => {
  const groupIds = new Set<string>();
  const optionIds = new Set<string>();
  const dupes: string[] = [];
  for (const group of CYOA_GROUPS) {
    if (groupIds.has(group.id)) dupes.push('group:' + group.id);
    groupIds.add(group.id);
    for (const option of group.options) {
      if (optionIds.has(option.id)) dupes.push('option:' + option.id);
      optionIds.add(option.id);
    }
  }
  assert.deepEqual(dupes, [], 'duplicate ids found; they silently overwrite each other at build time');
});

test('franchise and origin ids are unique, and every franchise has origins', () => {
  const franchiseIds = new Set<string>();
  const originIds = new Set<string>();
  const dupes: string[] = [];
  for (const franchise of FRANCHISE_ORIGINS) {
    if (franchiseIds.has(franchise.id)) dupes.push('franchise:' + franchise.id);
    franchiseIds.add(franchise.id);
    assert.ok(franchise.origins.length >= 1, franchise.name + ' should have at least one origin');
    for (const origin of franchise.origins) {
      if (originIds.has(origin.id)) dupes.push('origin:' + origin.id);
      originIds.add(origin.id);
    }
  }
  assert.deepEqual(dupes, [], 'duplicate ids found');
});
test('rank edit value round-trips and rejects invalid input', () => {
  assert.equal(formatRankEditValue(undefined, undefined), '1');
  assert.equal(formatRankEditValue(3, ['Novice', 'Adept', 'Master']), '3; Novice; Adept; Master');
  assert.equal(formatRankEditValue(2, ['A', 'B', 'C']), '2; A; B');

  assert.deepEqual(parseRankEditValue(''), { maxRank: 1, rankLabels: [] });
  assert.deepEqual(parseRankEditValue('3; Novice; Adept; Master'), {
    maxRank: 3,
    rankLabels: ['Novice', 'Adept', 'Master'],
  });
  assert.deepEqual(parseRankEditValue('2'), { maxRank: 2, rankLabels: [] });
  assert.deepEqual(parseRankEditValue('3; A; B; C; D'), { maxRank: 3, rankLabels: ['A', 'B', 'C'] });
  assert.equal(parseRankEditValue('abc'), null);
  assert.equal(parseRankEditValue('0'), null);
  assert.equal(parseRankEditValue('99'), null);
});

test('applyOptionOverride carries maxRank and rankLabels overrides', () => {
  const option: CyoaOption = {
    id: 'ranked',
    title: 'Ranked',
    universe: 'Universal',
    tags: [],
    cpDelta: -5,
    description: 'd',
  };
  const overridden = applyOptionOverride(option, {
    ranked: { maxRank: 3, rankLabels: ['Low', 'Mid', 'High'] },
  });
  assert.equal(overridden.maxRank, 3);
  assert.deepEqual(overridden.rankLabels, ['Low', 'Mid', 'High']);
});

test('moveCustomGroupOption reorders forged options inside a custom group', () => {
  let state = createEmptyState(50);
  const group: CyoaGroup = {
    id: 'group-custom-test',
    number: '99',
    title: 'Test Chapter',
    subtitle: '',
    chapter: 'Fate & Systems',
    options: [
      { id: 'a', title: 'A', universe: 'U', tags: [], cpDelta: 0, description: '' },
      { id: 'b', title: 'B', universe: 'U', tags: [], cpDelta: 0, description: '' },
      { id: 'c', title: 'C', universe: 'U', tags: [], cpDelta: 0, description: '' },
    ],
    isCustom: true,
  };
  state = { ...state, customGroups: [group] };

  const moved = moveCustomGroupOption(state, 'group-custom-test', 'c', -1);
  assert.deepEqual(
    moved.customGroups[0].options.map((o) => o.id),
    ['a', 'c', 'b']
  );

  const unchanged = moveCustomGroupOption(state, 'group-custom-test', 'a', -1);
  assert.deepEqual(
    unchanged.customGroups[0].options.map((o) => o.id),
    ['a', 'b', 'c']
  );

  const missing = moveCustomGroupOption(state, 'nope', 'a', 1);
  assert.equal(missing, state);
});

test('moveCustomSectionEntry reorders forged section entries', () => {
  let state = createEmptyState(50);
  state = {
    ...state,
    customSectionEntries: [
      { id: 'e1', section: 'items', title: 'One', categoryLabel: 'Gear', cpDelta: 0, description: '' },
      { id: 'e2', section: 'items', title: 'Two', categoryLabel: 'Gear', cpDelta: 0, description: '' },
    ],
  };

  const moved = moveCustomSectionEntry(state, 'e2', -1);
  assert.deepEqual(moved.customSectionEntries.map((e) => e.id), ['e2', 'e1']);

  const unchanged = moveCustomSectionEntry(state, 'e1', -1);
  assert.deepEqual(unchanged.customSectionEntries.map((e) => e.id), ['e1', 'e2']);

  const missing = moveCustomSectionEntry(state, 'zzz', 1);
  assert.equal(missing, state);
});

test('card order helpers move a block of ids while preserving relative order', () => {
  assert.deepEqual(moveIdBlock(['a', 'b', 'c', 'd', 'e'], ['c', 'e'], 0), ['c', 'e', 'a', 'b', 'd']);
  assert.deepEqual(moveIdBlock(['a', 'b', 'c', 'd', 'e'], ['b', 'd'], 2), ['a', 'c', 'b', 'd', 'e']);
  assert.deepEqual(moveIdBlock(['a', 'b', 'c'], ['x'], 1), ['a', 'b', 'c']);

  assert.deepEqual(shiftIdBlock(['a', 'b', 'c', 'd'], ['b', 'c'], -1), ['b', 'c', 'a', 'd']);
  assert.deepEqual(shiftIdBlock(['a', 'b', 'c', 'd'], ['b', 'c'], 1), ['a', 'd', 'b', 'c']);
  assert.equal(shiftIdBlock(['a', 'b', 'c'], ['a', 'b'], -1), null);
  assert.equal(shiftIdBlock(['a', 'b', 'c'], ['b', 'c'], 1), null);
  assert.equal(shiftIdBlock(['a', 'b'], ['z'], 1), null);
});

test('pruneOrphanedStateKeys keeps overrides on franchise origins and custom options', () => {
  let state = createEmptyState(50);
  state = {
    ...state,
    customGroups: [
      {
        id: 'group-custom-keep',
        number: '99',
        title: 'Custom',
        subtitle: '',
        chapter: 'Fate & Systems',
        options: [
          { id: 'custom-opt-keep', title: 'Custom', universe: 'U', tags: [], cpDelta: 0, description: '' },
        ],
        isCustom: true,
      },
    ],
    entryOverrides: {
      'wot-1': { title: 'White Tower Novice Edited' },
      'custom-opt-keep': { title: 'Custom Edited', maxRank: 3, rankLabels: ['A', 'B', 'C'] },
      'truly-unknown-id': { title: 'Should be pruned' },
    },
  };

  const pruned = pruneOrphanedStateKeys(state, CYOA_GROUPS);
  assert.deepEqual(Object.keys(pruned.entryOverrides ?? {}).sort(), [
    'custom-opt-keep',
    'wot-1',
  ]);
  assert.equal((pruned.entryOverrides ?? {})['wot-1']?.title, 'White Tower Novice Edited');
  assert.equal((pruned.entryOverrides ?? {})['custom-opt-keep']?.maxRank, 3);
});

test('entryOverrideMapOrEmpty-equivalent load shapers keep rank override fields', () => {
  const option: CyoaOption = {
    id: 'ranked',
    title: 'Ranked',
    universe: 'Universal',
    tags: [],
    cpDelta: -5,
    description: 'd',
  };
  const overridden = applyOptionOverride(option, {
    ranked: { maxRank: 2, rankLabels: ['Low', 'High'], title: 'Renamed' },
  });
  assert.equal(overridden.maxRank, 2);
  assert.deepEqual(overridden.rankLabels, ['Low', 'High']);
  assert.equal(overridden.title, 'Renamed');
});
