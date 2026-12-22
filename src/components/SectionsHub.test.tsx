import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CYOA_SECTIONS } from '../data/sectionsCatalog';
import type { BuildState } from '../types/cyoa';
import { SectionsHub } from './SectionsHub';
import { UiPreferencesProvider } from './UiPreferences';

const baseState = {
  characterName: '',
  startingBudget: 50,
  selectedDifficultyId: null,
  selectedScenarioId: null,
  selectedMetaIds: [],
  selectedCharacterIds: [],
  selectedOriginId: null,
  selectedOriginIds: [],
  selectedPowersOriginId: null,
  selectedOptionIds: [],
  selectedPowerIds: [],
  selectedSkillIds: [],
  selectedItemIds: [],
  selectedCompanionIds: [],
  selectedMissionIds: [],
  selectedSettingModifierIds: [],
  optionRanks: {},
  customInputs: {},
  customGroups: [
    {
      id: 'custom-hub-test',
      number: '99',
      title: 'Custom Hub Section',
      subtitle: 'Extra custom section',
      chapter: 'Fate & Systems',
      isCustom: true,
      options: [],
    },
  ],
  customSectionEntries: [],
  entryOverrides: {},
  deletedIds: [],
} as BuildState;

describe('SectionsHub multi-open behavior', () => {
  it('marks multiple open sections and custom sections as aria-pressed simultaneously', () => {
    const onToggleSection = vi.fn();
    const onToggleAllSections = vi.fn();
    const onToggleCustomSection = vi.fn();

    render(
      <UiPreferencesProvider>
        <SectionsHub
          openSections={['drawbacks', 'powers']}
          openCustomSectionIds={['custom-hub-test']}
          state={baseState}
          onToggleSection={onToggleSection}
          onToggleAllSections={onToggleAllSections}
          onToggleCustomSection={onToggleCustomSection}
        />
      </UiPreferencesProvider>
    );

    expect(screen.getByTestId('section-tile-drawbacks').getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByTestId('section-tile-powers').getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByTestId('section-tile-perks').getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByTestId('section-tile-custom-hub-test').getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByTestId('section-tile-all').getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(screen.getByTestId('section-tile-perks'));
    expect(onToggleSection).toHaveBeenCalledWith('perks');

    fireEvent.click(screen.getByTestId('section-tile-custom-hub-test'));
    expect(onToggleCustomSection).toHaveBeenCalledWith('custom-hub-test');

    fireEvent.click(screen.getByTestId('section-tile-all'));
    expect(onToggleAllSections).toHaveBeenCalledTimes(1);
  });

  it('marks ALL as pressed when all 13 built-in sections are open', () => {
    render(
      <UiPreferencesProvider>
        <SectionsHub
          openSections={CYOA_SECTIONS.map((s) => s.id)}
          openCustomSectionIds={[]}
          state={baseState}
          onToggleSection={vi.fn()}
          onToggleAllSections={vi.fn()}
        />
      </UiPreferencesProvider>
    );

    expect(screen.getByTestId('section-tile-all').getAttribute('aria-pressed')).toBe('true');
  });
});
