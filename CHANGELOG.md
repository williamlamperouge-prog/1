# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed
- Hardened inline Markdown recursion/scan bounds, prerequisite parser depth cap/comma rewrites/`parseErrors`, shared `PERSISTED_EDITS` block replacement (`src/utils/editsBlock.ts`), persisted schema bounds & ISO timestamp validation, and serialized `/__codex-save`/`/__codex-images` middleware queues with `Content-Type` (`415`) and strict base64 checks.
- Fixed offline HTML serialization stripping write tokens and rejecting external stylesheet/modulepreload links, sparse-array checksum canonicalization in `backupEngine.ts`, cross-platform ZIP path validation and deduplication (`zipArchive.ts`), multi-colon meta override prefix stripping, and tombstone propagation across engine mutators, filtering, and exports (including preserving `scenarioIndex` during custom entry pruning and showing `0 CP` entries under `Perks`).
- Hardened custom ID renaming (safe-key checks, collision checks, `optionRanks` migration, and prerequisite rewriting), aligned `exportBuildMarkdown` multipliers with `calculateBuildMetrics`, guarded undo/redo shortcuts while dialogs are open, reconciled selections on undo/redo, aligned client image validation with server limits, added `O(1)` bundled image lookup and LRU search normalization, fixed CI workflow lint script/permissions/concurrency, expanded `build-win-exe.ps1` staleness checks, and updated docs for the modular architecture.

### Added
- Persisted-edits hardening: durable deletions (`deletedIds` tombstones) so deleted forged content stays deleted across stale data files and the legacy sidecar; an Edits Backup modal (export/import the persisted-edit slice, the production persistence path on hosts without the write-back endpoint); undo/redo (Ctrl+Z / Ctrl+Shift+Z) over inline edits, forge actions and reorders; worker-backed compendium filtering with accent- and punctuation-insensitive search; prerequisite tokens migrate from title strings to stable entry ids on load.
- Shared zod validation module (`src/utils/persistedEditsSchema.ts`) used by the app loaders, the legacy sidecar merge, backup imports, and the node write-back sanitizers, so shape rules can no longer drift between them; malformed `optionRanks`/`customInputs` values are now dropped on load.
- Central storage module (`src/utils/storage.ts`) that all `localStorage` features save through, surfacing quota/unavailable errors as a sticky notice instead of swallowing them; data-file write-back is atomic (temp file + rename).

### Changed
- Save endpoint hardening: `/__codex-save` rejects non-same-origin POSTs before touching the data files; override ownership in the write-back now comes from the imported catalogs instead of regex-scanning source files; entry overrides carry `createdAt`/`updatedAt` provenance timestamps.
- `App.tsx` save path: the two independent debounced writes (localStorage + save endpoint) are unified into one coordinated pipeline; the save-endpoint failure latch resets on visibility change or a successful launcher heartbeat; save-failure notices are sticky until dismissed; an unsaved-changes flag detects crashes inside the debounce window; corrupt or newer-version payloads are preserved in backup keys instead of being silently overwritten.
- `mergeLegacySidecarEdits` merges custom groups per id (sidecar-only options fold in, local versions win, conflicts are reported) and the sidecar migration runs exactly once per profile.
- `EntryOverride` no longer stores a redundant inner `id` (the override map key is the id); `PERSISTED_SCHEMA_VERSION` bumped to 3.

### Added
- Multi-select entry moving: card grids (compendium, section panels, powers) gain a per-card selection checkbox (shift-click for ranges) and, when anything is selected, a toolbar that moves the whole selection left/right or via dragging any selected card, preserving relative order.
- Side-by-side collapsible folder layout for the compendium: a List/Folders toggle renders each chapter as a collapsible folder in a multi-column grid with the chapter's groups as nested collapsible subfolders; folder state and layout choice persist to `localStorage`.
- Double-click rank editing: every card with the inline editor shows a Ranks field (`3; Novice; Adept; Master` format) to set or add rank tiers, persisted as a `maxRank`/`rankLabels` entry override.
- Entry move tools in the Custom Forge: up/down buttons next to each forged entry row (forged chapters, entries added to existing chapters, and forged section entries) reorder them in place.
- Persisted dev write-back is now split across the data files: each of `cyoaGroups.ts`, `franchiseOrigins.ts`, `powersAndSetting.ts`, `sectionsCatalog.ts`, and `constants.ts` owns its own `PERSISTED_EDITS` block holding only the overrides for entries it defines, and the app merges the five blocks at startup.
- Drag-and-drop card reordering on the main deck view: grab any card by its hover handle and drop it on another card to reorder, including across rows; the visual order persists per grid in `localStorage`.
- Quick-Add Ghost Cards: hovering between two cards reveals a + button that inserts a custom choice (title, universe, CP, requirements, description) at that spot in compendium chapters, section panels, and powers domains.
- Settings toggle to show or hide the Build Ledger sidebar (the main column expands to full width while hidden).
- Export List button in the Id / Name List that downloads a text file of all Perks, Drawbacks, Powers, and Items entries as `Title {Universe} {Req: ...}` lines.
- Custom Forge entries now merge into existing chapters instead of creating mirrored "House Rules" chapters.
- Data-driven single source of truth for tag, chapter, and entry-section lists (`src/data/constants.ts`).
- `ErrorBoundary` around the app root; render crashes no longer blank the page silently.
- Versioned persisted state (`schemaVersion` envelope) with a forward-compatibility guard.
- Debounced localStorage writes to reduce quota churn during rapid edits.
- A notice surfaces stale/persisted keys pruned from saved builds.
- Lazy rendering (IntersectionObserver) for compendium groups.
- Memorized `combineGroups` merges in every view.
- Engine tests for the Custom Forge merge behavior and data-integrity (unique IDs).
- Component tests for `LoreText` and `ErrorBoundary` (Vitest + Testing Library).
- ESLint (flat config), Prettier, CI workflow, and typecheck/tests in the Windows build script.
- This changelog.

