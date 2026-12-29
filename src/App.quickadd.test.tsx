// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import App, { mergeLegacySidecarEdits } from './App';
import type { BuildState } from './types/cyoa';

describe('mergeLegacySidecarEdits (legacy offline exe sidecar migration)', () => {
  const localState: BuildState = {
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
    customGroups: [
      {
        id: 'group-1-custom',
        number: '01',
        title: 'Psychic',
        subtitle: 'local',
        chapter: 'Mind & Psyche',
        options: [],
        isCustom: true,
      },
    ],
    customSectionEntries: [],
    entryOverrides: { 'mind-palace': { title: 'Local Title' } },
  };

  it('adds sidecar-only content, skips duplicates, and lets local overrides win', () => {
    const merged = mergeLegacySidecarEdits(localState, {
      entryOverrides: { 'mind-palace': { title: 'Sidecar Title' } },
      customGroups: [
        localState.customGroups[0],
        {
          id: 'group-2-custom',
          number: '02',
          title: 'Monster Appearance',
          subtitle: 'sidecar',
          chapter: 'Form & Species',
          options: [
            {
              id: 'custom-opt-1',
              title: 'Sidecar Choice',
              universe: 'Universal',
              tags: [],
              cpDelta: -5,
              description: 'from sidecar',
              isCustom: true,
            },
          ],
          isCustom: true,
        },
      ],
      customSectionEntries: [
        {
          id: 'custom-sec-1',
          section: 'items',
          title: 'Sidecar Item',
          universe: 'Universal',
          categoryLabel: 'Custom',
          cpDelta: 0,
          description: 'from sidecar',
          isCustom: true,
        },
      ],
    });

    expect(merged.state.customGroups.map((g) => g.id)).toEqual(['group-1-custom', 'group-2-custom']);
    expect(merged.state.customSectionEntries.map((e) => e.id)).toEqual(['custom-sec-1']);
    expect(merged.state.entryOverrides?.['mind-palace']?.title).toBe('Local Title');
    // Local and sidecar disagree on the 'mind-palace' override; local wins and is reported.
    expect(merged.conflicts).toContain('mind-palace');
  });

  it('returns the local state untouched for malformed sidecar payloads', () => {
    expect(mergeLegacySidecarEdits(localState, null).state).toBe(localState);
    expect(mergeLegacySidecarEdits(localState, 'nope').state).toBe(localState);
  });
});

describe('App quick-add persistence chain', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('{"ok":true}', { status: 200 })))
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('quick-add stores the custom choice in build state, localStorage, and the save POST', async () => {
    render(<App />);

    const insertButtons = await screen.findAllByLabelText(
      /Insert a choice (before|after) this card/,
      {},
      { timeout: 5000 }
    );
    fireEvent.click(insertButtons[0]);
    fireEvent.change(await screen.findByLabelText(/Title/), {
      target: { value: 'Persisted Choice' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Insert Choice' }));

    await waitFor(
      () => {
        const saveBodies = vi
          .mocked(fetch)
          .mock.calls.filter((call) => String(call[0]).includes('__codex-save'))
          .map((call) => JSON.parse(String(call[1]?.body)));
        const withChoice = saveBodies.filter((body) =>
          (body.customGroups ?? []).some((g: { options: { title: string }[] }) =>
            g.options.some((o) => o.title === 'Persisted Choice')
          )
        );
        expect(withChoice.length).toBeGreaterThan(0);
      },
      { timeout: 3000 }
    );

    await waitFor(
      () => {
        const saved = JSON.parse(localStorage.getItem('multiverse_codex_build_v1') ?? '{}');
        const savedTitles = (saved.customGroups ?? []).flatMap(
          (g: { options: { title: string }[] }) => g.options.map((o) => o.title)
        );
        expect(savedTitles).toContain('Persisted Choice');
      },
      { timeout: 2000 }
    );
  });
});

describe('App close flush', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('{"ok":true}', { status: 200 })))
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('flushes the latest edits to the save endpoint when the page closes', async () => {
    render(<App />);

    const insertButtons = await screen.findAllByLabelText(
      /Insert a choice (before|after) this card/,
      {},
      { timeout: 5000 }
    );
    fireEvent.click(insertButtons[0]);
    fireEvent.change(await screen.findByLabelText(/Title/), {
      target: { value: 'Closing Choice' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Insert Choice' }));

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'Insert Choice' })).toBeNull();
    });

    window.dispatchEvent(new Event('pagehide'));

    await waitFor(() => {
      const flushCalls = vi
        .mocked(fetch)
        .mock.calls.filter(
          (call) =>
            String(call[0]).includes('__codex-save') &&
            (call[1] as RequestInit | undefined)?.keepalive === true
        );
      expect(flushCalls.length).toBeGreaterThan(0);
      const body = JSON.parse(String(flushCalls[0][1]?.body));
      expect(
        (body.customGroups ?? []).some((g: { options: { title: string }[] }) =>
          g.options.some((o) => o.title === 'Closing Choice')
        )
      ).toBe(true);
      },
      { timeout: 5000 }
    );
  });
});
