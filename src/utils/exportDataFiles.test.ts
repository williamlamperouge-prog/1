import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildExportedDataFiles, DATA_FILE_EXPORT_ORDER } from './exportDataFiles';
import { createZipBytes } from './zipArchive';

const sampleTemplates = {
  constants: 'export const X = 1;\n/* PERSISTED_EDITS_START */\nexport const PERSISTED_EDITS = {};\n/* PERSISTED_EDITS_END */\n',
  cyoaGroups: 'export const G = [];\n/* PERSISTED_EDITS_START */\nexport const PERSISTED_EDITS = {};\n/* PERSISTED_EDITS_END */\n',
  franchiseOrigins: 'export const F = [];\n/* PERSISTED_EDITS_START */\nexport const PERSISTED_EDITS = {};\n/* PERSISTED_EDITS_END */\n',
  powersAndSetting: 'export const P = [];\n/* PERSISTED_EDITS_START */\nexport const PERSISTED_EDITS = {};\n/* PERSISTED_EDITS_END */\n',
  sectionsCatalog: 'export const S = [];\n/* PERSISTED_EDITS_START */\nexport const PERSISTED_EDITS = {};\n/* PERSISTED_EDITS_END */\n',
};

const sampleIds = {
  constants: new Set<string>(),
  cyoaGroups: new Set(['opt-1']),
  franchiseOrigins: new Set(['origin-1']),
  powersAndSetting: new Set(['power-1']),
  sectionsCatalog: new Set(['sec-1']),
};

test('buildExportedDataFiles partitions overrides across owning .ts files and puts custom/tombstones in cyoaGroups.ts', () => {
  const files = buildExportedDataFiles(
    {
      entryOverrides: {
        'opt-1': { title: 'Edited Option' },
        'origin-1': { title: 'Edited Origin' },
        'power-1': { cpDelta: -12 },
        'sec-1': { description: 'Edited Section Entry' },
        'unknown-forged-1': { title: 'Forged Override' },
      },
      customGroups: [
        {
          id: 'custom-ch-1',
          number: '99.',
          title: 'Custom Chapter',
          subtitle: 'Sub',
          chapter: 'Mind & Psyche',
          isCustom: true,
          options: [],
        },
      ],
      customSectionEntries: [
        {
          id: 'custom-sec-1',
          section: 'skills',
          title: 'Custom Skill',
          categoryLabel: 'Skills',
          cpDelta: -2,
          description: 'Desc',
          isCustom: true,
        },
      ],
      deletedIds: ['deleted-opt-9'],
    },
    sampleTemplates,
    sampleIds
  );

  assert.deepEqual(
    files.map((f) => f.key),
    [...DATA_FILE_EXPORT_ORDER]
  );

  const byKey = Object.fromEntries(files.map((f) => [f.key, f]));

  assert.equal(byKey.constants.overrideCount, 0);
  assert.match(byKey.constants.content, /"deletedIds": \[\]/);

  assert.equal(byKey.cyoaGroups.overrideCount, 2); // opt-1 + unknown-forged-1
  assert.equal(byKey.cyoaGroups.forgedGroupCount, 1);
  assert.equal(byKey.cyoaGroups.forgedEntryCount, 1);
  assert.equal(byKey.cyoaGroups.tombstoneCount, 1);
  assert.match(byKey.cyoaGroups.content, /"Edited Option"/);
  assert.match(byKey.cyoaGroups.content, /"Forged Override"/);
  assert.match(byKey.cyoaGroups.content, /"deleted-opt-9"/);

  assert.equal(byKey.franchiseOrigins.overrideCount, 1);
  assert.match(byKey.franchiseOrigins.content, /"Edited Origin"/);
  assert.doesNotMatch(byKey.franchiseOrigins.content, /"Edited Option"/);

  assert.equal(byKey.powersAndSetting.overrideCount, 1);
  assert.match(byKey.powersAndSetting.content, /"cpDelta": -12/);

  assert.equal(byKey.sectionsCatalog.overrideCount, 1);
  assert.match(byKey.sectionsCatalog.content, /"Edited Section Entry"/);
});

