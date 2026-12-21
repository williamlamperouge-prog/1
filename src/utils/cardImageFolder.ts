import rawManifest from '../data/images/manifest.json';

export const CODEX_IMAGES_ENDPOINT = '/__codex-images';

export interface ManifestCardImageEntry {
  entryId: string;
  mode: 'file' | 'url';
  filename?: string;
  url?: string;
  focalX: number;
  focalY: number;
  updatedAt: string;
}

export interface CardImagesManifestShape {
  version: number;
  entries: Record<string, ManifestCardImageEntry>;
}

export interface FolderCardImage {
  entryId: string;
  mode: 'blob' | 'url';
  src: string;
  focalX: number;
  focalY: number;
  updatedAt: string;
  source: 'folder' | 'indexeddb';
}

const BUNDLED_IMAGE_URLS = import.meta.glob<string>(
  '../data/images/*.{webp,jpg,png}',
  { eager: true, query: '?url', import: 'default' }
);

function getBundledUrlByFilename(filename: string): string | null {
  const suffix = `/${filename}`;
  for (const [key, url] of Object.entries(BUNDLED_IMAGE_URLS)) {
    if (key.endsWith(suffix) && typeof url === 'string' && url) {
      return url;
    }
  }
  return null;
}

function isSafeHttpUrlClient(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function clampFocal(val: unknown): number {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num)) return 50;
  return Math.min(100, Math.max(0, num));
}

function parseTimestampMs(iso: string | undefined): number {
  if (!iso) return 0;
  const parsed = Date.parse(iso);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Resolves the build-time bundled manifest from src/data/images/manifest.json
 * paired with Vite-bundled image URLs for production and single-file offline builds.
 */
export function resolveBundledFolderImages(
  manifestInput: unknown = rawManifest,
  urlLookup: (filename: string) => string | null = getBundledUrlByFilename
): Map<string, FolderCardImage> {
  const map = new Map<string, FolderCardImage>();
  if (!manifestInput || typeof manifestInput !== 'object') return map;
  const entries = (manifestInput as { entries?: unknown }).entries;
  if (!entries || typeof entries !== 'object' || Array.isArray(entries)) return map;

  for (const [entryId, raw] of Object.entries(entries as Record<string, unknown>)) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;
    const focalX = clampFocal(item.focalX);
    const focalY = clampFocal(item.focalY);
    const updatedAt =
      typeof item.updatedAt === 'string' && item.updatedAt
        ? item.updatedAt
        : new Date(0).toISOString();

    if (item.mode === 'file' && typeof item.filename === 'string') {
      const resolvedUrl = urlLookup(item.filename);
      if (resolvedUrl) {
        map.set(entryId, {
          entryId,
          mode: 'blob',
          src: resolvedUrl,
          focalX,
          focalY,
          updatedAt,
          source: 'folder',
        });
      }
    } else if (item.mode === 'url' && isSafeHttpUrlClient(item.url)) {
      map.set(entryId, {
        entryId,
        mode: 'url',
        src: item.url.trim(),
        focalX,
        focalY,
        updatedAt,
        source: 'folder',
      });
    }
  }
  return map;
}

export function buildDevImageFileUrl(filename: string, updatedAt: string): string {
  const versionParam = encodeURIComponent(updatedAt || '1');
  return `${CODEX_IMAGES_ENDPOINT}/file/${encodeURIComponent(filename)}?v=${versionParam}`;
}

/**
 * Fetches the live manifest from the Vite dev server (returns null outside dev
 * or when the endpoint is unavailable).
 */
export async function fetchDevFolderImages(
  deps: { isDev?: boolean; fetcher?: typeof fetch } = {}
): Promise<Map<string, FolderCardImage> | null> {
  const isDev = deps.isDev ?? Boolean(import.meta.env?.DEV);
  if (!isDev) return null;
  const fetcher = deps.fetcher ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetcher) return null;

  try {
    const response = await fetcher(CODEX_IMAGES_ENDPOINT, {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as {
      ok?: boolean;
      manifest?: CardImagesManifestShape;
    };
    if (!payload?.ok || !payload.manifest?.entries) return null;

    const map = new Map<string, FolderCardImage>();
    for (const [entryId, raw] of Object.entries(payload.manifest.entries)) {
      if (!raw || typeof raw !== 'object') continue;
      const focalX = clampFocal(raw.focalX);
      const focalY = clampFocal(raw.focalY);
      const updatedAt = raw.updatedAt || new Date(0).toISOString();
      if (raw.mode === 'file' && typeof raw.filename === 'string') {
        map.set(entryId, {
          entryId,
          mode: 'blob',
          src: buildDevImageFileUrl(raw.filename, updatedAt),
          focalX,
          focalY,
          updatedAt,
          source: 'folder',
        });
      } else if (raw.mode === 'url' && isSafeHttpUrlClient(raw.url)) {
        map.set(entryId, {
          entryId,
          mode: 'url',
          src: raw.url.trim(),
          focalX,
          focalY,
          updatedAt,
          source: 'folder',
        });
      }
    }
    return map;
  } catch {
    return null;
  }
}

export async function blobToBase64Data(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read image blob'));
    reader.readAsDataURL(blob);
  });
}

