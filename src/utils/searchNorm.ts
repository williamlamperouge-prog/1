/**
 * Search text normalization: accents folded, punctuation treated as
 * separators, case-insensitive. Shared by every search surface so "Pokémon",
 * "pokemon" and "pok mon" match the same entries.
 */

const ACCENT_RE = /[\u0300-\u036f]/g;
const SEPARATOR_RE = /[^\p{L}\p{N}]+/gu;

/** Folds accents, lowercases, and collapses punctuation/whitespace to single spaces. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(ACCENT_RE, '')
    .toLowerCase()
    .replace(SEPARATOR_RE, ' ')
    .trim();
}

/**
 * True when every whitespace-separated term of the query appears in at least
 * one of the haystack fields (all fields are joined, so terms may be spread
 * across fields). An empty query matches everything.
 */
export function matchesNormalizedQuery(
  query: string,
  haystacks: ReadonlyArray<string | undefined | null>
): boolean {
  const q = normalizeSearchText(query);
  if (!q) return true;
  const haystack = normalizeSearchText(haystacks.filter(Boolean).join(' '));
  if (!haystack) return false;
  return q.split(' ').every((term) => haystack.includes(term));
}
