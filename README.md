# Multiverse Codex — Interactive CYOA

An interactive Choice-Point (CP) character builder for choose-your-own-adventure
style builds: a boolean prerequisite engine, difficulty tiers, scenarios,
powers, setting modifiers, entry overrides, per-card 5:3 imagery, and a
franchise origins compendium, plus a Custom Forge for authoring your own
chapters and entries.

## Features

- **Choice-Point economy** — pick a difficulty tier (`DIFFICULTY_OPTIONS`) to set
  your starting CP, drawback multiplier, and scenario multiplier; every origin,
  power, entry, scenario, and setting modifier adjusts the budget via `cpDelta`.
  The running total, tags granted, and warnings come from
  `calculateBuildMetrics` in `src/utils/engine/metrics.ts` (re-exported from
  `src/utils/cyoaEngine.ts`).
- **Prerequisite engine** — options declare `requires: string[]` expressions
  (`AND`, `OR`, `NOT`, parentheses, comma-separated implicit `AND`) and
  `grantsTags: string[]`; `collectGrantedTokens` in
  `src/utils/engine/lookups.ts` and `evaluatePrerequisiteList` in
  `src/utils/prereqLogic.ts` gate every selection and prune stale selections
  when requirements are lost.
- **Sections** — meta, difficulty, scenario, character, perks, drawbacks,
  powers & origin, powers, skills, items, companions, missions, and setting
  (`SectionId` in `src/types/cyoa.ts`), browsed from `SectionsHub`.
- **Compendium** — 31 `CyoaGroup` chapters across five macro chapters with
  worker-backed search, tag, polarity, and lock-state filtering (`filterGroups`,
  `CompendiumFilters`), plus List/Folders layouts and cross-grid card moves.
- **Franchise origins compendium** — the full pool of franchises and origins
  (`FRANCHISE_ORIGINS` in `src/data/franchiseOrigins.ts`), with multi-origin
  slot support and prerequisite tags via `grantsTags`.
- **Custom Forge** — author custom chapters (`customGroups`), forge entries into
  any CYOA section (`customSectionEntries`), and double-click inline-edit any
  catalog entry (`entryOverrides` via `InlineEditField`,
  `updateEntryOverride`, and `clearEntryOverride`).
- **Settings popover & ID tools** — top-left header gear opens a searchable
  `role="dialog"` popover driven by `SETTINGS_SCHEMA` with text scaling
  (75–150% + presets), grid columns (`Auto` / 2–5), display toggles, Quick-Add
  field toggles, independent card/chapter/section editing locks, `Lock All /
  Unlock All`, and `Reset Defaults`. Also launches `IdRegistryModal` (**Id /
  Name List** and **ID Editor**). Built-in codex IDs are fixed and cannot be
  renamed; only custom entry and custom option IDs can be renamed (via
  `renameCustomSectionEntry` / `renameCustomOption`).
- **Card imagery** — locked 5:3 image slots with crop/zoom/focal-point editor,
  dev-folder persistence (`/__codex-images`), bundled manifest support, and
  IndexedDB fallback (`CardImagesProvider`).
- **Build summary, backup & export** — sticky ledger sidebar, summary view,
  Markdown/JSON sheet export (`ExportSheetModal`), Backup v4 envelopes with
  SHA-256 checksums, diff preview, and IndexedDB safety snapshots
  (`EditsBackupModal`), plus single-file offline HTML export.
- **Persistence** — autosaves to `localStorage` under `multiverse_codex_build_v1`
  (`src/hooks/useBuildPersistence.ts` + `src/hooks/persistence/`). In dev (and
  when `MultiverseCodex.exe` runs from a checkout), `entryOverrides`,
  `customGroups`, `customSectionEntries`, and `deletedIds` also write back to
  the partitioned `PERSISTED_EDITS` blocks in `src/data/*.ts` via
  `/__codex-save` in `vite-plugins/codexDevMiddleware.ts`.

## Documentation

