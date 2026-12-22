import { beforeEach, describe, expect, it, vi } from 'vitest';
import path from 'path';
import {
  isSafeHttpUrl,
  isSameOriginRequest,
  resolveConfinedImagePath,
  sanitizeImageEntryFilename,
  shapeManifest,
  verifyImageMagicBytes,
} from '../../scripts/card-images-schema';
import {
  fetchDevFolderImages,
  getFolderEndpointUnavailableReason,
  isFolderEndpointEnabled,
  mergeFolderAndIndexedDbImages,
  resetFolderEndpointAvailability,
  resolveBundledFolderImages,
  saveBlobToDevFolder,
  saveUrlToDevFolder,
  deleteFromDevFolder,
  type FolderCardImage,
} from './cardImageFolder';

describe('card-images-schema helpers', () => {
  it('derives deterministic, path-safe filenames and blocks traversal characters', () => {
    expect(sanitizeImageEntryFilename('bene-gesserit', '.webp')).toBe('bene-gesserit.webp');
    const tricky = sanitizeImageEntryFilename('../../etc/passwd', '.png');
    expect(tricky).toMatch(/^[A-Za-z0-9_-]+\.png$/);
    expect(tricky).not.toContain('..');
    expect(tricky).not.toContain('/');
    expect(tricky).toBe(sanitizeImageEntryFilename('../../etc/passwd', '.png'));
    expect(() => sanitizeImageEntryFilename('ok-id', '.svg')).toThrow();
  });

  it('confines resolved paths strictly inside the target directory', () => {
    const base = path.resolve('/tmp/fake-images-dir');
    const valid = resolveConfinedImagePath(base, 'hero-card.webp');
    expect(valid).toBe(path.join(base, 'hero-card.webp'));
    expect(resolveConfinedImagePath(base, '../escape.webp')).toBeNull();
    expect(resolveConfinedImagePath(base, 'sub/nested.webp')).toBeNull();
    expect(resolveConfinedImagePath(base, 'script.html')).toBeNull();
  });

  it('verifies binary magic bytes for PNG, JPEG, and WebP', () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const webp = Buffer.from('RIFFxxxxWEBP', 'ascii');
    const spoofed = Buffer.from('<html>not an image</html>', 'utf-8');

    expect(verifyImageMagicBytes(png, 'image/png')).toBe(true);
    expect(verifyImageMagicBytes(jpg, 'image/jpeg')).toBe(true);
    expect(verifyImageMagicBytes(webp, 'image/webp')).toBe(true);
    expect(verifyImageMagicBytes(spoofed, 'image/png')).toBe(false);
    expect(verifyImageMagicBytes(png, 'image/jpeg')).toBe(false);
  });

  it('validates manifest entries and blocks non-http URLs', () => {
    expect(isSafeHttpUrl('https://example.com/art.webp')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    const shaped = shapeManifest({
      version: 1,
      entries: {
        goodFile: {
          entryId: 'goodFile',
          mode: 'file',
          filename: 'goodFile.webp',
          focalX: 120,
          focalY: -10,
          updatedAt: '2026-12-20T00:00:00.000Z',
        },
        badUrl: {
          entryId: 'badUrl',
          mode: 'url',
          url: 'javascript:alert(1)',
          focalX: 50,
          focalY: 50,
          updatedAt: '2026-12-20T00:00:00.000Z',
        },
      },
    });
    expect(shaped.entries.goodFile.focalX).toBe(100);
    expect(shaped.entries.goodFile.focalY).toBe(0);
    expect(shaped.entries.badUrl).toBeUndefined();
  });

  it('allows same-origin Host and proxied X-Forwarded-Host while rejecting cross-origin or missing Origin', () => {
    expect(
      isSameOriginRequest({
        origin: 'http://localhost:3000',
        host: 'localhost:3000',
      })
    ).toBe(true);
    expect(
      isSameOriginRequest({
        origin: 'https://ais-dev-example.europe-west2.run.app',
        host: 'localhost:3000',
        'x-forwarded-host': 'ais-dev-example.europe-west2.run.app, proxy.internal',
      })
    ).toBe(true);
    expect(
      isSameOriginRequest({
        origin: 'https://evil.example.com',
        host: 'localhost:3000',
        'x-forwarded-host': 'ais-dev-example.europe-west2.run.app',
      })
    ).toBe(false);
    expect(
      isSameOriginRequest({
        host: 'localhost:3000',
      })
    ).toBe(false);
    expect(
      isSameOriginRequest({
        origin: 'javascript://localhost:3000',
        host: 'localhost:3000',
      })
    ).toBe(false);
  });
});

