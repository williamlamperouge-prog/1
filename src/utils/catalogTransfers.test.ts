import { beforeEach, describe, expect, it } from 'vitest';
import type { BuildState, CyoaGroup } from '../types/cyoa';
import {
  clearCatalogMovesForSide,
  countCatalogMovesForSide,
  formatCompendiumToken,
  formatOopToken,
  formatPowerToken,
  loadCatalogContainers,
  parseCatalogToken,
  setCatalogCardTargets,
} from './catalogTransfers';
import { setCardContainers } from './cardOrder';
import {
  calculateBuildMetrics,
  moveCustomOptionsToPowers,
  moveCustomPowersToCompendiumGroup,
} from './cyoaEngine';

function makeBaseState(): BuildState {
  return {
    characterName: 'Test Runner',
    startingBudget: 50,
    selectedDifficultyId: null,
    selectedScenarioId: null,
    selectedMetaIds: [],
    selectedCharacterIds: [],
    selectedOriginId: null,
    selectedPowersOriginId: null,
    selectedOptionIds: ['custom-opt-1'],
    selectedPowerIds: ['custom-pwr-1'],
    selectedSkillIds: [],
    selectedItemIds: [],
    selectedCompanionIds: [],
    selectedMissionIds: [],
    selectedSettingModifierIds: [],
    optionRanks: {},
    customInputs: { 'custom-opt-1': 'note' },
    customGroups: [
      {
        id: '01-mind-custom',
        number: '01',
        title: 'Mind',
        subtitle: 'Custom additions',
        chapter: 'Mind & Psyche',
        isCustom: true,
        options: [
          {
            id: 'custom-opt-1',
            title: 'Arcane Focus',
            universe: 'Original',
            tags: ['Mental'],
            cpDelta: -10,
            requires: ['Test Prereq'],
            description: 'Custom option description.',
            isCustom: true,
          },
        ],
      },
    ],
    customSectionEntries: [
      {
        id: 'custom-pwr-1',
        section: 'powers',
        title: 'Gravity Well',
        universe: 'Original',
        category: 'Lesser',
        categoryLabel: 'Power',
        cpDelta: -15,
        requires: ['Other Prereq'],
        description: 'Custom power description.',
        isCustom: true,
      },
    ],
    entryOverrides: {
      'custom-opt-1': { title: 'Arcane Focus Edited', cpDelta: -12 },
      'custom-pwr-1': { title: 'Gravity Well Edited' },
    },
    deletedIds: [],
  };
}

const sampleBaseGroups: CyoaGroup[] = [
  {
    id: '01-mind',
    number: '01',
    title: 'Mind',
    subtitle: 'Mind options',
    chapter: 'Mind & Psyche',
    options: [],
  },
  {
    id: '02-body',
    number: '02',
    title: 'Body',
    subtitle: 'Body options',
    chapter: 'Form & Species',
    options: [],
  },
];

