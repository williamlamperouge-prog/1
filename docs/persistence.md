# Persistence Architecture

## Purpose

Documents how the Multiverse Codex persists builds, inline edits, preferences,
layout metadata, snapshots, and card images, which layer is authoritative, and
how to evolve persisted schemas safely.

## Entry Points

- `src/utils/storage.ts` — canonical `StorageKeys` and error-reporting
  `localStorage` wrapper.
- `src/hooks/useBuildPersistence.ts` — single debounced save pipeline,
  dev-server sync queue/polling, and page-close flushing.
- `src/hooks/persistence/persistenceState.ts` — `PERSISTED_SCHEMA_VERSION`
  (currently `3`), `loadInitialState`, and state shaping.
- `src/hooks/persistence/conflictMerge.ts` — cross-tab conflict handling and
  legacy sidecar merge helpers.
- `src/utils/closeFlushCoordinator.ts` — priority-ordered `pagehide` /
  `beforeunload` / `visibilitychange` flush coordinator (priority `10` for
  pending image deletes, `20` for build state & dev save flush).
- `src/utils/persistedEditsSchema.ts` — shared zod schemas used by browser
  loaders, backups, sidecar migration, and Node write-back.
- `src/utils/editsBlock.ts` — shared `PERSISTED_EDITS` block formatting and
  column-0 replacement with `\u2028`/`\u2029` escaping.
- `vite-plugins/codexDevMiddleware.ts` — dev-only `/__codex-save`,
  `/__codex-images`, and `/__offline-bundle.html` middleware.
- `scripts/persisted-edits-schema.ts` — Node-side save sanitizer importing the
  shared zod schemas.

## The Three Persistence Layers

| Layer | Location | Contents | Authoritative When |
| --- | --- | --- | --- |
| **Browser state** | `localStorage` (`multiverse_codex_build_v1`) | Full `BuildState`: selections, ranks, custom inputs, plus `entryOverrides`, `customGroups`, `customSectionEntries`, `deletedIds`. | Everywhere, always. Written by `useBuildPersistence` + synchronous close flush. |
| **Data files** | `PERSISTED_EDITS` blocks in `src/data/*.ts` via `POST /__codex-save` | Partitioned entry overrides per owning file, plus custom groups/entries and tombstones in `cyoaGroups.ts`. | Dev server sessions and EXE launches from a checkout. Static deploys and `file://` builds lack `/__codex-save`; use **Edits Backup**. |
| **Legacy sidecar** | `./codex-edits.json` (`GET /codex-edits.json`) | Pre-localStorage edits from older EXE builds. | Never written. Read once per profile (`multiverse_codex_sidecar_migrated_v1`); local data wins on conflict. |

## Edits Save Flow

1. Any `BuildState` change schedules one debounced save in
   `useBuildPersistence`: `localStorage` always, and `/__codex-save` only when
   the persisted-edit slice changed. Monotonic sequence IDs prevent out-of-order
   responses from overwriting newer snapshots.
2. `scripts/persisted-edits-schema.ts` sanitizes incoming payloads through
   `src/utils/persistedEditsSchema.ts` (bounds and ISO timestamp validation).
3. Overrides partition back to the file whose imported catalog defines each ID;
   `src/utils/editsBlock.ts` rewrites each managed block atomically (temp file +
   rename).
4. `/__codex-save` and `/__codex-images` require same-origin requests,
   `application/json` on POST (`415` otherwise), serialized async mutation
   queues, and strict payload bounds (`MAX_SAVE_BODY_BYTES = 8 MB`,
   `MAX_IMAGE_BODY_BYTES = 8 MB`, `MAX_IMAGE_UPLOAD_BYTES = 5 MB`).

## Complete Storage Key Reference

### `localStorage` Keys (`src/utils/storage.ts`)

