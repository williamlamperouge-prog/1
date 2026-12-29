# Backup & Export

## Purpose

Documents the Backup v4 envelope format, canonical SHA-256 checksumming,
IndexedDB safety snapshots, single-file offline HTML export, ZIP archive
export, and Markdown/JSON character sheet export/import.

## Entry Points

- `src/utils/backupEngine.ts` — barrel re-export for `src/utils/backup/*`:
  - `src/utils/backup/envelope.ts` — `BackupEnvelopeV4`, scope extraction,
    constants (`BACKUP_KIND_V4`, `BACKUP_SCHEMA_VERSION`, `MAX_BACKUP_FILE_BYTES`).
  - `src/utils/backup/parse.ts` — file validation, checksum verification, and
    legacy persisted-edits import migration.
  - `src/utils/backup/diff.ts` — preview diffing before applying an import.
  - `src/utils/backup/apply.ts` — `merge-keep-local`, `merge-prefer-incoming`,
    and `replace` import modes.
- `src/utils/serialization.ts` — `canonicalStringify` (sorted object keys, `-0`
  normalized to `0`, sparse array holes normalized to `null`, `WeakSet` cycle
  guard).
- `src/utils/backupSnapshotStore.ts` — IndexedDB safety snapshots
  (`multiverse-codex-backups` / `snapshots`, `MAX_UNPINNED_SNAPSHOTS = 20`).
- `src/components/EditsBackupModal.tsx` & `src/components/backup/*` — Backup
  and Restore / Snapshots UI.
- `src/utils/offlineBundle.ts` — offline HTML strategy resolution,
  self-containment validation, and document serialization.
- `src/utils/zipArchive.ts` — cross-platform ZIP archive builder with path
  validation and deduplication.
- `src/components/ExportSheetModal.tsx` & `src/utils/engine/export.ts` —
  Markdown sheet copy (`exportBuildMarkdown`) and full build JSON import/export.

## Backup v4 Envelope

```json
{
  "kind": "multiverse-codex-backup",
  "schemaVersion": 4,
  "exportedAt": "2026-12-28T00:00:00.000Z",
  "appName": "Multiverse Codex",
  "scopes": "full",
  "checksum": "<sha256 hex>",
  "edits": { "entryOverrides": {}, "customGroups": [], "customSectionEntries": [], "deletedIds": [] },
  "build": { "characterName": "...", "startingBudget": 50 }
}
```

- **Scopes**: `'full'`, `'edits'`, or `'build'`, plus fine-grained toggles
  (`entryOverrides`, `metaOverrides`, `customGroups`, `customSectionEntries`,
  `deletedIds`, `build`). Meta overrides are identified by `/^meta-[a-z0-9-]+:/`.
- **Legacy compatibility**: older `multiverse-codex-persisted-edits` JSON files
  are transparently migrated on import by `src/utils/backup/parse.ts`.
- **Safety cap**: `MAX_BACKUP_FILE_BYTES = 25 MB`.
- **Checksumming**: payloads serialize with `canonicalStringify` before
  hashing, ensuring key-order, `-0`, and sparse-array consistency across
  browsers and exports.
- **Validation**: imports pass through the shared zod schemas in
  `src/utils/persistedEditsSchema.ts`.

## Diff Preview & Safety Snapshots

Before mutating state, `EditsBackupModal` shows a diff summary computed by
`src/utils/backup/diff.ts` and lets the user choose:

- `merge-keep-local` (local edits win on conflicts)
- `merge-prefer-incoming` (incoming edits win on conflicts)
- `replace` (replaces selected slices)

Destructive imports automatically store a snapshot in IndexedDB
(`multiverse-codex-backups` → `snapshots`). Unpinned snapshots prune oldest
first beyond `MAX_UNPINNED_SNAPSHOTS = 20`; pinned snapshots are kept.

## Offline Single-File HTML Export

`loadOfflineBundleHtml` (`src/utils/offlineBundle.ts`) selects one of three
strategies:

1. **`dev-endpoint`** (dev server) — fetches `/__offline-bundle.html`, rebuilt
   on demand when sources are newer than `dist/index.html`.
2. **`same-origin`** (hosted production build) — fetches current page HTML
   with a 15s abort timeout, falling back to `serializeCleanDocumentHtml`.
3. **`dom-serialize`** (`file://` offline bundle) — clones and cleans the live
   DOM, stripping `<meta name="codex-write-token">` and `#root` contents.

Every candidate passes `isSelfContainedOfflineHtml`, which requires:

- `<div id="root"` and at least one `<script` tag
- No `/src/main.tsx` or `/@vite/client` dev script tags
- No external `http(s)://` or `//` `<link rel="stylesheet">` tags
- No `<link rel="modulepreload">` tags

## ZIP & Character Sheet Exports

- **ZIP archive (`src/utils/zipArchive.ts`)** — builds cross-platform ZIPs
  with normalized paths, traversal rejection, and duplicate-entry deduplication.
- **Markdown / JSON sheet (`ExportSheetModal.tsx`)** — copies a Markdown sheet
  using `exportBuildMarkdown` (aligned with `calculateBuildMetrics` multipliers
  and sanitizing single-line fields) and downloads/imports build JSON.

## Invariants

- Never bypass `canonicalStringify` when computing or verifying backup hashes.
- Never add external CDN `<link rel="stylesheet">` tags to `index.html`; they
  cause `isSelfContainedOfflineHtml` to reject offline exports.

## Tests & Verification

- `src/utils/backupEngine.test.ts`
- `src/utils/offlineBundle.test.ts` (via `tsx --test`)
- `src/utils/exportDataFiles.test.ts` (via `tsx --test`)
- `src/components/EditsBackupModal.test.tsx`
- Run: `npm test`
