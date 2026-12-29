import rawManifest from '../data/images/manifest.json';
import { withCodexWriteTokenHeader } from './writeToken';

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

const BUNDLED_URL_BY_FILENAME = (() => {
  const map = new Map<string, string>();
  for (const [key, url] of Object.entries(BUNDLED_IMAGE_URLS)) {
    if (typeof url !== 'string' || !url) continue;
    const filename = key.split('/').pop();
    if (filename) map.set(filename, url);
  }
  return map;
})();

function getBundledUrlByFilename(filename: string): string | null {
  return BUNDLED_URL_BY_FILENAME.get(filename) ?? null;
}

const MAX_CLIENT_IMAGE_URL_LENGTH = 2048;

function isSafeHttpUrlClient(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_CLIENT_IMAGE_URL_LENGTH || /[\0-\x1f\x7f]/.test(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    return !parsed.username && !parsed.password;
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
 * Also discovers bundled `.webp`/`.jpg`/`.png` files missing from `manifest.json`
 * so images stay visible even if the manifest gets reset or out of sync.
 */
export function resolveBundledFolderImages(
  manifestInput: unknown = rawManifest,
  urlLookup: (filename: string) => string | null = getBundledUrlByFilename,
  bundledEntries: Record<string, string> = BUNDLED_IMAGE_URLS
): Map<string, FolderCardImage> {
  const map = new Map<string, FolderCardImage>();
  const referencedFilenames = new Set<string>();
  const entries =
    manifestInput && typeof manifestInput === 'object'
      ? (manifestInput as { entries?: unknown }).entries
      : undefined;

  if (entries && typeof entries === 'object' && !Array.isArray(entries)) {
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
          referencedFilenames.add(item.filename);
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
  }

  for (const [key, url] of Object.entries(bundledEntries)) {
    if (typeof url !== 'string' || !url) continue;
    const filename = key.split('/').pop() ?? '';
    if (!filename || referencedFilenames.has(filename)) continue;
    const dotIdx = filename.lastIndexOf('.');
    const entryId = dotIdx > 0 ? filename.slice(0, dotIdx) : filename;
    if (!entryId || map.has(entryId)) continue;
    map.set(entryId, {
      entryId,
      mode: 'blob',
      src: url,
      focalX: 50,
      focalY: 50,
      updatedAt: new Date(0).toISOString(),
      source: 'folder',
    });
  }

  return map;
}

let folderEndpointUnavailable = false;
let folderEndpointUnavailableReason: string | null = null;

export function resetFolderEndpointAvailability(): void {
  folderEndpointUnavailable = false;
  folderEndpointUnavailableReason = null;
}

export function getFolderEndpointUnavailableReason(): string | null {
  return folderEndpointUnavailableReason;
}

function clearFolderEndpointUnavailable(deps: { isDev?: boolean } = {}): void {
  if (deps.isDev === undefined) {
    folderEndpointUnavailable = false;
    folderEndpointUnavailableReason = null;
  }
}

export function isFolderEndpointEnabled(deps: { isDev?: boolean } = {}): boolean {
  if (deps.isDev !== undefined) return deps.isDev;
  if (import.meta.env?.DEV) return true;
  if (typeof window === 'undefined' || !window.location) return false;
  return window.location.protocol === 'http:' || window.location.protocol === 'https:';
}

function shouldAttemptFolderEndpoint(deps: { isDev?: boolean } = {}): boolean {
  if (!isFolderEndpointEnabled(deps)) return false;
  if (deps.isDev === undefined && folderEndpointUnavailable) return false;
  return true;
}

export function buildDevImageFileUrl(filename: string, updatedAt: string): string {
  const versionParam = encodeURIComponent(updatedAt || '1');
  return `${CODEX_IMAGES_ENDPOINT}/file/${encodeURIComponent(filename)}?v=${versionParam}`;
}

/**
 * Fetches the live manifest from the Vite dev server or local Windows launcher
 * (returns null on file:// builds or hosts where /__codex-images is absent).
 */
export async function fetchDevFolderImages(
  deps: { isDev?: boolean; fetcher?: typeof fetch } = {}
): Promise<Map<string, FolderCardImage> | null> {
  if (!isFolderEndpointEnabled(deps)) return null;
  const fetcher = deps.fetcher ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetcher) return null;

  let response: Response;
  try {
    response = await fetcher(CODEX_IMAGES_ENDPOINT, {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
    });
  } catch (err) {
    // Do not permanently lock out explicit Save/Delete clicks on transient
    // startup network errors or timeouts; record the detail for visibility.
    if (deps.isDev === undefined) {
      const detail = err instanceof Error && err.message ? err.message : 'network error';
      folderEndpointUnavailableReason = `could not reach folder endpoint (${detail})`;
    }
    return null;
  }

  if (!response.ok) {
    if (deps.isDev === undefined) {
      folderEndpointUnavailable = true;
      const serverError = await extractServerError(response);
      folderEndpointUnavailableReason =
        response.status === 404
          ? `folder endpoint returned ${serverError} (run from repo checkout and rebuild dist\\MultiverseCodex.exe if using the EXE)`
          : `folder endpoint returned ${serverError}`;
    }
    return null;
  }

  const contentType = response.headers?.get?.('content-type')?.toLowerCase() ?? '';
  if (contentType && !contentType.includes('json')) {
    if (deps.isDev === undefined) {
      folderEndpointUnavailable = true;
      const shortType = contentType.split(';')[0]?.trim() || contentType;
      folderEndpointUnavailableReason = `received ${shortType} instead of JSON (not running on the dev server or rebuilt EXE)`;
    }
    return null;
  }

  let payload: {
    ok?: boolean;
    manifest?: CardImagesManifestShape;
  };
  try {
    payload = (await response.json()) as {
      ok?: boolean;
      manifest?: CardImagesManifestShape;
    };
  } catch (err) {
    if (deps.isDev === undefined) {
      folderEndpointUnavailable = true;
      const detail = err instanceof Error && err.message ? err.message : 'invalid JSON';
      folderEndpointUnavailableReason = `folder endpoint returned invalid JSON (${detail})`;
    }
    return null;
  }

  if (!payload?.ok || !payload.manifest?.entries) {
    if (deps.isDev === undefined) {
      folderEndpointUnavailable = true;
      folderEndpointUnavailableReason = 'folder endpoint is unavailable on this host';
    }
    return null;
  }
  clearFolderEndpointUnavailable(deps);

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

export type FolderErrorReason = 'disabled' | 'http' | 'network';

export interface FolderWriteResult {
  saved: boolean;
  src?: string;
  updatedAt?: string;
  reason?: FolderErrorReason;
  status?: number;
  error?: string;
}

export interface FolderDeleteResult {
  deleted: boolean;
  reason?: FolderErrorReason;
  status?: number;
  error?: string;
}

async function extractServerError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: unknown };
    if (data && typeof data.error === 'string' && data.error.trim()) {
      return data.error.trim();
    }
  } catch {
    // Non-JSON response body; fall back to HTTP status.
  }
  return response.status ? `HTTP ${response.status}` : 'request failed';
}

