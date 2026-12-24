import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_BUILD_STATE } from '../hooks/useBuildPersistence';
import {
  applyBackupImport,
  BACKUP_KIND_V4,
  BACKUP_SCHEMA_VERSION,
  computeBackupDiff,
  createBackupEnvelope,
  DEFAULT_SCOPE_SELECTION,
  parseBackupJsonText,
} from './backupEngine';
import {
  clearMemorySnapshotsForTests,
  listRecoveryPayloads,
  listSnapshots,
  MAX_UNPINNED_SNAPSHOTS,
  removeRecoveryPayload,
  saveRecoveryPayload,
  saveSnapshot,
  updateSnapshotMeta,
} from './backupSnapshotStore';
import { shapeOverrideMapWithStats, shapeGroupListWithStats } from './persistedEditsSchema';

describe('backupEngine v4 envelope, validation, diff & merge', () => {
  it('round-trips a v4 full bundle with verified checksum', async () => {
    const state = {
      ...DEFAULT_BUILD_STATE,
      characterName: 'Kaelen Cross',
      startingBudget: 75,
      selectedOptionIds: ['mind-palace'],
      customInputs: { 'mind-palace': 'Grand Library' },
      entryOverrides: {
        'mind-palace': { title: 'Citadel of Mind', cpDelta: -3 },
        'meta-section:perks': { title: 'Boons' },
      },
      deletedIds: ['removed-entry-1'],
    };

    const envelope = await createBackupEnvelope(state, 'full');
    expect(envelope.kind).toBe(BACKUP_KIND_V4);
    expect(envelope.schemaVersion).toBe(BACKUP_SCHEMA_VERSION);
    expect(envelope.checksum).toBeTruthy();

    const parsed = await parseBackupJsonText(JSON.stringify(envelope));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.checksumStatus).toBe('verified');
    expect(parsed.hasEdits).toBe(true);
    expect(parsed.hasBuild).toBe(true);
    expect(parsed.build?.characterName).toBe('Kaelen Cross');
    expect(parsed.build?.customInputs['mind-palace']).toBe('Grand Library');
    expect(parsed.edits?.deletedIds).toEqual(['removed-entry-1']);
  });

  it('flags tampered checksums and rejects unknown kinds and future versions', async () => {
    const envelope = await createBackupEnvelope(DEFAULT_BUILD_STATE, 'edits');
    const tampered = {
      ...envelope,
      edits: {
        ...envelope.edits!,
        entryOverrides: { 'mind-palace': { title: 'Tampered' } },
      },
    };
    const parsedTampered = await parseBackupJsonText(JSON.stringify(tampered));
    expect(parsedTampered.ok).toBe(true);
    if (parsedTampered.ok) {
      expect(parsedTampered.checksumStatus).toBe('mismatch');
      expect(parsedTampered.warnings.some((w) => /checksum mismatch/i.test(w))).toBe(true);
    }

    const wrongKind = await parseBackupJsonText(JSON.stringify({ kind: 'other-app', entryOverrides: {} }));
    expect(wrongKind.ok).toBe(false);

    const future = await parseBackupJsonText(
      JSON.stringify({ kind: BACKUP_KIND_V4, schemaVersion: 99, edits: {} })
    );
    expect(future.ok).toBe(false);
  });

  it('blocks prototype-pollution keys, drops invalid overrides, and deduplicates custom groups', () => {
    const raw = JSON.parse(
      '{"__proto__":{"title":"bad"},"constructor":{"title":"bad"},"good":{"title":"ok"},"empty":123,"nullish":null}'
    );
    const res = shapeOverrideMapWithStats(raw);
    expect(Object.keys(res.map)).toEqual(['good']);
    expect(res.skipped).toBeGreaterThanOrEqual(2);
    expect(res.blockedKeys).toContain('constructor');

    const groupRes = shapeGroupListWithStats([
      { id: 'g1', number: '1', title: 'First', subtitle: 's', chapter: 'Fate & Systems', options: [] },
      { id: 'g1', number: '1', title: 'Dup', subtitle: 's', chapter: 'Fate & Systems', options: [] },
    ]);
    expect(groupRes.groups).toHaveLength(1);
    expect(groupRes.deduped).toBe(1);
  });

  it('computes accurate diffs, tombstone warnings, and supports merge vs replace modes', async () => {
    const local = {
      ...DEFAULT_BUILD_STATE,
      characterName: 'Local Hero',
      selectedOptionIds: ['mind-palace'],
      entryOverrides: {
        'mind-palace': { title: 'Local Mind' },
        'keep-me': { title: 'Keep Me' },
      },
      deletedIds: ['dead-local'],
    };
    const incomingText = JSON.stringify({
      kind: BACKUP_KIND_V4,
      schemaVersion: BACKUP_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      scopes: 'full',
      edits: {
        entryOverrides: {
          'mind-palace': { title: 'Incoming Mind' },
          'added-perk': { title: 'Added Perk' },
        },
        customGroups: [],
        customSectionEntries: [],
        deletedIds: ['keep-me'],
      },
      build: {
        ...local,
        characterName: 'Incoming Hero',
        selectedOptionIds: ['ghost-missing-id'],
      },
    });
    const parsed = await parseBackupJsonText(incomingText);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const diff = computeBackupDiff(local, parsed);
    expect(diff.entryOverrides.added).toBe(1);
    expect(diff.entryOverrides.conflicts).toBe(1);
    expect(diff.tombstoneWarnings.length).toBeGreaterThan(0);
    expect(diff.orphanWarnings.some((w) => w.includes('ghost-missing-id'))).toBe(true);

    const mergedLocal = applyBackupImport(local, parsed, 'merge-keep-local', DEFAULT_SCOPE_SELECTION);
    expect(mergedLocal.nextState.entryOverrides?.['mind-palace'].title).toBe('Local Mind');
    expect(mergedLocal.nextState.entryOverrides?.['added-perk'].title).toBe('Added Perk');
    expect(mergedLocal.nextState.characterName).toBe('Local Hero');
    expect(mergedLocal.nextState.deletedIds).toContain('dead-local');
    expect(mergedLocal.nextState.deletedIds).toContain('keep-me');

    const mergedIncoming = applyBackupImport(
      local,
      parsed,
      'merge-prefer-incoming',
      DEFAULT_SCOPE_SELECTION
    );
    expect(mergedIncoming.nextState.entryOverrides?.['mind-palace'].title).toBe('Incoming Mind');
    expect(mergedIncoming.nextState.characterName).toBe('Incoming Hero');

    const replaced = applyBackupImport(local, parsed, 'replace', DEFAULT_SCOPE_SELECTION);
    expect(replaced.nextState.entryOverrides?.['keep-me']).toBeUndefined();
    expect(replaced.nextState.deletedIds).toEqual(['keep-me']);
  });
});

