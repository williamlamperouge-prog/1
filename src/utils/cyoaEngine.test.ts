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
import type { BuildState } from '../types/cyoa';
import {
  applyDifficultyOverride,
  applyOriginOverride,
  applyScenarioOverride,
  applySettingOverride,
  areRequirementsMet,
  buildOptionIndex,
  calculateBuildMetrics,
  clearEntryOverride,
  exportBuildMarkdown,
  filterGroups,
  findDifficultyById,
  findOriginById,
  findScenarioById,
  parseCpInput,
  parsePrerequisitesInput,
  parseStartingCpInput,
  selectDifficulty,
  selectOrigin,
  selectPowersOrigin,
  selectScenario,
  setOptionRank,
  toggleOptionSelection,
  togglePowerSelection,
  toggleSectionEntry,
  toggleSettingModifierSelection,
  updateEntryOverride,
} from './cyoaEngine';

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

test('every franchise entry provides strictly 3 SFW and 3 Mature/NSFW origins', () => {
  assert.ok(FRANCHISE_ORIGINS.length >= 31);
  for (const entry of FRANCHISE_ORIGINS) {
    assert.equal(entry.sfwOrigins.length, 3, `${entry.name} should have 3 SFW origins`);
    assert.equal(entry.matureOrigins.length, 3, `${entry.name} should have 3 Mature origins`);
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
  state = toggleSettingModifierSelection(state, 'set-rich-ether');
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
  assert.match(md, /High-Density Leylines/);
  assert.match(md, /Palace-Sanctum Synthesis/);
  assert.match(md, /Countdown/);
});

test('Perks, Drawbacks, and Drawbacks Meta polarity filters separate items cleanly', () => {
  const state = createEmptyState(50);
  const metaGroups = filterGroups(CYOA_GROUPS, state, FRANCHISE_ORIGINS, {
    searchQuery: '',
    selectedTag: 'All',
    ratingFilter: 'all',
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
    ratingFilter: 'all',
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
    ratingFilter: 'all',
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


