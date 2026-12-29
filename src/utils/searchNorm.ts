/**
 * Search text normalization: accents folded, punctuation treated as
 * separators, case-insensitive. Shared by every search surface so "Pokémon",
 * "pokemon" and "pok mon" match the same entries.
 */

const ACCENT_RE = /\p{Diacritic}/gu;
const SEPARATOR_RE = /[^\p{L}\p{N}]+/gu;

const NORM_CACHE_LIMIT = 4000;
const NORM_CACHE_MAX_KEY_LENGTH = 1024;
const normCache = new Map<string, string>();

/** Folds accents, lowercases, and collapses punctuation/whitespace to single spaces. */
export function normalizeSearchText(value: string): string {
  if (value.length <= NORM_CACHE_MAX_KEY_LENGTH) {
    const cached = normCache.get(value);
    if (cached !== undefined) {
      normCache.delete(value);
      normCache.set(value, cached);
      return cached;
    }
  }
  const normalized = value
    .normalize('NFD')
    .replace(ACCENT_RE, '')
    .toLowerCase()
    .replace(SEPARATOR_RE, ' ')
    .trim();
  if (value.length <= NORM_CACHE_MAX_KEY_LENGTH) {
    if (normCache.size >= NORM_CACHE_LIMIT) {
      const oldest = normCache.keys().next().value;
      if (oldest !== undefined) normCache.delete(oldest);
    }
    normCache.set(value, normalized);
  }
  return normalized;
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
  const terms = Array.from(new Set(q.split(' ')));
  const normalizedFields: string[] = [];
  for (let i = 0; i < haystacks.length; i++) {
    const value = haystacks[i];
    if (!value) continue;
    const norm = normalizeSearchText(value);
    if (norm) normalizedFields.push(norm);
  }
  if (normalizedFields.length === 0) return false;
  for (let t = 0; t < terms.length; t++) {
    const term = terms[t];
    let found = false;
    for (let f = 0; f < normalizedFields.length; f++) {
      if (normalizedFields[f].includes(term)) {
        found = true;
        break;
      }
    }
    if (!found) return false;
  }
  return true;
}
