// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { DEFAULT_BUILD_STATE } from '../hooks/useBuildPersistence';
import { CYOA_GROUPS } from '../data/cyoaGroups';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import { POWER_OPTIONS, SCENARIO_OPTIONS, SETTING_MODIFIER_OPTIONS } from '../data/powersAndSetting';
import {
  calculateBuildMetrics,
  collectGrantedTokens,
  exportBuildMarkdown,
  getMaxOriginSlots,
  MULTI_ORIGIN_PERK_ID,
} from './cyoaEngine';
import { applyTombstonesById } from './tombstones';
import { BuildLedgerSidebar } from '../components/BuildLedgerSidebar';
import { BuildSummaryView } from '../components/BuildSummaryView';
import { CustomSectionEntryCard } from '../components/CustomSectionEntryCard';
import { FranchiseOriginsView } from '../components/FranchiseOriginsView';
import { IdRegistryModal } from '../components/IdRegistryModal';
import { QuickAddChoiceModal } from '../components/QuickAddChoiceModal';
import { SectionsHub } from '../components/SectionsHub';
import { UiPreferencesProvider } from '../components/UiPreferences';
import { groupOverrideKey } from './sectionLayout';
import { StorageKeys } from './storage';
import type { BuildState, SectionEntryOption } from '../types/cyoa';

