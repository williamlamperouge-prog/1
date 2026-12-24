import type { EditsSlice, EntryOverride, PersistedEdits } from '../types/cyoa';
import {
  shapeDeletedIds,
  shapeGroupList,
  shapeOverrideMap,
  shapeSectionEntryList,
} from './persistedEditsSchema';

export const DATA_FILE_PRIORITY = [
  'cyoaGroups',
  'franchiseOrigins',
  'powersAndSetting',
  'sectionsCatalog',
  'constants',
] as const;

export type DataFileKey = (typeof DATA_FILE_PRIORITY)[number];

export const DATA_FILE_EXPORT_ORDER: readonly DataFileKey[] = [
  'constants',
  'cyoaGroups',
  'franchiseOrigins',
  'powersAndSetting',
  'sectionsCatalog',
];

export const DATA_FILE_FILENAMES: Record<DataFileKey, string> = {
  constants: 'constants.ts',
  cyoaGroups: 'cyoaGroups.ts',
  franchiseOrigins: 'franchiseOrigins.ts',
  powersAndSetting: 'powersAndSetting.ts',
  sectionsCatalog: 'sectionsCatalog.ts',
};

const EDITS_BLOCK_START = '/* PERSISTED_EDITS_START';
const EDITS_BLOCK_END = '/* PERSISTED_EDITS_END */';

export interface ExportedDataFile {
  key: DataFileKey;
  filename: string;
  repoPath: string;
  content: string;
  overrideCount: number;
  forgedGroupCount: number;
  forgedEntryCount: number;
  tombstoneCount: number;
}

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

export function buildDataFileEditsBlock(edits: PersistedEdits): string {
  return [
    EDITS_BLOCK_START + ' -- Auto-written by the dev server when in-app edits change. Do not edit manually. */',
    'export const PERSISTED_EDITS: PersistedEdits = ' + JSON.stringify(edits, null, 2) + ';',
    EDITS_BLOCK_END,
  ].join('\n');
}

/**
 * Replaces the trailing PERSISTED_EDITS block anchored to the end of the file
 * so literal marker text inside catalog descriptions can never hijack slicing.
 */
export function replaceDataFileEditsBlock(source: string, block: string): string {
  const startIdx = source.lastIndexOf(EDITS_BLOCK_START);
  const endIdx = source.lastIndexOf(EDITS_BLOCK_END);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const trailing = source.slice(endIdx + EDITS_BLOCK_END.length);
    if (/^\s*$/.test(trailing)) {
      return source.slice(0, startIdx) + block + trailing;
    }
  }
  return source.replace(/\s*$/, '') + '\n\n' + block + '\n';
}

export function partitionEditsByDataFile(
  overrides: Record<string, EntryOverride>,
  entryIdsByFile: Record<DataFileKey, Set<string>>,
): Record<DataFileKey, Record<string, EntryOverride>> {
  const buckets: Record<DataFileKey, Record<string, EntryOverride>> = {
    constants: {},
    cyoaGroups: {},
    franchiseOrigins: {},
    powersAndSetting: {},
    sectionsCatalog: {},
  };

  for (const [entryId, override] of Object.entries(overrides)) {
    const metaTarget = resolveMetaOverrideDataFile(entryId);
    let target: DataFileKey = metaTarget ?? 'cyoaGroups';
    if (!metaTarget) {
      for (const key of DATA_FILE_PRIORITY) {
        if (entryIdsByFile[key].has(entryId)) {
          target = key;
          break;
        }
      }
    }
    buckets[target][entryId] = override;
  }

  return buckets;
}

export function buildExportedDataFiles(
  slice: EditsSlice,
  templates: Record<DataFileKey, string>,
  entryIdsByFile: Record<DataFileKey, Set<string>>,
): ExportedDataFile[] {
  const cleanOverrides = shapeOverrideMap(slice.entryOverrides);
  const cleanCustomGroups = shapeGroupList(slice.customGroups);
  const cleanCustomEntries = shapeSectionEntryList(slice.customSectionEntries);
  const cleanDeletedIds = shapeDeletedIds(slice.deletedIds);
  const buckets = partitionEditsByDataFile(cleanOverrides, entryIdsByFile);

  return DATA_FILE_EXPORT_ORDER.map((key) => {
    const isCyoaGroups = key === 'cyoaGroups';
    const fileOverrides = buckets[key] ?? {};
    const fileEdits: PersistedEdits = {
      entryOverrides: fileOverrides,
      customGroups: isCyoaGroups ? cleanCustomGroups : [],
      customSectionEntries: isCyoaGroups ? cleanCustomEntries : [],
      deletedIds: isCyoaGroups ? cleanDeletedIds : [],
    };
    const filename = DATA_FILE_FILENAMES[key];
    return {
      key,
      filename,
      repoPath: `src/data/${filename}`,
      content: replaceDataFileEditsBlock(templates[key], buildDataFileEditsBlock(fileEdits)),
      overrideCount: Object.keys(fileOverrides).length,
      forgedGroupCount: fileEdits.customGroups.length,
      forgedEntryCount: fileEdits.customSectionEntries.length,
      tombstoneCount: fileEdits.deletedIds?.length ?? 0,
    };
  });
}
