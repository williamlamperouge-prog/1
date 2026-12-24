import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { replaceEditsBlock } from '../../scripts/persisted-edits-schema';
import { DEFAULT_BUILD_STATE } from '../hooks/useBuildPersistence';
import {
  detectFileEditsConflict,
  mergeEditsByTimestamp,
} from '../hooks/useBuildPersistence';
import type { BuildState, CyoaGroup, SectionEntryOption } from '../types/cyoa';
import { saveRecoveryPayload } from './backupSnapshotStore';
import {
  calculateBuildMetrics,
  exportBuildMarkdown,
  renameCustomOption,
  renameCustomSectionEntry,
  toggleOptionSelection,
} from './cyoaEngine';
import {
  CODEX_WRITE_TOKEN_HEADER,
  CODEX_WRITE_TOKEN_META,
  withCodexWriteTokenHeader,
} from './writeToken';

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
  selectedDifficultyId: 'diff-standard',
  selectedMetaIds: [],
  selectedCharacterIds: [],
  selectedSkillIds: [],
  selectedItemIds: [],
  selectedCompanionIds: [],
  selectedMissionIds: [],
  optionRanks: {},
  customInputs: {},
  deletedIds: [],
  ...overrides,
});

describe('H1: replaceEditsBlock ignores marker text inside JSON strings', () => {
  it('preserves catalog code when a card description mentions PERSISTED_EDITS markers', () => {
    const originalCatalog = [
      'export const CYOA_GROUPS = [{ id: "g1", title: "Catalog Intact" }];',
      '',
      '/* PERSISTED_EDITS_START -- Auto-written by the dev server when in-app edits change. Do not edit manually. */',
      'export const PERSISTED_EDITS: PersistedEdits = ' +
        JSON.stringify(
          {
            entryOverrides: {
              'entry-1': {
                description:
                  'Literal /* PERSISTED_EDITS_START and /* PERSISTED_EDITS_END */ inside a card',
              },
            },
            customGroups: [],
            customSectionEntries: [],
            deletedIds: [],
          },
          null,
          2
        ) +
        ';',
      '/* PERSISTED_EDITS_END */',
      '',
    ].join('\n');

    const replacementBlock = [
      '/* PERSISTED_EDITS_START -- Auto-written by the dev server when in-app edits change. Do not edit manually. */',
      'export const PERSISTED_EDITS: PersistedEdits = {"entryOverrides":{},"customGroups":[],"customSectionEntries":[],"deletedIds":[]};',
      '/* PERSISTED_EDITS_END */',
    ].join('\n');

    const updated = replaceEditsBlock(originalCatalog, replacementBlock);
    expect(updated).toContain('export const CYOA_GROUPS = [{ id: "g1", title: "Catalog Intact" }];');
    expect(updated.endsWith(replacementBlock + '\n')).toBe(true);
  });
});

describe('H2: write token helper reads session token from meta tag', () => {
  afterEach(() => {
    document.head.querySelectorAll(`meta[name="${CODEX_WRITE_TOKEN_META}"]`).forEach((el) => el.remove());
  });

  it('attaches x-codex-write-token only when a token meta tag is present', () => {
    expect(withCodexWriteTokenHeader({ 'Content-Type': 'application/json' })).toEqual({
      'Content-Type': 'application/json',
    });

    const meta = document.createElement('meta');
    meta.setAttribute('name', CODEX_WRITE_TOKEN_META);
    meta.setAttribute('content', 'session-abc123');
    document.head.appendChild(meta);

    expect(withCodexWriteTokenHeader({ 'Content-Type': 'application/json' })).toEqual({
      'Content-Type': 'application/json',
      [CODEX_WRITE_TOKEN_HEADER]: 'session-abc123',
    });
  });
});

describe('M1: pruning cascades into section selection lists', () => {
  it('removes a dependent skill entry when its required option is toggled off', () => {
    const group: CyoaGroup = {
      id: 'grp-skill-anchor',
      number: '91',
      title: 'Anchor Group',
      subtitle: '',
      chapter: 'Drawbacks Meta',
      options: [
        {
          id: 'opt-skill-anchor',
          title: 'Anchor',
          universe: 'Original',
          cpDelta: -10,
          tags: [],
          description: 'Required by skill.',
        },
      ],
    };
    const skillEntry = makeCustomEntry({
      id: 'custom-skill-dep',
      section: 'skills',
      title: 'Bound Skill',
      requires: ['opt-skill-anchor'],
    });
    const state = makeState({
      customSectionEntries: [skillEntry],
      selectedOptionIds: ['opt-skill-anchor'],
      selectedSkillIds: [skillEntry.id],
    });

    const result = toggleOptionSelection(state, 'opt-skill-anchor', [group], []);
    expect(result.nextState.selectedOptionIds).toEqual([]);
    expect(result.nextState.selectedSkillIds).toEqual([]);
    expect(result.cascadedIds).toContain(skillEntry.id);
  });
});