describe('Audit fixes verification', () => {
  it('applyTombstonesById removes deleted IDs from built-in catalogs', () => {
    const first = POWER_OPTIONS[0];
    const filtered = applyTombstonesById(POWER_OPTIONS, [first.id]);
    expect(filtered.length).toBe(POWER_OPTIONS.length - 1);
    expect(filtered.some((p) => p.id === first.id)).toBe(false);
  });

  it('custom Difficulty multipliers apply in metrics and markdown export', () => {
    const customDiff: SectionEntryOption = {
      id: 'custom-diff-hard',
      section: 'difficulty',
      title: 'Nightmare Mode',
      universe: 'Universal',
      categoryLabel: 'Difficulty',
      cpDelta: 50,
      drawbackMultiplier: 2,
      scenarioMultiplier: 1.5,
      description: 'Double drawback points.',
      isCustom: true,
    };
    const scenario = SCENARIO_OPTIONS.find((s) => s.cpDelta > 0)!;
    const state: BuildState = {
      ...DEFAULT_BUILD_STATE,
      selectedDifficultyId: customDiff.id,
      startingBudget: 50,
      selectedScenarioId: scenario.id,
      customSectionEntries: [customDiff],
    };
    const metrics = calculateBuildMetrics(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
    expect(metrics.drawbackMultiplier).toBe(2);
    expect(metrics.scenarioMultiplier).toBe(1.5);
    expect(metrics.scenarioDelta).toBe(Math.round(scenario.cpDelta * 1.5));

    const md = exportBuildMarkdown(state, CYOA_GROUPS, FRANCHISE_ORIGINS);
    expect(md).toContain('Nightmare Mode');
    expect(md).toContain('2× Drawbacks / 1.5× Scenario');
  });

  it('selectedCount includes Origin, Scenario, and Difficulty', () => {
    const baseState: BuildState = {
      ...DEFAULT_BUILD_STATE,
      selectedDifficultyId: null,
      selectedScenarioId: null,
      selectedOriginId: null,
    };
    expect(calculateBuildMetrics(baseState, CYOA_GROUPS, FRANCHISE_ORIGINS).selectedCount).toBe(0);

    const populated: BuildState = {
      ...baseState,
      selectedDifficultyId: 'diff-standard',
      selectedScenarioId: SCENARIO_OPTIONS[0].id,
      selectedOriginId: FRANCHISE_ORIGINS[0].origins[0].id,
    };
    expect(calculateBuildMetrics(populated, CYOA_GROUPS, FRANCHISE_ORIGINS).selectedCount).toBe(3);
  });

  it('getMaxOriginSlots supports MULTI_ORIGIN_PERK_ID safely', () => {
    expect(
      getMaxOriginSlots({
        selectedOptionIds: [MULTI_ORIGIN_PERK_ID],
        optionRanks: { [MULTI_ORIGIN_PERK_ID]: 2 },
      })
    ).toBe(3);
  });

  it('collectGrantedTokens grants universe on custom entries', () => {
    const customEntry: SectionEntryOption = {
      id: 'custom-sec-token-test',
      section: 'setting',
      title: 'Custom World',
      universe: 'MyCustomUniverse',
      categoryLabel: 'Custom',
      cpDelta: 0,
      description: '',
      grantsTags: ['CustomTag'],
      isCustom: true,
    };
    const tokens = collectGrantedTokens(
      [],
      new Map(),
      null,
      [],
      [],
      undefined,
      [customEntry.id],
      null,
      [customEntry]
    );
    expect(tokens.has('mycustomuniverse')).toBe(true);
    expect(tokens.has('customtag')).toBe(true);
  });

  it('BuildLedgerSidebar and BuildSummaryView scale positive Power CP and omit empty half-row', () => {
    const positivePower: SectionEntryOption = {
      id: 'custom-pwr-pos',
      section: 'powers',
      title: 'Cursed Surge',
      universe: 'Universal',
      categoryLabel: 'Custom',
      cpDelta: 10,
      description: '',
      isCustom: true,
    };
    const customDiff: SectionEntryOption = {
      id: 'custom-diff-2x',
      section: 'difficulty',
      title: 'Double',
      universe: 'Universal',
      categoryLabel: 'Difficulty',
      cpDelta: 100,
      drawbackMultiplier: 2,
      scenarioMultiplier: 1,
      description: '',
      isCustom: true,
    };
    const state: BuildState = {
      ...DEFAULT_BUILD_STATE,
      selectedDifficultyId: customDiff.id,
      selectedPowerIds: [positivePower.id],
      selectedSettingModifierIds: [],
      customSectionEntries: [customDiff, positivePower],
    };
    const metrics = calculateBuildMetrics(state, CYOA_GROUPS, FRANCHISE_ORIGINS);

    const { unmount } = render(
      <BuildLedgerSidebar
        state={state}
        groups={CYOA_GROUPS}
        franchises={FRANCHISE_ORIGINS}
        metrics={metrics}
        onRemoveOption={vi.fn()}
        onRemovePower={vi.fn()}
        onRemoveSettingModifier={vi.fn()}
        onRemoveSectionEntry={vi.fn()}
        onClearPowersOrigin={vi.fn()}
        onClearOrigin={vi.fn()}
        onClearScenario={vi.fn()}
        onResetBuild={vi.fn()}
        onOpenExport={vi.fn()}
        onOpenDifficulty={vi.fn()}
        onOpenScenario={vi.fn()}
        onOpenCharacter={vi.fn()}
        onOpenPowersOrigin={vi.fn()}
        onOpenSummary={vi.fn()}
      />
    );
    expect(screen.getByText('+20 CP')).toBeTruthy();
    unmount();

    render(
      <BuildSummaryView
        state={state}
        groups={CYOA_GROUPS}
        franchises={FRANCHISE_ORIGINS}
        metrics={metrics}
        onRemoveOption={vi.fn()}
        onRemovePower={vi.fn()}
        onRemoveSettingModifier={vi.fn()}
        onRemoveSectionEntry={vi.fn()}
        onClearPowersOrigin={vi.fn()}
        onClearOrigin={vi.fn()}
        onClearScenario={vi.fn()}
        onOpenExport={vi.fn()}
        onNavigateSection={vi.fn()}
      />
    );
    expect(screen.getAllByText('+20 CP').length).toBeGreaterThan(0);
    expect(screen.queryByText(/No setting modifiers selected/)).toBeNull();
    expect(screen.getByText(`Browse ${FRANCHISE_ORIGINS.length} Franchises`)).toBeTruthy();
  });

  it('SectionsHub counts reflect CP sign overrides and tombstones', () => {
    const sampleOpt = CYOA_GROUPS[0].options.find((o) => o.cpDelta > 0)!;
    const state: BuildState = {
      ...DEFAULT_BUILD_STATE,
      selectedOptionIds: [sampleOpt.id],
      entryOverrides: { [sampleOpt.id]: { cpDelta: -5 } },
    };
    render(
      <UiPreferencesProvider>
        <SectionsHub
          openSections={[]}
          state={state}
          onToggleSection={vi.fn()}
          onToggleAllSections={vi.fn()}
        />
      </UiPreferencesProvider>
    );
    const perksTile = screen.getByTestId('section-tile-perks');
    const drawbacksTile = screen.getByTestId('section-tile-drawbacks');
    expect(perksTile.textContent).toContain('(1)');
    expect(drawbacksTile.textContent).not.toContain('(1)');
  });

  it('IdRegistryModal shows overridden titles and live franchises', () => {
    const firstMod = SETTING_MODIFIER_OPTIONS[0];
    const customFranchise = {
      id: 'sync-test',
      name: 'Synced Test World',
      genre: 'Sci-Fi',
      origins: [
        {
          id: 'custom-sec-sync-o1',
          title: 'Synced Hero',
          summary: 'Custom origin in synced world',
          cpDelta: 0,
        },
      ],
    };
    const state: BuildState = {
      ...DEFAULT_BUILD_STATE,
      entryOverrides: { [firstMod.id]: { title: 'Renamed Modifier Title' } },
      customSectionEntries: [
        {
          id: 'custom-sec-sync-o1',
          section: 'origin',
          category: 'sync-test',
          title: 'Synced Hero',
          universe: 'Synced Test World',
          categoryLabel: 'Origin',
          cpDelta: 0,
          description: '',
          isCustom: true,
        },
      ],
    };
    render(
      <IdRegistryModal
        isOpen
        mode="list"
        state={state}
        groups={CYOA_GROUPS}
        franchises={[customFranchise]}
        onClose={vi.fn()}
        onRenameCustomSectionEntry={vi.fn()}
        onRenameCustomOption={vi.fn()}
      />
    );
    expect(screen.getByText('Renamed Modifier Title')).toBeTruthy();
    expect(screen.getByText('Synced Hero')).toBeTruthy();
  });

  it('CustomSectionEntryCard honors lockCardEditing and supports customInput and Reset Edits', () => {
    localStorage.setItem(StorageKeys.UI_PREFS, JSON.stringify({ lockCardEditing: true }));
    const entry: SectionEntryOption = {
      id: 'custom-sec-card-1',
      section: 'items',
      title: 'Note Item',
      universe: 'Universal',
      categoryLabel: 'Device',
      cpDelta: -5,
      description: 'Has custom note.',
      grantsTags: ['Tech'],
      customInputLabel: 'Item Name',
      isCustom: true,
    };
    const onClearOverride = vi.fn();
    const onChangeCustomInput = vi.fn();
    render(
      <UiPreferencesProvider>
        <CustomSectionEntryCard
          entry={entry}
          isSelected
          missingRequirements={[]}
          customValue="Sonic Wrench"
          hasOverride
          onToggle={vi.fn()}
          onDelete={vi.fn()}
          onChangeCustomInput={onChangeCustomInput}
          onClearOverride={onClearOverride}
          onUpdate={vi.fn()}
        />
      </UiPreferencesProvider>
    );
    expect(screen.queryByRole('button', { name: /Delete forged entry/ })).toBeNull();
    expect(screen.getByText(/Grants prerequisite tags: Tech/)).toBeTruthy();
    expect(screen.getByDisplayValue('Sonic Wrench')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Reset edits for Note Item/ }));
    expect(onClearOverride).toHaveBeenCalledWith(entry.id);
    localStorage.clear();
  });

  it('FranchiseOriginsView honors showPrerequisites and displays dynamic chapter title', () => {
    localStorage.setItem(StorageKeys.UI_PREFS, JSON.stringify({ showPrerequisites: false }));
    const metaGroup = CYOA_GROUPS.find((g) => g.options.some((o) => o.id === MULTI_ORIGIN_PERK_ID))!;
    const state: BuildState = {
      ...DEFAULT_BUILD_STATE,
      entryOverrides: { [groupOverrideKey(metaGroup.id)]: { title: 'Custom Meta Rules' } },
    };
    render(
      <UiPreferencesProvider>
        <FranchiseOriginsView
          franchises={FRANCHISE_ORIGINS.slice(0, 1)}
          state={state}
          groups={CYOA_GROUPS}
          onSelectOrigin={vi.fn()}
          onUpdateOverride={vi.fn()}
          onClearOverride={vi.fn()}
        />
      </UiPreferencesProvider>
    );
    expect(screen.getByText(/Custom Meta Rules/)).toBeTruthy();
    expect(screen.queryByText(/Prerequisites: None/)).toBeNull();
    localStorage.clear();
  });

  it('QuickAddChoiceModal emits categoryLabel, grantsTags, and customInputLabel', () => {
    const onCreate = vi.fn();
    render(
      <QuickAddChoiceModal
        isOpen
        heading="Test"
        onClose={vi.fn()}
        onCreate={onCreate}
      />
    );
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Skywalker' } });
    fireEvent.change(screen.getByLabelText('Tag / Category'), { target: { value: 'Social' } });
    fireEvent.change(screen.getByLabelText('Grants Tags'), { target: { value: 'Jedi, Pilot' } });
    fireEvent.change(screen.getByLabelText('Player Note Label'), { target: { value: 'Saber Color' } });
    fireEvent.click(screen.getByRole('button', { name: 'Insert Choice' }));
    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Skywalker',
        categoryLabel: 'Social',
        grantsTags: ['Jedi', 'Pilot'],
        customInputLabel: 'Saber Color',
      })
    );
  });
});