export async function saveBlobToDevFolder(
  entryId: string,
  blob: Blob,
  focalX: number,
  focalY: number,
  deps: { isDev?: boolean; fetcher?: typeof fetch } = {}
): Promise<{ saved: boolean; src?: string; updatedAt?: string }> {
  const isDev = deps.isDev ?? Boolean(import.meta.env?.DEV);
  if (!isDev) return { saved: false };
  const fetcher = deps.fetcher ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetcher) return { saved: false };

  try {
    const dataBase64 = await blobToBase64Data(blob);
    const response = await fetcher(CODEX_IMAGES_ENDPOINT, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entryId,
        mode: 'blob',
        mimeType: blob.type || 'image/webp',
        dataBase64,
        focalX,
        focalY,
      }),
    });
    if (!response.ok) return { saved: false };
    const payload = (await response.json()) as {
      ok?: boolean;
      entry?: ManifestCardImageEntry;
    };
    if (!payload?.ok || !payload.entry?.filename) return { saved: false };
    const updatedAt = payload.entry.updatedAt || new Date().toISOString();
    return {
      saved: true,
      src: buildDevImageFileUrl(payload.entry.filename, updatedAt),
      updatedAt,
    };
  } catch {
    return { saved: false };
  }
}

export async function saveUrlToDevFolder(
  entryId: string,
  url: string,
  focalX: number,
  focalY: number,
  deps: { isDev?: boolean; fetcher?: typeof fetch } = {}
): Promise<{ saved: boolean; updatedAt?: string }> {
  const isDev = deps.isDev ?? Boolean(import.meta.env?.DEV);
  if (!isDev) return { saved: false };
  const fetcher = deps.fetcher ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetcher) return { saved: false };

  try {
    const response = await fetcher(CODEX_IMAGES_ENDPOINT, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entryId,
        mode: 'url',
        url: url.trim(),
        focalX,
        focalY,
      }),
    });
    if (!response.ok) return { saved: false };
    const payload = (await response.json()) as {
      ok?: boolean;
      entry?: ManifestCardImageEntry;
    };
    if (!payload?.ok) return { saved: false };
    return { saved: true, updatedAt: payload.entry?.updatedAt || new Date().toISOString() };
  } catch {
    return { saved: false };
  }
}

export async function deleteFromDevFolder(
  entryId: string,
  deps: { isDev?: boolean; fetcher?: typeof fetch } = {}
): Promise<{ deleted: boolean }> {
  const isDev = deps.isDev ?? Boolean(import.meta.env?.DEV);
  if (!isDev) return { deleted: false };
  const fetcher = deps.fetcher ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetcher) return { deleted: false };

  try {
    const response = await fetcher(
      `${CODEX_IMAGES_ENDPOINT}?entryId=${encodeURIComponent(entryId)}`,
      {
        method: 'DELETE',
        credentials: 'same-origin',
      }
    );
    return { deleted: response.ok };
  } catch {
    return { deleted: false };
  }
}

/**
 * Merges folder manifest images (canonical baseline) with IndexedDB fallback
 * entries. An IndexedDB entry overrides a folder entry only when it is missing
 * from the folder or carries a strictly newer `updatedAt` timestamp.
 */
export function mergeFolderAndIndexedDbImages(
  folderImages: Map<string, FolderCardImage>,
  idbImages: Map<string, FolderCardImage>
): Map<string, FolderCardImage> {
  const merged = new Map<string, FolderCardImage>(folderImages);
  for (const [entryId, idbEntry] of idbImages.entries()) {
    const existing = merged.get(entryId);
    if (!existing || parseTimestampMs(idbEntry.updatedAt) > parseTimestampMs(existing.updatedAt)) {
      merged.set(entryId, idbEntry);
    }
  }
  return merged;
}
