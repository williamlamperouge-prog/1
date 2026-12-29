# Engine

## Purpose

`src/utils/cyoaEngine.ts` re-exports the pure, DOM-free CYOA rules engine. Every
exported function takes a `BuildState` plus catalog data and returns a new
state or derived result—no React, no DOM, and no I/O.

## Entry Points

| Module | Responsibilities |
| --- | --- |
| `src/utils/cyoaEngine.ts` | Barrel re-export for all engine modules below |
| `src/utils/engine/lookups.ts` | Index builders (`buildOptionIndex`, `buildPowerIndex`, `buildSettingIndex`, `buildSectionEntryIndex`), `collectGrantedTokens`, `areRequirementsMet`, `combineGroups`, override-aware `find*ById` |
| `src/utils/engine/overrides.ts` | Read-time `apply*Override` helpers plus `updateEntryOverride` and `clearEntryOverride` |
| `src/utils/engine/metrics.ts` | `calculateBuildMetrics` |
| `src/utils/engine/filters.ts` | `filterGroups` for search, tag, polarity, chapter, and lock filtering |
| `src/utils/engine/formatting.ts` | `formatCpDelta`, `normalizeToken`, `MAX_EDITABLE_RANK`, input parsers |
| `src/utils/engine/export.ts` | `exportBuildMarkdown` |
| `src/utils/engine/selection/selectionToggles.ts` | `toggleOptionSelection`, `togglePowerSelection`, `toggleSectionEntry`, `toggleSettingModifierSelection`, `selectOrigin`, `selectPowersOrigin`, `selectDifficulty`, `selectScenario`, `setOptionRank` |
| `src/utils/engine/selection/selectionPruning.ts` | `pruneInvalidSelections`, `pruneOrphanedStateKeys`, `pruneOrphanedStateKeysWithReport`, `PruneReport`, `applyPrunedEntryIds`, `pruneAfterCustomChange` |
| `src/utils/engine/selection/selectionCustomCrud.ts` | `toggleCustomSectionEntry`, add/update/delete custom groups, options, and section entries |
| `src/utils/engine/selection/selectionMoves.ts` | Moving custom options/powers between compendium groups and power categories |
| `src/utils/engine/selection/selectionRenames.ts` | `renameCustomOption`, `renameCustomSectionEntry` (safe-key checks, collision checks, `optionRanks` migration, prerequisite rewriting) |
| `src/utils/prereqLogic.ts` | Boolean prerequisite tokenizer, parser, AST evaluator, and `formatRequirementFailure` |
| `src/utils/serialization.ts` | Shared `MAX_RANK_VALUE`, `isRecord`, `clampRank`, and cycle-safe `canonicalStringify` |

## Core Rules & Invariants

### Lookup & Override Layer

- `apply*Override` helpers overlay `EntryOverride` records onto immutable
  catalog entries at read time. Each option preserves `originalTitle` so
  title-based prerequisites continue resolving after a title rename.
- `EntryOverride` does not carry an inner `id` field; the map key is the entry
  ID. Built-in codex IDs are fixed and cannot be renamed.

### Prerequisite Token Collection & Grammar

`collectGrantedTokens` builds the normalized token set (lowercase, trimmed,
collapsed whitespace via `normalizeToken`) from the union of:

- Active primary and extra franchise origins
- Selected compendium options, powers, section entries, setting modifiers
  (plus each modifier's `universe`), and scenario
- For every granted item: its `id`, resolved `title`, `originalTitle`, and all
  entries in `grantsTags`

`src/utils/prereqLogic.ts` parses each entry's `requires: string[]` using this
grammar (precedence: `NOT` > `AND` > `OR`):

```ebnf
Expr     := OrExpr
OrExpr   := AndExpr ( ("OR" | "|" | "||") AndExpr )*
AndExpr  := UnaryExpr ( ("AND" | "&" | "&&" | ",") UnaryExpr )*
UnaryExpr:= ("NOT" | "!") UnaryExpr | Primary
Primary  := "(" Expr ")" | Term
```

| Input Example | Meaning |
| --- | --- |
| `["Alpha", "Beta"]` | Implicit `AND`: requires both `Alpha` and `Beta` |
| `"Alpha, Beta"` | Comma behaves as implicit `AND` |
| `"Fire and Ice"` | Lowercase `and` stays part of a single term |
| `"A OR B"` / `"A \| B"` / `"A \|\| B"` | Either `A` or `B` satisfies the requirement |
| `"A AND NOT B"` / `"A & !B"` | Requires `A` and forbids `B` |
| `"(A OR B) AND C"` | Grouping overrides default precedence |
| `"Law&Order"` | Intraword `&` between word characters stays literal |

Key parser invariants:

- **Recursion depth cap**: `MAX_PREREQ_DEPTH = 32` prevents runaway nesting.
- **Parse cache**: memoizes up to `2000` expressions shorter than `512` chars.
- **Fallback & `parseErrors`**: malformed expressions (unbalanced parentheses,
  missing operands, depth overflow) fall back to literal matching and record
  the offending string in `PrereqEvaluationResult.parseErrors`.

### Mutations & Pruning

- Toggling or changing a selection validates requirements first and returns
  `{ nextState, blockedReason?, cascadedIds }`.
- Deselecting cascades through `pruneInvalidSelections` to a fixed point so
  no dependent selection remains active with unmet prerequisites.
- Deleting or modifying custom entries calls `pruneAfterCustomChange` /
  `pruneOrphanedStateKeysWithReport` to drop orphaned ranks, inputs, and
  overrides while preserving `scenarioIndex` and tombstoned `deletedIds`.

### Derived Metrics, Filtering & Export

- `calculateBuildMetrics` computes starting budget, multipliers, origin and
  scenario deltas, spent/gained/remaining CP, and perk/drawback counts on
  demand. `drawbackMultiplier` scales positive `cpDelta` from options, powers,
  setting modifiers, and non-powers-origin entries; `scenarioMultiplier` scales
  positive scenario deltas only.
- `filterGroups` handles search (matching `id` and `originalTitle`), tag,
  chapter, polarity, and lock-state filtering. Neutral `0 CP` entries appear
  under `polarityFilter: 'perks'`.
- `formatCpDelta` formats `+10` / `−10` / `0 CP` and normalizes `-0`.
- `exportBuildMarkdown` reuses `calculateBuildMetrics` indexes and sanitizes
  single-line titles and custom inputs.

## Tests & Verification

- `src/utils/cyoaEngine.test.ts` (run via `tsx --test`) tests prerequisites,
  toggles, cascade pruning, overrides, multiplier math, Custom Forge merging,
  and catalog invariants.
- `src/utils/prereqLogic.test.ts`, `src/utils/selectionFixes.test.ts`, and
  `src/utils/auditPlanFixes.test.ts` (Vitest) test boolean parsing, edge
  cases, renaming, and regressions.
- Commands: `npm test`, `npm run lint` (Biome), `npm run typecheck`
  (`tsc --noEmit`), `npm run test:coverage` (v8 coverage).