describe('M2: renaming custom entries and options preserves entryOverrides without clobbering', () => {
  it('migrates entryOverrides when renaming a custom section entry and refuses to overwrite existing target overrides', () => {
    const entry = makeCustomEntry({
      id: 'custom-sec-old',
      section: 'powers',
      title: 'Old Power',
    });
    const state = makeState({
      customSectionEntries: [entry],
      entryOverrides: {
        'custom-sec-old': { title: 'Edited Old Power' },
      },
    });

    const renamed = renameCustomSectionEntry(state, 'custom-sec-old', 'custom-sec-new');
    expect(renamed.entryOverrides?.['custom-sec-old']).toBeUndefined();
    expect(renamed.entryOverrides?.['custom-sec-new']).toEqual({ title: 'Edited Old Power' });

    const withCollision = makeState({
      customSectionEntries: [entry],
      entryOverrides: {
        'custom-sec-old': { title: 'Source Edit' },
        'custom-sec-new': { title: 'Keep Target Edit' },
      },
    });
    const collided = renameCustomSectionEntry(withCollision, 'custom-sec-old', 'custom-sec-new');
    expect(collided.entryOverrides?.['custom-sec-new']).toEqual({ title: 'Keep Target Edit' });
  });

  it('migrates entryOverrides when renaming a custom option', () => {
    const group: CyoaGroup = {
      id: 'grp-custom-ren',
      number: '92',
      title: 'Custom Group',
      subtitle: '',
      chapter: 'Drawbacks Meta',
      isCustom: true,
      options: [
        {
          id: 'custom-opt-old',
          title: 'Old Opt',
          universe: 'Original',
          cpDelta: -5,
          tags: [],
          description: 'Custom option.',
        },
      ],
    };
    const state = makeState({
      customGroups: [group],
      entryOverrides: {
        'custom-opt-old': { title: 'Edited Opt' },
      },
    });

    const renamed = renameCustomOption(state, 'custom-opt-old', 'custom-opt-new');
    expect(renamed.entryOverrides?.['custom-opt-old']).toBeUndefined();
    expect(renamed.entryOverrides?.['custom-opt-new']).toEqual({ title: 'Edited Opt' });
  });
});

describe('M6 & M7: conflict detection and timestamp merge helpers', () => {
  it('flags newer or missing file edits and merges by updatedAt without dropping local additions', () => {
    const local = makeState({
      customSectionEntries: [
        makeCustomEntry({ id: 'custom-local-only', title: 'Local Card' }),
      ],
      entryOverrides: {
        'diff-standard': { title: 'Old Title', updatedAt: '2026-01-01T00:00:00.000Z' },
        'custom-local-only': { title: 'Local Edit', updatedAt: '2026-01-02T00:00:00.000Z' },
      },
    });
    const fileBaseline = makeState({
      customSectionEntries: [
        makeCustomEntry({ id: 'custom-file-only', title: 'File Card' }),
      ],
      entryOverrides: {
        'diff-standard': { title: 'Newer File Title', updatedAt: '2026-02-01T00:00:00.000Z' },
        'custom-file-only': { title: 'Added In Repo', updatedAt: '2026-02-01T00:00:00.000Z' },
      },
    });

    const conflict = detectFileEditsConflict(local, fileBaseline);
    expect(conflict.hasConflict).toBe(true);
    expect(conflict.changedCount).toBe(3);

    const merged = mergeEditsByTimestamp(local, fileBaseline, 'files');
    expect(merged.entryOverrides?.['diff-standard']?.title).toBe('Newer File Title');
    expect(merged.entryOverrides?.['custom-local-only']?.title).toBe('Local Edit');
    expect(merged.entryOverrides?.['custom-file-only']?.title).toBe('Added In Repo');
  });
});

describe('M9: rapid saveRecoveryPayload calls produce distinct keys', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('keeps both payloads when saved back-to-back in the same millisecond', () => {
    const k1 = saveRecoveryPayload('corrupt', '{"bad":1}');
    const k2 = saveRecoveryPayload('corrupt', '{"bad":2}');
    expect(k1).not.toBe(k2);
    expect(localStorage.getItem(k1)).toBe('{"bad":1}');
    expect(localStorage.getItem(k2)).toBe('{"bad":2}');
  });
});

describe('M11 & L5: overridden custom scenario CP and clean export heading', () => {
  it('uses entryOverrides.cpDelta for custom scenarios in metrics and Markdown export and uses "Perks & Drawbacks"', () => {
    const customScenario = makeCustomEntry({
      id: 'custom-scen-override',
      section: 'scenario',
      title: 'Original Scenario',
      cpDelta: 10,
    });
    const state = makeState({
      startingBudget: 50,
      customSectionEntries: [customScenario],
      selectedScenarioId: customScenario.id,
      entryOverrides: {
        [customScenario.id]: { title: 'Overridden Scenario', cpDelta: 45 },
      },
    });

    const metrics = calculateBuildMetrics(state, [], []);
    expect(metrics.scenarioDelta).toBe(45);
    expect(metrics.remainingCP).toBe(95);

    const markdown = exportBuildMarkdown(state, [], []);
    expect(markdown).toContain('## Scenario: Overridden Scenario · Gain +45 CP');
    expect(markdown).toContain('## Perks & Drawbacks');
    expect(markdown).not.toContain('Drawbacks & Drawbacks Meta');
  });
});
