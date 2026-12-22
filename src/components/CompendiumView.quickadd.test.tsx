// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { CompendiumView } from './CompendiumView';
import type { CyoaGroup } from '../types/cyoa';
import type { CompendiumFilters } from '../utils/cyoaEngine';
import { StorageKeys } from '../utils/storage';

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

  it('toggles a chapter closed on first click, persists state, and reopens it in list view', () => {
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
      />
    );

    const toggleBtn = screen.getByTestId('toggle-chapter-group-1');
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');
    expect(document.getElementById('chapter-body-group-1')).not.toBeNull();

    fireEvent.click(toggleBtn);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById('chapter-body-group-1')).toBeNull();

    const saved = JSON.parse(localStorage.getItem(StorageKeys.FOLDER_STATE) ?? '{}');
    expect(saved['list-chapter:group-1']).toBe(false);

    fireEvent.click(toggleBtn);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');
    expect(document.getElementById('chapter-body-group-1')).not.toBeNull();

    const savedAfterReopen = JSON.parse(localStorage.getItem(StorageKeys.FOLDER_STATE) ?? '{}');
    expect(savedAfterReopen['list-chapter:group-1']).toBe(true);
  });

  it('collapses a default-open chapter folder on the first click in folder view', () => {
    localStorage.setItem(StorageKeys.COMPENDIUM_LAYOUT, 'folders');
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
      />
    );

    const folderSection = screen.getByLabelText('Mind & Psyche folder');
    const folderToggle = folderSection.querySelector('[role="button"]');
    expect(folderToggle).not.toBeNull();
    expect(folderToggle!.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(folderToggle!);
    expect(folderToggle!.getAttribute('aria-expanded')).toBe('false');
    const saved = JSON.parse(localStorage.getItem(StorageKeys.FOLDER_STATE) ?? '{}');
    expect(saved['chapter:Mind & Psyche']).toBe(false);
  });
});
