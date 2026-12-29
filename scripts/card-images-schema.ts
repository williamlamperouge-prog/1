/**
 * Node-only helpers and validators for storing per-card 5:3 images and
 * manifest.json inside src/data/images/.
 *
 * Imported by vite.config.ts dev middleware — never by browser app code.
 */
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export interface ManifestEntry {
  entryId: string;
  mode: 'file' | 'url';
  filename?: string;
  url?: string;
  focalX: number;
  focalY: number;
  updatedAt: string;
}

export interface CardImagesManifest {
  version: 1;
  entries: Record<string, ManifestEntry>;
}

export const CARD_IMAGES_DIR = path.resolve(import.meta.dirname, '..', 'src/data/images');
export const CARD_IMAGES_MANIFEST_FILENAME = 'manifest.json';
export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_BODY_BYTES = 8 * 1024 * 1024;

export const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/webp': '.webp',
  'image/jpeg': '.jpg',
  'image/png': '.png',
};

export const ALLOWED_EXT_TO_MIME: Record<string, string> = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};

const SAFE_FILENAME_RE = /^[A-Za-z0-9_-]+\.(webp|jpg|png)$/;
const SIMPLE_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

export function clampFocal(value: unknown): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return 50;
  return Math.min(100, Math.max(0, num));
}

const RESERVED_MANIFEST_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const CANONICAL_BASE64_RE = /^[A-Za-z0-9+/]*={0,2}$/;

export function isValidEntryId(entryId: unknown): entryId is string {
  if (typeof entryId !== 'string') return false;
  const trimmed = entryId.trim();
  return (
    trimmed.length > 0 &&
    entryId.length <= 200 &&
    !RESERVED_MANIFEST_KEYS.has(trimmed) &&
    !CONTROL_CHAR_RE.test(entryId)
  );
}

export function isSafeHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048 || CONTROL_CHAR_RE.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    return true;
  } catch {
    return false;
  }
}

export function isCanonicalBase64(raw: string): boolean {
  if (!raw || raw.length % 4 !== 0) return false;
  return CANONICAL_BASE64_RE.test(raw);
}

export function isSafeImageFilename(filename: unknown): filename is string {
  return typeof filename === 'string' && SAFE_FILENAME_RE.test(filename);
}

function normalizeHostCandidate(raw: string | string[] | undefined): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== 'string') return null;
  const first = value.split(',')[0]?.trim().toLowerCase() ?? '';
  if (!first || CONTROL_CHAR_RE.test(first)) return null;
  try {
    return new URL(`http://${first}`).host.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Validates that a mutating browser request originates from the same host
 * serving the app. Accepts either `Host` or the first `X-Forwarded-Host` entry
 * so reverse-proxied preview servers work while cross-origin CSRF requests are
 * still rejected.
 */
export function isSameOriginRequest(headers: {
  origin?: string | string[];
  host?: string | string[];
  'x-forwarded-host'?: string | string[];
}): boolean {
  const originHeader = Array.isArray(headers.origin) ? headers.origin[0] : headers.origin;
  if (typeof originHeader !== 'string' || !originHeader.trim()) {
    return false;
  }
  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(originHeader.trim());
  } catch {
    return false;
  }
  if (parsedOrigin.protocol !== 'http:' && parsedOrigin.protocol !== 'https:') {
    return false;
  }
  const originHost = parsedOrigin.host.toLowerCase();
  const hostCandidate = normalizeHostCandidate(headers.host);
  const forwardedHostCandidate = normalizeHostCandidate(headers['x-forwarded-host']);
  return (
    (hostCandidate !== null && originHost === hostCandidate) ||
    (forwardedHostCandidate !== null && originHost === forwardedHostCandidate)
  );
}

/**
 * Derives a deterministic, collision-safe, path-safe filename inside
 * src/data/images/ for any card entryId and verified extension.
 */
export function sanitizeImageEntryFilename(entryId: string, ext: string): string {
  if (ext !== '.webp' && ext !== '.jpg' && ext !== '.png') {
    throw new Error('Unsupported image extension');
  }
  const trimmed = entryId.trim();
  if (!trimmed) {
    throw new Error('Empty entryId');
  }
  if (SIMPLE_ID_RE.test(trimmed)) {
    return `${trimmed}${ext}`;
  }
  const slug = trimmed
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'card';
  const hash = crypto.createHash('sha256').update(trimmed).digest('hex').slice(0, 8);
  return `${slug}-${hash}${ext}`;
}

/**
 * Confines a requested filename strictly within `baseDir` using path.resolve
 * and a trailing path.sep boundary check.
 */
export function resolveConfinedImagePath(
  baseDir: string,
  filename: string
): string | null {
  if (!isSafeImageFilename(filename)) return null;
  const normalizedBase = path.resolve(baseDir);
  const resolved = path.resolve(normalizedBase, filename);
  if (!resolved.startsWith(normalizedBase + path.sep)) {
    return null;
  }
  return resolved;
}

/**
 * Verifies leading magic bytes match the declared image MIME type.
 */
export function verifyImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export function ensureCardImagesDir(baseDir = CARD_IMAGES_DIR): void {
  fs.mkdirSync(baseDir, { recursive: true });
}

