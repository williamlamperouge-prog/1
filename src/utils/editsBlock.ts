/**
 * Shared pure helpers for partitioning and replacing PERSISTED_EDITS blocks
 * inside src/data/*.ts. Used identically by the browser exporter
 * (src/utils/exportDataFiles.ts) and the Node write-back middleware
 * (scripts/persisted-edits-schema.ts) so marker anchoring and meta-prefix
 * routing can never drift.
 */

export const DATA_FILE_PRIORITY = [
  'cyoaGroups',
  'franchiseOrigins',
  'powersAndSetting',
  'sectionsCatalog',
  'constants',
] as const;

export type DataFileKey = (typeof DATA_FILE_PRIORITY)[number];

export const EDITS_BLOCK_START = '/* PERSISTED_EDITS_START';
export const EDITS_BLOCK_END = '/* PERSISTED_EDITS_END */';

const EDITS_START_LINE_RE = /^\/\* PERSISTED_EDITS_START\b[^\r\n]*$/gm;
const EDITS_END_LINE_RE = /^\/\* PERSISTED_EDITS_END \*\/[ \t]*$/gm;

/** Escapes U+2028/U+2029 line separators so serialized JSON stays valid in all JS parsers. */
export function escapeJsonLineSeparators(json: string): string {
  return json.replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

/** Routes namespaced `meta-*:` header override keys to their owning catalog file. */
export function resolveMetaOverrideDataFile(entryId: string): DataFileKey | null {
  if (entryId.startsWith('meta-franchise:')) return 'franchiseOrigins';
  if (
    entryId.startsWith('meta-power-cat:') ||
    entryId.startsWith('meta-oop-sec:') ||
    entryId.startsWith('meta-setting-cat:')
  ) {
    return 'powersAndSetting';
  }
  if (entryId.startsWith('meta-section:')) return 'sectionsCatalog';
  if (
    entryId.startsWith('meta-group:') ||
    entryId.startsWith('meta-chapter:') ||
    entryId.startsWith('meta-comp-mod:')
  ) {
    return 'cyoaGroups';
  }
  return null;
}

/** Builds a standardized trailing PERSISTED_EDITS TypeScript block. */
export function buildEditsBlockText(
  edits: Record<string, unknown>,
  sourceNote = 'Auto-written by the dev server when in-app edits change. Do not edit manually.'
): string {
  const serialized = escapeJsonLineSeparators(JSON.stringify(edits, null, 2));
  return [
    `${EDITS_BLOCK_START} -- ${sourceNote} */`,
    `export const PERSISTED_EDITS: PersistedEdits = ${serialized};`,
    EDITS_BLOCK_END,
  ].join('\n');
}

/**
 * Replaces the trailing PERSISTED_EDITS block only when both start and end
 * markers sit on their own lines at column 0 with only whitespace after the
 * end marker. Because JSON.stringify escapes newlines as `\n`, literal marker
 * text inside a card field can never match a column-0 marker line.
 */
export function replaceEditsBlockSafe(source: string, block: string): string {
  const endMatches = [...source.matchAll(EDITS_END_LINE_RE)];
  const lastEnd = endMatches[endMatches.length - 1];
  if (lastEnd && lastEnd.index !== undefined) {
    const endStartIdx = lastEnd.index;
    const endAfterIdx = endStartIdx + lastEnd[0].length;
    const trailing = source.slice(endAfterIdx);
    if (/^\s*$/.test(trailing)) {
      const startMatches = [...source.slice(0, endStartIdx).matchAll(EDITS_START_LINE_RE)];
      const lastStart = startMatches[startMatches.length - 1];
      if (lastStart && lastStart.index !== undefined) {
        const startIdx = lastStart.index;
        const inner = source.slice(startIdx, endStartIdx);
        if (inner.includes('export const PERSISTED_EDITS')) {
          return source.slice(0, startIdx) + block + trailing;
        }
      }
    }
  }
  return source.replace(/\s*$/, '') + '\n\n' + block + '\n';
}

/**
 * Extracts the bare entry ID from a plain ID or namespaced `meta-*:` key
 * (`meta-section:scenario:custom-1` -> `custom-1`).
 */
export function stripMetaOverridePrefix(key: string): string {
  if (!/^meta-[a-z0-9-]+:/.test(key)) return key;
  const lastColon = key.lastIndexOf(':');
  return lastColon !== -1 ? key.slice(lastColon + 1) : key;
}
