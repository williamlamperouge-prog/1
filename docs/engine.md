# Engine

`src/utils/cyoaEngine.ts` re-exports the pure engine split across
`src/utils/engine/` (`lookups.ts`, `overrides.ts`, `selection.ts`, `metrics.ts`,
`filters.ts`, `formatting.ts`, and `export.ts`). Every exported function takes
a `BuildState` (plus catalog data) and returns a new `BuildState` — no React,
no DOM, no I/O. This makes the whole ruleset unit-testable
(`src/utils/cyoaEngine.test.ts`, run with `npm test` via `tsx --test`, plus
Vitest suites such as `src/utils/auditPlanFixes.test.ts`).

## Core data

The state shape is `BuildState` (`src/types/cyoa.ts`): character name,
starting budget, one id each for difficulty / origin / powers-origin /
scenario, selection id arrays per section, per-option ranks, custom inputs,
`customGroups` (authored content), and `entryOverrides` (inline edits).
Catalogs come from `src/data/` and are treated as immutable.

## Lookup & override layer

- `buildOptionIndex` / `buildPowerIndex` / `buildSettingIndex` /
  `buildSectionEntryIndex` — id → option `Map`s used by every consumer.
- `applyOriginOverride`, `applyDifficultyOverride`, `applyOptionOverride`,
  `applyPowerOverride`, `applySectionEntryOverride`, `applySettingOverride`,
  `applyScenarioOverride` — read-time overlay of `EntryOverride` records
  onto catalog entries. Each option type also keeps an `originalTitle` so
  title-based prerequisites survive title renames through overrides.
- `findOriginById`, `findScenarioById`, `findDifficultyById`,
  `findSectionEntryById` — override-aware lookups.
- `updateEntryOverride` / `clearEntryOverride` — write/delete override
  records (empty overrides are removed).

## Prerequisite tokens

- `normalizeToken` — case/space-insensitive token matching.
- `collectGrantedTokens` — union of ids, titles, original titles, `grantsTags`
  of: the active origin, all selected compendium options, powers, section
  entries, setting modifiers (plus their `universe`), and the scenario.
- `areRequirementsMet` — evaluates boolean and literal prerequisite expressions
  against the granted token set (with tombstones applied to both built-in and
  custom catalogs). Returns `{ met, missing, forbidden?, summary? }`.
  `evaluatePrerequisiteList` in `src/utils/prereqLogic.ts` also enforces a
  recursion depth cap, flattens nested `OR` branches, and reports `parseErrors`
  whenever malformed syntax falls back to literal matching.

## Mutations

| Function | Behavior |
| --- | --- |
| `toggleOptionSelection` | Deselects, or selects after a requirement check (returns `blockedReason` when locked). Deselecting cascades through `pruneInvalidSelections` and reports `cascadedIds`. |
| `togglePowerSelection` | Same pattern for powers. |
| `toggleSectionEntry` | Same pattern for section entries (meta, character, skills, items, companions, missions, powers-origin). |
| `toggleSettingModifierSelection` | Same pattern for setting modifiers. |
| `selectOrigin` / `selectPowersOrigin` | Single-select with requirement validation and pruning of newly-invalid selections. |
| `selectDifficulty` | Swaps the tier, adjusts the budget, and prunes stale selections. |
| `selectScenario` | Single-select with validation. |
| `setOptionRank` | Sets rank for `maxRank` options (validated against the option's max). |
| `pruneInvalidSelections` | Fixed-point loop removing options, powers, setting modifiers, and the scenario whose requirements are no longer met; also drops orphan ranks. |
| `pruneOrphanedStateKeys` | Removes ranks/custom inputs pointing at non-existent (e.g. deleted custom) options; called after Custom Forge edits via `pruneAfterCustomChange`. |
| `updateCustomGroupOption` / `deleteCustomGroupOption` / `removeCustomGroup` | Author/edit/delete custom chapters and their options. |

## Derived values

- `calculateBuildMetrics` — derives `BuildMetrics` from state on demand:
  starting budget, multipliers, origin/scenario deltas, spent/gained/remaining
  CP, and perk/drawback counts. Multiplier rules: difficulty's
  `drawbackMultiplier` scales positive `cpDelta` from options, powers, setting
  modifiers, and non-powers-origin entries; `scenarioMultiplier` scales
  positive scenario deltas only. Nothing is stored — the sidebar, summary,
  hub counters, and export all recompute.
- `filterGroups` — search + tag + polarity + lock filtering for the Compendium,
  driven by `CompendiumFilters`. Neutral `0 CP` entries are included under
  `polarityFilter: 'perks'` so they remain visible in polarity-filtered views,
  and search matches include `opt.id` and `opt.originalTitle`.
- `formatCpDelta` — `+10` / `−10` / `0 CP` display formatting (normalizing `-0`).
- `exportBuildMarkdown` — serializes the build into a Markdown character
  sheet grouped by section, reusing `calculateBuildMetrics` indexes and
  sanitizing single-line titles and custom inputs.

## Tests

`src/utils/cyoaEngine.test.ts` (Node's built-in `node:test` runner via
`tsx --test`) covers: prerequisite checks and token grants, toggle semantics
including cascade pruning, override application and clearing, metrics math
under multipliers, Custom Forge editing, and data-catalog invariants.
Run with `npm test`; type-check with `npm run lint` (`tsc --noEmit`).