export function shapeManifest(raw: unknown): CardImagesManifest {
  const result: CardImagesManifest = { version: 1, entries: Object.create(null) };
  if (!raw || typeof raw !== 'object') return result;
  const rawEntries = (raw as { entries?: unknown }).entries;
  if (!rawEntries || typeof rawEntries !== 'object' || Array.isArray(rawEntries)) {
    return result;
  }
  for (const [key, value] of Object.entries(rawEntries as Record<string, unknown>)) {
    if (!isValidEntryId(key) || !value || typeof value !== 'object') continue;
    const item = value as Record<string, unknown>;
    const updatedAt =
      typeof item.updatedAt === 'string' && item.updatedAt
        ? item.updatedAt
        : new Date(0).toISOString();
    const focalX = clampFocal(item.focalX);
    const focalY = clampFocal(item.focalY);

    if (item.mode === 'file' && isSafeImageFilename(item.filename)) {
      result.entries[key] = {
        entryId: key,
        mode: 'file',
        filename: item.filename,
        focalX,
        focalY,
        updatedAt,
      };
    } else if (item.mode === 'url' && isSafeHttpUrl(item.url)) {
      result.entries[key] = {
        entryId: key,
        mode: 'url',
        url: item.url.trim(),
        focalX,
        focalY,
        updatedAt,
      };
    }
  }
  return result;
}

function reconcileDiskImagesIntoManifest(
  manifest: CardImagesManifest,
  baseDir: string
): CardImagesManifest {
  const referencedFilenames = new Set<string>();
  for (const entry of Object.values(manifest.entries)) {
    if (entry.mode === 'file' && entry.filename) {
      referencedFilenames.add(entry.filename);
    }
  }
  const normalizedBase = path.resolve(baseDir);
  let dirEntries: fs.Dirent[];
  try {
    dirEntries = fs.readdirSync(normalizedBase, { withFileTypes: true });
  } catch {
    return manifest;
  }
  for (const dirent of dirEntries) {
    if (!dirent.isFile()) continue;
    const filename = dirent.name;
    if (!isSafeImageFilename(filename) || referencedFilenames.has(filename)) continue;
    const entryId = filename.slice(0, -path.extname(filename).length);
    if (!isValidEntryId(entryId) || manifest.entries[entryId]) continue;
    const resolved = resolveConfinedImagePath(normalizedBase, filename);
    if (!resolved) continue;
    let updatedAt = new Date(0).toISOString();
    try {
      updatedAt = fs.statSync(resolved).mtime.toISOString();
    } catch {
      // Keep epoch fallback when stat is unavailable.
    }
    manifest.entries[entryId] = {
      entryId,
      mode: 'file',
      filename,
      focalX: 50,
      focalY: 50,
      updatedAt,
    };
  }
  return manifest;
}

export function readImageManifest(baseDir = CARD_IMAGES_DIR): CardImagesManifest {
  ensureCardImagesDir(baseDir);
  const manifestPath = path.resolve(baseDir, CARD_IMAGES_MANIFEST_FILENAME);
  if (!manifestPath.startsWith(path.resolve(baseDir) + path.sep)) {
    return { version: 1, entries: Object.create(null) };
  }
  let manifest: CardImagesManifest = { version: 1, entries: Object.create(null) };
  if (fs.existsSync(manifestPath)) {
    try {
      const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as unknown;
      manifest = shapeManifest(raw);
    } catch {
      manifest = { version: 1, entries: Object.create(null) };
    }
  }
  return reconcileDiskImagesIntoManifest(manifest, baseDir);
}

function makeUniqueTmpPath(targetPath: string): string {
  const nonce = `${process.pid}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  return `${targetPath}.${nonce}.tmp`;
}

export function writeImageManifest(
  manifest: CardImagesManifest,
  baseDir = CARD_IMAGES_DIR
): void {
  ensureCardImagesDir(baseDir);
  const normalizedBase = path.resolve(baseDir);
  const manifestPath = path.resolve(normalizedBase, CARD_IMAGES_MANIFEST_FILENAME);
  const tmpPath = makeUniqueTmpPath(manifestPath);
  if (
    !manifestPath.startsWith(normalizedBase + path.sep) ||
    !tmpPath.startsWith(normalizedBase + path.sep)
  ) {
    throw new Error('Manifest path escaped base directory');
  }
  const clean = shapeManifest(manifest);
  try {
    fs.writeFileSync(tmpPath, JSON.stringify(clean, null, 2) + '\n', 'utf-8');
    fs.renameSync(tmpPath, manifestPath);
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // Ignore cleanup errors when propagating write failure.
    }
    throw err;
  }
}

export function removeConfinedFileIfExists(
  filename: string | undefined,
  baseDir = CARD_IMAGES_DIR
): void {
  if (!filename) return;
  const target = resolveConfinedImagePath(baseDir, filename);
  if (target && fs.existsSync(target)) {
    fs.unlinkSync(target);
  }
}

export function writeConfinedImageFile(
  filename: string,
  data: Buffer,
  baseDir = CARD_IMAGES_DIR
): string {
  ensureCardImagesDir(baseDir);
  const target = resolveConfinedImagePath(baseDir, filename);
  if (!target) {
    throw new Error('Invalid image filename');
  }
  const tmpPath = makeUniqueTmpPath(target);
  if (!tmpPath.startsWith(path.resolve(baseDir) + path.sep)) {
    throw new Error('Temp path escaped base directory');
  }
  try {
    fs.writeFileSync(tmpPath, data);
    fs.renameSync(tmpPath, target);
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // Ignore cleanup errors when propagating write failure.
    }
    throw err;
  }
  return target;
}
