import { describe, expect, it } from 'vitest';
import type { BuildState, CyoaGroup, SectionEntryOption } from '../types/cyoa';
import {
  applyBackupImport,
  createBackupEnvelope,
  DEFAULT_SCOPE_SELECTION,
  parseBackupJsonText,
} from './backupEngine';
import {
  applyDifficultyOverride,
  applySectionEntryOverride,
  filterGroups,
  pruneInvalidSelections,
  buildOptionIndex,
} from './cyoaEngine';
import { shapeEntryOverride } from './persistedEditsSchema';
import { applyTombstonesToGroups } from './tombstones';
import { createZipBlob } from './zipArchive';

function makeBaseState(overrides: Partial<BuildState> = {}): BuildState {
  return {
    characterName: 'Local Hero',
    startingBudget: 50,
    selectedDifficultyId: 'diff-standard',
    selectedOriginId: 'orig-local',
    selectedExtraOriginIds: [],
    selectedPowersOriginId: null,
    selectedScenarioId: null,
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
    deletedIds: [],
    entryOverrides: {},
    ...overrides,
  };
}

describe('Remaining critical fixes (C1–C6)', () => {
  it('C1: merge-prefer-incoming unions selection arrays instead of wiping local picks', async () => {
    const local = makeBaseState({
      characterName: 'Local',
      startingBudget: 50,
      selectedOptionIds: ['opt-local', 'opt-shared'],
      selectedPowerIds: ['pwr-local'],
      selectedSettingModifierIds: ['set-local'],
      optionRanks: { 'opt-local': 2, 'opt-shared': 1 },
      customInputs: { 'opt-local': 'mine', 'opt-shared': 'old' },
    });
    const incomingState = makeBaseState({
      characterName: 'Incoming',
      startingBudget: 120,
      selectedOptionIds: ['opt-incoming', 'opt-shared'],
      selectedPowerIds: ['pwr-incoming'],
      selectedSettingModifierIds: ['set-incoming'],
      optionRanks: { 'opt-shared': 3 },
      customInputs: { 'opt-shared': 'new' },
    });
    const envelope = await createBackupEnvelope(incomingState, 'full');
    const parsed = await parseBackupJsonText(JSON.stringify(envelope));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const { nextState } = applyBackupImport(
      local,
      parsed,
      'merge-prefer-incoming',
      DEFAULT_SCOPE_SELECTION
    );

    expect(nextState.characterName).toBe('Incoming');
    expect(nextState.startingBudget).toBe(120);
    expect(nextState.selectedOptionIds).toEqual(
      expect.arrayContaining(['opt-local', 'opt-incoming', 'opt-shared'])
    );
    expect(nextState.selectedPowerIds).toEqual(
      expect.arrayContaining(['pwr-local', 'pwr-incoming'])
    );
    expect(nextState.selectedSettingModifierIds).toEqual(
      expect.arrayContaining(['set-local', 'set-incoming'])
    );
    expect(nextState.optionRanks['opt-shared']).toBe(3);
    expect(nextState.customInputs['opt-shared']).toBe('new');
    expect(nextState.customInputs['opt-local']).toBe('mine');
  });

  it('C2: preserves maxRank, rankLabels, drawbackMultiplier, scenarioMultiplier, and grantsTags overrides', () => {
    const shaped = shapeEntryOverride({
      maxRank: 4.4,
      rankLabels: ['I', 'II', 'III', 'IV'],
      drawbackMultiplier: 1.5,
      scenarioMultiplier: 2.25,
      grantsTags: ['TagA', 'TagB'],
    });
    expect(shaped.maxRank).toBe(4);
    expect(shaped.drawbackMultiplier).toBe(1.5);
    expect(shaped.scenarioMultiplier).toBe(2.25);
    expect(shaped.grantsTags).toEqual(['TagA', 'TagB']);

    const customEntry: SectionEntryOption = {
      id: 'custom-diff-1',
      section: 'difficulty',
      title: 'Custom',
      categoryLabel: 'Custom',
      cpDelta: 80,
      description: 'desc',
      isCustom: true,
    };
    const overriddenEntry = applySectionEntryOverride(customEntry, {
      'custom-diff-1': shaped,
    });
    expect(overriddenEntry.maxRank).toBe(4);
    expect(overriddenEntry.rankLabels).toEqual(['I', 'II', 'III', 'IV']);
    expect(overriddenEntry.drawbackMultiplier).toBe(1.5);
    expect(overriddenEntry.scenarioMultiplier).toBe(2.25);
    expect(overriddenEntry.grantsTags).toEqual(['TagA', 'TagB']);

    const overriddenDiff = applyDifficultyOverride(
      {
        id: 'diff-standard',
        title: 'Standard',
        startingCP: 50,
        drawbackMultiplier: 1,
        scenarioMultiplier: 1,
        summary: '',
        notes: '',
      },
      { 'diff-standard': shaped }
    );
    expect(overriddenDiff.drawbackMultiplier).toBe(1.5);
    expect(overriddenDiff.scenarioMultiplier).toBe(2.25);
  });

  it('C5: pruneInvalidSelections drops dependents when prerequisite power is tombstoned', () => {
    const dependentOption = {
      id: 'dep-opt',
      title: 'Dependent',
      universe: 'Original',
      tags: ['System' as const],
      cpDelta: -5,
      requires: ['pwr-deleted-test'],
      description: 'Needs power',
    };
    const group: CyoaGroup = {
      id: 'g1',
      number: '01',
      title: 'Group',
      subtitle: '',
      chapter: 'Fate & Systems',
      options: [dependentOption],
    };
    const customPower: SectionEntryOption = {
      id: 'pwr-deleted-test',
      section: 'powers',
      title: 'Deleted Power',
      categoryLabel: 'Custom',
      cpDelta: -5,
      description: '',
      isCustom: true,
    };
    const optionIndex = buildOptionIndex([group]);
    const result = pruneInvalidSelections(
      ['dep-opt'],
      {},
      optionIndex,
      null,
      ['pwr-deleted-test'],
      [],
      {},
      [],
      null,
      [customPower],
      ['pwr-deleted-test']
    );
    expect(result.selectedPowerIds).toEqual([]);
    expect(result.selectedOptionIds).toEqual([]);
    expect(result.removedIds).toContain('dep-opt');
  });

  it('C6: applyBackupImport applies tombstones so deleted custom entries do not resurrect', async () => {
    const deadEntry: SectionEntryOption = {
      id: 'custom-dead-1',
      section: 'skills',
      title: 'Dead Skill',
      categoryLabel: 'Custom',
      cpDelta: -5,
      description: '',
      isCustom: true,
    };
    const local = makeBaseState({
      deletedIds: ['custom-dead-1'],
      customSectionEntries: [],
    });
    const incoming = makeBaseState({
      customSectionEntries: [deadEntry],
      deletedIds: [],
    });
    const env = await createBackupEnvelope(incoming, 'full');
    const parsed = await parseBackupJsonText(JSON.stringify(env));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const { nextState } = applyBackupImport(
      local,
      parsed,
      'merge-keep-local',
      DEFAULT_SCOPE_SELECTION
    );
    expect(nextState.customSectionEntries.find((e) => e.id === 'custom-dead-1')).toBeUndefined();
    expect(nextState.deletedIds).toContain('custom-dead-1');
  });
});

