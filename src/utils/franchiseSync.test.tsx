// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import { buildLiveFranchises } from './franchiseSync';
import { buildSelectionContext, selectFilteredFranchises } from './filterSelectors';
import {
  calculateBuildMetrics,
  deleteCustomSectionEntry,
  exportBuildMarkdown,
  selectOrigin,
} from './cyoaEngine';
import { FranchiseOriginsView } from '../components/FranchiseOriginsView';
import { UiPreferencesProvider } from '../components/UiPreferences';
import { CardImagesProvider } from '../components/CardImagesProvider';
import type { BuildState, SectionEntryOption } from '../types/cyoa';

afterEach(() => cleanup());

function makeState(overrides: Partial<BuildState> = {}): BuildState {
  return {
    characterName: 'Tester',
    startingBudget: 50,
    selectedDifficultyId: null,
    selectedOriginId: null,
    selectedExtraOriginIds: [],
    selectedScenarioId: null,
    selectedPowersOriginId: null,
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
    entryOverrides: {},
    deletedIds: [],
    ...overrides,
  };
}

describe('buildLiveFranchises', () => {
  it('auto-adds missing Setting Franchise Universes without duplicating built-in ones and excludes Crossover Rules', () => {
    const live = buildLiveFranchises(FRANCHISE_ORIGINS);
    const ids = live.map((f) => f.id);

    const worm = live.find((f) => f.id === 'set-univ-worm');
    expect(worm).toBeDefined();
    expect(worm?.origins).toEqual([]);

    const starWars = live.find((f) => f.id === 'set-univ-star-wars');
    expect(starWars).toBeDefined();
    expect(starWars?.origins).toEqual([]);

    expect(ids.filter((id) => id === 'wheel-of-time' || id === 'set-univ-wheel-of-time')).toEqual([
      'wheel-of-time',
    ]);
    expect(ids.filter((id) => id === 'avatar' || id === 'set-univ-avatar')).toEqual(['avatar']);
    expect(ids.filter((id) => id === 'the-magicians' || id === 'set-univ-magicians')).toEqual([
      'the-magicians',
    ]);
    expect(
      ids.filter((id) => id === 'monster-girl-encyclopedia' || id === 'set-univ-mge')
    ).toEqual(['monster-girl-encyclopedia']);

    expect(ids).not.toContain('set-crossover-merge');
    expect(ids).not.toContain('set-au-1');
    expect(ids).not.toContain('set-au-2');
  });

  it('mirrors custom Setting Franchise Universes and attaches custom origins', () => {
    const customUniverse: SectionEntryOption = {
      id: 'custom-set-univ-dune2',
      section: 'setting',
      category: 'Franchise Universe',
      categoryLabel: 'Sci-Fi',
      title: 'Hyperion Cantos',
      cpDelta: 0,
      description: 'Pilgrimage world.',
      isCustom: true,
    };
    const customOrigin: SectionEntryOption = {
      id: 'custom-sec-origin-1',
      section: 'origin',
      category: 'custom-set-univ-dune2',
      categoryLabel: 'Origin',
      title: 'Hegemony Consul',
      universe: 'Hyperion Cantos',
      cpDelta: -5,
      description: 'Diplomat aboard a Hawking-drive ship.',
      isCustom: true,
    };

    const live = buildLiveFranchises(FRANCHISE_ORIGINS, [customUniverse, customOrigin]);
    const folio = live.find((f) => f.id === 'custom-set-univ-dune2');
    expect(folio).toBeDefined();
    expect(folio?.name).toBe('Hyperion Cantos');
    expect(folio?.genre).toBe('Sci-Fi');
    expect(folio?.origins.map((o) => o.id)).toEqual(['custom-sec-origin-1']);
  });

  it('keeps empty synced folios visible when unfiltered or matching search, and hides them under origin-only filters', () => {
    const live = buildLiveFranchises(FRANCHISE_ORIGINS);
    const state = makeState();
    const ctx = buildSelectionContext(state, [], live);

    const unfiltered = selectFilteredFranchises(live, {
      search: '',
      listedOnly: false,
      lockFilter: 'all',
      state,
      ctx,
    });
    expect(unfiltered.some((f) => f.id === 'set-univ-worm')).toBe(true);

    const searched = selectFilteredFranchises(live, {
      search: 'Worm',
      listedOnly: false,
      lockFilter: 'all',
      state,
      ctx,
    });
    expect(searched.some((f) => f.id === 'set-univ-worm')).toBe(true);

    const listed = selectFilteredFranchises(live, {
      search: '',
      listedOnly: true,
      lockFilter: 'all',
      state,
      ctx,
    });
    expect(listed.some((f) => f.id === 'set-univ-worm')).toBe(false);

    const lockedOnly = selectFilteredFranchises(live, {
      search: '',
      listedOnly: false,
      lockFilter: 'locked',
      state,
      ctx,
    });
    expect(lockedOnly.some((f) => f.id === 'set-univ-worm')).toBe(false);
  });

  it('supports selecting, scoring, exporting, and deleting a custom origin', () => {
    const customOrigin: SectionEntryOption = {
      id: 'custom-sec-worm-1',
      section: 'origin',
      category: 'set-univ-worm',
      categoryLabel: 'Origin',
      title: 'Brockton Bay Tinker',
      universe: 'Worm / Parahumans (Earth Bet)',
      cpDelta: -6,
      description: 'Independent cape with modular workshop tech.',
      isCustom: true,
    };
    const baseState = makeState({ customSectionEntries: [customOrigin] });
    const live = buildLiveFranchises(FRANCHISE_ORIGINS, baseState.customSectionEntries);

    const selected = selectOrigin(baseState, customOrigin.id, [], live);
    expect(selected.nextState.selectedOriginId).toBe(customOrigin.id);

    const metrics = calculateBuildMetrics(selected.nextState, [], live);
    expect(metrics.spentCP).toBe(6);
    expect(metrics.remainingCP).toBe(44);

    const md = exportBuildMarkdown(selected.nextState, [], live);
    expect(md).toContain('Brockton Bay Tinker');
    expect(md).toContain('Worm / Parahumans (Earth Bet)');

    const deleted = deleteCustomSectionEntry(selected.nextState, customOrigin.id, [], live);
    expect(deleted.nextState.selectedOriginId).toBeNull();
    expect(deleted.nextState.customSectionEntries).toHaveLength(0);
  });
});

