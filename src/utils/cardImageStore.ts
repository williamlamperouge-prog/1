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
    } catch {
      resolve({ records: new Map(memoryFallback), persistent: false });
    }
  });
}

export async function putCardImage(
  record: CardImageRecord
): Promise<{ persisted: boolean }> {
  memoryFallback.set(record.entryId, record);
  const db = await openDb();
  if (!db) return { persisted: false };

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.put(record);
      request.onsuccess = () => resolve({ persisted: true });
      request.onerror = () => resolve({ persisted: false });
    } catch {
      resolve({ persisted: false });
    }
  });
}

export async function deleteCardImage(entryId: string): Promise<{ persisted: boolean }> {
  memoryFallback.delete(entryId);
  const db = await openDb();
  if (!db) return { persisted: false };

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.delete(entryId);
      request.onsuccess = () => resolve({ persisted: true });
      request.onerror = () => resolve({ persisted: false });
    } catch {
      resolve({ persisted: false });
    }
  });
}