export async function saveBlobToDevFolder(
  entryId: string,
  blob: Blob,
  focalX: number,
  focalY: number,
  deps: { isDev?: boolean; fetcher?: typeof fetch } = {}
): Promise<FolderWriteResult> {
  if (!shouldAttemptFolderEndpoint(deps)) return { saved: false, reason: 'disabled' };
  const fetcher = deps.fetcher ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetcher) return { saved: false, reason: 'disabled' };

  try {
    const dataBase64 = await blobToBase64Data(blob);
    const response = await fetcher(CODEX_IMAGES_ENDPOINT, {
      method: 'POST',
      credentials: 'same-origin',
      headers: withCodexWriteTokenHeader({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        entryId,
        mode: 'blob',
        mimeType: blob.type || 'image/webp',
        dataBase64,
        focalX,
        focalY,
      }),
    });
    if (!response.ok) {
      return {
        saved: false,
        reason: 'http',
        status: response.status,
        error: await extractServerError(response),
      };
    }
    const payload = (await response.json()) as {
      ok?: boolean;
      error?: string;
      entry?: ManifestCardImageEntry;
    };
    if (!payload?.ok || !payload.entry?.filename) {
      return {
        saved: false,
        reason: 'http',
        status: response.status,
        error: payload?.error || 'Server did not return a saved filename',
      };
    }
    clearFolderEndpointUnavailable(deps);
    const updatedAt = payload.entry.updatedAt || new Date().toISOString();
    return {
      saved: true,
      src: buildDevImageFileUrl(payload.entry.filename, updatedAt),
      updatedAt,
    };
  } catch (err) {
    return {
      saved: false,
      reason: 'network',
      error: err instanceof Error && err.message ? err.message : 'network error',
    };
  }
}

export async function saveUrlToDevFolder(
  entryId: string,
  url: string,
  focalX: number,
  focalY: number,
  deps: { isDev?: boolean; fetcher?: typeof fetch } = {}
): Promise<FolderWriteResult> {
  if (!shouldAttemptFolderEndpoint(deps)) return { saved: false, reason: 'disabled' };
  const fetcher = deps.fetcher ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetcher) return { saved: false, reason: 'disabled' };

  try {
    const response = await fetcher(CODEX_IMAGES_ENDPOINT, {
      method: 'POST',
      credentials: 'same-origin',
      headers: withCodexWriteTokenHeader({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        entryId,
        mode: 'url',
        url: url.trim(),
        focalX,
        focalY,
      }),
    });
    if (!response.ok) {
      return {
        saved: false,
        reason: 'http',
        status: response.status,
        error: await extractServerError(response),
      };
    }
    const payload = (await response.json()) as {
      ok?: boolean;
      error?: string;
      entry?: ManifestCardImageEntry;
    };
    if (!payload?.ok) {
      return {
        saved: false,
        reason: 'http',
        status: response.status,
        error: payload?.error || 'Server rejected image URL',
      };
    }
    clearFolderEndpointUnavailable(deps);
    return { saved: true, updatedAt: payload.entry?.updatedAt || new Date().toISOString() };
  } catch (err) {
    return {
      saved: false,
      reason: 'network',
      error: err instanceof Error && err.message ? err.message : 'network error',
    };
  }
}

export async function deleteFromDevFolder(
  entryId: string,
  deps: { isDev?: boolean; fetcher?: typeof fetch } = {}
): Promise<FolderDeleteResult> {
  if (!shouldAttemptFolderEndpoint(deps)) return { deleted: false, reason: 'disabled' };
  const fetcher = deps.fetcher ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetcher) return { deleted: false, reason: 'disabled' };

  try {
    const response = await fetcher(
      `${CODEX_IMAGES_ENDPOINT}?entryId=${encodeURIComponent(entryId)}`,
      {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: withCodexWriteTokenHeader(),
      }
    );
    if (!response.ok) {
      return {
        deleted: false,
        reason: 'http',
        status: response.status,
        error: await extractServerError(response),
      };
    }
    clearFolderEndpointUnavailable(deps);
    return { deleted: true };
  } catch (err) {
    return {
      deleted: false,
      reason: 'network',
      error: err instanceof Error && err.message ? err.message : 'network error',
    };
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
