// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  isValidEntryId,
  readImageManifest,
  shapeManifest,
  writeConfinedImageFile,
  writeImageManifest,
} from '../../scripts/card-images-schema';

const tempDirs: string[] = [];

function createTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'codex-card-images-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('H4: card-images-schema safeguards and atomic temp writes', () => {
  it('rejects reserved object keys as entry IDs', () => {
    expect(isValidEntryId('__proto__')).toBe(false);
    expect(isValidEntryId('constructor')).toBe(false);
    expect(isValidEntryId('prototype')).toBe(false);
    expect(isValidEntryId(' __proto__ ')).toBe(false);
    expect(isValidEntryId('custom-card-1')).toBe(true);
  });

  it('builds null-prototype entries map and drops reserved keys in shapeManifest', () => {
    const rawEntries = Object.create(null) as Record<string, unknown>;
    rawEntries['__proto__'] = {
      mode: 'url',
      url: 'https://example.com/bad.png',
      focalX: 50,
      focalY: 50,
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    rawEntries['constructor'] = {
      mode: 'url',
      url: 'https://example.com/bad2.png',
      focalX: 50,
      focalY: 50,
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    rawEntries['prototype'] = {
      mode: 'url',
      url: 'https://example.com/bad3.png',
      focalX: 50,
      focalY: 50,
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    rawEntries['valid-card'] = {
      mode: 'file',
      filename: 'valid-card.webp',
      focalX: 40,
      focalY: 60,
      updatedAt: '2026-01-01T00:00:00.000Z',
    };

    const shaped = shapeManifest({ version: 1, entries: rawEntries });
    expect(Object.getPrototypeOf(shaped.entries)).toBeNull();
    expect(Object.keys(shaped.entries)).toEqual(['valid-card']);
    expect(shaped.entries['valid-card']?.filename).toBe('valid-card.webp');
  });

  it('writes manifest and image files atomically with no leftover temp files', () => {
    const dir = createTempDir();
    const imgBytes = Buffer.from('RIFF\x00\x00\x00\x00WEBPtest');

    writeConfinedImageFile('card-alpha.webp', imgBytes, dir);
    writeImageManifest(
      {
        version: 1,
        entries: {
          'card-alpha': {
            entryId: 'card-alpha',
            mode: 'file',
            filename: 'card-alpha.webp',
            focalX: 50,
            focalY: 50,
            updatedAt: '2026-01-01T00:00:00.000Z',
          },
        },
      },
      dir
    );

    const files = fs.readdirSync(dir).sort();
    expect(files).toEqual(['card-alpha.webp', 'manifest.json']);
    expect(files.some((f) => f.endsWith('.tmp'))).toBe(false);

    const readBack = readImageManifest(dir);
    expect(readBack.entries['card-alpha']?.filename).toBe('card-alpha.webp');
  });
});
