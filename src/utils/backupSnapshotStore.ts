/**
 * Client-side IndexedDB snapshot history store (`multiverse-codex-backups`)
 * with graceful in-memory fallback (mirroring cardImageStore.ts), plus
 * non-destructive rotated recovery helpers for `.corrupt` / `.future`
 * localStorage payloads.
 */
import type {
  BackupEnvelopeV4,
  BackupSummaryCounts,
} from './backupEngine';
import { computeSummaryCounts } from './backupEngine';
import { readJson, readRaw, removeKey, StorageKeys, writeJson, writeRaw } from './storage';

export type SnapshotReason = 'manual' | 'pre-import' | 'pre-reset' | 'auto';

export interface BackupSnapshotRecord {
  id: string;
  label: string;
  reason: SnapshotReason;
  pinned: boolean;
  createdAt: string;
  byteSize: number;
  checksum: string;
  summary: BackupSummaryCounts;
  envelope: BackupEnvelopeV4;
}

export const MAX_UNPINNED_SNAPSHOTS = 20;
export const MAX_RECOVERY_ENTRIES = 6;

const DB_NAME = 'multiverse-codex-backups';
const DB_VERSION = 1;
const STORE_NAME = 'snapshots';

const memorySnapshots = new Map<string, BackupSnapshotRecord>();
let dbPromise: Promise<IDBDatabase | null> | null = null;

function hasIndexedDb(): boolean {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  } catch {
    return false;
  }
}

function openDb(): Promise<IDBDatabase | null> {
  if (!hasIndexedDb()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        db.onclose = () => {
          dbPromise = null;
        };
        resolve(db);
      };
      request.onerror = () => {
        dbPromise = null;
        resolve(null);
      };
      request.onblocked = () => {
        dbPromise = null;
        resolve(null);
      };
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });

  return dbPromise;
}

function makeSnapshotId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `snap-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `snap-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function sortNewestFirst(list: BackupSnapshotRecord[]): BackupSnapshotRecord[] {
  return [...list].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export async function listSnapshots(): Promise<{
  snapshots: BackupSnapshotRecord[];
  persistent: boolean;
}> {
  const db = await openDb();
  if (!db) {
    return {
      snapshots: sortNewestFirst(Array.from(memorySnapshots.values())),
      persistent: false,
    };
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? req.result : [];
        const valid = rows.filter(
          (row): row is BackupSnapshotRecord =>
            Boolean(row && typeof row.id === 'string' && row.envelope)
        );
        resolve({ snapshots: sortNewestFirst(valid), persistent: true });
      };
      req.onerror = () => {
        resolve({
          snapshots: sortNewestFirst(Array.from(memorySnapshots.values())),
          persistent: false,
        });
      };
    } catch {
      resolve({
        snapshots: sortNewestFirst(Array.from(memorySnapshots.values())),
        persistent: false,
      });
    }
  });
}

async function putRawSnapshot(record: BackupSnapshotRecord): Promise<boolean> {
  memorySnapshots.set(record.id, record);
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).put(record);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function deleteSnapshot(id: string): Promise<boolean> {
  memorySnapshots.delete(id);
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function pruneOldUnpinned(): Promise<void> {
  const { snapshots } = await listSnapshots();
  const unpinned = snapshots
    .filter((s) => !s.pinned)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (unpinned.length <= MAX_UNPINNED_SNAPSHOTS) return;
  const toDrop = unpinned.slice(MAX_UNPINNED_SNAPSHOTS);
  for (const snap of toDrop) {
    await deleteSnapshot(snap.id);
  }
}

export async function saveSnapshot(
  envelope: BackupEnvelopeV4,
  options: { label: string; reason: SnapshotReason; pinned?: boolean; deduplicate?: boolean }
): Promise<{ record: BackupSnapshotRecord; persisted: boolean; deduplicated: boolean }> {
  const checksum = envelope.checksum ?? '';
  if (options.deduplicate && checksum) {
    const existing = await listSnapshots();
    const latest = existing.snapshots[0];
    if (latest && latest.checksum && latest.checksum === checksum) {
      return { record: latest, persisted: existing.persistent, deduplicated: true };
    }
  }
  const serialized = JSON.stringify(envelope);
  const byteSize =
    typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(serialized).length
      : serialized.length;

  const record: BackupSnapshotRecord = {
    id: makeSnapshotId(),
    label: options.label.trim() || 'Snapshot',
    reason: options.reason,
    pinned: Boolean(options.pinned),
    createdAt: new Date().toISOString(),
    byteSize,
    checksum,
    summary: computeSummaryCounts(envelope.edits, envelope.build),
    envelope,
  };
  const persisted = await putRawSnapshot(record);
  await pruneOldUnpinned();
  return { record, persisted, deduplicated: false };
}

export async function updateSnapshotMeta(
  id: string,
  patch: { label?: string; pinned?: boolean }
): Promise<BackupSnapshotRecord | null> {
  const { snapshots } = await listSnapshots();
  const existing = snapshots.find((s) => s.id === id);
  if (!existing) return null;
  const updated: BackupSnapshotRecord = {
    ...existing,
    label: patch.label !== undefined ? patch.label.trim() || existing.label : existing.label,
    pinned: patch.pinned !== undefined ? patch.pinned : existing.pinned,
  };
  await putRawSnapshot(updated);
  return updated;
}

export interface StorageQuotaInfo {
  usageBytes: number | null;
  quotaBytes: number | null;
  snapshotTotalBytes: number;
}

export async function estimateBackupStorage(
  snapshots: BackupSnapshotRecord[]
): Promise<StorageQuotaInfo> {
  const snapshotTotalBytes = snapshots.reduce((sum, s) => sum + s.byteSize, 0);
  try {
    if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      return {
        usageBytes: typeof est.usage === 'number' ? est.usage : null,
        quotaBytes: typeof est.quota === 'number' ? est.quota : null,
        snapshotTotalBytes,
      };
    }
  } catch {
    // Ignore unsupported quota APIs.
  }
  return { usageBytes: null, quotaBytes: null, snapshotTotalBytes };
}

