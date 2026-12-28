import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD_STATE } from '../hooks/useBuildPersistence';
import { CYOA_GROUPS } from '../data/cyoaGroups';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import { calculateBuildMetrics } from './engine/metrics';
import { applyOptionOverride } from './engine/overrides';
import { exportBuildMarkdown } from './engine/export';
import { isMetaOverrideKey } from './backupEngine';
import { hasBooleanOperatorsInString } from './prereqLogic';
import { createZipBytes } from './zipArchive';
import { isSelfContainedOfflineHtml } from './offlineBundle';
import { matchesNormalizedQuery } from './searchNorm';
import { parseInlineMarkdown, parseMarkdownBlocks } from './markdownParser';

describe('auditFixes200 regressions', () => {
  it('distinguishes real meta-* entry IDs from namespaced meta-*: header keys', () => {
    expect(isMetaOverrideKey('meta-multiversal-roots')).toBe(false);
    expect(isMetaOverrideKey('meta-self-only')).toBe(false);
    expect(isMetaOverrideKey('meta-group:grp-1')).toBe(true);
    expect(isMetaOverrideKey('meta-section:scenario:custom-1')).toBe(true);
    expect(isMetaOverrideKey('meta-power-cat:Physical Powers')).toBe(true);
  });

  it('ignores tombstoned scenario/custom difficulty and excludes orphan IDs from selectedCount', () => {
    const baseState = {
      ...DEFAULT_BUILD_STATE,
      selectedDifficultyId: 'custom-diff-1',
      selectedScenarioId: 'scen-deleted',
      selectedOptionIds: ['non-existent-option-id'],
      deletedIds: ['scen-deleted'],
      customSectionEntries: [
        {
          id: 'custom-diff-1',
          section: 'difficulty' as const,
          title: 'Hardcore',
          categoryLabel: 'Custom',
          cpDelta: 0,
          drawbackMultiplier: 2,
          scenarioMultiplier: 3,
          description: 'High risk.',
          isCustom: true,
        },
      ],
      entryOverrides: {
        'custom-diff-1': { title: 'Hardcore Edited' },
      },
    };
    const metrics = calculateBuildMetrics(baseState, CYOA_GROUPS, FRANCHISE_ORIGINS);
    expect(metrics.drawbackMultiplier).toBe(2);
    expect(metrics.scenarioMultiplier).toBe(3);
    expect(metrics.selectedCount).toBe(1); // Only the resolved custom difficulty

    const md = exportBuildMarkdown(baseState, CYOA_GROUPS, FRANCHISE_ORIGINS);
    expect(md).toContain('Hardcore Edited');
    expect(md).toContain('2× Drawbacks / 3× Scenario');
  });

  it('validates primaryTag against CYOA_TAG_VALUES and clears stale originalTitle when reverted', () => {
    const sample = CYOA_GROUPS[0].options[0];
    const invalidTag = applyOptionOverride(sample, {
      [sample.id]: { primaryTag: 'NotARealTag' },
    });
    expect(invalidTag.tags[0]).toBe(sample.tags[0]);

    const renamed = applyOptionOverride(sample, {
      [sample.id]: { title: 'Temporary Rename' },
    });
    expect(renamed.originalTitle).toBe(sample.title);

    const reverted = applyOptionOverride(sample, {
      [sample.id]: { title: sample.title },
    });
    expect(reverted.originalTitle).toBeUndefined();
  });

  it('does not treat intraword ampersands (R&D) as boolean operators', () => {
    expect(hasBooleanOperatorsInString('R&D Division')).toBe(false);
    expect(hasBooleanOperatorsInString('Alpha & Beta')).toBe(true);
    expect(hasBooleanOperatorsInString('Alpha && Beta')).toBe(true);
  });

  it('rejects path traversal and null bytes in createZipBytes', () => {
    expect(() => createZipBytes([{ path: '../secret.txt', content: 'x' }])).toThrow(/Unsafe/);
    expect(() => createZipBytes([{ path: 'a\0b.txt', content: 'x' }])).toThrow(/null/);
    expect(() => createZipBytes([{ path: 'folder/ok.txt', content: 'ok' }])).not.toThrow();
  });

  it('rejects @vite/client in offline bundle check', () => {
    const devHtml = '<html><body><div id="root"></div><script src="/@vite/client"></script></body></html>';
    expect(isSelfContainedOfflineHtml(devHtml)).toBe(false);
  });

  it('prevents false cross-field matches in matchesNormalizedQuery', () => {
    expect(matchesNormalizedQuery('alpha beta', ['alpha', 'beta'])).toBe(true);
    expect(matchesNormalizedQuery('alphabet', ['alpha', 'beta'])).toBe(false);
    expect(matchesNormalizedQuery('alpha_beta', ['alpha', 'beta'])).toBe(true);
  });

  it('caps markdown recursion depth and keeps unmatched triple asterisks literal', () => {
    const deep = '> '.repeat(40) + 'leaf';
    expect(() => parseMarkdownBlocks(deep)).not.toThrow();
    const nodes = parseInlineMarkdown('***unmatched');
    expect(nodes[0]).toEqual({ type: 'text', value: '***unmatched' });
  });
});
