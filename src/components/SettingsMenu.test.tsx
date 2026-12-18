// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { SettingsMenu } from './SettingsMenu';
import { UiPreferencesProvider } from './UiPreferences';
import { ReorderableCardGrid } from './ReorderableCardGrid';
import { OptionCard } from './OptionCard';
import { SettingPanel } from './SettingView';
import { ScenarioPanel } from './ScenarioView';
import type { BuildState } from '../types/cyoa';

const BASE_STATE: BuildState = {
  characterName: 'Test',
  startingBudget: 50,
  selectedDifficultyId: 'diff-standard',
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
  customSectionEntries: [
    {
      id: 'custom-setting-1',
      section: 'setting',
      category: 'World & Reality Modifiers',
      title: 'Forged Reality Rule',
      universe: 'Universal',
      categoryLabel: 'Custom',
      cpDelta: 0,
      description: 'Editable forged setting entry',
      isCustom: true,
    },
    {
      id: 'custom-power-leak',
      section: 'powers',
      category: 'World & Reality Modifiers',
      title: 'Leaked Power Entry',
      universe: 'Universal',
      categoryLabel: 'Custom',
      cpDelta: 0,
      description: 'Must not appear in setting panel',
      isCustom: true,
    },
    {
      id: 'custom-scenario-1',
      section: 'scenario',
      title: 'Forged Arrival',
      universe: 'Universal',
      categoryLabel: 'Custom',
      cpDelta: 5,
      description: 'Editable forged scenario entry',
      isCustom: true,
    },
  ],
  deletedIds: [],
  entryOverrides: {},
};

describe('SettingsMenu UI preference toggles', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('exposes Quick-Add Ghost Cards and Drag-and-Drop Card Reordering toggles and applies them', () => {
    const onQuickAdd = vi.fn();
    render(
      <UiPreferencesProvider>
        <SettingsMenu onOpenIdList={() => undefined} onOpenIdEditor={() => undefined} />
        <ReorderableCardGrid
          orderKey="settings-test"
          items={[
            { id: 'a', node: <div>Card A</div> },
            { id: 'b', node: <div>Card B</div> },
          ]}
          onQuickAdd={onQuickAdd}
        />
      </UiPreferencesProvider>
    );

    expect(screen.getByLabelText('Drag to reorder this card (position 1)')).toBeTruthy();
    expect(screen.getByLabelText('Select card 1 for multi-move')).toBeTruthy();
    expect(screen.getByLabelText('Insert a choice before this card (position 1)')).toBeTruthy();

    fireEvent.click(screen.getByLabelText('Open settings menu'));
    const quickAddToggle = screen.getByLabelText('Quick-Add Ghost Cards') as HTMLInputElement;
    const reorderToggle = screen.getByLabelText('Drag-and-Drop Card Reordering') as HTMLInputElement;
    expect(quickAddToggle.checked).toBe(true);
    expect(reorderToggle.checked).toBe(true);

    fireEvent.click(quickAddToggle);
    expect(screen.queryByLabelText('Insert a choice before this card (position 1)')).toBeNull();

    fireEvent.click(reorderToggle);
    expect(screen.queryByLabelText('Drag to reorder this card (position 1)')).toBeNull();
    expect(screen.queryByLabelText('Select card 1 for multi-move')).toBeNull();

    const stored = JSON.parse(localStorage.getItem('multiverse_codex_ui_prefs_v1') ?? '{}');
    expect(stored.showQuickAdd).toBe(false);
    expect(stored.showCardReorder).toBe(false);
  });

  it('OptionCard hides read-only prerequisites and double-click hints when prefs are disabled', () => {
    localStorage.setItem(
      'multiverse_codex_ui_prefs_v1',
      JSON.stringify({
        textScale: 1,
        showEditor: false,
        showPrerequisites: false,
        showLedger: true,
        showQuickAdd: true,
        showCardReorder: true,
      })
    );

    const { rerender } = render(
      <UiPreferencesProvider>
        <OptionCard
          option={{
            id: 'opt-ro',
            title: 'Read Only Opt',
            universe: 'Universal',
            tags: ['System'],
            cpDelta: -5,
            requires: ['Some Prereq'],
            description: '',
          }}
          isSelected={false}
          rank={1}
          customValue=""
          requirementsMet={false}
          missingRequirements={['Some Prereq']}
          onToggle={() => undefined}
          onChangeRank={() => undefined}
          onChangeCustomInput={() => undefined}
        />
      </UiPreferencesProvider>
    );

    expect(screen.queryByText(/Requires: Some Prereq/)).toBeNull();

    rerender(
      <UiPreferencesProvider>
        <OptionCard
          option={{
            id: 'opt-ed',
            title: 'Editable Opt',
            universe: 'Universal',
            tags: ['System'],
            cpDelta: -5,
            requires: ['Some Prereq'],
            description: '',
          }}
          isSelected={false}
          rank={1}
          customValue=""
          requirementsMet={false}
          missingRequirements={['Some Prereq']}
          onToggle={() => undefined}
          onChangeRank={() => undefined}
          onChangeCustomInput={() => undefined}
          onUpdateOverride={() => undefined}
        />
      </UiPreferencesProvider>
    );

    expect(screen.queryByText('Double-click to add a description')).toBeNull();
    expect(screen.queryByText('Ranks: 1 — double-click to add ranks')).toBeNull();
  });

  it('SettingPanel filters custom entries by section and enables editing custom entries', () => {
    const onUpdateCustom = vi.fn();
    render(
      <UiPreferencesProvider>
        <SettingPanel
          state={BASE_STATE}
          activeOriginLabel={null}
          onToggleSettingModifier={() => undefined}
          onToggleCustomEntry={() => undefined}
          onDeleteCustomEntry={() => undefined}
          onOpenCharacterOrigins={() => undefined}
          onUpdateOverride={() => undefined}
          onClearOverride={() => undefined}
          onUpdateCustomSectionEntry={onUpdateCustom}
        />
      </UiPreferencesProvider>
    );

    expect(screen.getByText('Forged Reality Rule')).toBeTruthy();
    expect(screen.queryByText('Leaked Power Entry')).toBeNull();

    fireEvent.doubleClick(screen.getByTestId('edit-custom-title-custom-setting-1'));
    const input = screen.getByTestId('edit-custom-title-custom-setting-1-input');
    fireEvent.change(input, { target: { value: 'Updated Reality Rule' } });
    fireEvent.click(screen.getByLabelText('Save Title'));
    expect(onUpdateCustom).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'custom-setting-1', title: 'Updated Reality Rule' })
    );
  });

  it('ScenarioPanel enables editing forged scenario entries', () => {
    const onUpdateCustom = vi.fn();
    render(
      <UiPreferencesProvider>
        <ScenarioPanel
          state={BASE_STATE}
          onSelectScenario={() => undefined}
          onToggleCustomEntry={() => undefined}
          onDeleteCustomEntry={() => undefined}
          onUpdateOverride={() => undefined}
          onClearOverride={() => undefined}
          onUpdateCustomSectionEntry={onUpdateCustom}
        />
      </UiPreferencesProvider>
    );

    fireEvent.doubleClick(screen.getByTestId('edit-custom-title-custom-scenario-1'));
    const input = screen.getByTestId('edit-custom-title-custom-scenario-1-input');
    fireEvent.change(input, { target: { value: 'Updated Arrival' } });
    fireEvent.click(screen.getByLabelText('Save Title'));
    expect(onUpdateCustom).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'custom-scenario-1', title: 'Updated Arrival' })
    );
  });
});
