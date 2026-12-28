/**
 * Client-side IndexedDB store for per-card 5:3 images (compressed blobs or
 * external URLs + focal coordinates). Gracefully degrades to an in-memory map
 * if IndexedDB is unavailable (e.g., restricted private mode or unit tests).
 */

export interface CardImageRecord {
  entryId: string;
  mode: 'blob' | 'url';
  blob?: Blob;
  url?: string;
  focalX: number;
  focalY: number;
  updatedAt: string;
}

const DB_NAME = 'multiverse-codex-images';
const DB_VERSION = 1;
const STORE_NAME = 'cardImages';

const memoryFallback = new Map<string, CardImageRecord>();
let dbPromise: Promise<IDBDatabase | null> | null = null;

function hasIndexedDb(): boolean {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  } catch {
    return false;
  }
}

const MAX_CARD_IMAGE_BYTES = 15 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/webp',
  'image/png',
  'image/jpeg',
  'image/gif',
]);

function isValidImageBlob(blob: Blob): boolean {
  if (blob.size <= 0 || blob.size > MAX_CARD_IMAGE_BYTES) return false;
  if (!blob.type) return true;
  return ALLOWED_IMAGE_MIME_TYPES.has(blob.type.toLowerCase());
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
          db.createObjectStore(STORE_NAME, { keyPath: 'entryId' });
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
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

export async function loadAllCardImages(): Promise<{
  records: Map<string, CardImageRecord>;
  persistent: boolean;
}> {
  const db = await openDb();
  if (!db) {
    return {
      records: new Map(memoryFallback),
      persistent: false,
    };
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();
      request.onsuccess = () => {
        const map = new Map<string, CardImageRecord>();
        const rows = Array.isArray(request.result) ? request.result : [];
        for (const row of rows) {
          if (row && typeof row.entryId === 'string') {
            map.set(row.entryId, row as CardImageRecord);
          }
        }
        resolve({ records: map, persistent: true });
      };
      request.onerror = () => {
        resolve({ records: new Map(memoryFallback), persistent: false });
      };
      tx.onabort = () => {
        resolve({ records: new Map(memoryFallback), persistent: false });
      };
    } catch {
      resolve({ records: new Map(memoryFallback), persistent: false });
    }
  });
}

export async function putCardImage(
  record: CardImageRecord
): Promise<{ persisted: boolean }> {
  if (record.mode === 'blob' && record.blob && !isValidImageBlob(record.blob)) {
    return { persisted: false };
  }
  const db = await openDb();
  if (!db) {
    memoryFallback.set(record.entryId, record);
    return { persisted: false };
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (persisted: boolean) => {
      if (settled) return;
      settled = true;
      if (persisted) {
        memoryFallback.delete(record.entryId);
      } else {
        memoryFallback.set(record.entryId, record);
      }
      resolve({ persisted });
    };
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      tx.oncomplete = () => finish(true);
      tx.onerror = () => finish(false);
      tx.onabort = () => finish(false);
      const request = store.put(record);
      request.onerror = () => finish(false);
    } catch {
      finish(false);
    }
  });
}

export async function deleteCardImage(entryId: string): Promise<{ persisted: boolean }> {
  memoryFallback.delete(entryId);
  const db = await openDb();
  if (!db) return { persisted: false };

  return new Promise((resolve) => {
    let settled = false;
    const finish = (persisted: boolean) => {
      if (settled) return;
      settled = true;
      resolve({ persisted });
    };
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      tx.oncomplete = () => finish(true);
      tx.onerror = () => finish(false);
      tx.onabort = () => finish(false);
      const request = store.delete(entryId);
      request.onerror = () => finish(false);
    } catch {
      finish(false);
    }
  });
}

export async function pruneOrphanCardImages(validIds: ReadonlySet<string>): Promise<number> {
  let removed = 0;
  for (const key of Array.from(memoryFallback.keys())) {
    if (!validIds.has(key)) {
      memoryFallback.delete(key);
      removed += 1;
    }
  }
  const db = await openDb();
  if (!db) return removed;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const keysReq = store.getAllKeys();
      keysReq.onsuccess = () => {
        const keys = Array.isArray(keysReq.result) ? keysReq.result : [];
        for (const rawKey of keys) {
          if (typeof rawKey === 'string' && !validIds.has(rawKey)) {
            store.delete(rawKey);
            removed += 1;
          }
        }
      };
      tx.oncomplete = () => resolve(removed);
      tx.onerror = () => resolve(removed);
      tx.onabort = () => resolve(removed);
    } catch {
      resolve(removed);
    }
  });
}

export async function clearAllCardImages(): Promise<{ persisted: boolean }> {
  memoryFallback.clear();
  const db = await openDb();
  if (!db) return { persisted: false };

  return new Promise((resolve) => {
    let settled = false;
    const finish = (persisted: boolean) => {
      if (settled) return;
      settled = true;
      resolve({ persisted });
    };
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      tx.oncomplete = () => finish(true);
      tx.onerror = () => finish(false);
      tx.onabort = () => finish(false);
      const request = store.clear();
      request.onerror = () => finish(false);
    } catch {
      finish(false);
    }
  });
}
