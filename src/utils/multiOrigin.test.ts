import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CYOA_GROUPS } from '../data/cyoaGroups';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import type { BuildState } from '../types/cyoa';
import {
  MULTI_ORIGIN_PERK_ID,
  calculateBuildMetrics,
  exportBuildMarkdown,
  getAllSelectedOriginIds,
  getMaxOriginSlots,
  moveCustomEntriesToCategory,
  moveCustomGroupOptionsToGroup,
  selectOrigin,
  setOptionRank,
  toggleOptionSelection,
} from './cyoaEngine';

function makeBaseState(): BuildState {
  return {
    characterName: 'Test Traveler',
    startingBudget: 50,
    selectedDifficultyId: 'diff-standard',
    selectedOriginId: null,
    selectedExtraOriginIds: [],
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

describe('Multiple Origins Meta Perk', () => {
  const firstOrigin = FRANCHISE_ORIGINS[0].origins[0];
  const secondOrigin = FRANCHISE_ORIGINS[1].origins[0];
  const thirdOrigin = FRANCHISE_ORIGINS[2].origins[0];

  it('defaults to 1 origin slot and replaces the primary origin when full', () => {
    let state = makeBaseState();
    assert.equal(getMaxOriginSlots(state), 1);

    state = selectOrigin(state, firstOrigin.id, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
    assert.deepEqual(getAllSelectedOriginIds(state), [firstOrigin.id]);

    state = selectOrigin(state, secondOrigin.id, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
    assert.deepEqual(getAllSelectedOriginIds(state), [secondOrigin.id]);
  });

  it('unlocks extra origin slots per rank, sums CP, and blocks when full', () => {
    let state = makeBaseState();
    state = toggleOptionSelection(state, MULTI_ORIGIN_PERK_ID, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
    assert.equal(getMaxOriginSlots(state), 2);

    state = selectOrigin(state, firstOrigin.id, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
    state = selectOrigin(state, secondOrigin.id, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
    assert.deepEqual(getAllSelectedOriginIds(state), [firstOrigin.id, secondOrigin.id]);

    const blocked = selectOrigin(state, thirdOrigin.id, CYOA_GROUPS, FRANCHISE_ORIGINS);
    assert.match(blocked.blockedReason ?? '', /Origin slots are full/i);
    assert.equal(getAllSelectedOriginIds(blocked.nextState).length, 2);

    const metrics = calculateBuildMetrics(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
    assert.equal(metrics.originDelta, firstOrigin.cpDelta + secondOrigin.cpDelta);

    const markdown = exportBuildMarkdown(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
    assert.ok(markdown.includes(firstOrigin.title));
    assert.ok(markdown.includes(secondOrigin.title));

    // Raising rank unlocks a 3rd slot.
    state = setOptionRank(state, MULTI_ORIGIN_PERK_ID, 2, CYOA_GROUPS, FRANCHISE_ORIGINS);
    assert.equal(getMaxOriginSlots(state), 3);
    state = selectOrigin(state, thirdOrigin.id, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
    assert.deepEqual(getAllSelectedOriginIds(state), [
      firstOrigin.id,
      secondOrigin.id,
      thirdOrigin.id,
    ]);

    // Lowering rank trims extra origins beyond the new cap.
    state = setOptionRank(state, MULTI_ORIGIN_PERK_ID, 1, CYOA_GROUPS, FRANCHISE_ORIGINS);
    assert.deepEqual(getAllSelectedOriginIds(state), [firstOrigin.id, secondOrigin.id]);

    // Removing the perk trims down to the primary origin and reports the removed extra origin.
    const removed = toggleOptionSelection(state, MULTI_ORIGIN_PERK_ID, CYOA_GROUPS, FRANCHISE_ORIGINS);
    assert.deepEqual(getAllSelectedOriginIds(removed.nextState), [firstOrigin.id]);
    assert.ok(removed.cascadedIds.includes(secondOrigin.id));
  });

  it('promotes the first extra origin when the primary origin is removed', () => {
    let state = makeBaseState();
    state = toggleOptionSelection(state, MULTI_ORIGIN_PERK_ID, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
    state = selectOrigin(state, firstOrigin.id, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
    state = selectOrigin(state, secondOrigin.id, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;

    state = selectOrigin(state, firstOrigin.id, CYOA_GROUPS, FRANCHISE_ORIGINS).nextState;
    assert.equal(state.selectedOriginId, secondOrigin.id);
    assert.deepEqual(state.selectedExtraOriginIds, []);
  });
});

describe('cross-grid custom card move helpers', () => {
  it('moves custom options into another chapter mirror group', () => {
    const baseState: BuildState = {
      ...makeBaseState(),
      customGroups: [
        {
          id: `${CYOA_GROUPS[0].id}-custom`,
          number: CYOA_GROUPS[0].number,
          title: CYOA_GROUPS[0].title,
          subtitle: 'Custom',
          chapter: CYOA_GROUPS[0].chapter,
          isCustom: true,
          options: [
            {
              id: 'custom-opt-move-1',
              title: 'Moved Option',
              universe: 'Universal',
              tags: [],
              cpDelta: -5,
              description: 'Test',
              isCustom: true,
            },
          ],
        },
      ],
    };

    const next = moveCustomGroupOptionsToGroup(
      baseState,
      ['custom-opt-move-1'],
      CYOA_GROUPS[1].id,
      CYOA_GROUPS
    );
    assert.equal(
      next.customGroups.find((g) => g.id === `${CYOA_GROUPS[0].id}-custom`)?.options.length,
      0
    );
    assert.deepEqual(
      next.customGroups.find((g) => g.id === `${CYOA_GROUPS[1].id}-custom`)?.options.map((o) => o.id),
      ['custom-opt-move-1']
    );
  });

  it('moves custom power entries to a different power category', () => {
    const baseState: BuildState = {
      ...makeBaseState(),
      customSectionEntries: [
        {
          id: 'custom-pwr-1',
          section: 'powers',
          category: 'Lesser Powers',
          categoryLabel: 'Custom',
          title: 'Spark',
          cpDelta: -2,
          description: 'Small spark',
          isCustom: true,
        },
      ],
    };
    const next = moveCustomEntriesToCategory(baseState, ['custom-pwr-1'], 'Magic and Mystic Powers');
    assert.equal(next.customSectionEntries[0].category, 'Magic and Mystic Powers');
  });
});
