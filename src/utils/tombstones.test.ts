import { describe, expect, it } from 'vitest';
import { applyStateTombstones, applyTombstonesToGroups, withTombstones } from './tombstones';
import type { BuildState, CyoaGroup } from '../types/cyoa';

const group = (id: string, optionIds: string[]): CyoaGroup => ({
  id,
  number: '1',
  title: id,
  subtitle: '',
  chapter: 'Fate & Systems',
  options: optionIds.map((optionId) => ({
    id: optionId,
    title: optionId,
    universe: 'U',
    tags: [],
    cpDelta: 0,
    description: '',
  })),
});

describe('applyTombstonesToGroups', () => {
  it('drops tombstoned groups and options', () => {
    const groups = [group('g1', ['a', 'b']), group('g2', ['c'])];
    const next = applyTombstonesToGroups(groups, ['g2', 'a']);
    expect(next.map((g) => g.id)).toEqual(['g1']);
    expect(next[0].options.map((o) => o.id)).toEqual(['b']);
  });

  it('is a no-op with no tombstones', () => {
    const groups = [group('g1', ['a'])];
    expect(applyTombstonesToGroups(groups, undefined)).toBe(groups);
  });
});

describe('applyStateTombstones / withTombstones', () => {
  const base: BuildState = {
    characterName: 'X',
    startingBudget: 50,
    selectedDifficultyId: null,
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
    customGroups: [group('custom-1', [])],
    customSectionEntries: [],
  };

  it('records tombstones deduplicated', () => {
    const next = withTombstones(withTombstones(base, ['a']), ['a', 'b']);
    expect(next.deletedIds).toEqual(['a', 'b']);
  });

  it('filters custom content by tombstones', () => {
    const next = applyStateTombstones(withTombstones(base, ['custom-1']));
    expect(next.customGroups).toEqual([]);
  });
});
