import { describe, expect, it } from 'vitest';
import { SETTING_MODIFIER_OPTIONS } from '../data/powersAndSetting';
import { DEFAULT_BUILD_STATE } from '../hooks/useBuildPersistence';
import type { BuildState, CyoaGroup, SectionEntryOption } from '../types/cyoa';
import {
  buildOptionIndex,
  pruneInvalidSelections,
  selectScenario,
  toggleOptionSelection,
  toggleSettingModifierSelection,
} from './cyoaEngine';

const makeCustomEntry = (overrides: Partial<SectionEntryOption>): SectionEntryOption => ({
  id: 'custom-entry',
  section: 'powers',
  categoryLabel: 'Custom',
  title: 'Custom Entry',
  cpDelta: -10,
  description: 'Test custom entry',
  ...overrides,
});

const makeState = (overrides: Partial<BuildState> = {}): BuildState => ({
  ...DEFAULT_BUILD_STATE,
  customSectionEntries: [],
  customGroups: [],
  entryOverrides: {},
  selectedOptionIds: [],
  selectedPowerIds: [],
  selectedSettingModifierIds: [],
  selectedScenarioId: null,
  selectedPowersOriginId: null,
  selectedDifficultyId: null,
  selectedMetaIds: [],
  selectedCharacterIds: [],
  selectedSkillIds: [],
  selectedItemIds: [],
  selectedCompanionIds: [],
  selectedMissionIds: [],
  optionRanks: {},
  customInputs: {},
  ...overrides,
});

describe('H1: pruneInvalidSelections preserves custom powers, settings, and scenarios', () => {
  it('keeps selected custom power, setting modifier, and scenario when toggling an unrelated option', () => {
    const unrelatedGroup: CyoaGroup = {
      id: 'grp-unrelated',
      number: '99',
      title: 'Test Group',
      subtitle: '',
      chapter: 'Drawbacks Meta',
      options: [
        {
          id: 'opt-unrelated',
          title: 'Unrelated Perk',
          universe: 'Original',
          cpDelta: -10,
          tags: [],
          description: 'Nothing conflicts with this.',
        },
      ],
    };

    const customPower = makeCustomEntry({
      id: 'custom-pwr-1',
      section: 'powers',
      title: 'Starforge',
    });
    const customSetting = makeCustomEntry({
      id: 'custom-set-1',
      section: 'setting',
      title: 'Amber Skies',
    });
    const customScenario = makeCustomEntry({
      id: 'custom-scen-1',
      section: 'scenario',
      title: 'Dawn Convergence',
      cpDelta: 50,
    });

    const state = makeState({
      customSectionEntries: [customPower, customSetting, customScenario],
      selectedPowerIds: [customPower.id],
      selectedSettingModifierIds: [customSetting.id],
      selectedScenarioId: customScenario.id,
    });

    const { nextState, cascadedIds } = toggleOptionSelection(state, 'opt-unrelated', [unrelatedGroup], []);

    expect(cascadedIds).toEqual([]);
    expect(nextState.selectedOptionIds).toEqual(['opt-unrelated']);
    expect(nextState.selectedPowerIds).toEqual([customPower.id]);
    expect(nextState.selectedSettingModifierIds).toEqual([customSetting.id]);
    expect(nextState.selectedScenarioId).toBe(customScenario.id);
  });

  it('prunes a custom entry whose prerequisite is removed', () => {
    const reqGroup: CyoaGroup = {
      id: 'grp-req',
      number: '98',
      title: 'Req Group',
      subtitle: '',
      chapter: 'Drawbacks Meta',
      options: [
        {
          id: 'opt-anchor',
          title: 'Anchor Trait',
          universe: 'Original',
          cpDelta: -10,
          tags: [],
          description: 'Required anchor.',
        },
      ],
    };

    const dependentPower = makeCustomEntry({
      id: 'custom-pwr-dep',
      section: 'powers',
      title: 'Tethered Power',
      requires: ['opt-anchor'],
    });

    const optionIndex = buildOptionIndex([reqGroup]);
    const pruned = pruneInvalidSelections(
      [],
      {},
      optionIndex,
      null,
      [dependentPower.id],
      [],
      {},
      [],
      null,
      [dependentPower]
    );

    expect(pruned.selectedPowerIds).toEqual([]);
    expect(pruned.removedIds).toContain(dependentPower.id);
  });
});

