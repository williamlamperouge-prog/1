# Multiverse Codex — Interactive CYOA

An interactive Choice-Point (CP) character builder for choose-your-own-adventure
style builds: a prerequisite engine, difficulty tiers, scenarios, powers,
setting modifiers, entry overrides, and a franchise origins compendium with
all origins, plus a Custom Forge for authoring your own chapters.

## Features

- **Choice-Point economy** — pick a difficulty tier (`DIFFICULTY_OPTIONS`) to set
  your starting CP, drawback multiplier, and scenario multiplier; every origin,
  power, entry, scenario, and setting modifier adjusts the budget via `cpDelta`.
  The running total, tags granted, and warnings come from
  `calculateBuildMetrics` in `src/utils/engine/metrics.ts` (re-exported from
  `src/utils/cyoaEngine.ts`).
- **Prerequisite engine** — options declare `requires: string[]` prerequisites
  and `grantsTags: string[]`; `collectGrantedTokens` and `areRequirementsMet`
  in `src/utils/engine/lookups.ts` (re-exported from
  `src/utils/cyoaEngine.ts`) gate every selection and prune stale selections
  when requirements are lost.
- **Sections** — meta, difficulty, scenario, character, perks, drawbacks,
  powers & origin, powers, skills, items, companions, missions, and setting
  (`SectionId` in `src/types/cyoa.ts`), browsed from a hub.
- **Compendium** — 31 `CyoaGroup`s with tag/category filtering
  (`filterGroups`, `CompendiumFilters`).
- **Franchise origins compendium** — the full franchise pool (`src/data/franchiseOrigins.ts`)
  with a origins pool per franchise; origin selection overrides the CP baseline.
- **Custom Forge** — author custom chapters (options, powers, entries) that are
  stored in the build state as `customGroups`, forge entries directly into any
  CYOA section (Meta, Difficulty, Scenario, Character, Powers Origin, Powers
  across all 15 domains, Skills, Items, Companions, Missions, Setting) as
  `customSectionEntries`, plus inline edits to any catalog
  entry as `entryOverrides` (`CustomForgeView`, `InlineEditField`,
  `updateEntryOverride`/`clearEntryOverride`).
- **Settings menu** — top-left header menu with an Id / Name List, an ID Editor
  (rename custom entry and option IDs; built-in IDs cannot be renamed via
  overrides), text scaling (75–150%), and Show/Hide toggles for the inline card
  editor and prerequisite rows (`SettingsMenu`, `IdRegistryModal`, `UiPreferences`).
- **Build summary & export** — ledger sidebar, summary view, and an export
  sheet that copies a Markdown character sheet (`exportBuildMarkdown`) to the
  clipboard and downloads/imports the full build state as JSON
  (`src/components/ExportSheetModal.tsx`).
- **Persistence** — the build autosaves to `localStorage` under the key
  `multiverse_codex_build_v1` (`src/hooks/useBuildPersistence.ts`) and is
  validated on load. In dev, double-click edits, forged chapters, and forged
  section entries are also written back to the partitioned `PERSISTED_EDITS`
  blocks in `src/data/*.ts` (via the `/__codex-save` middleware in
  `vite.config.ts`) so they survive cache clears, other browsers, and redeploys.

## Documentation

- [Features](docs/features.md) — CP economy, sections, compendium, origins, Custom Forge, export, persistence
- [Engine](docs/engine.md) — selection, prerequisites, pruning, overrides, metrics, tests
- [UI](docs/ui.md) — workspaces, section panels, ledger sidebar, shared primitives
- [Settings menu](docs/setting-section.md) — the Setting & World Modifiers panel
- [Docs index](docs/README.md)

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

Outputs `dist/`. Two custom Vite plugins in `vite.config.ts` run on build:

- `copy-unbundled-src-assets` — copies `src/assets` into `dist/src/assets` so
  root-relative asset URLs still resolve in production.
- `inline-offline-singlefile` — inlines all built JS and CSS into
  `dist/index.html`, producing a single self-contained file that runs offline
  via `file://`.

`npm run preview` serves the built bundle locally.

### Offline Windows executable

```bat
build-exe.bat
```

Runs `scripts/build-win-exe.ps1`, which builds `dist/index.html` when it is
missing or stale (any file under `src/`, `public/`, `index.html`,
`vite.config.ts`, `package.json`, or `scripts/*.ts` newer than the bundle;
running `npm install`/`npm run build` when needed), then compiles a thin
.NET launcher with `csc.exe` into `dist\MultiverseCodex.exe` that opens the
offline bundle in a browser window. Requires .NET Framework 4's C# compiler
(present on stock Windows) and Node.js only if `dist/index.html` is absent.

### Lint and tests

```bash
npm run lint
npm test
```

`npm run lint` is a strict `tsc --noEmit` pass. `npm test` runs both Node's
built-in `node:test` runner (via `tsx`) for engine/data/bundle suites and
Vitest for UI, hook, and regression tests.

## Project structure

```
├── build-exe.bat                 Windows launcher for the offline exe build
├── index.html                    Vite entry; SEO/social metadata
├── metadata.json                 AI Studio applet metadata
├── scripts/
│   └── build-win-exe.ps1         Builds dist/index.html + MultiverseCodex.exe
└── src/
    ├── main.tsx                  React root
    ├── App.tsx                   State orchestration, workspace tabs, localStorage
    ├── types/cyoa.ts             BuildState, option & section types, tags, categories
    ├── utils/
    │   ├── cyoaEngine.ts         Barrel re-export for split src/utils/engine/* modules
    │   ├── engine/               Selection, prerequisites, overrides, metrics, export
    │   └── cyoaEngine.test.ts    Engine unit tests (node:test + tsx)
    ├── data/                     Static catalogs
    │   ├── cyoaGroups.ts         31 option groups (perks, drawbacks, skills, …)
    │   ├── franchiseOrigins.ts   the full franchise pool / all origins
    │   ├── powersAndSetting.ts   Powers, scenarios, setting modifiers, glossary
    │   └── sectionsCatalog.ts    Section metadata, difficulties, section entries
    └── components/               Views & UI (SectionsHub, CompendiumView,
                                  PowersView, FranchiseOriginsView, CustomForgeView,
                                  ScenarioView, SettingView, BuildSummaryView,
                                  BuildLedgerSidebar, ExportSheetModal, …)
```

## Architecture

- **Single source of state** — `BuildState` (`src/types/cyoa.ts`) holds the
  character name, budget, every selection list, option ranks, custom inputs,
  custom groups, and entry overrides. Mutations happen exclusively through
  pure engine functions in `src/utils/cyoaEngine.ts` (e.g. `selectOrigin`,
  `togglePowerSelection`, `setOptionRank`), which return new state and prune
  invalid selections.
- **Override layer** — catalog entries are never mutated; the Custom Forge
  writes `EntryOverride` records keyed by option id, applied on read by
  `apply*Override` helpers, so built-in data can be re-skinned without forking
  the catalogs.
- **Derived metrics** — CP totals, tag grants, and requirement violations are
  computed from state on demand, never stored.
- **Rendering** — `App.tsx` switches between three workspaces (`deck`, `forge`,
  `summary` per `WorkspaceTab`) and section panels; styling is Tailwind CSS v4
  via `@tailwindcss/vite` with `lucide-react` icons.
- **Path alias** — `@` resolves to the project root (`vite.config.ts`).

The builder runs fully offline; no environment variables or API keys are
needed for local use.