describe('Performance regressions & archive helpers (#28, #29, #30)', () => {
  it('filters 600 options with lock state and query quickly without blowing up', () => {
    const options = Array.from({ length: 600 }, (_, i) => ({
      id: `perf-opt-${i}`,
      title: `Perf Option ${i}`,
      universe: 'Original',
      tags: ['System' as const],
      cpDelta: i % 2 === 0 ? -10 : 10,
      requires: i % 3 === 0 ? ['perf-opt-1'] : undefined,
      description: `Description for Pokémon test option number ${i}`,
    }));
    const groups: CyoaGroup[] = [
      {
        id: 'perf-group',
        number: '01',
        title: 'Perf Group',
        subtitle: '',
        chapter: 'Fate & Systems',
        options,
      },
    ];
    const state = makeBaseState({ selectedOptionIds: ['perf-opt-1'] });
    const start = performance.now();
    const filtered = filterGroups(groups, state, [], {
      searchQuery: 'pokemon',
      polarityFilter: 'all',
      chapterFilter: 'All',
      selectedTag: 'All',
      selectionFilter: 'unlocked',
    });
    const elapsedMs = performance.now() - start;
    expect(filtered[0]?.options.length).toBe(600);
    expect(elapsedMs).toBeLessThan(250);
  });

  it('single-pass applyTombstonesToGroups preserves untouched array references', () => {
    const groups: CyoaGroup[] = [
      {
        id: 'g-keep',
        number: '01',
        title: 'Keep',
        subtitle: '',
        chapter: 'Fate & Systems',
        options: [
          {
            id: 'opt-1',
            title: 'One',
            universe: 'Original',
            tags: [],
            cpDelta: 0,
            description: '',
          },
        ],
      },
    ];
    expect(applyTombstonesToGroups(groups, ['non-existent-id'])).toBe(groups);
  });

  it('createZipBlob produces a non-empty zip Blob', () => {
    const blob = createZipBlob([{ path: 'hello.txt', content: 'Multiverse Codex' }]);
    expect(blob.type).toBe('application/zip');
    expect(blob.size).toBeGreaterThan(22);
  });
});