### Removed
- All plate images and captions.
- Content rating (SFW/Mature/NSFW) labels, filters, and data fields.
- World filter tabs other than "All Worlds".
- Unused `requestFramePermissions`/`majorCapabilities` metadata keys.

### Changed
- In-app edits no longer persist to `%LocalAppData%`: the save endpoint writes the `src/data/*.ts` `PERSISTED_EDITS` blocks instead. The offline exe launcher reimplements the write-back in C# (sanitize, partition by owning file, rewrite each block) when it runs from a checkout; without a `src/data` folder it refuses the POST and `localStorage` keeps the edits. A read-only `GET /codex-edits.json` legacy endpoint lets the app migrate sidecar files written by older exe builds once at startup (`mergeLegacySidecarEdits`).

### Fixed
- `MultiverseCodex.exe` could stay running after the app window closed: the launcher blocked on the browser process, which can outlive the window (Edge background processes, or a launch handed off to an already-running browser that only exits when the whole browser does). The launcher now exits when the browser process exits or after 5 seconds without any request (heartbeats stop when every app tab is closed), whichever comes first — in both the Edge `--app` and default-browser paths.
- Closing the app window could leave `MultiverseCodex.exe` running for up to 24 hours: the launcher's quiet-period exit required the `__codex-shutdown` beacon, which the app never sent when `navigator.sendBeacon` was unavailable (the keepalive-fetch fallback only sent the save). The launcher now exits after 5 seconds without any request (heartbeats stop when every tab is closed) regardless of the beacon, and the fetch fallback sends the shutdown beacon too.
- `build-exe.bat` reused a stale `dist\index.html` after `src/data/*.ts` changed (the build script only ran when the bundle was missing), so in-app edits written back to the data files never reached a rebuilt exe. The build now also runs when any file under `src/`, `index.html`, or `vite.config.ts` is newer than the existing bundle.
- `build-exe.bat` crashed with `EPERM` while rebuilding because Vite empties `dist/` and Windows locks a running executable's file: the running-exe guard ran only after the build. It now runs first, before any build work.
- The offline exe opened the app in the default browser (e.g. Firefox) via `file://` when Edge was unavailable, which killed the save endpoint: `file://` origins have no server, so endpoint saves failed and the launcher exited immediately. The launcher now always serves the app over loopback HTTP (`http://localhost:48213`, falling back to 48214/48215) and opens that URL in whatever browser the user prefers. Because a browser is a separate process, the launcher stays alive via a 2s app heartbeat and exits on a `__codex-shutdown` beacon sent at app close (plus a quiet-period timeout). Note: edits saved from the old `file://` origin live in a different browser storage bucket and will not carry over to the HTTP origin.
- Edits made shortly before closing the app were lost: both saves were debounced (400 ms localStorage, 600 ms endpoint) and died with the page. The app now flushes localStorage synchronously and sends the endpoint save as a beacon (keepalive-fetch fallback) on `pagehide`/`beforeunload`; the exe endpoint also accepts an unchanged resave (like the dev middleware) instead of refusing it.
- Edits vanished after a reload: the startup prune treated franchise-origin ids and quick-added/forged custom option ids as unknown and deleted their overrides (then the save effect wrote the wiped state back into the data files). The prune now knows both, and its load shaper keeps `maxRank`/`rankLabels` rank edits.
- Save failures are no longer silent: the app shows a notice when the save endpoint refuses a write (e.g. the exe running outside a checkout).
- The empty-description placeholder never appeared: `InlineEditField` rendered its generic empty placeholder over the caller's custom display, hiding the documented "Double-click to add a description" text (its component tests failed as a result).
- Drag-and-drop card reordering never started: the drag handle's mousedown handler canceled the browser's drag initiation. The handle is now the draggable element.
- Quick-added and forged entries with an empty description had no way to edit it: empty description fields now render a visible "Double-click to add a description" placeholder, and forged/quick-added cards gained full double-click editing (title, universe, CP, prerequisites, description).
- Quick-Add (and Forge) edits did not persist in the offline exe: edits now persist to the app's `localStorage`, and sidecar files written by older exe builds are migrated once at startup via a read-only `GET /codex-edits.json` endpoint.
- Build-breaking unescaped apostrophes in lore strings.
- Windows-unsafe `clean` script; `__dirname` usage replaced with `import.meta.dirname`.