test('buildExportedDataFiles preserves real src/data/*.ts templates and replaces PERSISTED_EDITS cleanly', () => {
  const realTemplates = {
    constants: fs.readFileSync(path.resolve('src/data/constants.ts'), 'utf-8'),
    cyoaGroups: fs.readFileSync(path.resolve('src/data/cyoaGroups.ts'), 'utf-8'),
    franchiseOrigins: fs.readFileSync(path.resolve('src/data/franchiseOrigins.ts'), 'utf-8'),
    powersAndSetting: fs.readFileSync(path.resolve('src/data/powersAndSetting.ts'), 'utf-8'),
    sectionsCatalog: fs.readFileSync(path.resolve('src/data/sectionsCatalog.ts'), 'utf-8'),
  };
  const files = buildExportedDataFiles(
    {
      entryOverrides: { 'origin-1': { title: 'Test Origin' } },
      customGroups: [],
      customSectionEntries: [],
      deletedIds: ['tombstone-x'],
    },
    realTemplates,
    sampleIds
  );

  for (const file of files) {
    assert.ok(file.content.includes('/* PERSISTED_EDITS_START'), `${file.filename} missing start marker`);
    assert.ok(file.content.includes('/* PERSISTED_EDITS_END */'), `${file.filename} missing end marker`);
  }
  const cyoa = files.find((f) => f.key === 'cyoaGroups')!;
  assert.ok(cyoa.content.includes('"tombstone-x"'));
});

test('createZipBytes writes valid local headers, central directory, and EOCD signature', () => {
  const zip = createZipBytes([
    { path: 'src/data/constants.ts', content: 'export const A = 1;\n' },
    { path: 'src/data/cyoaGroups.ts', content: 'export const B = "hello — unicode";\n' },
  ]);
  const view = new DataView(zip.buffer);
  assert.equal(view.getUint32(0, true), 0x04034b50); // Local header signature
  assert.equal(view.getUint32(zip.length - 22, true), 0x06054b50); // EOCD signature
  assert.equal(view.getUint16(zip.length - 12, true), 2); // Total entries
  const decoded = new TextDecoder().decode(zip);
  assert.ok(decoded.includes('src/data/constants.ts'));
  assert.ok(decoded.includes('src/data/cyoaGroups.ts'));
  assert.ok(decoded.includes('hello — unicode'));
});

test('buildExportedDataFiles routes meta-* overrides to owning catalog files and anchors replacement to trailing block', () => {
  const templatesWithLiteralMarker = {
    ...sampleTemplates,
    powersAndSetting:
      'export const NOTE = "/* PERSISTED_EDITS_START fake */";\n/* PERSISTED_EDITS_START */\nexport const PERSISTED_EDITS = {};\n/* PERSISTED_EDITS_END */\n',
  };
  const files = buildExportedDataFiles(
    {
      entryOverrides: {
        'meta-franchise:dune': { title: 'Dune Header' },
        'meta-power-cat:kinetic': { title: 'Kinetic Header' },
        'meta-section:perks': { title: 'Perks Header' },
      },
      customGroups: [],
      customSectionEntries: [],
      deletedIds: [],
    },
    templatesWithLiteralMarker,
    sampleIds
  );
  const byKey = Object.fromEntries(files.map((f) => [f.key, f]));
  assert.equal(byKey.franchiseOrigins.overrideCount, 1);
  assert.equal(byKey.powersAndSetting.overrideCount, 1);
  assert.equal(byKey.sectionsCatalog.overrideCount, 1);
  assert.equal(byKey.cyoaGroups.overrideCount, 0);
  // Ensure the literal string inside NOTE was preserved untouched.
  assert.ok(byKey.powersAndSetting.content.includes('export const NOTE = "/* PERSISTED_EDITS_START fake */";'));
});

test('createZipBytes writes real DOS date/time and rejects duplicate paths', () => {
  const fixedDate = new Date(2026, 11, 24, 14, 30, 0);
  const zip = createZipBytes([{ path: 'a.txt', content: 'hi' }], fixedDate);
  const view = new DataView(zip.buffer);
  const dosDate = view.getUint16(12, true);
  assert.notEqual(dosDate, 0x5421);
  assert.equal(((dosDate >> 9) & 0x7f) + 1980, 2026);
  assert.throws(() =>
    createZipBytes([
      { path: 'dup.txt', content: '1' },
      { path: 'dup.txt', content: '2' },
    ])
  );
});

