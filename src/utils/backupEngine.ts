/**
 * Unified Backup v4 engine:
 * - Self-describing JSON envelope supporting Edits (overrides, meta headers,
 *   forged chapters/entries, tombstones) and/or Active Build & custom inputs.
 * - Backward-compatible parser for legacy v1–v3 Edits JSON and raw Build JSON.
 * - SHA-256 content checksum generation & verification (Web Crypto with safe
 *   fallback when unavailable in restricted contexts).
 * - Pure structural diff report with field-level comparison, orphan & tombstone
 *   conflict detection, and deterministic Merge/Replace application.
 */
import type {
  BuildState,
  CyoaGroup,
  EditsSlice,
  EntryOverride,
  SectionEntryOption,
} from '../types/cyoa';
import {
  isRecord,
  isSafeRecordKey,
  shapeBuildPayload,
  shapeDeletedIds,
  shapeGroupListWithStats,
  shapeOverrideMapWithStats,
  shapeSectionEntryListWithStats,
  type BuildBackupPayload,
} from './persistedEditsSchema';
import { buildRequiresIdIndex, normalizeRequiresToIds } from './requireIds';
import { CYOA_GROUPS } from '../data/cyoaGroups';
import { FRANCHISE_ORIGINS } from '../data/franchiseOrigins';
import {
  POWER_OPTIONS,
  SCENARIO_OPTIONS,
  SETTING_MODIFIER_OPTIONS,
} from '../data/powersAndSetting';
import { DIFFICULTY_OPTIONS, SECTION_ENTRIES } from '../data/sectionsCatalog';
import { applyStateTombstones, tombstoneSet } from './tombstones';
import { stripMetaOverridePrefix } from './editsBlock';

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