// --- Last Backup Metadata ---

export interface LastBackupMeta {
  exportedAt: string;
  action: 'download' | 'copy' | 'snapshot' | 'import';
  checksum?: string;
}

export function readLastBackupMeta(): LastBackupMeta | null {
  const raw = readJson(StorageKeys.LAST_BACKUP_META);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.exportedAt !== 'string' || typeof obj.action !== 'string') return null;
  return {
    exportedAt: obj.exportedAt,
    action: obj.action as LastBackupMeta['action'],
    checksum: typeof obj.checksum === 'string' ? obj.checksum : undefined,
  };
}

export function writeLastBackupMeta(meta: LastBackupMeta): void {
  writeJson(StorageKeys.LAST_BACKUP_META, meta);
}

// --- Non-destructive rotated .corrupt / .future recovery payloads ---

export interface RecoveryRecord {
  storageKey: string;
  kind: 'corrupt' | 'future';
  timestamp: string;
  rawBytes: number;
  rawText: string;
}

interface RecoveryIndexEntry {
  storageKey: string;
  kind: 'corrupt' | 'future';
  timestamp: string;
}

function readRecoveryIndex(): RecoveryIndexEntry[] {
  const raw = readJson(StorageKeys.RECOVERY_INDEX);
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (entry): entry is RecoveryIndexEntry =>
      Boolean(
        entry &&
          typeof entry === 'object' &&
          typeof (entry as Record<string, unknown>).storageKey === 'string' &&
          ((entry as Record<string, unknown>).kind === 'corrupt' ||
            (entry as Record<string, unknown>).kind === 'future') &&
          typeof (entry as Record<string, unknown>).timestamp === 'string'
      )
  );
}

let recoveryKeyCounter = 0;

/**
 * Saves an unreadable or future-version payload under a rotated timestamped
 * key so a subsequent error never overwrites an earlier recoverable copy.
 */
export function saveRecoveryPayload(kind: 'corrupt' | 'future', rawText: string): string {
  const baseKey = `${StorageKeys.BUILD_STATE}.${kind}`;
  const timestamp = new Date().toISOString();
  recoveryKeyCounter += 1;
  const suffix = Math.random().toString(36).slice(2, 6);
  const rotatedKey = `${baseKey}.${Date.now()}-${recoveryKeyCounter}-${suffix}`;
  writeRaw(baseKey, rawText); // Keep legacy fixed key updated for tooling compatibility.
  writeRaw(rotatedKey, rawText);

  const index = readRecoveryIndex();
  const next: RecoveryIndexEntry[] = [{ storageKey: rotatedKey, kind, timestamp }, ...index];
  const kept = next.slice(0, MAX_RECOVERY_ENTRIES);
  const dropped = next.slice(MAX_RECOVERY_ENTRIES);
  for (const item of dropped) {
    removeKey(item.storageKey);
  }
  writeJson(StorageKeys.RECOVERY_INDEX, kept);
  return rotatedKey;
}

export function listRecoveryPayloads(): RecoveryRecord[] {
  const seenKeys = new Set<string>();
  const out: RecoveryRecord[] = [];
  const index = readRecoveryIndex();

  const pushIfPresent = (storageKey: string, kind: 'corrupt' | 'future', timestamp: string) => {
    if (seenKeys.has(storageKey)) return;
    const rawText = readRaw(storageKey);
    if (!rawText) return;
    seenKeys.add(storageKey);
    out.push({
      storageKey,
      kind,
      timestamp,
      rawBytes:
        typeof TextEncoder !== 'undefined'
          ? new TextEncoder().encode(rawText).length
          : rawText.length,
      rawText,
    });
  };

  for (const entry of index) {
    pushIfPresent(entry.storageKey, entry.kind, entry.timestamp);
  }
  // Surface legacy fixed keys if they exist and aren't duplicated by identical content.
  for (const kind of ['corrupt', 'future'] as const) {
    const legacyKey = `${StorageKeys.BUILD_STATE}.${kind}`;
    const legacyText = readRaw(legacyKey);
    if (legacyText && !out.some((r) => r.kind === kind && r.rawText === legacyText)) {
      pushIfPresent(legacyKey, kind, 'Legacy backup');
    }
  }
  return out;
}

export function removeRecoveryPayload(storageKey: string): void {
  removeKey(storageKey);
  const next = readRecoveryIndex().filter((entry) => entry.storageKey !== storageKey);
  writeJson(StorageKeys.RECOVERY_INDEX, next);
}

export function clearMemorySnapshotsForTests(): void {
  memorySnapshots.clear();
}
