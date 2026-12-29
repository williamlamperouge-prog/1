# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **Settings popover overhaul**: replaced `role="menu"` with a searchable `role="dialog"` popover driven by a declarative `SETTINGS_SCHEMA`, grouped toggles, helper descriptions linked via `aria-describedby`, `Text Scaling` preset chips (`85%`, `100%`, `115%`, `125%`), `Show Hero Banner` (positive phrasing with legacy `hideHeroBanner` migration), `Show Unlocked Prerequisite Badge`, Quick-Add Choice field toggles (`Tag / Category`, `Player Note Label`, `Grants Tags`), `Lock All / Unlock All`, modified dot indicators, and `Reset Defaults`.
- **Self-hosted typography & theme tokens**: bundled `@fontsource/cormorant-garamond`, `@fontsource/plus-jakarta-sans`, and `@fontsource/jetbrains-mono` offline (keeping single-file HTML self-contained) and centralized palette hex colors into Tailwind v4 `@theme` `--color-codex-*` tokens in `src/index.css`.
- **Tooling & test coverage**: added Biome linting (`biome.json`) distinct from `tsc --noEmit` (`npm run typecheck`), configured Vitest with the `threads` pool and v8 coverage thresholds (`npm run test:coverage`), and added unit tests covering `settingsSchema` migration/guards and shared serialization helpers.
- **Persisted-edits hardening**: durable deletions (`deletedIds` tombstones) so deleted forged content stays deleted across stale data files and the legacy sidecar; an Edits Backup modal (`EditsBackupModal`, Backup v4 with SHA-256 checksums, diff preview, and IndexedDB snapshots); undo/redo (`Ctrl+Z` / `Ctrl+Shift+Z`) over inline edits, forge actions, and reorders; worker-backed compendium filtering with accent- and punctuation-insensitive search; prerequisite token migration from title strings to stable entry IDs on load.
- **Shared zod validation & storage layer**: `src/utils/persistedEditsSchema.ts` shared across app loaders, legacy sidecar merge, backup imports, and Node write-back sanitizers; central `src/utils/storage.ts` wrapper reporting quota/unavailable errors via sticky notices; atomic temp-file + rename data-file write-back.
- **Multi-select entry moving**: card grids (compendium, section panels, powers) gain per-card selection checkboxes (shift-click for ranges) and a toolbar to move the whole selection left/right or drag across grids while preserving relative order.
- **Side-by-side collapsible folder layout**: List/Folders toggle renders each compendium chapter as a collapsible folder in a multi-column grid with nested subfolders; folder state and layout persist in `localStorage`.
- **Double-click rank editing**: every card with the inline editor exposes a Ranks field (`3; Novice; Adept; Master` format) persisted as `maxRank`/`rankLabels` entry overrides.
- **Custom Forge reordering**: up/down buttons reorder forged chapters, entries added to existing chapters, and forged section entries in place.
- **Partitioned `PERSISTED_EDITS` blocks**: each of `cyoaGroups.ts`, `franchiseOrigins.ts`, `powersAndSetting.ts`, `sectionsCatalog.ts`, and `constants.ts` owns its own `PERSISTED_EDITS` block, merged at startup.
- **Drag-and-drop card reordering & Quick-Add Ghost Cards**: drag cards by their hover handle to reorder (persisted per grid under `multiverse_codex_card_order_v1`) and hover between cards to click **+** and insert a custom choice in place.
- **UI & quality additions**: Build Ledger visibility toggle, `Export List` button in `IdRegistryModal`, Custom Forge merging directly into existing chapters, single-source-of-truth catalog lists (`src/data/constants.ts`), root `ErrorBoundary`, versioned persistence envelope (`schemaVersion` v3), debounced `localStorage` writes, pruned-key notices, `IntersectionObserver` lazy rendering for compendium groups, memoized `combineGroups` merges, engine/component/audit test suites, CI workflow, and this changelog.