describe('H5: toggleSettingModifierSelection and selectScenario enforce rules and prune on add', () => {
  it('prunes conflicting options when adding a setting modifier', () => {
    const targetMod = SETTING_MODIFIER_OPTIONS.find((m) => !m.requires || m.requires.length === 0);
    expect(targetMod).toBeDefined();
    const targetModId = targetMod!.id;

    const testGroup: CyoaGroup = {
      id: 'grp-conflict',
      number: '97',
      title: 'Conflict Group',
      subtitle: '',
      chapter: 'Drawbacks Meta',
      options: [
        {
          id: 'opt-dislikes-mod',
          title: 'Quiet World Only',
          universe: 'Original',
          cpDelta: -10,
          tags: [],
          description: 'Cannot be kept with the chosen modifier.',
          requires: [`NOT ${targetModId}`],
        },
      ],
    };

    const stateWithBuiltInMod = makeState({
      selectedOptionIds: ['opt-dislikes-mod'],
    });
    const next = toggleSettingModifierSelection(
      stateWithBuiltInMod,
      targetModId,
      [testGroup],
      []
    );
    expect(next.selectedSettingModifierIds).toEqual([targetModId]);
    expect(next.selectedOptionIds).toEqual([]);
  });

  it('blocks a custom scenario when its prerequisites are unmet and prunes conflicts on select and clear', () => {
    const testGroup: CyoaGroup = {
      id: 'grp-scen',
      number: '96',
      title: 'Scenario Group',
      subtitle: '',
      chapter: 'Drawbacks Meta',
      options: [
        {
          id: 'opt-scen-key',
          title: 'Scenario Key',
          universe: 'Original',
          cpDelta: -10,
          tags: [],
          description: 'Unlocks custom scenario.',
        },
        {
          id: 'opt-scen-clash',
          title: 'Scenario Clash',
          universe: 'Original',
          cpDelta: -10,
          tags: [],
          description: 'Removed when custom scenario is selected.',
          requires: ['NOT custom-scen-gated'],
        },
        {
          id: 'opt-scen-child',
          title: 'Scenario Child',
          universe: 'Original',
          cpDelta: -10,
          tags: [],
          description: 'Removed when custom scenario is cleared.',
          requires: ['custom-scen-gated'],
        },
      ],
    };

    const customScenario = makeCustomEntry({
      id: 'custom-scen-gated',
      section: 'scenario',
      title: 'Gated Scenario',
      requires: ['opt-scen-key'],
      cpDelta: 25,
    });

    const blockedState = makeState({
      customSectionEntries: [customScenario],
      selectedOptionIds: ['opt-scen-clash'],
    });
    const blockedResult = selectScenario(blockedState, customScenario.id, [testGroup], []);
    expect(blockedResult.selectedScenarioId).toBeNull();
    expect(blockedResult.selectedOptionIds).toEqual(['opt-scen-clash']);

    const unlockedState = makeState({
      customSectionEntries: [customScenario],
      selectedOptionIds: ['opt-scen-key', 'opt-scen-clash', 'opt-scen-child'],
    });
    const selectedResult = selectScenario(unlockedState, customScenario.id, [testGroup], []);
    expect(selectedResult.selectedScenarioId).toBe(customScenario.id);
    expect(selectedResult.selectedOptionIds).toContain('opt-scen-key');
    expect(selectedResult.selectedOptionIds).toContain('opt-scen-child');
    expect(selectedResult.selectedOptionIds).not.toContain('opt-scen-clash');

    const clearedResult = selectScenario(selectedResult, customScenario.id, [testGroup], []);
    expect(clearedResult.selectedScenarioId).toBeNull();
    expect(clearedResult.selectedOptionIds).toEqual(['opt-scen-key']);
  });
});
