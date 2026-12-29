# Features

## Purpose

End-to-end overview of what the Multiverse Codex does, mapped directly to its
implementing modules and exported symbols (no fragile line-number citations).

## Choice-Point (CP) Economy

Every build runs on a single CP budget:

- A **difficulty tier** (`DIFFICULTY_OPTIONS` in `src/data/sectionsCatalog.ts`)
  sets the starting CP, drawback multiplier, and scenario multiplier:

  | Tier | Starting CP | Drawback × | Scenario × |
  | --- | --- | --- | --- |
  | Standard | 50 | 1.0 | 1.0 |
  | Casual Odyssey | 100 | 1.0 | 1.0 |
  | High-Stakes Escalation | 25 | 1.5 | 1.5 |
  | Architect Sandbox | 250 | 1.0 | 1.0 |

- Every selectable entity—origin, scenario, perk/drawback option, power,
  section entry, setting modifier—carries a signed `cpDelta` (negative = spend,
  positive = gain).
- `calculateBuildMetrics` (`src/utils/engine/metrics.ts`) computes totals,
  perk/drawback counts, and remaining CP on demand. `drawbackMultiplier` scales
  positive gains from options, powers, setting modifiers, and non-powers-origin
  entries; `scenarioMultiplier` scales positive scenario gains only.

## Prerequisite Engine