function canonicalStringify(value: unknown, seen = new WeakSet<object>()): string {
  if (typeof value === 'number') {
    return Object.is(value, -0) ? '0' : JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    if (seen.has(value)) return '"[Circular]"';
    seen.add(value);
    const items: string[] = [];
    for (let i = 0; i < value.length; i++) {
      const item = value[i];
      items.push(
        item === undefined || typeof item === 'function' || typeof item === 'symbol'
          ? 'null'
          : canonicalStringify(item, seen)
      );
    }
    seen.delete(value);
    return '[' + items.join(',') + ']';
  }
  if (isRecord(value)) {
    if (seen.has(value)) return '"[Circular]"';
    seen.add(value);
    const keys = Object.keys(value).sort();
    const body = keys
      .map((k) => JSON.stringify(k) + ':' + canonicalStringify(value[k], seen))
      .join(',');
    seen.delete(value);
    return '{' + body + '}';
  }
  return JSON.stringify(value);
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

export type ChecksumStatus = 'verified' | 'mismatch' | 'missing' | 'unsupported';

export interface ParsedBackupResult {
  ok: true;
  sourceFormat: 'v4' | 'legacy-edits' | 'legacy-build';
  schemaVersion: number | null;
  exportedAt: string | null;
  checksumStatus: ChecksumStatus;
  hasEdits: boolean;
  hasBuild: boolean;
  edits?: EditsSlice;
  build?: BuildBackupPayload;
  skippedInvalid: {
    overrides: number;
    groups: number;
    entries: number;
    dedupedGroups: number;
    dedupedEntries: number;
    blockedKeys: string[];
  };
  warnings: string[];
}

export interface ParsedBackupError {
  ok: false;
  error: string;
}

function hasAnyEditsKey(record: Record<string, unknown>): boolean {
  return ['entryOverrides', 'customGroups', 'customSectionEntries', 'deletedIds'].some(
    (key) => key in record
  );
}

function hasAnyBuildKey(record: Record<string, unknown>): boolean {
  return ['selectedOptionIds', 'startingBudget', 'characterName', 'selectedPowerIds'].some(
    (key) => key in record
  );
}

function parseEditsRecord(raw: Record<string, unknown>) {
  const ovRes = shapeOverrideMapWithStats(raw.entryOverrides);
  const grpRes = shapeGroupListWithStats(raw.customGroups);
  const entRes = shapeSectionEntryListWithStats(raw.customSectionEntries);
  const deletedIds = shapeDeletedIds(raw.deletedIds);
  const normalized = normalizeEditsSliceRequires({
    entryOverrides: ovRes.map,
    customGroups: grpRes.groups,
    customSectionEntries: entRes.entries,
    deletedIds,
  });
  return {
    edits: normalized,
    skippedInvalid: {
      overrides: ovRes.skipped,
      groups: grpRes.skipped,
      entries: entRes.skipped,
      dedupedGroups: grpRes.deduped,
      dedupedEntries: entRes.deduped,
      blockedKeys: ovRes.blockedKeys,
    },
  };
}

export async function parseBackupJsonText(rawText: string): Promise<ParsedBackupResult | ParsedBackupError> {
  if (!rawText.trim()) {
    return { ok: false, error: 'Backup input is empty.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'That input is not valid JSON.' };
  }
  if (!isRecord(parsed)) {
    return { ok: false, error: 'Unexpected backup format (expected a JSON object).' };
  }

  const warnings: string[] = [];
  const kind = typeof parsed.kind === 'string' ? parsed.kind : null;
  const schemaVersion =
    typeof parsed.schemaVersion === 'number' && Number.isFinite(parsed.schemaVersion)
      ? parsed.schemaVersion
      : null;

  // Reject clearly newer schema versions.
  if (schemaVersion !== null && schemaVersion > BACKUP_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `This backup uses schema v${schemaVersion}, which is newer than supported v${BACKUP_SCHEMA_VERSION}.`,
    };
  }

  // Reject unrecognized explicit kind.
  if (kind && kind !== BACKUP_KIND_V4 && kind !== BACKUP_KIND_LEGACY_EDITS) {
    return {
      ok: false,
      error: `Unrecognized backup kind "${kind}". Expected a Multiverse Codex backup file.`,
    };
  }

  let sourceFormat: ParsedBackupResult['sourceFormat'];
  let edits: EditsSlice | undefined;
  let build: BuildBackupPayload | undefined;
  let skippedInvalid: ParsedBackupResult['skippedInvalid'] = {
    overrides: 0,
    groups: 0,
    entries: 0,
    dedupedGroups: 0,
    dedupedEntries: 0,
    blockedKeys: [],
  };
  let checksumStatus: ChecksumStatus = 'missing';
  const exportedAt = typeof parsed.exportedAt === 'string' ? parsed.exportedAt : null;

  if (kind === BACKUP_KIND_V4) {
    sourceFormat = 'v4';
    if (isRecord(parsed.edits)) {
      const editsRes = parseEditsRecord(parsed.edits);
      edits = editsRes.edits;
      skippedInvalid = editsRes.skippedInvalid;
    }
    if (isRecord(parsed.build)) {
      build = shapeBuildPayload(parsed.build);
    }
    if (!edits && !build) {
      return { ok: false, error: 'v4 backup contains neither edits nor build data.' };
    }
    if (typeof parsed.checksum === 'string') {
      if (parsed.checksum.startsWith('sha256:') || parsed.checksum.startsWith('fnv1a:')) {
        const expected = await computePayloadChecksum(edits, build);
        if (parsed.checksum.startsWith('fnv1a:') || expected.startsWith('sha256:')) {
          // Verify directly only when algorithm matches; skip silently across fallback envs.
          const parsedAlgo = parsed.checksum.split(':')[0];
          const expectedAlgo = expected.split(':')[0];
          if (parsedAlgo === expectedAlgo) {
            checksumStatus = parsed.checksum === expected ? 'verified' : 'mismatch';
          } else {
            checksumStatus = 'unsupported';
          }
        } else {
          checksumStatus = 'unsupported';
        }
      } else {
        checksumStatus = 'unsupported';
      }
    }
    if (checksumStatus === 'mismatch') {
      warnings.push(
        'Checksum mismatch: this file was modified or truncated after export. Inspect the diff carefully before applying.'
      );
    }
  } else if (kind === BACKUP_KIND_LEGACY_EDITS || (!hasAnyBuildKey(parsed) && hasAnyEditsKey(parsed))) {
    sourceFormat = 'legacy-edits';
    const editsRes = parseEditsRecord(parsed);
    edits = editsRes.edits;
    skippedInvalid = editsRes.skippedInvalid;
    if (schemaVersion !== null && schemaVersion < 3) {
      warnings.push(`Loaded legacy v${schemaVersion} edits backup; fields will be upgraded to v${BACKUP_SCHEMA_VERSION} shape.`);
    }
  } else if (hasAnyBuildKey(parsed)) {
    sourceFormat = 'legacy-build';
    if (hasAnyEditsKey(parsed)) {
      const editsRes = parseEditsRecord(parsed);
      edits = editsRes.edits;
      skippedInvalid = editsRes.skippedInvalid;
    }
    build = shapeBuildPayload(parsed);
    if (!('deletedIds' in parsed)) {
      warnings.push('Legacy build JSON had no deletedIds field; local tombstones will be preserved unless you choose Replace.');
    }
  } else {
    return { ok: false, error: 'No persisted edits or build data found in that JSON.' };
  }

  // Surface skipped/deduped warnings
  const totalSkipped = skippedInvalid.overrides + skippedInvalid.groups + skippedInvalid.entries;
  if (totalSkipped > 0) {
    warnings.push(
      `Skipped ${totalSkipped} invalid item${totalSkipped === 1 ? '' : 's'} (${skippedInvalid.overrides} overrides, ${skippedInvalid.groups} chapters, ${skippedInvalid.entries} entries).`
    );
  }
  if (skippedInvalid.blockedKeys.length > 0) {
    warnings.push(`Blocked unsafe object keys: ${skippedInvalid.blockedKeys.join(', ')}.`);
  }
  if (skippedInvalid.dedupedGroups > 0 || skippedInvalid.dedupedEntries > 0) {
    warnings.push(
      `Deduplicated ${skippedInvalid.dedupedGroups} duplicate chapter(s) and ${skippedInvalid.dedupedEntries} duplicate entry(s).`
    );
  }
  if (exportedAt) {
    const parsedTime = Date.parse(exportedAt);
    if (Number.isFinite(parsedTime) && parsedTime > Date.now() + 24 * 60 * 60 * 1000) {
      warnings.push('Export timestamp is in the future (possible clock skew).');
    }
  }

  return {
    ok: true,
    sourceFormat,
    schemaVersion,
    exportedAt,
    checksumStatus,
    hasEdits: Boolean(edits),
    hasBuild: Boolean(build),
    edits,
    build,
    skippedInvalid,
    warnings,
  };
}

export interface FieldDiffItem {
  id: string;
  label: string;
  status: 'added' | 'modified' | 'conflict';
  local?: unknown;
  incoming?: unknown;
}

export interface BucketDiff {
  added: number;
  modified: number;
  unchanged: number;
  conflicts: number;
  items: FieldDiffItem[];
}

export interface BackupDiffReport {
  entryOverrides: BucketDiff;
  metaOverrides: BucketDiff;
  customGroups: BucketDiff;
  customSectionEntries: BucketDiff;
  deletedIds: {
    added: string[];
    unchanged: number;
  };
  build: {
    changed: boolean;
    changedFields: string[];
    localSummary: { characterName: string; budget: number; selections: number; inputs: number };
    incomingSummary: { characterName: string; budget: number; selections: number; inputs: number } | null;
  };
  tombstoneWarnings: string[];
  orphanWarnings: string[];
}

function knownCatalogIdSet(local: BuildState, incomingEdits?: EditsSlice): Set<string> {
  const ids = new Set<string>();
  for (const g of CYOA_GROUPS) {
    ids.add(g.id);
    for (const opt of g.options) ids.add(opt.id);
  }
  for (const f of FRANCHISE_ORIGINS) {
    for (const o of f.origins) ids.add(o.id);
  }
  for (const p of POWER_OPTIONS) ids.add(p.id);
  for (const s of SCENARIO_OPTIONS) ids.add(s.id);
  for (const m of SETTING_MODIFIER_OPTIONS) ids.add(m.id);
  for (const d of DIFFICULTY_OPTIONS) ids.add(d.id);
  for (const e of SECTION_ENTRIES) ids.add(e.id);
  for (const g of local.customGroups) {
    ids.add(g.id);
    for (const opt of g.options) ids.add(opt.id);
  }
  for (const e of local.customSectionEntries) ids.add(e.id);
  for (const g of incomingEdits?.customGroups ?? []) {
    ids.add(g.id);
    for (const opt of g.options) ids.add(opt.id);
  }
  for (const e of incomingEdits?.customSectionEntries ?? []) ids.add(e.id);
  return ids;
}

function diffOverridesBucket(
  localMap: Record<string, EntryOverride>,
  incomingMap: Record<string, EntryOverride>,
  predicate: (key: string) => boolean
): BucketDiff {
  let added = 0;
  let modified = 0;
  let unchanged = 0;
  let conflicts = 0;
  const items: FieldDiffItem[] = [];

  for (const [id, incoming] of Object.entries(incomingMap)) {
    if (!predicate(id)) continue;
    const local = localMap[id];
    if (!local) {
      added += 1;
      items.push({ id, label: incoming.title ?? id, status: 'added', incoming });
      continue;
    }
    if (canonicalStringify(local) === canonicalStringify(incoming)) {
      unchanged += 1;
      continue;
    }
    conflicts += 1;
    items.push({
      id,
      label: incoming.title ?? local.title ?? id,
      status: 'conflict',
      local,
      incoming,
    });
  }

  return { added, modified, unchanged, conflicts, items };
}

function diffEntityList<T extends { id: string; title: string }>(
  localList: T[],
  incomingList: T[]
): BucketDiff {
  const localById = new Map(localList.map((item) => [item.id, item]));
  let added = 0;
  let modified = 0;
  let unchanged = 0;
  let conflicts = 0;
  const items: FieldDiffItem[] = [];

  for (const incoming of incomingList) {
    const local = localById.get(incoming.id);
    if (!local) {
      added += 1;
      items.push({ id: incoming.id, label: incoming.title, status: 'added', incoming });
      continue;
    }
    if (canonicalStringify(local) === canonicalStringify(incoming)) {
      unchanged += 1;
      continue;
    }
    conflicts += 1;
    items.push({
      id: incoming.id,
      label: incoming.title,
      status: 'conflict',
      local,
      incoming,
    });
  }

  return { added, modified, unchanged, conflicts, items };
}

export function computeBackupDiff(
  local: BuildState,
  parsed: ParsedBackupResult
): BackupDiffReport {
  const localOverrides = local.entryOverrides ?? {};
  const incomingOverrides = parsed.edits?.entryOverrides ?? {};

  const entryOverrides = diffOverridesBucket(
    localOverrides,
    incomingOverrides,
    (key) => !isMetaOverrideKey(key)
  );
  const metaOverrides = diffOverridesBucket(
    localOverrides,
    incomingOverrides,
    (key) => isMetaOverrideKey(key)
  );
  const customGroups = diffEntityList(
    local.customGroups,
    parsed.edits?.customGroups ?? []
  );
  const customSectionEntries = diffEntityList(
    local.customSectionEntries,
    parsed.edits?.customSectionEntries ?? []
  );

  const localDead = new Set(local.deletedIds ?? []);
  const incomingDead = parsed.edits?.deletedIds ?? [];
  const addedDead = incomingDead.filter((id) => !localDead.has(id));
  const unchangedDead = incomingDead.length - addedDead.length;

  const tombstoneWarnings: string[] = [];
  for (const deadId of incomingDead) {
    if (deadId in localOverrides) {
      tombstoneWarnings.push(`Incoming tombstone "${deadId}" deletes an entry with local edits.`);
    }
  }
  for (const g of parsed.edits?.customGroups ?? []) {
    if (localDead.has(g.id)) {
      tombstoneWarnings.push(`Incoming chapter "${g.title}" (${g.id}) is currently tombstoned locally.`);
    }
  }
  for (const e of parsed.edits?.customSectionEntries ?? []) {
    if (localDead.has(e.id)) {
      tombstoneWarnings.push(`Incoming entry "${e.title}" (${e.id}) is currently tombstoned locally.`);
    }
  }

  const localBuild = extractBuildPayload(local);
  const incomingBuild = parsed.build ?? null;
  const changedFields: string[] = [];
  if (incomingBuild) {
    const keys = Object.keys(localBuild) as (keyof BuildBackupPayload)[];
    for (const key of keys) {
      if (canonicalStringify(localBuild[key]) !== canonicalStringify(incomingBuild[key])) {
        changedFields.push(key);
      }
    }
  }

  const orphanWarnings: string[] = [];
  const knownIds = knownCatalogIdSet(local, parsed.edits);
  const effectiveDead = new Set([
    ...(local.deletedIds ?? []),
    ...(parsed.edits?.deletedIds ?? []),
  ]);
  if (incomingBuild) {
    const allSelected = [
      ...incomingBuild.selectedOptionIds,
      ...incomingBuild.selectedPowerIds,
      ...incomingBuild.selectedSkillIds,
      ...incomingBuild.selectedItemIds,
      ...incomingBuild.selectedCompanionIds,
      ...incomingBuild.selectedMissionIds,
      ...incomingBuild.selectedSettingModifierIds,
      ...incomingBuild.selectedCharacterIds,
      ...incomingBuild.selectedMetaIds,
      ...(incomingBuild.selectedOriginId ? [incomingBuild.selectedOriginId] : []),
      ...incomingBuild.selectedExtraOriginIds,
      ...(incomingBuild.selectedPowersOriginId ? [incomingBuild.selectedPowersOriginId] : []),
      ...(incomingBuild.selectedScenarioId ? [incomingBuild.selectedScenarioId] : []),
      ...(incomingBuild.selectedDifficultyId ? [incomingBuild.selectedDifficultyId] : []),
    ];
    const allRefIds = [
      ...allSelected,
      ...Object.keys(incomingBuild.optionRanks ?? {}),
      ...Object.keys(incomingBuild.customInputs ?? {}),
    ];
    const missing = Array.from(new Set(allRefIds.filter((id) => !knownIds.has(id))));
    if (missing.length > 0) {
      orphanWarnings.push(
        `${missing.length} selected/referenced ID(s) not found in current catalog (will be pruned on apply): ${missing.slice(0, 6).join(', ')}${missing.length > 6 ? '...' : ''}`
      );
    }
    const tombstoned = Array.from(new Set(allSelected.filter((id) => effectiveDead.has(id))));
    if (tombstoned.length > 0) {
      orphanWarnings.push(
        `${tombstoned.length} selected ID(s) are tombstoned and will be ignored: ${tombstoned.slice(0, 6).join(', ')}${tombstoned.length > 6 ? '...' : ''}`
      );
    }
  }

  return {
    entryOverrides,
    metaOverrides,
    customGroups,
    customSectionEntries,
    deletedIds: { added: addedDead, unchanged: unchangedDead },
    build: {
      changed: changedFields.length > 0,
      changedFields,
      localSummary: {
        characterName: localBuild.characterName,
        budget: localBuild.startingBudget,
        selections: countBuildSelections(localBuild),
        inputs: Object.keys(localBuild.customInputs).length,
      },
      incomingSummary: incomingBuild
        ? {
            characterName: incomingBuild.characterName,
            budget: incomingBuild.startingBudget,
            selections: countBuildSelections(incomingBuild),
            inputs: Object.keys(incomingBuild.customInputs).length,
          }
        : null,
    },
    tombstoneWarnings: tombstoneWarnings.slice(0, 12),
    orphanWarnings,
  };
}

export interface AppliedBackupResult {
  nextState: BuildState;
  summaryText: string;
}

export function applyBackupImport(
  local: BuildState,
  parsed: ParsedBackupResult,
  mode: BackupImportMode,
  scopes: BackupScopeSelection
): AppliedBackupResult {
  const incomingEdits = parsed.edits;
  const incomingBuild = parsed.build;

  // Entry & meta overrides
  const localOverrides = { ...(local.entryOverrides ?? {}) };
  let nextOverrides: Record<string, EntryOverride> = { ...localOverrides };

  const applyOverrideScope = (predicate: (key: string) => boolean) => {
    if (!incomingEdits) return;
    const filteredIncoming: Record<string, EntryOverride> = {};
    for (const [key, val] of Object.entries(incomingEdits.entryOverrides ?? {})) {
      if (predicate(key)) filteredIncoming[key] = val;
    }
    if (mode === 'replace') {
      for (const key of Object.keys(nextOverrides)) {
        if (predicate(key)) delete nextOverrides[key];
      }
      for (const [key, val] of Object.entries(filteredIncoming)) {
        nextOverrides[key] = val;
      }
    } else if (mode === 'merge-prefer-incoming') {
      for (const [key, val] of Object.entries(filteredIncoming)) {
        const prev = nextOverrides[key];
        nextOverrides[key] = prev?.createdAt && !val.createdAt
          ? { ...val, createdAt: prev.createdAt }
          : val;
      }
    } else {
      // merge-keep-local
      for (const [key, val] of Object.entries(filteredIncoming)) {
        if (!(key in nextOverrides)) {
          nextOverrides[key] = val;
        }
      }
    }
  };

  if (scopes.entryOverrides && incomingEdits) {
    applyOverrideScope((k) => !isMetaOverrideKey(k));
  }
  if (scopes.metaOverrides && incomingEdits) {
    applyOverrideScope((k) => isMetaOverrideKey(k));
  }

  // Custom groups
  let nextGroups = [...local.customGroups];
  if (scopes.customGroups && incomingEdits) {
    if (mode === 'replace') {
      nextGroups = [...incomingEdits.customGroups];
    } else {
      const byId = new Map(nextGroups.map((g) => [g.id, g]));
      for (const incomingGroup of incomingEdits.customGroups) {
        const existing = byId.get(incomingGroup.id);
        if (!existing) {
          byId.set(incomingGroup.id, incomingGroup);
          continue;
        }
        if (mode === 'merge-prefer-incoming') {
          byId.set(incomingGroup.id, incomingGroup);
        } else {
          // keep local metadata, add missing incoming options
          const localOptionIds = new Set(existing.options.map((o) => o.id));
          byId.set(incomingGroup.id, {
            ...existing,
            options: [
              ...existing.options,
              ...incomingGroup.options.filter((o) => !localOptionIds.has(o.id)),
            ],
          });
        }
      }
      nextGroups = Array.from(byId.values());
    }
  }

  // Custom section entries
  let nextEntries = [...local.customSectionEntries];
  if (scopes.customSectionEntries && incomingEdits) {
    if (mode === 'replace') {
      nextEntries = [...incomingEdits.customSectionEntries];
    } else {
      const byId = new Map(nextEntries.map((e) => [e.id, e]));
      for (const incomingEntry of incomingEdits.customSectionEntries) {
        if (!byId.has(incomingEntry.id) || mode === 'merge-prefer-incoming') {
          byId.set(incomingEntry.id, incomingEntry);
        }
      }
      nextEntries = Array.from(byId.values());
    }
  }

  // Deleted IDs (tombstones)
  let nextDeletedIds = shapeDeletedIds(local.deletedIds);
  if (scopes.deletedIds && incomingEdits) {
    if (mode === 'replace') {
      nextDeletedIds = shapeDeletedIds(incomingEdits.deletedIds);
    } else {
      nextDeletedIds = shapeDeletedIds([...nextDeletedIds, ...(incomingEdits.deletedIds ?? [])]);
    }
  }

  // Build selections & custom inputs
  let buildFields: BuildBackupPayload = extractBuildPayload(local);
  if (scopes.build && incomingBuild) {
    if (mode === 'replace') {
      buildFields = {
        ...incomingBuild,
        customInputs: { ...incomingBuild.customInputs },
        optionRanks: { ...incomingBuild.optionRanks },
      };
    } else if (mode === 'merge-prefer-incoming') {
      // Union selection lists; keep incoming scalar picks, characterName, startingBudget, and input/rank values on conflict.
      const union = (a: string[], b: string[]) => Array.from(new Set([...a, ...b]));
      const primaryOrigin = incomingBuild.selectedOriginId ?? buildFields.selectedOriginId;
      buildFields = {
        ...incomingBuild,
        selectedOriginId: primaryOrigin,
        selectedExtraOriginIds: union(
          buildFields.selectedExtraOriginIds,
          incomingBuild.selectedExtraOriginIds
        ).filter((id) => id !== primaryOrigin),
        selectedPowersOriginId:
          incomingBuild.selectedPowersOriginId ?? buildFields.selectedPowersOriginId,
        selectedScenarioId: incomingBuild.selectedScenarioId ?? buildFields.selectedScenarioId,
        selectedDifficultyId:
          incomingBuild.selectedDifficultyId ?? buildFields.selectedDifficultyId,
        selectedMetaIds: union(buildFields.selectedMetaIds, incomingBuild.selectedMetaIds),
        selectedCharacterIds: union(
          buildFields.selectedCharacterIds,
          incomingBuild.selectedCharacterIds
        ),
        selectedPowerIds: union(buildFields.selectedPowerIds, incomingBuild.selectedPowerIds),
        selectedSkillIds: union(buildFields.selectedSkillIds, incomingBuild.selectedSkillIds),
        selectedItemIds: union(buildFields.selectedItemIds, incomingBuild.selectedItemIds),
        selectedCompanionIds: union(
          buildFields.selectedCompanionIds,
          incomingBuild.selectedCompanionIds
        ),
        selectedMissionIds: union(buildFields.selectedMissionIds, incomingBuild.selectedMissionIds),
        selectedSettingModifierIds: union(
          buildFields.selectedSettingModifierIds,
          incomingBuild.selectedSettingModifierIds
        ),
        selectedOptionIds: union(buildFields.selectedOptionIds, incomingBuild.selectedOptionIds),
        optionRanks: { ...buildFields.optionRanks, ...incomingBuild.optionRanks },
        customInputs: { ...buildFields.customInputs, ...incomingBuild.customInputs },
      };
    } else {
      // merge-keep-local: union selection lists, keep local name/budget/primary picks/inputs on conflict
      const union = (a: string[], b: string[]) => Array.from(new Set([...a, ...b]));
      const primaryOrigin = buildFields.selectedOriginId ?? incomingBuild.selectedOriginId;
      buildFields = {
        ...buildFields,
        selectedOriginId: primaryOrigin,
        selectedExtraOriginIds: union(
          buildFields.selectedExtraOriginIds,
          incomingBuild.selectedExtraOriginIds
        ).filter((id) => id !== primaryOrigin),
        selectedPowersOriginId:
          buildFields.selectedPowersOriginId ?? incomingBuild.selectedPowersOriginId,
        selectedScenarioId: buildFields.selectedScenarioId ?? incomingBuild.selectedScenarioId,
        selectedDifficultyId:
          buildFields.selectedDifficultyId ?? incomingBuild.selectedDifficultyId,
        selectedMetaIds: union(buildFields.selectedMetaIds, incomingBuild.selectedMetaIds),
        selectedCharacterIds: union(
          buildFields.selectedCharacterIds,
          incomingBuild.selectedCharacterIds
        ),
        selectedPowerIds: union(buildFields.selectedPowerIds, incomingBuild.selectedPowerIds),
        selectedSkillIds: union(buildFields.selectedSkillIds, incomingBuild.selectedSkillIds),
        selectedItemIds: union(buildFields.selectedItemIds, incomingBuild.selectedItemIds),
        selectedCompanionIds: union(
          buildFields.selectedCompanionIds,
          incomingBuild.selectedCompanionIds
        ),
        selectedMissionIds: union(buildFields.selectedMissionIds, incomingBuild.selectedMissionIds),
        selectedSettingModifierIds: union(
          buildFields.selectedSettingModifierIds,
          incomingBuild.selectedSettingModifierIds
        ),
        selectedOptionIds: union(buildFields.selectedOptionIds, incomingBuild.selectedOptionIds),
        optionRanks: { ...incomingBuild.optionRanks, ...buildFields.optionRanks },
        customInputs: { ...incomingBuild.customInputs, ...buildFields.customInputs },
      };
    }
  }

  const rawNextState: BuildState = {
    ...buildFields,
    entryOverrides: nextOverrides,
    customGroups: nextGroups,
    customSectionEntries: nextEntries,
    deletedIds: nextDeletedIds,
  };
  const includesEditsOrBuild =
    scopes.entryOverrides ||
    scopes.metaOverrides ||
    scopes.customGroups ||
    scopes.customSectionEntries ||
    scopes.deletedIds ||
    scopes.build;
  const nextState = includesEditsOrBuild
    ? (() => {
        const tombstoned = applyStateTombstones(rawNextState);
        const dead = tombstoneSet(tombstoned.deletedIds);
        if (dead.size === 0) return tombstoned;
        const keep = (ids: string[]) => ids.filter((id) => !dead.has(id));
        const nextOv: Record<string, EntryOverride> = {};
        for (const [key, val] of Object.entries(tombstoned.entryOverrides ?? {})) {
          const rawId = stripMetaOverridePrefix(key);
          if (!dead.has(key) && !dead.has(rawId)) nextOv[key] = val;
        }
        const nextRanks: Record<string, number> = {};
        for (const [key, val] of Object.entries(tombstoned.optionRanks)) {
          if (!dead.has(key)) nextRanks[key] = val;
        }
        const nextInputs: Record<string, string> = {};
        for (const [key, val] of Object.entries(tombstoned.customInputs)) {
          if (!dead.has(key)) nextInputs[key] = val;
        }
        return {
          ...tombstoned,
          selectedDifficultyId:
            tombstoned.selectedDifficultyId && dead.has(tombstoned.selectedDifficultyId)
              ? null
              : tombstoned.selectedDifficultyId,
          selectedOriginId:
            tombstoned.selectedOriginId && dead.has(tombstoned.selectedOriginId)
              ? null
              : tombstoned.selectedOriginId,
          selectedExtraOriginIds: keep(tombstoned.selectedExtraOriginIds ?? []),
          selectedPowersOriginId:
            tombstoned.selectedPowersOriginId && dead.has(tombstoned.selectedPowersOriginId)
              ? null
              : tombstoned.selectedPowersOriginId,
          selectedScenarioId:
            tombstoned.selectedScenarioId && dead.has(tombstoned.selectedScenarioId)
              ? null
              : tombstoned.selectedScenarioId,
          selectedMetaIds: keep(tombstoned.selectedMetaIds),
          selectedCharacterIds: keep(tombstoned.selectedCharacterIds),
          selectedPowerIds: keep(tombstoned.selectedPowerIds),
          selectedSkillIds: keep(tombstoned.selectedSkillIds),
          selectedItemIds: keep(tombstoned.selectedItemIds),
          selectedCompanionIds: keep(tombstoned.selectedCompanionIds),
          selectedMissionIds: keep(tombstoned.selectedMissionIds),
          selectedSettingModifierIds: keep(tombstoned.selectedSettingModifierIds),
          selectedOptionIds: keep(tombstoned.selectedOptionIds),
          optionRanks: nextRanks,
          customInputs: nextInputs,
          entryOverrides: nextOv,
        };
      })()
    : rawNextState;

  const parts: string[] = [];
  if (incomingEdits && scopes.entryOverrides) parts.push('overrides');
  if (incomingEdits && scopes.metaOverrides) parts.push('headers');
  if (incomingEdits && scopes.customGroups) parts.push('chapters');
  if (incomingEdits && scopes.customSectionEntries) parts.push('entries');
  if (incomingEdits && scopes.deletedIds) parts.push('tombstones');
  if (incomingBuild && scopes.build) parts.push('build');
  const modeLabel =
    mode === 'replace'
      ? 'Replaced'
      : mode === 'merge-prefer-incoming'
        ? 'Merged (incoming priority)'
        : 'Merged (kept local on conflict)';

  return {
    nextState,
    summaryText: `${modeLabel}: ${parts.length > 0 ? parts.join(', ') : 'no scopes selected'}. Safety snapshot saved.`,
  };
}