describe('FranchiseOriginsView quick-add', () => {
  it('renders insert-a-choice controls for empty synced folios and creates origin entries tagged to that franchise', () => {
    const onAddCustomSectionEntry = vi.fn();
    const state = makeState();
    const live = [
      {
        id: 'set-univ-worm',
        name: 'Worm / Parahumans (Earth Bet)',
        genre: 'Superhero',
        origins: [],
      },
    ];

    render(
      <UiPreferencesProvider>
        <CardImagesProvider>
          <FranchiseOriginsView
            franchises={live}
            state={state}
            groups={[]}
            onSelectOrigin={vi.fn()}
            onUpdateOverride={vi.fn()}
            onClearOverride={vi.fn()}
            onAddCustomSectionEntry={onAddCustomSectionEntry}
            onDeleteCustomEntry={vi.fn()}
          />
        </CardImagesProvider>
      </UiPreferencesProvider>
    );

    expect(screen.getByText('Worm / Parahumans (Earth Bet)')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Insert a choice' }));

    const titleInput = screen.getByLabelText('Title') as HTMLInputElement;
    const universeInput = screen.getByLabelText('Universe') as HTMLInputElement;
    expect(universeInput.value).toBe('Worm / Parahumans (Earth Bet)');

    fireEvent.change(titleInput, { target: { value: 'PRT Field Agent' } });
    fireEvent.change(screen.getByLabelText('Choice Points'), { target: { value: '-4' } });
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Trained containment foam specialist.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Insert Choice' }));

    expect(onAddCustomSectionEntry).toHaveBeenCalledTimes(1);
    expect(onAddCustomSectionEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        section: 'origin',
        category: 'set-univ-worm',
        title: 'PRT Field Agent',
        universe: 'Worm / Parahumans (Earth Bet)',
        cpDelta: -4,
        description: 'Trained containment foam specialist.',
        isCustom: true,
      })
    );
  });
});
