import constantsRaw from '../data/constants.ts?raw';
import { CYOA_GROUPS } from '../data/cyoaGroups';
import cyoaGroupsRaw from '../data/cyoaGroups.ts?raw';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import franchiseOriginsRaw from '../data/franchiseOrigins.ts?raw';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../data/powersAndSetting';
import powersAndSettingRaw from '../data/powersAndSetting.ts?raw';
import { DIFFICULTY_OPTIONS, SECTION_ENTRIES } from '../data/sectionsCatalog';
import sectionsCatalogRaw from '../data/sectionsCatalog.ts?raw';
import type { EditsSlice } from '../types/cyoa';
import {
  buildExportedDataFiles,
  type DataFileKey,
  type ExportedDataFile,
} from './exportDataFiles';

const RAW_DATA_TEMPLATES: Record<DataFileKey, string> = {
  constants: constantsRaw,
  cyoaGroups: cyoaGroupsRaw,
  franchiseOrigins: franchiseOriginsRaw,
  powersAndSetting: powersAndSettingRaw,
  sectionsCatalog: sectionsCatalogRaw,
};

let cachedEntryIdsByFile: Record<DataFileKey, Set<string>> | null = null;

function getEntryIdsByFile(): Record<DataFileKey, Set<string>> {
  if (!cachedEntryIdsByFile) {
    cachedEntryIdsByFile = {
      constants: new Set<string>(),
      cyoaGroups: new Set(CYOA_GROUPS.flatMap((group) => group.options.map((option) => option.id))),
      franchiseOrigins: new Set(
        FRANCHISE_ORIGINS.flatMap((franchise) => franchise.origins.map((origin) => origin.id))
      ),
      powersAndSetting: new Set(
        [...POWER_OPTIONS, ...SCENARIO_OPTIONS, ...SETTING_MODIFIER_OPTIONS].map(
          (entry) => entry.id
        )
      ),
      sectionsCatalog: new Set([...SECTION_ENTRIES, ...DIFFICULTY_OPTIONS].map((entry) => entry.id)),
    };
  }
  return cachedEntryIdsByFile;
}

export function generateDataFilesWithEdits(slice: EditsSlice): ExportedDataFile[] {
  return buildExportedDataFiles(slice, RAW_DATA_TEMPLATES, getEntryIdsByFile());
}
