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
import { InlineEditField } from './InlineEditField';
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

  it('applies Grid Columns, persists Show Hero Banner, and enforces independent inline editing locks', () => {
    render(
      <UiPreferencesProvider>
        <SettingsMenu onOpenIdList={() => undefined} onOpenIdEditor={() => undefined} />
        <ReorderableCardGrid
          orderKey="cols-test"
          items={[
            { id: 'a', node: <div>Card A</div> },
            { id: 'b', node: <div>Card B</div> },
          ]}
        />
        <InlineEditField
          testId="scope-card"
          editScope="card"
          value="Card Title"
          fieldLabel="Card Title"
          mode="text"
          onCommit={() => undefined}
        />
        <InlineEditField
          testId="scope-chapter"
          editScope="chapter"
          value="Chapter Title"
          fieldLabel="Chapter Title"
          mode="text"
          onCommit={() => undefined}
        />
        <InlineEditField
          testId="scope-section"
          editScope="section"
          value="Section Title"
          fieldLabel="Section Title"
          mode="text"
          onCommit={() => undefined}
        />
      </UiPreferencesProvider>
    );

    const grid = screen.getByTestId('reorder-grid-cols-test');
    expect(grid.className).toContain('md:grid-cols-2');

    fireEvent.click(screen.getByLabelText('Open settings menu'));
    fireEvent.click(screen.getByRole('button', { name: '4' }));
    expect(grid.className).toContain('lg:grid-cols-4');

    const showHeroToggle = screen.getByLabelText('Show Hero Banner') as HTMLInputElement;
    expect(showHeroToggle.checked).toBe(true);
    fireEvent.click(showHeroToggle);
    expect(showHeroToggle.checked).toBe(false);

    // Lock only card editing
    fireEvent.click(screen.getByLabelText('Lock Card Editing'));
    fireEvent.doubleClick(screen.getByTestId('scope-card'));
    expect(screen.queryByTestId('scope-card-input')).toBeNull();
    fireEvent.doubleClick(screen.getByTestId('scope-chapter'));
    expect(screen.getByTestId('scope-chapter-input')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Cancel editing Chapter Title'));

    // Lock only chapter editing (also unlock card editing)
    fireEvent.click(screen.getByLabelText('Lock Card Editing'));
    fireEvent.click(screen.getByLabelText('Lock Chapter Editing'));
    fireEvent.doubleClick(screen.getByTestId('scope-chapter'));
    expect(screen.queryByTestId('scope-chapter-input')).toBeNull();
    fireEvent.doubleClick(screen.getByTestId('scope-section'));
    expect(screen.getByTestId('scope-section-input')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Cancel editing Section Title'));

    // Lock section editing
    fireEvent.click(screen.getByLabelText('Lock Section Editing'));
    fireEvent.doubleClick(screen.getByTestId('scope-section'));
    expect(screen.queryByTestId('scope-section-input')).toBeNull();

    // Card editing remains unlocked
    fireEvent.doubleClick(screen.getByTestId('scope-card'));
    expect(screen.getByTestId('scope-card-input')).toBeTruthy();

    const stored = JSON.parse(localStorage.getItem('multiverse_codex_ui_prefs_v1') ?? '{}');
    expect(stored.gridColumns).toBe(4);
    expect(stored.showHeroBanner).toBe(false);
    expect(stored.lockCardEditing).toBe(false);
    expect(stored.lockChapterEditing).toBe(true);
    expect(stored.lockSectionEditing).toBe(true);
  });

  it('uses dialog popover, groups toggles, searches settings, toggles Quick-Add fields, and resets defaults', () => {
    render(
      <UiPreferencesProvider>
        <SettingsMenu onOpenIdList={() => undefined} onOpenIdEditor={() => undefined} />
      </UiPreferencesProvider>
    );

    fireEvent.click(screen.getByLabelText('Open settings menu'));
    expect(screen.getByRole('dialog')).toBeTruthy();

    // Quick-Add Choice field toggles persist
    const catToggle = screen.getByLabelText('Tag / Category') as HTMLInputElement;
    const noteToggle = screen.getByLabelText('Player Note Label') as HTMLInputElement;
    const grantsToggle = screen.getByLabelText('Grants Tags') as HTMLInputElement;
    const unlockedToggle = screen.getByLabelText('Show Unlocked Prerequisite Badge') as HTMLInputElement;
    expect(catToggle.checked).toBe(true);
    expect(noteToggle.checked).toBe(true);
    expect(grantsToggle.checked).toBe(true);
    expect(unlockedToggle.checked).toBe(true);

    fireEvent.click(catToggle);
    fireEvent.click(noteToggle);
    fireEvent.click(grantsToggle);
    fireEvent.click(unlockedToggle);

    let stored = JSON.parse(localStorage.getItem('multiverse_codex_ui_prefs_v1') ?? '{}');
    expect(stored.showQuickAddCategory).toBe(false);
    expect(stored.showQuickAddNoteLabel).toBe(false);
    expect(stored.showQuickAddGrantsTags).toBe(false);
    expect(stored.showUnlockedBadge).toBe(false);

    // Search filters visible toggles
    const search = screen.getByLabelText('Filter settings');
    fireEvent.change(search, { target: { value: 'Unlocked' } });
    expect(screen.getByLabelText('Show Unlocked Prerequisite Badge')).toBeTruthy();
    expect(screen.queryByLabelText('Show Hero Banner')).toBeNull();

    // Reset Defaults restores all modified values
    fireEvent.click(screen.getByRole('button', { name: 'Reset Defaults' }));
    stored = JSON.parse(localStorage.getItem('multiverse_codex_ui_prefs_v1') ?? '{}');
    expect(stored.showQuickAddCategory).toBe(true);
    expect(stored.showQuickAddNoteLabel).toBe(true);
    expect(stored.showQuickAddGrantsTags).toBe(true);
    expect(stored.showUnlockedBadge).toBe(true);
  });
});

