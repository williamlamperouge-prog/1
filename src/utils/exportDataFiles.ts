import type { EditsSlice, EntryOverride, PersistedEdits } from '../types/cyoa';
import {
  DATA_FILE_PRIORITY,
  buildEditsBlockText,
  replaceEditsBlockSafe,
  resolveMetaOverrideDataFile,
  type DataFileKey,
} from './editsBlock';
import {
  shapeDeletedIds,
  shapeGroupList,
  shapeOverrideMap,
  shapeSectionEntryList,
} from './persistedEditsSchema';

export { DATA_FILE_PRIORITY, resolveMetaOverrideDataFile, type DataFileKey };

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

export function buildDataFileEditsBlock(
  edits: PersistedEdits,
  sourceNote = 'Auto-written by the dev server when in-app edits change. Do not edit manually.'
): string {
  return buildEditsBlockText(edits as unknown as Record<string, unknown>, sourceNote);
}

/**
 * Replaces the trailing PERSISTED_EDITS block using the shared column-0
 * line-anchored helper so literal marker text inside catalog descriptions can
 * never hijack slicing.
 */
export function replaceDataFileEditsBlock(source: string, block: string): string {
  return replaceEditsBlockSafe(source, block);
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
      content: replaceDataFileEditsBlock(
        templates[key],
        buildDataFileEditsBlock(
          fileEdits,
          'Exported from Multiverse Codex. Do not edit markers manually.'
        )
      ),
      overrideCount: Object.keys(fileOverrides).length,
      forgedGroupCount: fileEdits.customGroups.length,
      forgedEntryCount: fileEdits.customSectionEntries.length,
      tombstoneCount: fileEdits.deletedIds?.length ?? 0,
    };
  });
}
