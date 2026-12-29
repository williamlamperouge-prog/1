# Persistence Architecture

How the Multiverse Codex persists builds and in-app edits, which layer is
authoritative and when, and the rules for changing the persisted shape.

## The three layers

| Layer | Where | What it holds | Authoritative when |
| --- | --- | --- | --- |
| **Browser state** | `localStorage` under `multiverse_codex_build_v1` (see `src/utils/storage.ts`) | The full `BuildState`: selections, ranks, custom inputs, plus the persisted-edit slice (`entryOverrides`, `customGroups`, `customSectionEntries`, `deletedIds`). | Everywhere, always. Written by the single debounced save pipeline in `src/hooks/useBuildPersistence.ts` (plus a synchronous flush on `pagehide`/`beforeunload`). |
| **Data files** | `PERSISTED_EDITS` blocks inside `src/data/*.ts`, written back through `/__codex-save` (dev server, or the offline exe launcher run from a checkout) | Entry overrides for entries defined in that file, plus forged groups/entries and tombstones in `cyoaGroups.ts`. | Dev sessions and exe launches from a checkout. On production web deploys and `file://` builds the endpoint does not exist; `/__codex-ping` only polls loopback hosts and a sticky notice points at **Edits Backup**. |
| **Legacy sidecar** | `./codex-edits.json` next to the old exe (`%LocalAppData%`) | Pre-localStorage edits. | Never written anymore. Read exactly once per profile (flagged in `localStorage` under `multiverse_codex_sidecar_migrated_v1`) and folded into browser state; local data wins on conflict and the merge reports conflicting ids. |

## Edits flow

1. A change to `BuildState` schedules exactly one save (single debounce in
   `src/hooks/useBuildPersistence.ts`): localStorage always; the write-back
   endpoint only when the persisted-edit slice actually changed. In-flight
   responses carry a monotonic sequence ID so out-of-order completions cannot
   overwrite newer saved snapshots.
2. `scripts/persisted-edits-schema.ts` sanitizes the endpoint payload through
   the shared zod schemas in `src/utils/persistedEditsSchema.ts` (including
   string/array/number bounds and ISO timestamp checks) — the same module the
   app uses on load, sidecar merge, and backup import — so every entry point
   applies identical rules.
3. Overrides are partitioned back into the data file whose imported catalog
   defines the entry id (structured ownership, no source-text scanning). Both
   server write-back and client data-file export share `src/utils/editsBlock.ts`
   for column-0 line-anchored block replacement and `\u2028`/`\u2029` escaping;
   each file's block is replaced atomically (temp file + rename).
4. The `/__codex-save` and `/__codex-images` endpoints enforce same-origin
   requests, require `application/json` on POSTs (`415` otherwise), serialize
   mutations via async queues, validate canonical base64 image uploads, and
   reject malformed stream errors cleanly.

## Durable deletions (tombstones)

Deleting a forged group, option, or section entry records its id in
`BuildState.deletedIds`. Loaders, merges, and views filter tombstoned ids, so a
stale data file or an old sidecar cannot resurrect a deleted entry. Tombstones
live in every layer above and ship in the Edits Backup JSON.

## Backup and restore

**Edits Backup** (header) exports the persisted-edit slice as JSON and imports
it back - validated with the shared schemas. This is the production persistence
path on hosts without the write-back endpoint: export here, import elsewhere.

## Changing the persisted shape

1. Bump `PERSISTED_SCHEMA_VERSION` in `src/hooks/useBuildPersistence.ts` and note the change in the
   comment above it (current: v3 - no inner override id, `deletedIds` added,
   numbers canonicalized).
2. Payloads written by a *newer* version are never loaded; the raw payload is
   preserved under `multiverse_codex_build_v1.future` and defaults load
   instead. Payloads from *older* versions load with best-effort shaping; add
   an explicit migration step in `loadInitialState` when v3 data would
   otherwise be misread.
3. Corrupt (unparseable) payloads are preserved under
   `multiverse_codex_build_v1.corrupt` instead of being overwritten by the
   next save.
4. Update the sanitizers only via `src/utils/persistedEditsSchema.ts` - never
   add a second validation path.
