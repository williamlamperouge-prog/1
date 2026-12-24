import { describe, expect, it } from 'vitest';
import { PERSISTED_EDITS } from '../data/cyoaGroups';
import { PERSISTED_EDITS as POWERS_PERSISTED_EDITS } from '../data/powersAndSetting';
import type { SectionEntryOption } from '../types/cyoa';
import {
  fallbackCustomSectionTitle,
  reconcileCustomSections,
} from './sectionLayout';

describe('reconcileCustomSections', () => {
  it('recovers orphaned OOP sections with empty localStorage and applies override names', () => {
    const entries: SectionEntryOption[] = [
      {
        id: 'custom-sec-pony',
        section: 'powers',
        title: 'Pony Mask',
        category: 'custom-oop-sec-mxy1dzho-w9ls',
        categoryLabel: 'Custom',
        cpDelta: 0,
        description: '',
        universe: 'Universal',
        isCustom: true,
      },
      {
        id: 'custom-sec-gag',
        section: 'powers',
        title: 'Ball Gag',
        category: 'custom-oop-sec-mxy1fqhy-nzv7',
        categoryLabel: 'Custom',
        cpDelta: 0,
        description: '',
        universe: 'Universal',
        isCustom: true,
      },
    ];

    const recovered = reconcileCustomSections({
      scope: 'oop',
      localSections: [],
      entryOverrides: {
        'meta-oop-sec:custom-oop-sec-mxy1dzho-w9ls': {
          title: 'Ponyplay Gear',
          description: 'Bridles, blinders, masks, plumes, reins, and carts.',
        },
        'meta-oop-sec:custom-oop-sec-mxy1fqhy-nzv7': {
          title: 'Gags',
          description: 'Restraint gags and mouthpieces.',
        },
      },
      customSectionEntries: entries,
    });

    expect(recovered).toEqual([
      {
        id: 'custom-oop-sec-mxy1dzho-w9ls',
        title: 'Ponyplay Gear',
        description: 'Bridles, blinders, masks, plumes, reins, and carts.',
        isCustom: true,
      },
      {
        id: 'custom-oop-sec-mxy1fqhy-nzv7',
        title: 'Gags',
        description: 'Restraint gags and mouthpieces.',
        isCustom: true,
      },
    ]);
  });

  it('supplies a clean readable fallback title when no override exists', () => {
    const recovered = reconcileCustomSections({
      scope: 'oop',
      localSections: [],
      customSectionEntries: [
        {
          id: 'custom-sec-orphan',
          section: 'powers',
          title: 'Orphan Relic',
          category: 'custom-oop-sec-abc123-z9x8',
          categoryLabel: 'Custom',
          cpDelta: 0,
          description: '',
          isCustom: true,
        },
      ],
    });

    expect(recovered).toHaveLength(1);
    expect(recovered[0].title).toBe(
      fallbackCustomSectionTitle('custom-oop-sec-abc123-z9x8', 'Custom Objects Section')
    );
    expect(recovered[0].title).toContain('Custom Objects Section');
    expect(recovered[0].title).toContain('z9x8');
  });

  it('excludes tombstoned and built-in IDs and overrides local section metadata', () => {
    const recovered = reconcileCustomSections({
      scope: 'powers',
      localSections: [
        { id: 'custom-pwr-cat-local', title: 'Old Name', description: 'Old desc', isCustom: true },
        { id: 'custom-pwr-cat-dead', title: 'Deleted', description: '', isCustom: true },
        { id: 'Lesser Powers', title: 'Shadowed', description: '', isCustom: true },
      ],
      entryOverrides: {
        'meta-power-cat:custom-pwr-cat-local': { title: 'Renamed Domain', description: 'New desc' },
        'meta-power-cat:custom-pwr-cat-dead': { title: 'Should Not Appear' },
        'meta-oop-sec:custom-oop-sec-other': { title: 'Wrong Scope' },
      },
      deletedIds: ['custom-pwr-cat-dead'],
      builtInIds: ['Lesser Powers'],
    });

    expect(recovered).toEqual([
      {
        id: 'custom-pwr-cat-local',
        title: 'Renamed Domain',
        description: 'New desc',
        isCustom: true,
      },
    ]);
  });

  it('recovers setting custom sections for both custom-set-cat and custom-setting-cat prefixes', () => {
    const recovered = reconcileCustomSections({
      scope: 'setting',
      localSections: [],
      entryOverrides: {
        'meta-setting-cat:custom-set-cat-a1-b2': { title: 'Cosmic Laws' },
      },
      customSectionEntries: [
        {
          id: 'custom-sec-set-1',
          section: 'setting',
          title: 'Rule One',
          category: 'custom-setting-cat-c3-d4',
          categoryLabel: 'Custom',
          cpDelta: 0,
          description: '',
          isCustom: true,
        },
      ],
    });

    expect(recovered.map((r) => r.id)).toEqual([
      'custom-set-cat-a1-b2',
      'custom-setting-cat-c3-d4',
    ]);
    expect(recovered[0].title).toBe('Cosmic Laws');
  });
});

describe('catalog seed integrity for Ponyplay Gear and Gags', () => {
  it('persists named headers in powersAndSetting PERSISTED_EDITS', () => {
    expect(
      POWERS_PERSISTED_EDITS.entryOverrides['meta-oop-sec:custom-oop-sec-mxy1dzho-w9ls']?.title
    ).toBe('Ponyplay Gear');
    expect(
      POWERS_PERSISTED_EDITS.entryOverrides['meta-oop-sec:custom-oop-sec-mxy1fqhy-nzv7']?.title
    ).toBe('Gags');
  });

  it('keeps Pony Mask and exactly one Spider Gag entry in cyoaGroups PERSISTED_EDITS', () => {
    const entries = PERSISTED_EDITS.customSectionEntries;
    const ponyMask = entries.find((e) => e.id === 'custom-sec-mxy1exz5-8o7h9');
    expect(ponyMask?.title).toBe('Pony Mask');
    expect(ponyMask?.category).toBe('custom-oop-sec-mxy1dzho-w9ls');

    const spiderGags = entries.filter((e) => e.title === 'Spider Gag');
    expect(spiderGags).toHaveLength(1);
    expect(spiderGags[0].id).toBe('custom-sec-mxy1gm6c-rfz9d');
    expect(entries.find((e) => e.id === 'custom-sec-mxy1h2tu-d08ux')).toBeUndefined();
  });
});