describe('backupSnapshotStore & rotated recovery payloads', () => {
  beforeEach(() => {
    localStorage.clear();
    clearMemorySnapshotsForTests();
  });

  afterEach(() => {
    localStorage.clear();
    clearMemorySnapshotsForTests();
  });

  it('stores, pins, renames, deduplicates, and caps unpinned snapshots', async () => {
    const env = await createBackupEnvelope(DEFAULT_BUILD_STATE, 'full');
    const first = await saveSnapshot(env, { label: 'Milestone', reason: 'manual', pinned: true });
    expect(first.deduplicated).toBe(false);

    const dup = await saveSnapshot(env, {
      label: 'Dup',
      reason: 'manual',
      deduplicate: true,
    });
    expect(dup.deduplicated).toBe(true);

    await updateSnapshotMeta(first.record.id, { label: 'Milestone v1' });
    for (let i = 0; i < MAX_UNPINNED_SNAPSHOTS + 3; i++) {
      const sEnv = await createBackupEnvelope(
        { ...DEFAULT_BUILD_STATE, startingBudget: 50 + i },
        'full'
      );
      await saveSnapshot(sEnv, { label: `Snap ${i}`, reason: 'manual' });
    }

    const { snapshots } = await listSnapshots();
    const pinned = snapshots.filter((s) => s.pinned);
    const unpinned = snapshots.filter((s) => !s.pinned);
    expect(pinned).toHaveLength(1);
    expect(pinned[0].label).toBe('Milestone v1');
    expect(unpinned.length).toBeLessThanOrEqual(MAX_UNPINNED_SNAPSHOTS);
  });

  it('rotates multiple corrupt payloads without overwriting earlier ones', () => {
    const k1 = saveRecoveryPayload('corrupt', '{first');
    const k2 = saveRecoveryPayload('corrupt', '{second');
    expect(k1).not.toBe(k2);
    const list = listRecoveryPayloads();
    expect(list.some((r) => r.rawText === '{first')).toBe(true);
    expect(list.some((r) => r.rawText === '{second')).toBe(true);
    removeRecoveryPayload(k1);
    const after = listRecoveryPayloads();
    expect(after.some((r) => r.storageKey === k1)).toBe(false);
  });
});
