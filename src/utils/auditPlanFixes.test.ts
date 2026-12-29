import { describe, expect, it } from 'vitest';
import {
  buildEditsBlockText,
  replaceEditsBlockSafe,
  stripMetaOverridePrefix,
} from './editsBlock';
import { parseMarkdownBlocks } from './markdownParser';
import {
  evaluatePrerequisiteList,
  rewritePrerequisiteExpression,
} from './prereqLogic';
import {
  isSelfContainedOfflineHtml,
  serializeCleanDocumentHtml,
} from './offlineBundle';
import { computePayloadChecksum } from './backupEngine';
import { createZipBytes } from './zipArchive';
import {
  calculateBuildMetrics,
  exportBuildMarkdown,
  filterGroups,
  formatCpDelta,
  renameCustomSectionEntry,
  toggleSectionEntry,
} from './cyoaEngine';
import type { BuildState, CyoaGroup } from '../types/cyoa';

function baseState(overrides: Partial<BuildState> = {}): BuildState {
  return {
    characterName: 'Test Runner',
    startingBudget: 50,
    selectedDifficultyId: null,
    selectedOriginId: null,
    selectedExtraOriginIds: [],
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
    entryOverrides: {},
    deletedIds: [],
    ...overrides,
  };
}

describe('audit plan regression fixes', () => {
  it('caps nested inline markdown recursion safely', () => {
    const deep = '**'.repeat(40) + 'text' + '**'.repeat(40);
    const blocks = parseMarkdownBlocks(deep);
    expect(blocks.length).toBeGreaterThan(0);
  });

  it('caps prerequisite nesting depth, rewrites comma lists, and reports parseErrors', () => {
    const tooDeep = '('.repeat(40) + 'Alpha' + ')'.repeat(40);
    const res = evaluatePrerequisiteList([tooDeep], () => false);
    expect(res.met).toBe(false);
    expect(res.parseErrors && res.parseErrors.length).toBeGreaterThan(0);

    const rewritten = rewritePrerequisiteExpression('Alpha, Beta OR Gamma', (term) =>
      term === 'Alpha' ? 'opt-alpha' : term
    );
    expect(rewritten).toBe('opt-alpha, Beta OR Gamma');
  });

  it('strips multi-colon meta override prefixes safely', () => {
    expect(stripMetaOverridePrefix('meta-section:scenario:custom-1')).toBe('custom-1');
    expect(stripMetaOverridePrefix('meta-group:grp-1')).toBe('grp-1');
    expect(stripMetaOverridePrefix('plain-id')).toBe('plain-id');
  });

  it('replaces PERSISTED_EDITS blocks only at column-0 line anchors', () => {
    const block = buildEditsBlockText({ entryOverrides: {} }, 'Test export.');
    const source = [
      'const header = "// <PERSISTED_EDITS_START>";',
      block,
      'export const AFTER = true;',
    ].join('\n');
    const replacement = buildEditsBlockText({ entryOverrides: { a: { title: 'A' } } }, 'Updated.');
    const updated = replaceEditsBlockSafe(source, replacement);
    expect(updated).not.toBeNull();
    expect(updated).toContain('const header = "// <PERSISTED_EDITS_START>";');
    expect(updated).toContain('"title": "A"');
    expect(updated).toContain('export const AFTER = true;');
  });

  it('strips codex-write-token meta tag and rejects external links in offline HTML checks', () => {
    const doc = document.implementation.createHTMLDocument('Test');
    const meta = doc.createElement('meta');
    meta.setAttribute('name', 'codex-write-token');
    meta.setAttribute('content', 'secret-token');
    doc.head.appendChild(meta);
    const root = doc.createElement('div');
    root.id = 'root';
    doc.body.appendChild(root);

    const html = serializeCleanDocumentHtml(doc);
    expect(html).not.toContain('codex-write-token');
    expect(html).not.toContain('secret-token');

    expect(
      isSelfContainedOfflineHtml(
        '<html><head><link rel="stylesheet" href="https://cdn.example.com/a.css"></head><body><div id="root"></div><script>1</script></body></html>'
      )
    ).toBe(false);
    expect(
      isSelfContainedOfflineHtml(
        '<html><head><link rel="modulepreload" href="/assets/chunk.js"></head><body><div id="root"></div><script>1</script></body></html>'
      )
    ).toBe(false);
  });

  it('produces consistent checksums across identical payloads with normalized fields', async () => {
    const edits = {
      entryOverrides: {},
      customGroups: [],
      customSectionEntries: [],
      deletedIds: ['a'],
    };
    const buildA = {
      characterName: 'A',
      startingBudget: 10,
      selectedDifficultyId: null,
      selectedOriginId: null,
      selectedExtraOriginIds: [],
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
      customInputs: { x: 'alpha' },
    };
    const sparseIds: string[] = ['a'];
    sparseIds.length = 2; // sparse hole at index 1
    const explicitNullIds = ['a', null as unknown as string];
    const ca = await computePayloadChecksum({ ...edits, deletedIds: sparseIds }, buildA);
    const cb = await computePayloadChecksum({ ...edits, deletedIds: explicitNullIds }, buildA);
    expect(ca).toBe(cb);
    expect(ca.startsWith('sha256:') || ca.startsWith('fnv1a:')).toBe(true);
  });

  it('rejects Windows reserved names, drive paths, and case-insensitive duplicates in zipArchive', () => {
    expect(() => createZipBytes([{ path: 'C:/secret.txt', content: 'x' }])).toThrow();
    expect(() => createZipBytes([{ path: 'docs/CON.txt', content: 'x' }])).toThrow();
    expect(() =>
      createZipBytes([
        { path: 'data/File.ts', content: 'a' },
        { path: 'data/file.ts', content: 'b' },
      ])
    ).toThrow();
  });

  it('shows 0 CP entries under perks polarity and normalizes -0 in formatCpDelta', () => {
    expect(formatCpDelta(-0)).toBe('0 CP');
    const groups: CyoaGroup[] = [
      {
        id: 'g1',
        number: '1',
        title: 'Group',
        subtitle: '',
        chapter: 'Fate & Systems',
        options: [
          {
            id: 'free-opt',
            title: 'Zero Cost Perk',
            universe: 'Any',
            tags: ['Meta Perk'],
            cpDelta: 0,
            description: 'Free option',
          },
          {
            id: 'draw-opt',
            title: 'Drawback',
            universe: 'Any',
            tags: ['Meta Perk'],
            cpDelta: 10,
            description: 'Gives CP',
          },
        ],
      },
    ];
    const filtered = filterGroups(groups, baseState(), [], {
      searchQuery: '',
      selectedTag: 'All',
      selectionFilter: 'all',
      chapterFilter: 'All',
      polarityFilter: 'perks',
    });
    expect(filtered[0]?.options.map((o) => o.id)).toEqual(['free-opt']);
  });

  it('retains scenario-dependent custom entries during custom toggle fixpoint pruning', () => {
    const state = baseState({
      selectedScenarioId: 'scen-custom-1',
      selectedMetaIds: ['meta-keep'],
      selectedItemIds: ['item-remove'],
      customSectionEntries: [
        {
          id: 'scen-custom-1',
          section: 'scenario',
          title: 'Custom Scenario',
          categoryLabel: 'Scenario',
          cpDelta: 0,
          description: '',
          isCustom: true,
        },
        {
          id: 'meta-keep',
          section: 'meta',
          title: 'Scenario Meta',
          categoryLabel: 'Meta',
          cpDelta: 0,
          requires: ['scen-custom-1'],
          description: '',
          isCustom: true,
        },
        {
          id: 'item-remove',
          section: 'items',
          title: 'Temp Item',
          categoryLabel: 'Item',
          cpDelta: 0,
          description: '',
          isCustom: true,
        },
      ],
    });
    const res = toggleSectionEntry(state, 'item-remove', [], []);
    expect(res.nextState.selectedMetaIds).toContain('meta-keep');
    expect(res.cascadedIds).not.toContain('meta-keep');
  });

  it('rewrites prerequisite references and optionRanks when renaming custom section entries', () => {
    const state = baseState({
      customSectionEntries: [
        {
          id: 'custom-orig-old',
          section: 'origin',
          title: 'Custom Origin',
          categoryLabel: 'Origin',
          cpDelta: 0,
          description: '',
          isCustom: true,
        },
        {
          id: 'custom-meta-dep',
          section: 'meta',
          title: 'Dep Meta',
          categoryLabel: 'Meta',
          cpDelta: 0,
          requires: ['custom-orig-old, Other'],
          description: '',
          isCustom: true,
        },
      ],
      selectedOriginId: 'custom-orig-old',
      optionRanks: { 'custom-orig-old': 2 },
    });
    const renamed = renameCustomSectionEntry(state, 'custom-orig-old', 'custom-orig-new');
    expect(renamed.selectedOriginId).toBe('custom-orig-new');
    expect(renamed.optionRanks['custom-orig-new']).toBe(2);
    expect(
      renamed.customSectionEntries.find((e) => e.id === 'custom-meta-dep')?.requires
    ).toEqual(['custom-orig-new, Other']);
  });

  it('keeps exportBuildMarkdown character header single-line and matches metrics for custom powers-origin', () => {
    const state = baseState({
      characterName: 'Hero\n# Injected Heading',
      selectedPowersOriginId: 'po-custom',
      customSectionEntries: [
        {
          id: 'po-custom',
          section: 'powers-origin',
          title: 'Custom Source',
          categoryLabel: 'Source',
          cpDelta: 20,
          description: 'Test',
          isCustom: true,
        },
      ],
    });
    const metrics = calculateBuildMetrics(state, [], []);
    const md = exportBuildMarkdown(state, [], []);
    expect(md.split('\n')[0]).toBe('# Hero # Injected Heading — Multiverse Codex Build');
    expect(md).toContain(`Remaining Balance:** ${metrics.remainingCP} CP`);
    expect(md).toContain('Gain +20 CP');
  });
});
