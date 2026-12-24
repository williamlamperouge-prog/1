/**
 * Sanitizers and write-back for the Custom Forge persisted-edits blocks
 * (PERSISTED_EDITS inside src/data/*.ts).
 *
 * Validation delegates to the shared schema module
 * (src/utils/persistedEditsSchema.ts) so app loads, sidecar merges and node
 * write-backs all apply identical rules. Split out of vite.config.ts so the
 * config stays readable and the shape rules live in one place.
 *
 * Node-only code: imported by vite.config.ts, never by app code.
 */
import fs from 'fs';
import path from 'path';
import { CYOA_GROUPS } from '../src/data/cyoaGroups.ts';
import { FRANCHISE_ORIGINS } from '../src/data/franchiseOrigins.ts';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../src/data/powersAndSetting.ts';
import { DIFFICULTY_OPTIONS, SECTION_ENTRIES } from '../src/data/sectionsCatalog.ts';
import {
  isRecord,
  shapeCyoaGroup,
  shapeDeletedIds,
  shapeGroupList,
  shapeOverrideMap,
  shapeSectionEntry,
  shapeSectionEntryList,
} from '../src/utils/persistedEditsSchema.ts';
import type { CyoaGroup, SectionEntryOption } from '../src/types/cyoa.ts';

export const CYOA_GROUPS_SOURCE = path.resolve(import.meta.dirname, '..', 'src/data/cyoaGroups.ts');

/**
 * Data files that own a slice of the persisted edits. Each file carries its own
 * PERSISTED_EDITS block holding only the overrides for entries defined in it,
 * so write-back edits land next to the data they modify. Order is the priority
 * used when an id appears in more than one file.
 */
export const DATA_FILE_SOURCES = [
  { name: 'cyoaGroups', path: path.resolve(import.meta.dirname, '..', 'src/data/cyoaGroups.ts') },
  { name: 'franchiseOrigins', path: path.resolve(import.meta.dirname, '..', 'src/data/franchiseOrigins.ts') },
  { name: 'powersAndSetting', path: path.resolve(import.meta.dirname, '..', 'src/data/powersAndSetting.ts') },
  { name: 'sectionsCatalog', path: path.resolve(import.meta.dirname, '..', 'src/data/sectionsCatalog.ts') },
  { name: 'constants', path: path.resolve(import.meta.dirname, '..', 'src/data/constants.ts') },
] as const;

const EDITS_BLOCK_START = '/* PERSISTED_EDITS_START';
const EDITS_BLOCK_END = '/* PERSISTED_EDITS_END */';
export const MAX_SAVE_BODY_BYTES = 8 * 1024 * 1024;

export function sanitizeEntryOverrides(value: unknown): Record<string, Record<string, unknown>> {
  return shapeOverrideMap(value) as Record<string, Record<string, unknown>>;
}

export function sanitizeCyoaGroup(value: unknown): CyoaGroup | null {
  return shapeCyoaGroup(value);
}

export function sanitizeSectionEntry(value: unknown): SectionEntryOption | null {
  return shapeSectionEntry(value);
}

export function sanitizeCustomGroups(value: unknown): CyoaGroup[] {
  return shapeGroupList(value);
}

export function sanitizeCustomSectionEntries(value: unknown): SectionEntryOption[] {
  return shapeSectionEntryList(value);
}

export function sanitizeDeletedIds(value: unknown): string[] {
  return shapeDeletedIds(value);
}

function buildEditsBlock(edits: Record<string, unknown>): string {
  return [
    EDITS_BLOCK_START + ' -- Auto-written by the dev server when in-app edits change. Do not edit manually. */',
    'export const PERSISTED_EDITS: PersistedEdits = ' + JSON.stringify(edits, null, 2) + ';',
    EDITS_BLOCK_END,
  ].join('\n');
}

/**
 * Structured ownership: which entry ids each data file's hand-written catalog
 * defines, derived from the imported data itself instead of regex-scanning
 * source text. Group ids, comments, and strings can no longer hijack an
 * override. Ids found nowhere stay in cyoaGroups (forged entries live in its
 * block); constants defines no entries itself, so its bucket stays empty.
 */