| Key | Owner | Shape / Contents | If Cleared |
| --- | --- | --- | --- |
| `multiverse_codex_build_v1` | `useBuildPersistence` / `persistenceState.ts` | Versioned envelope (`schemaVersion: 3`, `BuildState`) | Resets selections; re-seeds edits from `PERSISTED_EDITS` blocks |
| `multiverse_codex_build_v1.future` | `persistenceState.ts` | Raw payload from a newer `schemaVersion` | Drops preserved future save |
| `multiverse_codex_build_v1.corrupt` | `persistenceState.ts` | Raw unparseable JSON payload | Drops preserved corrupt save |
| `multiverse_codex_unsaved_v1` | `useBuildPersistence` | Flag detecting crash during debounce window | Clears crash-recovery warning |
| `multiverse_codex_sidecar_migrated_v1` | `conflictMerge.ts` | One-time migration flag | Re-attempts legacy `codex-edits.json` merge |
| `multiverse_codex_ui_prefs_v1` | `UiPreferences` / `settingsSchema.ts` | `UiPrefValues` (theme scale, columns, toggles, locks) | Resets Settings popover to `DEFAULT_UI_PREFS` |
| `multiverse_codex_card_order_v1` | `src/utils/cardOrder.ts` | Map of `orderKey -> string[]` card order IDs | Restores default catalog card order |
| `multiverse_codex_card_containers_v1` | `cardOrder.ts` / `catalogTransfers.ts` | Map of moved `entryId -> container token` | Returns moved cards to home chapters/domains |
| `multiverse_codex_compendium_layout_v1` | `compendiumStorage.ts` | `'list' \| 'folders'` | Defaults to `'list'` |
| `multiverse_codex_folder_state_v1` | `compendiumStorage.ts` | `Record<string, boolean>` open/closed state | Defaults folders/chapters to default open state |
| `multiverse_codex_custom_sections_v1` | `src/utils/sectionLayout.ts` | Scoped custom section definitions (`powers`, `oop`, `difficulty`) | Reconciles from remaining overrides/entries |
| `multiverse_codex_open_sections_v1` | `src/App.tsx` | Expanded builtin section IDs | Restores default open section selection |
| `multiverse_codex_last_backup_v1` | `EditsBackupModal` | Metadata timestamp/counts of last export | Clears "last backed up" indicator |
| `multiverse_codex_recovery_index_v1` | Recovery helpers | Index metadata for saved recovery points | Clears recovery index pointer |
| `multiverse_codex_pending_image_deletes_v1` | `CardImagesProvider` / `useEditsHistory` | Queued card IDs awaiting deferred image delete | Stops pending delete replay on unload |

### IndexedDB Databases

| Database Name | Object Store | Key Path | Owner | Purpose / Cap |
| --- | --- | --- | --- | --- |
| `multiverse-codex-images` | `cardImages` | `entryId` | `src/utils/cardImageStore.ts` | Runtime 5:3 image blobs, URLs, and focal coords (5 MB per blob) |
| `multiverse-codex-backups` | `snapshots` | `id` | `src/utils/backupSnapshotStore.ts` | Safety snapshots before destructive imports (`MAX_UNPINNED_SNAPSHOTS = 20`) |

## Durable Deletions (Tombstones)

Deleting a forged group, option, or section entry records its ID in
`BuildState.deletedIds`. Loaders, merges, and views filter tombstoned IDs so a
stale data file or old sidecar cannot resurrect deleted content.

## Changing the Persisted Shape

1. Bump `PERSISTED_SCHEMA_VERSION` in `src/hooks/persistence/persistenceState.ts`
   and document the change above it.
2. Newer-version payloads are preserved under `multiverse_codex_build_v1.future`
   and never overwritten; corrupt payloads are preserved under `.corrupt`.
3. Update validation exclusively in `src/utils/persistedEditsSchema.ts`.

## Tests & Verification

- `src/utils/persistedEditsSchema.test.ts`
- `src/hooks/useBuildPersistence.test.tsx`
- `src/utils/auditPdfFixes.test.ts`
- Run: `npm test`