describe('catalogTransfers', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('parses and formats compendium, powers, and oop tokens', () => {
    expect(parseCatalogToken(formatCompendiumToken('01-mind'))).toEqual({
      surface: 'compendium',
      containerId: '01-mind',
    });
    expect(parseCatalogToken(formatPowerToken('Lesser'))).toEqual({
      surface: 'powers',
      containerId: 'Lesser',
    });
    expect(parseCatalogToken(formatOopToken('Weapons'))).toEqual({
      surface: 'oop',
      containerId: 'Weapons',
    });
    expect(parseCatalogToken('invalid')).toBeNull();
    expect(parseCatalogToken(undefined)).toBeNull();
  });

  it('merges legacy container maps and clears override when returned home', () => {
    const legacyHome = new Map<string, string>([
      ['opt-a', '01-mind'],
      ['pwr-a', 'Lesser'],
      ['oop-a', 'Weapons'],
    ]);
    setCardContainers('compendium', ['opt-a'], '02-body', legacyHome);
    setCardContainers('powers', ['pwr-a'], 'Foundation', legacyHome);
    setCardContainers('oop', ['oop-a'], 'Armor', legacyHome);

    expect(loadCatalogContainers()).toEqual({
      'opt-a': 'compendium:02-body',
      'pwr-a': 'powers:Foundation',
      'oop-a': 'oop:Armor',
    });

    const unifiedHome = new Map<string, string>([
      ['opt-a', 'compendium:01-mind'],
      ['pwr-a', 'powers:Lesser'],
      ['oop-a', 'oop:Weapons'],
    ]);

    // Move built-in option into Powers, then verify counts on both sides.
    setCatalogCardTargets(['opt-a'], 'powers:Foundation', unifiedHome);
    expect(loadCatalogContainers()['opt-a']).toBe('powers:Foundation');
    expect(countCatalogMovesForSide(loadCatalogContainers(), 'compendium', unifiedHome)).toBe(1);
    expect(countCatalogMovesForSide(loadCatalogContainers(), 'powers', unifiedHome)).toBe(3);

    // Return opt-a home — override should be deleted.
    setCatalogCardTargets(['opt-a'], 'compendium:01-mind', unifiedHome);
    expect(loadCatalogContainers()['opt-a']).toBeUndefined();

    // Clear moves touching powers side.
    clearCatalogMovesForSide('powers', unifiedHome);
    expect(loadCatalogContainers()).toEqual({});
  });

  it('moves custom options to Powers preserving ID, selection, CP metrics, overrides, and prereqs', () => {
    const before = makeBaseState();
    const metricsBefore = calculateBuildMetrics(before, sampleBaseGroups, []);

    const after = moveCustomOptionsToPowers(before, ['custom-opt-1'], 'Foundation');
    const metricsAfter = calculateBuildMetrics(after, sampleBaseGroups, []);

    expect(after.customGroups[0].options).toHaveLength(0);
    expect(after.selectedOptionIds).not.toContain('custom-opt-1');
    expect(after.selectedPowerIds).toContain('custom-opt-1');

    const moved = after.customSectionEntries.find((e) => e.id === 'custom-opt-1');
    expect(moved).toBeDefined();
    expect(moved?.section).toBe('powers');
    expect(moved?.category).toBe('Foundation');
    expect(moved?.requires).toEqual(['Test Prereq']);
    expect(after.entryOverrides?.['custom-opt-1']).toEqual(before.entryOverrides?.['custom-opt-1']);
    expect(after.customInputs['custom-opt-1']).toBe('note');
    expect(metricsAfter.remainingCP).toBe(metricsBefore.remainingCP);
    expect(metricsAfter.selectedCount).toBe(metricsBefore.selectedCount);
  });

  it('moves custom powers to Compendium preserving ID, selection, CP metrics, overrides, and prereqs', () => {
    const before = makeBaseState();
    const metricsBefore = calculateBuildMetrics(before, sampleBaseGroups, []);

    const after = moveCustomPowersToCompendiumGroup(
      before,
      ['custom-pwr-1'],
      '02-body',
      sampleBaseGroups
    );
    const metricsAfter = calculateBuildMetrics(after, sampleBaseGroups, []);

    expect(after.customSectionEntries.find((e) => e.id === 'custom-pwr-1')).toBeUndefined();
    expect(after.selectedPowerIds).not.toContain('custom-pwr-1');
    expect(after.selectedOptionIds).toContain('custom-pwr-1');

    const mirror = after.customGroups.find((g) => g.id === '02-body-custom');
    const moved = mirror?.options.find((o) => o.id === 'custom-pwr-1');
    expect(moved).toBeDefined();
    expect(moved?.requires).toEqual(['Other Prereq']);
    expect(after.entryOverrides?.['custom-pwr-1']).toEqual(before.entryOverrides?.['custom-pwr-1']);
    expect(metricsAfter.remainingCP).toBe(metricsBefore.remainingCP);
    expect(metricsAfter.selectedCount).toBe(metricsBefore.selectedCount);
  });
});
