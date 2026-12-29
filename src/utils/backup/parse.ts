import type { EditsSlice } from '../../types/cyoa';
import {
  isRecord,
  shapeBuildPayload,
  shapeDeletedIds,
  shapeGroupListWithStats,
  shapeOverrideMapWithStats,
  shapeSectionEntryListWithStats,
  type BuildBackupPayload,
} from '../persistedEditsSchema';
import {
  BACKUP_KIND_LEGACY_EDITS,
  BACKUP_KIND_V4,
  BACKUP_SCHEMA_VERSION,
  computePayloadChecksum,
  normalizeEditsSliceRequires,
} from './envelope';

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

export async function parseBackupJsonText(
  rawText: string
): Promise<ParsedBackupResult | ParsedBackupError> {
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

  if (schemaVersion !== null && schemaVersion > BACKUP_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `This backup uses schema v${schemaVersion}, which is newer than supported v${BACKUP_SCHEMA_VERSION}.`,
    };
  }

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
          const parsedAlgo = parsed.checksum.split(':')[0];
          const expectedAlgo = expected.split(':')[0];
          checksumStatus =
            parsedAlgo === expectedAlgo
              ? parsed.checksum === expected
                ? 'verified'
                : 'mismatch'
              : 'unsupported';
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
      warnings.push(
        `Loaded legacy v${schemaVersion} edits backup; fields will be upgraded to v${BACKUP_SCHEMA_VERSION} shape.`
      );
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
      warnings.push(
        'Legacy build JSON had no deletedIds field; local tombstones will be preserved unless you choose Replace.'
      );
    }
  } else {
    return { ok: false, error: 'No persisted edits or build data found in that JSON.' };
  }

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