| Document | Contents |
| --- | --- |
| [Docs index](docs/README.md) | Overview map and quick codebase orientation |
| [Features](docs/features.md) | CP economy, sections, compendium, origins, Custom Forge, Settings popover, export |
| [Engine](docs/engine.md) | Pure engine modules, prerequisite expression grammar, mutations, metrics, export |
| [UI](docs/ui.md) | Workspaces, lazy-loaded views, section panels, shared UI primitives |
| [Settings Popover](docs/settings-popover.md) | Header `SettingsMenu` dialog, `SETTINGS_SCHEMA`, `UiPreferences` split contexts |
| [Setting & World Modifiers](docs/setting-section.md) | The `SettingView` CYOA section: 9 domains, Franchise Universe toolbar, inline edits |
| [Catalog Layout & Transfers](docs/catalog-layout.md) | Cross-grid moves, placement tokens, custom section reconciliation |
| [Card Images](docs/card-images.md) | 5:3 crop math, `/__codex-images`, storage precedence, offline bundling |
| [Card Images Folder README](src/data/images/README.md) | Short reference inside the `src/data/images/` directory |
| [Persistence](docs/persistence.md) | Three persistence layers, full `localStorage` / IndexedDB key reference, schema v3 |
| [Backup & Export](docs/backup-and-export.md) | Backup v4 format, SHA-256 checksums, snapshots, offline HTML, ZIP, Markdown/JSON |
| [Fonts & Theming](docs/fonts-and-theming.md) | Self-hosted `@fontsource/*` fonts and Tailwind v4 `@theme` tokens |
| [Testing](docs/testing.md) | `node:test` vs. Vitest (`threads`), coverage thresholds, UI testing patterns |
| [Troubleshooting](docs/troubleshooting.md) | Save endpoint errors, `file://` vs. HTTP storage, `.corrupt`/`.future`, EXE `EPERM` |
| [Changelog](CHANGELOG.md) | Release and unreleased history in Keep a Changelog format |

## Getting started

Requires Node.js (with npm). Install dependencies:

```bash
npm install
```

### Development

```bash
npm run dev
```

Starts Vite on `http://localhost:3000` bound to `0.0.0.0` (HMR is active
unless `DISABLE_HMR=true`).

### Production build

```bash
npm run build
```

Outputs `dist/`. Two custom Vite plugins in `vite-plugins/offlineBuildPlugins.ts`
run on build:

- `copy-unbundled-src-assets` — copies `src/assets` into `dist/src/assets` so
  root-relative asset URLs still resolve in production.
- `inline-offline-singlefile` — inlines all built JS and CSS (including
  self-hosted `@fontsource/*` fonts) into `dist/index.html`, producing a single
  self-contained file that runs offline via `file://`.

`npm run preview` serves the built bundle locally.

### Offline Windows executable

```bat
build-exe.bat
```

Runs `scripts/build-win-exe.ps1`, which rebuilds `dist/index.html` when it is
missing or stale (any file under `src/`, `public/`, `index.html`,
`vite.config.ts`, `vite-plugins/`, `package.json`, or `scripts/*.ts` newer than
the bundle), then compiles a thin .NET launcher with `csc.exe` into
`dist\MultiverseCodex.exe` that serves the offline bundle over loopback HTTP.

### Lint, typecheck, and tests

```bash
npm run lint           # Biome check (src, vite-plugins, scripts; excludes src/data)
npm run typecheck      # Strict TypeScript check (tsc --noEmit)
npm test               # node:test suites (via tsx) + Vitest component/hook tests
npm run test:coverage  # Vitest with v8 coverage report and thresholds
```

## Project structure

