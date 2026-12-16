// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { CompendiumView } from './CompendiumView';
import type { CyoaGroup } from '../types/cyoa';
import type { CompendiumFilters } from '../utils/cyoaEngine';

const GROUPS: CyoaGroup[] = [
  {
    id: 'group-1',
    number: '01',
    title: 'Psychic',
    subtitle: 'test',
    chapter: 'Mind & Psyche',
    options: [
      {
        id: 'opt-a',
        title: 'Option A',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: -5,
        description: 'A',
      },
      {
        id: 'opt-b',
        title: 'Option B',
        universe: 'Universal',
        tags: ['Mental'],
        cpDelta: 5,
        description: 'B',
      },
    ],
  },
];

const STATE = {
  characterName: 'x',
  startingBudget: 50,
  selectedDifficultyId: null,
  selectedOriginId: null,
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
} as Parameters<typeof CompendiumView>[0]['state'];

const FILTERS: CompendiumFilters = {
  searchQuery: '',
  selectedTag: 'All',
  selectionFilter: 'all',
  chapterFilter: 'All',
  polarityFilter: 'all',
};

describe('CompendiumView quick-add', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('calls onAddCustomOption after filling the quick-add form', async () => {
    const onAddCustomOption = vi.fn();
    render(
      <CompendiumView
        groups={GROUPS}
        franchises={[]}
        state={STATE}
        filters={FILTERS}
        onUpdateFilters={vi.fn()}
        onToggleOption={vi.fn()}
        onChangeRank={vi.fn()}
        onChangeCustomInput={vi.fn()}
        onUpdateOverride={vi.fn()}
        onClearOverride={vi.fn()}
        onAddCustomOption={onAddCustomOption}
      />
    );

    fireEvent.click(screen.getByLabelText('Insert a choice before this card (position 1)'));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/Title/), {
      target: { value: 'Quick Choice' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Insert Choice' }));

    await waitFor(() => {
      expect(onAddCustomOption).toHaveBeenCalledTimes(1);
    });
    const [groupId, option] = onAddCustomOption.mock.calls[0];
    expect(groupId).toBe('group-1');
    expect(option.title).toBe('Quick Choice');
    expect(option.isCustom).toBe(true);
  });
});
