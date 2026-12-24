import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_BUILD_STATE } from '../hooks/useBuildPersistence';
import type { BuildState, SectionEntryOption } from '../types/cyoa';
import { calculateBuildMetrics } from '../utils/cyoaEngine';
import { BuildLedgerSidebar } from './BuildLedgerSidebar';
import { BuildSummaryView } from './BuildSummaryView';

const customEntries: SectionEntryOption[] = [
  {
    id: 'custom-diff-test',
    section: 'difficulty',
    categoryLabel: 'Difficulty',
    title: 'Original Mythic Mode',
    cpDelta: 300,
    description: 'Custom difficulty.',
  },
  {
    id: 'custom-scen-test',
    section: 'scenario',
    categoryLabel: 'Scenario',
    title: 'Starfall Start',
    cpDelta: 40,
    description: 'Arriving beneath a falling comet.',
  },
  {
    id: 'custom-po-test',
    section: 'powers-origin',
    categoryLabel: 'Powers Origin',
    title: 'Astral Core',
    cpDelta: -20,
    description: 'Awakened from a shattered star.',
  },
  {
    id: 'custom-pwr-test',
    section: 'powers',
    categoryLabel: 'Solar Arts',
    title: 'Sunlance',
    cpDelta: -50,
    description: 'Focused solar beam.',
  },
  {
    id: 'custom-set-test',
    section: 'setting',
    category: 'Tone',
    categoryLabel: 'Custom Tone',
    title: 'Lantern Era',
    cpDelta: 15,
    description: 'Warm gaslamp skies.',
  },
  {
    id: 'custom-skill-test',
    section: 'skills',
    categoryLabel: 'Craft',
    title: 'Clockwork Repair',
    cpDelta: -10,
    description: 'Fine mechanical intuition.',
  },
];

const buildState: BuildState = {
  ...DEFAULT_BUILD_STATE,
  customSectionEntries: customEntries,
  customGroups: [],
  entryOverrides: {
    'custom-diff-test': { title: 'Mythic Mode' },
  },
  selectedDifficultyId: 'custom-diff-test',
  selectedScenarioId: 'custom-scen-test',
  selectedPowersOriginId: 'custom-po-test',
  selectedPowerIds: ['custom-pwr-test'],
  selectedSettingModifierIds: ['custom-set-test'],
  selectedSkillIds: ['custom-skill-test'],
  selectedOptionIds: [],
  selectedMetaIds: [],
  selectedCharacterIds: [],
  selectedItemIds: [],
  selectedCompanionIds: [],
  selectedMissionIds: [],
  optionRanks: {},
  customInputs: {},
  startingBudget: 300,
};

describe('H3: BuildSummaryView and BuildLedgerSidebar display custom section entries', () => {
  it('renders custom difficulty (with override), scenario, powers origin, power, setting modifier, and skill with working remove buttons in BuildSummaryView', () => {
    const metrics = calculateBuildMetrics(buildState, [], []);
    const onRemovePower = vi.fn();
    const onRemoveSettingModifier = vi.fn();
    const onRemoveSectionEntry = vi.fn();
    const onClearPowersOrigin = vi.fn();
    const onClearScenario = vi.fn();

    render(
      <BuildSummaryView
        state={buildState}
        groups={[]}
        franchises={[]}
        metrics={metrics}
        onRemoveOption={vi.fn()}
        onRemovePower={onRemovePower}
        onRemoveSettingModifier={onRemoveSettingModifier}
        onRemoveSectionEntry={onRemoveSectionEntry}
        onClearPowersOrigin={onClearPowersOrigin}
        onClearOrigin={vi.fn()}
        onClearScenario={onClearScenario}
        onOpenExport={vi.fn()}
        onNavigateSection={vi.fn()}
      />
    );

    expect(screen.getByText(/Mythic Mode/)).toBeTruthy();
    expect(screen.getByText('Starfall Start')).toBeTruthy();
    expect(screen.getByText('Astral Core')).toBeTruthy();
    expect(screen.getByText('Sunlance')).toBeTruthy();
    expect(screen.getByText('Lantern Era')).toBeTruthy();
    expect(screen.getByText('Clockwork Repair')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Remove scenario Starfall Start' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove powers origin Astral Core' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove power Sunlance' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove modifier Lantern Era' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove Clockwork Repair' }));

    expect(onClearScenario).toHaveBeenCalledTimes(1);
    expect(onClearPowersOrigin).toHaveBeenCalledTimes(1);
    expect(onRemovePower).toHaveBeenCalledWith('custom-pwr-test');
    expect(onRemoveSettingModifier).toHaveBeenCalledWith('custom-set-test');
    expect(onRemoveSectionEntry).toHaveBeenCalledWith('custom-skill-test');
  });

  it('renders custom difficulty (with override), scenario, powers origin, power, setting modifier, and skill with working remove buttons in BuildLedgerSidebar', () => {
    const metrics = calculateBuildMetrics(buildState, [], []);
    const onRemovePower = vi.fn();
    const onRemoveSettingModifier = vi.fn();
    const onRemoveSectionEntry = vi.fn();
    const onClearPowersOrigin = vi.fn();
    const onClearScenario = vi.fn();

    render(
      <BuildLedgerSidebar
        state={buildState}
        groups={[]}
        franchises={[]}
        metrics={metrics}
        onRemoveOption={vi.fn()}
        onRemovePower={onRemovePower}
        onRemoveSettingModifier={onRemoveSettingModifier}
        onRemoveSectionEntry={onRemoveSectionEntry}
        onClearPowersOrigin={onClearPowersOrigin}
        onClearOrigin={vi.fn()}
        onClearScenario={onClearScenario}
        onResetBuild={vi.fn()}
        onOpenExport={vi.fn()}
        onOpenDifficulty={vi.fn()}
        onOpenScenario={vi.fn()}
        onOpenCharacter={vi.fn()}
        onOpenPowersOrigin={vi.fn()}
        onOpenSummary={vi.fn()}
      />
    );

    expect(screen.getByText('Mythic Mode')).toBeTruthy();
    expect(screen.getByText('Starfall Start')).toBeTruthy();
    expect(screen.getByText('Astral Core')).toBeTruthy();
    expect(screen.getByText('Sunlance')).toBeTruthy();
    expect(screen.getByText('Lantern Era')).toBeTruthy();
    expect(screen.getByText('Clockwork Repair')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Clear scenario Starfall Start' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear powers origin Astral Core' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove Sunlance' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove Lantern Era' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove Clockwork Repair' }));

    expect(onClearScenario).toHaveBeenCalledTimes(1);
    expect(onClearPowersOrigin).toHaveBeenCalledTimes(1);
    expect(onRemovePower).toHaveBeenCalledWith('custom-pwr-test');
    expect(onRemoveSettingModifier).toHaveBeenCalledWith('custom-set-test');
    expect(onRemoveSectionEntry).toHaveBeenCalledWith('custom-skill-test');
  });
});
