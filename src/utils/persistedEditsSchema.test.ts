import { describe, expect, it } from 'vitest';
import {
  shapeCyoaGroup,
  shapeDeletedIds,
  shapeEntryOverride,
  shapeSectionEntry,
} from './persistedEditsSchema';

describe('shapeEntryOverride', () => {
  it('strips the legacy redundant id field', () => {
    const shaped = shapeEntryOverride({ id: 'perk-foo', title: 'Foo', cpDelta: 1.6 });
    expect(shaped).toEqual({ title: 'Foo', cpDelta: 2 });
  });

  it('rejects non-finite and wrong-typed values', () => {
    expect(shapeEntryOverride({ cpDelta: Number.NaN })).toEqual({});
    expect(shapeEntryOverride({ requires: 'not-an-array' })).toEqual({});
    expect(shapeEntryOverride('nope')).toEqual({});
  });

  it('clamps maxRank to at least 1', () => {
    expect(shapeEntryOverride({ maxRank: 0.4 })).toEqual({ maxRank: 1 });
  });
});

describe('shapeCyoaGroup', () => {
  it('rejects unknown chapters and drops malformed options', () => {
    expect(
      shapeCyoaGroup({
        id: 'g', number: '1', title: 'T', subtitle: 'S', chapter: 'Not A Chapter', options: [],
      })
    ).toBeNull();
    expect(
      shapeCyoaGroup({
        id: 'g', number: '1', title: 'T', subtitle: 'S', chapter: 'Fate & Systems',
        options: [{ id: 'o', title: 'O' }],
      })
    ).toEqual({
      id: 'g',
      number: '1',
      title: 'T',
      subtitle: 'S',
      chapter: 'Fate & Systems',
      options: [],
    });
  });

  it('keeps valid groups and drops only invalid options', () => {
    const group = shapeCyoaGroup({
      id: 'g', number: '1', title: 'T', subtitle: 'S', chapter: 'Fate & Systems',
      polarity: 'perk', isCustom: true,
      options: [
        { id: 'o1', title: 'O1', universe: 'U', description: 'D', cpDelta: -2.4, tags: ['Mental', 'Bogus'] },
        { broken: true },
      ],
    });
    expect(group).not.toBeNull();
    expect(group!.polarity).toBe('perk');
    expect(group!.isCustom).toBe(true);
    expect(group!.options).toHaveLength(1);
    expect(group!.options[0].cpDelta).toBe(-2);
    expect(group!.options[0].tags).toEqual(['Mental']);
  });
});

describe('shapeSectionEntry', () => {
  const valid = {
    id: 'e1', section: 'skills', title: 'T', categoryLabel: 'C',
    description: 'D', cpDelta: 3.2,
  };

  it('accepts a valid entry and rounds cpDelta', () => {
    expect(shapeSectionEntry(valid)).toMatchObject({ cpDelta: 3 });
  });

  it('rejects entries missing the required fields (aligned with the write-back rules)', () => {
    expect(shapeSectionEntry({ id: 'e', title: 'T', section: 'skills' })).toBeNull();
    expect(shapeSectionEntry({ ...valid, section: 'not-a-section' })).toBeNull();
    expect(shapeSectionEntry({ ...valid, cpDelta: 'free' })).toBeNull();
  });
});

describe('shapeDeletedIds', () => {
  it('deduplicates and drops junk', () => {
    expect(shapeDeletedIds(['a', 'a', '', 3, null, 'b'])).toEqual(['a', 'b']);
    expect(shapeDeletedIds('nope')).toEqual([]);
  });
});
