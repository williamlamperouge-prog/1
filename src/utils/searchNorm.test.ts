import { describe, expect, it } from 'vitest';
import { matchesNormalizedQuery, normalizeSearchText } from './searchNorm';

describe('normalizeSearchText', () => {
  it('folds accents and case', () => {
    expect(normalizeSearchText('Pokémon_snap')).toBe('pokemon snap');
  });

  it('treats punctuation as separators', () => {
    expect(normalizeSearchText('Mind-Palace: Rebirth!')).toBe('mind palace rebirth');
  });

  it('collapses repeated separators', () => {
    expect(normalizeSearchText('  a -- b///c  ')).toBe('a b c');
  });
});

describe('matchesNormalizedQuery', () => {
  it('matches across fields and accents', () => {
    expect(
      matchesNormalizedQuery('pok mon', ['Pikachu', 'Pokémon Stadium'])
    ).toBe(true);
  });

  it('requires every term', () => {
    expect(matchesNormalizedQuery('pokemon stadium', ['Pokémon'])).toBe(false);
  });

  it('empty query matches everything, empty haystack does not', () => {
    expect(matchesNormalizedQuery('', ['anything'])).toBe(true);
    expect(matchesNormalizedQuery('x', ['', null, undefined])).toBe(false);
  });
});