const ENTRY_IDS_BY_FILE: Record<(typeof DATA_FILE_SOURCES)[number]['name'], Set<string>> = {
  cyoaGroups: new Set(CYOA_GROUPS.flatMap((group) => group.options.map((option) => option.id))),
  franchiseOrigins: new Set(
    FRANCHISE_ORIGINS.flatMap((franchise) => franchise.origins.map((origin) => origin.id))
  ),
  powersAndSetting: new Set(
    [...POWER_OPTIONS, ...SCENARIO_OPTIONS, ...SETTING_MODIFIER_OPTIONS].map((entry) => entry.id)
  ),
  sectionsCatalog: new Set([...SECTION_ENTRIES, ...DIFFICULTY_OPTIONS].map((entry) => entry.id)),
  constants: new Set<string>(),
};

/**
 * Splits entry overrides across the data files: meta-* header edits route to
 * their owning catalog file, and entry overrides go to the first file defining
 * that entry id.
 */
function resolveMetaTarget(entryId: string): string | null {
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

export function partitionEntryOverrides(
  overrides: Record<string, Record<string, unknown>>,
): Map<string, Record<string, Record<string, unknown>>> {
  const buckets = new Map<string, Record<string, Record<string, unknown>>>(
    DATA_FILE_SOURCES.map(({ name }) => [name, {}]),
  );
  for (const [entryId, override] of Object.entries(overrides)) {
    const metaTarget = resolveMetaTarget(entryId);
    let target = metaTarget ?? 'cyoaGroups';
    if (!metaTarget) {
      for (const { name } of DATA_FILE_SOURCES) {
        if (ENTRY_IDS_BY_FILE[name].has(entryId)) {
          target = name;
          break;
        }
      }
    }
    buckets.get(target)![entryId] = override;
  }
  return buckets;
}

const EDITS_START_LINE_RE = /^\/\* PERSISTED_EDITS_START\b[^\r\n]*$/gm;
const EDITS_END_LINE_RE = /^\/\* PERSISTED_EDITS_END \*\/[ \t]*$/gm;

/**
 * Replaces the trailing PERSISTED_EDITS block only when both start and end
 * markers sit on their own lines at column 0 with only whitespace after the
 * end marker. Because JSON.stringify escapes newlines as `\n`, literal marker
 * text inside a card field can never match a column-0 marker line.
 */
export function replaceEditsBlock(source: string, block: string): string {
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
 * Writes a file atomically using a unique temp filename (PID + timestamp +
 * random) so overlapping saves never race on the same temp file.
 */
function atomicWriteFile(filePath: string, content: string): void {
  const suffix = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const tmpPath = `${filePath}.${suffix}.tmp`;
  try {
    fs.writeFileSync(tmpPath, content, 'utf-8');
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // Best effort cleanup only.
    }
    throw err;
  }
}

/**
 * Writes each data file's slice of the persisted edits into that file's
 * PERSISTED_EDITS block. Files whose slice is unchanged are left untouched.
 */
export function writePersistedEdits(edits: Record<string, unknown>): boolean {
  const overrides = isRecord(edits.entryOverrides) ? edits.entryOverrides : {};
  const buckets = partitionEntryOverrides(
    overrides as Record<string, Record<string, unknown>>,
  );
  let wroteAny = false;
  for (const { name, path: filePath } of DATA_FILE_SOURCES) {
    if (!fs.existsSync(filePath)) continue;
    const fileEdits: Record<string, unknown> = {
      entryOverrides: buckets.get(name) ?? {},
      customGroups: name === 'cyoaGroups' ? sanitizeCustomGroups(edits.customGroups) : [],
      customSectionEntries: name === 'cyoaGroups' ? sanitizeCustomSectionEntries(edits.customSectionEntries) : [],
      deletedIds: name === 'cyoaGroups' ? sanitizeDeletedIds(edits.deletedIds) : [],
    };
    const source = fs.readFileSync(filePath, 'utf-8');
    const next = replaceEditsBlock(source, buildEditsBlock(fileEdits));
    if (next === source) continue;
    atomicWriteFile(filePath, next);
    wroteAny = true;
  }
  return wroteAny;
}
