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

/** Removes the auto-written block so id scanning only sees hand-written data. */
function stripEditsBlock(source: string): string {
  const startIdx = source.indexOf(EDITS_BLOCK_START);
  const endIdx = source.indexOf(EDITS_BLOCK_END);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) return source;
  return source.slice(0, startIdx) + source.slice(endIdx + EDITS_BLOCK_END.length);
}

function collectEntryIds(source: string): Set<string> {
  const ids = new Set<string>();
  const pattern = /\bid\s*:\s*['"]([^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(source)) !== null) {
    ids.add(match[1]);
  }
  return ids;
}

/**
 * Splits entry overrides across the data files: each override goes to the first
 * file whose hand-written data defines that entry id. Ids found nowhere stay in
 * cyoaGroups (forged entries live in its block); constants receives only ids it
 * actually defines, so it stays empty until constants gain entries.
 */
export function partitionEntryOverrides(
  overrides: Record<string, Record<string, unknown>>,
): Map<string, Record<string, Record<string, unknown>>> {
  const idCache = new Map<string, Set<string>>();
  for (const { name, path: filePath } of DATA_FILE_SOURCES) {
    let ids = new Set<string>();
    try {
      ids = collectEntryIds(stripEditsBlock(fs.readFileSync(filePath, 'utf-8')));
    } catch {
      // Missing or unreadable file: it simply owns no entries.
    }
    idCache.set(name, ids);
  }
  const buckets = new Map<string, Record<string, Record<string, unknown>>>(
    DATA_FILE_SOURCES.map(({ name }) => [name, {}]),
  );
  for (const [entryId, override] of Object.entries(overrides)) {
    let target = 'cyoaGroups';
    for (const { name } of DATA_FILE_SOURCES) {
      if (idCache.get(name)?.has(entryId)) {
        target = name;
        break;
      }
    }
    buckets.get(target)![entryId] = override;
  }
  return buckets;
}

function replaceEditsBlock(source: string, block: string): string {
  const startIdx = source.indexOf(EDITS_BLOCK_START);
  const endIdx = source.indexOf(EDITS_BLOCK_END);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    return source.slice(0, startIdx) + block + source.slice(endIdx + EDITS_BLOCK_END.length);
  }
  return source.replace(/\s*$/, '') + '\n\n' + block + '\n';
}

/**
 * Writes a file atomically (temp file + rename) so a crash mid-write can never
 * truncate a data file and leave it unparseable.
 */
function atomicWriteFile(filePath: string, content: string): void {
  const tmpPath = filePath + '.tmp';
  fs.writeFileSync(tmpPath, content, 'utf-8');
  fs.renameSync(tmpPath, filePath);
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