describe('cardImageFolder client helpers', () => {
  beforeEach(() => {
    resetFolderEndpointAvailability();
  });

  it('resolves bundled manifest files and safe external URLs only', () => {
    const map = resolveBundledFolderImages(
      {
        version: 1,
        entries: {
          a: { mode: 'file', filename: 'a.webp', focalX: 40, focalY: 60, updatedAt: '2026-01-01T00:00:00.000Z' },
          b: { mode: 'url', url: 'https://example.com/b.jpg', focalX: 50, focalY: 50, updatedAt: '2026-01-01T00:00:00.000Z' },
          c: { mode: 'url', url: 'data:image/png;base64,abc', focalX: 50, focalY: 50, updatedAt: '2026-01-01T00:00:00.000Z' },
        },
      },
      (filename) => `/assets/${filename}`,
      {}
    );
    expect(map.get('a')?.src).toBe('/assets/a.webp');
    expect(map.get('b')?.src).toBe('https://example.com/b.jpg');
    expect(map.has('c')).toBe(false);

    const discovered = resolveBundledFolderImages(
      { version: 1, entries: {} },
      () => null,
      { '../data/images/custom-card-1.webp': '/assets/custom-card-1.webp' }
    );
    expect(discovered.get('custom-card-1')?.src).toBe('/assets/custom-card-1.webp');
    expect(discovered.get('custom-card-1')?.source).toBe('folder');
  });

  it('merges folder baseline with IndexedDB fallback by timestamp precedence', () => {
    const folder = new Map<string, FolderCardImage>([
      ['same-older', { entryId: 'same-older', mode: 'url', src: 'https://folder/old.jpg', focalX: 50, focalY: 50, updatedAt: '2026-01-02T00:00:00.000Z', source: 'folder' }],
      ['same-newer', { entryId: 'same-newer', mode: 'url', src: 'https://folder/new.jpg', focalX: 50, focalY: 50, updatedAt: '2026-01-01T00:00:00.000Z', source: 'folder' }],
    ]);
    const idb = new Map<string, FolderCardImage>([
      ['same-older', { entryId: 'same-older', mode: 'url', src: 'https://idb/stale.jpg', focalX: 50, focalY: 50, updatedAt: '2026-01-01T00:00:00.000Z', source: 'indexeddb' }],
      ['same-newer', { entryId: 'same-newer', mode: 'url', src: 'https://idb/fresh.jpg', focalX: 50, focalY: 50, updatedAt: '2026-01-05T00:00:00.000Z', source: 'indexeddb' }],
      ['idb-only', { entryId: 'idb-only', mode: 'url', src: 'https://idb/only.jpg', focalX: 50, focalY: 50, updatedAt: '2026-01-01T00:00:00.000Z', source: 'indexeddb' }],
    ]);

    const merged = mergeFolderAndIndexedDbImages(folder, idb);
    expect(merged.get('same-older')?.src).toBe('https://folder/old.jpg');
    expect(merged.get('same-newer')?.src).toBe('https://idb/fresh.jpg');
    expect(merged.get('idb-only')?.src).toBe('https://idb/only.jpg');
  });

  it('gracefully skips dev endpoint outside dev mode and handles mocked dev responses', async () => {
    const fetcher = vi.fn();
    expect(await fetchDevFolderImages({ isDev: false, fetcher })).toBeNull();
    expect(await saveUrlToDevFolder('x', 'https://example.com/a.jpg', 50, 50, { isDev: false, fetcher })).toEqual({
      saved: false,
      reason: 'disabled',
    });
    expect(await deleteFromDevFolder('x', { isDev: false, fetcher })).toEqual({
      deleted: false,
      reason: 'disabled',
    });
    expect(fetcher).not.toHaveBeenCalled();

    fetcher.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ok: true,
        manifest: {
          version: 1,
          entries: {
            card1: {
              entryId: 'card1',
              mode: 'file',
              filename: 'card1.webp',
              focalX: 25,
              focalY: 75,
              updatedAt: '2026-12-20T01:00:00.000Z',
            },
          },
        },
      }),
    });
    const loaded = await fetchDevFolderImages({ isDev: true, fetcher });
    expect(loaded?.get('card1')?.src).toContain('/__codex-images/file/card1.webp');
  });

  it('surfaces HTTP error messages and network failures from folder save and delete helpers', async () => {
    const fetcher = vi.fn();
    fetcher.mockResolvedValueOnce({
      ok: false,
      status: 403,
      json: async () => ({ ok: false, error: 'cross-origin request rejected' }),
    });
    expect(await saveUrlToDevFolder('card1', 'https://example.com/a.jpg', 50, 50, { isDev: true, fetcher })).toEqual({
      saved: false,
      reason: 'http',
      status: 403,
      error: 'cross-origin request rejected',
    });

    fetcher.mockResolvedValueOnce({
      ok: false,
      status: 413,
      json: async () => ({ ok: false, error: 'Image exceeds 5 MB limit' }),
    });
    const tinyBlob = new Blob(['fake'], { type: 'image/webp' });
    expect(await saveBlobToDevFolder('card1', tinyBlob, 50, 50, { isDev: true, fetcher })).toEqual({
      saved: false,
      reason: 'http',
      status: 413,
      error: 'Image exceeds 5 MB limit',
    });

    fetcher.mockRejectedValueOnce(new Error('offline'));
    expect(await deleteFromDevFolder('card1', { isDev: true, fetcher })).toEqual({
      deleted: false,
      reason: 'network',
      error: 'offline',
    });
  });

  it('enables the folder endpoint on http/https origins and disables on file://', () => {
    expect(isFolderEndpointEnabled({ isDev: true })).toBe(true);
    expect(isFolderEndpointEnabled({ isDev: false })).toBe(false);

    const originalLocation = window.location;
    vi.stubEnv('DEV', false);
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { protocol: 'http:', host: 'localhost:48213' },
    });
    try {
      expect(isFolderEndpointEnabled()).toBe(true);
    } finally {
      vi.unstubAllEnvs();
      Object.defineProperty(window, 'location', {
        configurable: true,
        value: originalLocation,
      });
    }

    vi.stubEnv('DEV', false);
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { protocol: 'file:', host: '' },
    });
    try {
      expect(isFolderEndpointEnabled()).toBe(false);
    } finally {
      vi.unstubAllEnvs();
      Object.defineProperty(window, 'location', {
        configurable: true,
        value: originalLocation,
      });
    }
  });

  it('marks folder endpoint unavailable on 404 or invalid payload so subsequent writes fall back cleanly', async () => {
    const fetcher = vi.fn();

    fetcher.mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({ ok: false, error: 'no checkout found' }),
    });
    expect(await fetchDevFolderImages({ fetcher })).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(getFolderEndpointUnavailableReason()).toContain('no checkout found');

    expect(await saveUrlToDevFolder('card1', 'https://example.com/a.jpg', 50, 50, { fetcher })).toEqual({
      saved: false,
      reason: 'disabled',
    });
    const tinyBlob = new Blob(['fake'], { type: 'image/webp' });
    expect(await saveBlobToDevFolder('card1', tinyBlob, 50, 50, { fetcher })).toEqual({
      saved: false,
      reason: 'disabled',
    });
    expect(await deleteFromDevFolder('card1', { fetcher })).toEqual({
      deleted: false,
      reason: 'disabled',
    });
    expect(fetcher).toHaveBeenCalledTimes(1);

    // A later successful manifest response re-enables the endpoint.
    fetcher.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ok: true, manifest: { version: 1, entries: {} } }),
    });
    expect(await fetchDevFolderImages({ fetcher })).toEqual(new Map());
    expect(getFolderEndpointUnavailableReason()).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(2);

    // Malformed payload disables again.
    fetcher.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ unexpected: true }),
    });
    expect(await fetchDevFolderImages({ fetcher })).toBeNull();
    expect(getFolderEndpointUnavailableReason()).toContain('unavailable on this host');
    expect(await saveUrlToDevFolder('card1', 'https://example.com/a.jpg', 50, 50, { fetcher })).toEqual({
      saved: false,
      reason: 'disabled',
    });
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it('retries explicit saves after a transient startup network error and distinguishes HTML vs invalid JSON', async () => {
    const fetcher = vi.fn();

    // Transient network error records detail but does NOT lock out explicit saves.
    fetcher.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    expect(await fetchDevFolderImages({ fetcher })).toBeNull();
    expect(getFolderEndpointUnavailableReason()).toContain('Failed to fetch');

    fetcher.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ok: true,
        entry: {
          entryId: 'card1',
          mode: 'url',
          url: 'https://example.com/a.jpg',
          focalX: 50,
          focalY: 50,
          updatedAt: '2026-12-22T00:00:00.000Z',
        },
      }),
    });
    expect(await saveUrlToDevFolder('card1', 'https://example.com/a.jpg', 50, 50, { fetcher })).toEqual({
      saved: true,
      updatedAt: '2026-12-22T00:00:00.000Z',
    });
    expect(getFolderEndpointUnavailableReason()).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(2);

    // HTML response marks unavailable with clear content-type detail.
    fetcher.mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'text/html; charset=utf-8' }),
      json: async () => ({}),
    });
    expect(await fetchDevFolderImages({ fetcher })).toBeNull();
    expect(getFolderEndpointUnavailableReason()).toContain('received text/html instead of JSON');

    // Invalid JSON parse error includes the real message.
    resetFolderEndpointAvailability();
    fetcher.mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => {
        throw new SyntaxError('Unexpected end of JSON input');
      },
    });
    expect(await fetchDevFolderImages({ fetcher })).toBeNull();
    expect(getFolderEndpointUnavailableReason()).toContain('Unexpected end of JSON input');
  });
});
