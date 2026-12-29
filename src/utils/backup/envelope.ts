import type {
  BuildState,
  CyoaGroup,
  EditsSlice,
  EntryOverride,
  SectionEntryOption,
} from '../../types/cyoa';
import {
  isSafeRecordKey,
  shapeDeletedIds,
  shapeGroupListWithStats,
  shapeOverrideMapWithStats,
  shapeSectionEntryListWithStats,
  type BuildBackupPayload,
} from '../persistedEditsSchema';
import { buildRequiresIdIndex, normalizeRequiresToIds } from '../requireIds';
import { canonicalStringify } from '../serialization';

export const BACKUP_KIND_V4 = 'multiverse-codex-backup';
export const BACKUP_KIND_LEGACY_EDITS = 'multiverse-codex-persisted-edits';
export const BACKUP_SCHEMA_VERSION = 4;
export const MAX_BACKUP_FILE_BYTES = 25 * 1024 * 1024; // 25 MB safety cap

export type BackupExportScope = 'full' | 'edits' | 'build';
export type BackupImportMode = 'merge-keep-local' | 'merge-prefer-incoming' | 'replace';

export interface BackupScopeSelection {
  entryOverrides: boolean;
  metaOverrides: boolean;
  customGroups: boolean;
  customSectionEntries: boolean;
  deletedIds: boolean;
  build: boolean;
}

export const DEFAULT_SCOPE_SELECTION: BackupScopeSelection = {
  entryOverrides: true,
  metaOverrides: true,
  customGroups: true,
  customSectionEntries: true,
  deletedIds: true,
  build: true,
};

export interface BackupSummaryCounts {
  entryOverrides: number;
  metaOverrides: number;
  customGroups: number;
  customSectionEntries: number;
  deletedIds: number;
  buildSelections: number;
  customInputs: number;
}

export interface BackupEnvelopeV4 {
  kind: typeof BACKUP_KIND_V4;
  schemaVersion: typeof BACKUP_SCHEMA_VERSION;
  exportedAt: string;
  appName: string;
  scopes: BackupExportScope;
  checksum?: string;
  edits?: EditsSlice;
  build?: BuildBackupPayload;
}

const META_OVERRIDE_KEY_RE = /^meta-[a-z0-9-]+:/;

export function isMetaOverrideKey(key: string): boolean {
  return META_OVERRIDE_KEY_RE.test(key);
}

export function extractBuildPayload(state: BuildState): BuildBackupPayload {
  return {
    characterName: state.characterName,
    startingBudget: state.startingBudget,
    selectedDifficultyId: state.selectedDifficultyId,
    selectedOriginId: state.selectedOriginId,
    selectedExtraOriginIds: [...(state.selectedExtraOriginIds ?? [])],
    selectedPowersOriginId: state.selectedPowersOriginId ?? null,
    selectedScenarioId: state.selectedScenarioId,
    selectedMetaIds: [...state.selectedMetaIds],
    selectedCharacterIds: [...state.selectedCharacterIds],
    selectedPowerIds: [...state.selectedPowerIds],
    selectedSkillIds: [...state.selectedSkillIds],
    selectedItemIds: [...state.selectedItemIds],
    selectedCompanionIds: [...state.selectedCompanionIds],
    selectedMissionIds: [...state.selectedMissionIds],
    selectedSettingModifierIds: [...state.selectedSettingModifierIds],
    selectedOptionIds: [...state.selectedOptionIds],
    optionRanks: { ...state.optionRanks },
    customInputs: { ...state.customInputs },
  };
}

export function countBuildSelections(build: BuildBackupPayload | undefined): number {
  if (!build) return 0;
  return (
    (build.selectedOriginId ? 1 : 0) +
    build.selectedExtraOriginIds.length +
    (build.selectedPowersOriginId ? 1 : 0) +
    (build.selectedScenarioId ? 1 : 0) +
    build.selectedMetaIds.length +
    build.selectedCharacterIds.length +
    build.selectedPowerIds.length +
    build.selectedSkillIds.length +
    build.selectedItemIds.length +
    build.selectedCompanionIds.length +
    build.selectedMissionIds.length +
    build.selectedSettingModifierIds.length +
    build.selectedOptionIds.length
  );
}