- Options declare `requires: string[]` boolean/literal expressions (see the
  grammar in [Engine](engine.md#prerequisite-token-collection--grammar)).
- `collectGrantedTokens` (`src/utils/engine/lookups.ts`) builds the granted
  token set from the active origin(s), selected options, powers, section
  entries, setting modifiers, and scenario (matching `id`, `title`,
  `originalTitle`, and `grantsTags`).
- `areRequirementsMet` (`src/utils/engine/lookups.ts`) gates every selection;
  locked cards display missing/forbidden requirements and optionally an
  `(Unlocked)` badge when `Show Unlocked Prerequisite Badge` is enabled.
- `pruneInvalidSelections` (`src/utils/engine/selection/selectionPruning.ts`)
  runs to a fixed point after deselections and overrides.

## Sections

Thirteen browsable sections (`SectionId` in `src/types/cyoa.ts`) reachable
from `SectionsHub`: `meta`, `difficulty`, `scenario`, `character`, `perks`,
`drawbacks`, `powers-origin`, `powers`, `skills`, `items`, `companions`,
`missions`, and `setting`. Metadata lives in `CYOA_SECTIONS` and built-in
entries in `SECTION_ENTRIES` (`src/data/sectionsCatalog.ts`).

## Compendium

31 `CyoaGroup`s across five macro chapters (*Mind & Psyche*, *Form & Species*,
*Wardrobe & Restraint*, *Fate & Systems*, *Drawbacks Meta*) in
`src/data/cyoaGroups.ts`, filtered off the main thread when a Web Worker is
available (`useWorkerFilterGroups` + `filterGroups` in
`src/utils/engine/filters.ts`). Supports List and collapsible Folders layouts,
`maxRank` scaling, free-text `customInputLabel` notes, and cross-grid card
transfers into Powers / Objects of Power (see
[Catalog Layout & Transfers](catalog-layout.md)).

## Franchise Origins

`FRANCHISE_ORIGINS` (`src/data/franchiseOrigins.ts`) provides the franchise
origins compendium. Selecting an origin overrides the CP baseline via
`selectOrigin` (`src/utils/engine/selection/selectionToggles.ts`), supports
multi-origin slots when unlocked, and can grant prerequisite tags through
`grantsTags`.

## Powers & Scenarios

- `POWER_OPTIONS` (`src/data/powersAndSetting.ts`) spans the `POWER_CATEGORIES`
  domains including **Objects of Power** (sub-grouped via
  `OBJECTS_OF_POWER_SECTIONS` and `classifyObjectOfPowerSection`).
- `SCENARIO_OPTIONS` (`src/data/powersAndSetting.ts`) are single-select timed
  insertions whose positive CP gains scale with `scenarioMultiplier`.

## Setting & World Modifiers

`SETTING_MODIFIER_OPTIONS` (`src/data/powersAndSetting.ts`) provides 60+
multi-selectable modifiers across 9 domains, including Franchise Universe
entries that tie the build to a world. See
[Setting & World Modifiers](setting-section.md).

## Custom Forge & Inline Overrides

- **Forge into any CYOA section** — create `customSectionEntries` directly
  inside Meta, Difficulty, Scenario, Character, Powers Origin, Powers, Skills,
  Items, Companions, Missions, or Setting. Forged entries integrate with the CP
  ledger, prerequisite engine, backups, and Markdown export.
- **Custom chapters** — create `customGroups` and add custom options with
  cost/gain CP, tags, and prerequisites (`CustomForgeView`).
- **Entry overrides** — double-click inline fields (`InlineEditField`) to edit
  title, universe, tag, prerequisites, CP, rank labels (`maxRank`/`rankLabels`),
  or description via `updateEntryOverride` (`src/utils/engine/overrides.ts`).
  Built-in data files are never mutated; `clearEntryOverride` reverts an entry.
- **ID Registry & renaming** — `IdRegistryModal` lists every entry ID and
  exports `codex-entries.txt` (`Title {Universe} {Req: ...}`). Built-in codex
  IDs are **fixed** and cannot be renamed (`IdRegistryModal` enforces this
  because overrides are keyed by original ID). Custom option and custom section
  entry IDs *can* be renamed via `renameCustomOption` and
  `renameCustomSectionEntry` (`src/utils/engine/selection/selectionRenames.ts`),
  which validate safe keys and collisions, migrate `optionRanks`, and rewrite
  matching prerequisite expressions.

## Settings Popover

The top-left header gear button (`SettingsMenu.tsx`) opens a searchable
`role="dialog"` popover driven declaratively by `SETTINGS_SCHEMA`
(`src/components/settingsSchema.ts`). It includes:

- **Registry Tools** — **Id / Name List** and **ID Editor**.
- **Text Scaling** — 75–150% slider plus `85%`, `100%`, `115%`, `125%` preset
  chips (applied before paint by an inline script in `index.html` and kept in
  sync via `useLayoutEffect`).
- **Grid Columns** — `Auto`, `2`, `3`, `4`, `5` (container-query responsive).
- **Display & Layout** — `Show Hero Banner` (positive copy; migrates legacy
  `hideHeroBanner`), `Show Build Ledger`.
- **Cards & Prerequisites** — `Show Card Images`, `Show Overflow`,
  `Show Prerequisites`, `Show Unlocked Prerequisite Badge`.
- **Quick-Add Choice** — `Quick-Add Ghost Cards`, plus field toggles for
  `Tag / Category`, `Player Note Label`, and `Grants Tags`.
- **Editing & Interaction** — `Drag-and-Drop Card Reordering`, `Show Editor`.
- **Inline Editing Locks** — independent `Lock Card Editing`,
  `Lock Chapter Editing`, and `Lock Section Editing` toggles (dimmed when
  `Show Editor` is off) with a `Lock All / Unlock All` action and amber lock
  indicator on the trigger button.
- **Footer actions** — modified setting dots/count, `Reset Defaults`, `Done`.

See [Settings Popover](settings-popover.md) for architecture details.

## Card Reordering, Quick-Add & Imagery

- **Drag-and-drop & multi-move** — hover handle reorders cards within a grid or
  transfers them across Compendium, Powers, and Objects of Power grids;
  checkboxes enable multi-select moves (`ReorderableCardGrid`,
  `src/utils/cardOrder.ts`, `src/utils/catalogTransfers.ts`).
- **Quick-Add Ghost Cards** — hover between cards and click **+** to insert a
  custom choice in place (`QuickAddChoiceModal`).
- **Card Images** — locked 5:3 image slots with crop/zoom/focal-point editing,
  dev-folder write-back, bundled manifest, and IndexedDB fallback (see
  [Card Images](card-images.md)).

## Summary, Backup & Export

- `BuildLedgerSidebar` — sticky sidebar with CP total, granted tags, warnings,
  and grouped selections.
- `BuildSummaryView` — full-page build sheet with `LORE_GLOSSARY`.
- `ExportSheetModal` — copies Markdown (`exportBuildMarkdown` in
  `src/utils/engine/export.ts`) and downloads/imports build JSON.
- `EditsBackupModal` — unified Backup v4 export/import with SHA-256 checksum,
  diff preview, IndexedDB safety snapshots, and offline single-file HTML export
  (see [Backup & Export](backup-and-export.md)).

## Persistence Overview

Browser state saves via `src/hooks/useBuildPersistence.ts` and
`src/hooks/persistence/persistenceState.ts` (`loadInitialState`,
`PERSISTED_SCHEMA_VERSION = 3`). In dev (and EXE launches from a checkout),
`vite-plugins/codexDevMiddleware.ts` handles `/__codex-save`,
`/__codex-images`, and `/__offline-bundle.html`. Full architecture and key
reference: [Persistence](persistence.md).

## Invariants

- All catalog edits are non-destructive overlays; built-in IDs are immutable.
- Removed content ratings (SFW/Mature/NSFW) are absent from both types and UI.

## Tests & Verification

Run `npm test` (engine, schema, backup, offline bundle, and UI tests) and
`npm run test:coverage`. See [Testing](testing.md).