### Changed
- **Modular architecture refactor**: decomposed `src/utils/engine/selection.ts` into `src/utils/engine/selection/*`, `src/utils/backupEngine.ts` into `src/utils/backup/*`, `src/hooks/useBuildPersistence.ts` helpers into `src/hooks/persistence/*`, `vite.config.ts` middleware/build plugins into `vite-plugins/*`, and large views into `src/components/sections/`, `src/components/compendium/`, and `src/components/powers/`.
- **Performance & preference isolation**: split `UiPreferencesContext` by concern (`Layout`, `CardDisplay`, `EditingLock`, `QuickAddField`, `useCanEdit`), added cross-tab `storage` sync and a pre-paint `textScale` inline script in `index.html`, introduced a shared `ResizeObserver` pool (`src/utils/cardDescriptionObserver.ts`) for `CardDescription`, switched card grids to CSS `@container` queries, lazy-loaded `CompendiumView`, `PowersView`, `SettingPanel`, and `BuildSummaryView`, memoized lookup indexes in `BuildLedgerSidebar` and `useBuildHandlers`, and passed live `franchises.length` to `HeroSection`.
- **Shared utilities consolidation**: centralized `isRecord`, `MAX_RANK_VALUE`, `clampRank`, and cycle-safe `canonicalStringify` in `src/utils/serialization.ts`, and unified page-close flushing via priority-ordered `src/utils/closeFlushCoordinator.ts`. Removed unused `autoprefixer` devDependency.
- **Save endpoint hardening**: `/__codex-save` rejects non-same-origin POSTs before touching data files; override ownership comes from imported catalogs instead of regex scanning; entry overrides carry `createdAt`/`updatedAt` timestamps.
- **Coordinated save pipeline**: unified localStorage and write-back debounces into a single pipeline in `useBuildPersistence`; failure latch resets on visibility change or successful heartbeat; corrupt or newer-version payloads are preserved in `.corrupt` / `.future` keys instead of being overwritten.
- **Sidecar migration**: `mergeLegacySidecarEdits` merges custom groups per ID (local wins, conflicts reported) and runs exactly once per profile; in-app edits no longer persist to `%LocalAppData%` (the offline EXE reimplements write-back in C# when launched from a checkout, and serves read-only `GET /codex-edits.json` for one-time migration).
- **Schema bump**: `EntryOverride` no longer stores a redundant inner `id` (the override map key is the ID); `PERSISTED_SCHEMA_VERSION` bumped to `3`.

### Fixed
- Fixed checkbox accessible names in `SettingsMenu` by moving helper descriptions outside `<label>` and linking them via `aria-describedby`.
- Guarded `clampTextScale` against `NaN` / non-finite values and moved `HeroSection` balance styling to Tailwind `text-balance`.
- Hardened inline Markdown recursion/scan bounds, prerequisite parser depth cap/comma rewrites/`parseErrors`, shared `PERSISTED_EDITS` block replacement (`src/utils/editsBlock.ts`), persisted schema bounds & ISO timestamp validation, and serialized `/__codex-save`/`/__codex-images` middleware queues with `Content-Type` (`415`) and strict base64 checks.
- Fixed offline HTML serialization stripping write tokens and rejecting external stylesheet/modulepreload links, sparse-array checksum canonicalization, cross-platform ZIP path validation and deduplication (`zipArchive.ts`), multi-colon meta override prefix stripping, and tombstone propagation across engine mutators, filtering, and exports (including preserving `scenarioIndex` during custom entry pruning and showing `0 CP` entries under `Perks`).
- Hardened custom ID renaming (safe-key checks, collision checks, `optionRanks` migration, and prerequisite rewriting), aligned `exportBuildMarkdown` multipliers with `calculateBuildMetrics`, guarded undo/redo shortcuts while dialogs are open, reconciled selections on undo/redo, aligned client image validation with server limits, added `O(1)` bundled image lookup and LRU search normalization, fixed CI workflow lint script/permissions/concurrency, expanded `build-win-exe.ps1` staleness checks (including `vite-plugins/`), and updated docs for the modular architecture.
- Fixed `MultiverseCodex.exe` staying alive after window close (exits on browser process exit or 5s quiet period, plus `__codex-shutdown` beacon and fetch fallback).
- Fixed `build-exe.bat` reusing stale `dist\index.html` and crashing with `EPERM` when rebuilding while running (running-EXE guard now runs first).
- Fixed offline EXE opening via `file://` when Edge was unavailable (now always serves over loopback HTTP on `localhost:48213`/`48214`/`48215`).
- Fixed edits lost right before close (synchronous `localStorage` flush + beacon/keepalive fetch on `pagehide`/`beforeunload`) and reload pruning of franchise-origin / custom option IDs and `maxRank`/`rankLabels` edits.
- Fixed silent save failures, hidden `"Double-click to add a description"` placeholders in `InlineEditField`, canceled drag-handle mousedown events, missing double-click editors on forged/quick-added cards, unescaped apostrophes in lore strings, Windows-unsafe `clean` script, and `__dirname` usage.

### Removed
- All plate images and captions.
- Content rating (SFW/Mature/NSFW) labels, filters, and data fields.
- World filter tabs other than "All Worlds".
- Unused `requestFramePermissions`/`majorCapabilities` metadata keys.