```text
├── biome.json                        Biome linter configuration
├── build-exe.bat                     Windows launcher for the offline EXE build
├── index.html                        Vite entry + pre-paint textScale script
├── metadata.json                     Applet metadata
├── vite.config.ts                    Vite config importing vite-plugins/*
├── vitest.config.ts                  Vitest config (threads pool + v8 coverage)
├── vite-plugins/
│   ├── codexDevMiddleware.ts         /__codex-save, /__codex-images, /__offline-bundle.html
│   └── offlineBuildPlugins.ts        Asset copy + single-file HTML inlining plugins
├── scripts/
│   ├── build-win-exe.ps1             Builds dist/index.html + MultiverseCodex.exe
│   ├── card-images-schema.ts         Image upload validation limits/helpers
│   └── persisted-edits-schema.ts     Node-side save payload sanitization
├── docs/                             Architecture, feature, testing, and troubleshooting docs
└── src/
    ├── main.tsx                      React root
    ├── index.css                     @fontsource/* imports + Tailwind v4 @theme tokens
    ├── App.tsx                       State orchestration, lazy views, workspace tabs
    ├── types/cyoa.ts                 BuildState, option & section types, tags, categories
    ├── hooks/
    │   ├── useBuildPersistence.ts    Coordinated autosave pipeline & dev write-back
    │   ├── useBuildHandlers.ts       Memoized action handlers & cascade notices
    │   ├── useEditsHistory.ts        Undo/redo stack & image delete flushing
    │   ├── useCatalogSelectors.ts    Derived catalog selection context
    │   └── persistence/
    │       ├── persistenceState.ts   PERSISTED_SCHEMA_VERSION, load/save shaping
    │       └── conflictMerge.ts      Cross-tab / legacy sidecar merge helpers
    ├── utils/
    │   ├── cyoaEngine.ts             Barrel re-export for src/utils/engine/*
    │   ├── engine/
    │   │   ├── lookups.ts            Index builders, token collection, requirement checks
    │   │   ├── overrides.ts          apply*/update/clear EntryOverride helpers
    │   │   ├── metrics.ts            calculateBuildMetrics
    │   │   ├── filters.ts            filterGroups
    │   │   ├── formatting.ts         formatCpDelta, rank bounds, parsing helpers
    │   │   ├── export.ts             exportBuildMarkdown
    │   │   └── selection/
    │   │       ├── selectionToggles.ts
    │   │       ├── selectionPruning.ts
    │   │       ├── selectionCustomCrud.ts
    │   │       ├── selectionMoves.ts
    │   │       └── selectionRenames.ts
    │   ├── backupEngine.ts           Barrel re-export for src/utils/backup/*
    │   ├── backup/
    │   │   ├── envelope.ts           BackupEnvelopeV4 types, checksums, scope extraction
    │   │   ├── parse.ts              File validation & legacy migration
    │   │   ├── diff.ts               Change summary diff calculation
    │   │   └── apply.ts              Merge & replace application logic
    │   ├── storage.ts                Canonical StorageKeys & error-reporting wrapper
    │   ├── serialization.ts          isRecord, clampRank, canonicalStringify
    │   ├── closeFlushCoordinator.ts  Priority-ordered pagehide/beforeunload flush
    │   ├── cardDescriptionObserver.ts Shared ResizeObserver pool for CardDescription
    │   ├── catalogTransfers.ts       Cross-grid compendium/powers/oop placement tokens
    │   ├── sectionLayout.ts          Custom section records & header overrides
    │   ├── prereqLogic.ts            Boolean prerequisite parser & evaluator
    │   ├── offlineBundle.ts          Offline HTML self-containment checks & loader
    │   └── zipArchive.ts             Cross-platform ZIP archive writer
    ├── data/                         Immutable catalogs + partitioned PERSISTED_EDITS
    │   ├── cyoaGroups.ts             31 option groups (5 macro chapters)
    │   ├── franchiseOrigins.ts       Franchise origins pool
    │   ├── powersAndSetting.ts       Powers, scenarios, setting modifiers, glossary
    │   ├── sectionsCatalog.ts        Section metadata, difficulties, section entries
    │   └── images/                   Per-card 5:3 images + manifest.json
    └── components/
        ├── sections/                 DifficultySectionPanel, EntrySectionPanel
        ├── compendium/               compendiumStorage, CompendiumModuleBar, CompendiumGroupHeader
        ├── powers/                   powerTypes, PowerDomainHeader, OopSectionsMatrix
        ├── catalog/                  Shared headers, filter bar, folder layout, PowerOptionCard
        ├── forge/                    Custom Forge forms & list subcomponents
        ├── backup/                   EditsBackupModal tabs
        └── …                         SettingsMenu, settingsSchema, UiPreferences, modals, cards
```

## Architecture

- **Single source of state** — `BuildState` (`src/types/cyoa.ts`) holds the
  character name, budget, selection lists, ranks, custom inputs, custom groups,
  custom section entries, `deletedIds`, and `entryOverrides`. Mutations happen
  exclusively through pure engine functions in `src/utils/cyoaEngine.ts`.
- **Override layer** — catalog entries are never mutated; inline edits write
  `EntryOverride` records keyed by entry ID, applied on read by
  `apply*Override` helpers.
- **Derived metrics** — CP totals, tag grants, and requirement violations are
  computed from state on demand, never stored.
- **Rendering** — `App.tsx` switches between `deck`, `forge`, and `summary`
  workspaces (`WorkspaceTab`) and lazy-loads heavy views (`CompendiumView`,
  `PowersView`, `SettingPanel`, `BuildSummaryView`) behind `Suspense`. Styling
  uses Tailwind CSS v4 with `@theme` tokens (`src/index.css`) and self-hosted
  `@fontsource/*` fonts.
- **Path alias** — `@` resolves to the project root (`vite.config.ts`).

The builder runs fully offline; no environment variables or API keys are
required for local use.