export function computeSummaryCounts(
  edits?: EditsSlice,
  build?: BuildBackupPayload
): BackupSummaryCounts {
  let entryOverrides = 0;
  let metaOverrides = 0;
  for (const key of Object.keys(edits?.entryOverrides ?? {})) {
    if (isMetaOverrideKey(key)) metaOverrides += 1;
    else entryOverrides += 1;
  }
  return {
    entryOverrides,
    metaOverrides,
    customGroups: edits?.customGroups.length ?? 0,
    customSectionEntries: edits?.customSectionEntries.length ?? 0,
    deletedIds: edits?.deletedIds?.length ?? 0,
    buildSelections: countBuildSelections(build),
    customInputs: Object.keys(build?.customInputs ?? {}).length,
  };
}

function fnv1aHex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return 'fnv1a:' + (hash >>> 0).toString(16).padStart(8, '0');
}

export async function computePayloadChecksum(
  edits?: EditsSlice,
  build?: BuildBackupPayload
): Promise<string> {
  const canonical = canonicalStringify({ edits: edits ?? null, build: build ?? null });
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const bytes = new TextEncoder().encode(canonical);
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      return `sha256:${hex}`;
    }
  } catch {
    // Fallback below when subtle crypto is unavailable (e.g., insecure origin).
  }
  return fnv1aHex(canonical);
}

export function normalizeEditsSliceRequires(slice: EditsSlice): EditsSlice {
  const requiresIndex = buildRequiresIdIndex();
  const nextOverrides: Record<string, EntryOverride> = {};
  for (const [key, ov] of Object.entries(slice.entryOverrides ?? {})) {
    if (!isSafeRecordKey(key)) continue;
    nextOverrides[key] =
      ov.requires !== undefined
        ? { ...ov, requires: normalizeRequiresToIds(ov.requires, requiresIndex) }
        : ov;
  }
  const nextGroups: CyoaGroup[] = slice.customGroups.map((group) => ({
    ...group,
    options: group.options.map((opt) =>
      opt.requires !== undefined
        ? { ...opt, requires: normalizeRequiresToIds(opt.requires, requiresIndex) }
        : opt
    ),
  }));
  const nextEntries: SectionEntryOption[] = slice.customSectionEntries.map((entry) =>
    entry.requires !== undefined
      ? { ...entry, requires: normalizeRequiresToIds(entry.requires, requiresIndex) }
      : entry
  );
  return {
    entryOverrides: nextOverrides,
    customGroups: nextGroups,
    customSectionEntries: nextEntries,
    deletedIds: shapeDeletedIds(slice.deletedIds),
  };
}

export async function createBackupEnvelope(
  state: BuildState,
  scope: BackupExportScope
): Promise<BackupEnvelopeV4> {
  const rawOverrides = shapeOverrideMapWithStats(state.entryOverrides).map;
  const rawGroups = shapeGroupListWithStats(state.customGroups).groups;
  const rawEntries = shapeSectionEntryListWithStats(state.customSectionEntries).entries;
  const rawDeleted = shapeDeletedIds(state.deletedIds);

  const edits: EditsSlice | undefined =
    scope === 'build'
      ? undefined
      : {
          entryOverrides: rawOverrides,
          customGroups: rawGroups,
          customSectionEntries: rawEntries,
          deletedIds: rawDeleted,
        };
  const build: BuildBackupPayload | undefined =
    scope === 'edits' ? undefined : extractBuildPayload(state);

  const checksum = await computePayloadChecksum(edits, build);
  const envelope: BackupEnvelopeV4 = {
    kind: BACKUP_KIND_V4,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    appName: 'Multiverse Codex',
    scopes: scope,
    checksum,
  };
  if (edits) envelope.edits = edits;
  if (build) envelope.build = build;
  return envelope;
}
