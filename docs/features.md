# Features

What the Multiverse Codex does, feature by feature, with the code that
implements each one.

## Choice-Point (CP) economy

Every build runs on a single CP budget:

- A **difficulty tier** (`DIFFICULTY_OPTIONS` in `src/data/sectionsCatalog.ts:77`)
  sets the starting CP, the drawback multiplier, and the scenario multiplier:

  | Tier | Starting CP | Drawback × | Scenario × |
  | --- | --- | --- | --- |
  | Standard | 50 | 1.0 | 1.0 |
  | Casual Odyssey | 100 | 1.0 | 1.0 |
  | High-Stakes Escalation | 25 | 1.5 | 1.5 |
  | Architect Sandbox | 250 | 1.0 | 1.0 |

- Every purchasable entity — origin, scenario, perk/drawback option, power,
  section entry, setting modifier — carries a signed `cpDelta`
  (negative = spend, positive = gain).
- The running total, perk/drawback counts, and remaining CP come from
  `calculateBuildMetrics` (`src/utils/cyoaEngine.ts:1209`). Drawback gains are
  multiplied by the active difficulty's drawback multiplier; scenario gains by
  the scenario multiplier; positive powers-origin entries are exempt from the
  drawback multiplier.

## Prerequisite engine

- Options declare `requires: string[]` — tokens matched against the ids,
  titles, original titles, and `grantsTags` of everything currently selected.
- `collectGrantedTokens` (`src/utils/cyoaEngine.ts:322`) builds the set of
  granted tokens from the origin, compendium options, powers, section entries,
  setting modifiers, and the scenario.
- `areRequirementsMet` (`src/utils/cyoaEngine.ts:412`) gates every selection;
  locked options render with a lock icon and an explanation of what is missing.
- `pruneInvalidSelections` (`src/utils/cyoaEngine.ts:444`) runs to a fixed
  point, removing selections whose requirements are no longer satisfied
  (e.g. after deselecting a dependency).

## Sections

Thirteen browsable sections (`SectionId` in `src/types/cyoa.ts`) reachable
from the hub: meta, difficulty, scenario, character, perks, drawbacks,
powers & origin, powers, skills, items, companions, missions, and setting.
Section titles and subtitles live in `CYOA_SECTIONS`
(`src/data/sectionsCatalog.ts:7`); entries for meta/character/skills/items/
companions/missions/powers-origin live in `SECTION_ENTRIES`
(`src/data/sectionsCatalog.ts:120`).

## Compendium

31 `CyoaGroup`s across five chapters (Mind & Psyche, Form & Species, Wardrobe
& Restraint, Fate & Systems, Drawbacks Meta) in `src/data/cyoaGroups.ts`,
with search, tag filtering, and polarity filtering via `filterGroups`
(`src/utils/cyoaEngine.ts:1312`) and `CompendiumFilters`. Some options support
`maxRank` scaling and free-text `customInputLabel` inputs.

## Franchise origins

32 franchises (`FRANCHISE_ORIGINS` in `src/data/franchiseOrigins.ts`), each
with three SFW and three mature origins (192 total). Selecting an origin
overrides the CP baseline via `selectOrigin`
(`src/utils/cyoaEngine.ts:1148`) and can grant prerequisite tags through
`grantsTags`. Mature origins require the content rating toggle.

## Powers & scenarios

- `POWER_OPTIONS` (`src/data/powersAndSetting.ts:120`) spans 16 power
  categories from Lesser Powers to Fusions & Upgrades.
- `SCENARIO_OPTIONS` (`src/data/powersAndSetting.ts:9`) are one-per-build
  timed insertions (Canon Start, Pre-Canon, Mid-Crisis, Post-Canon) whose CP
  gains scale with the difficulty's scenario multiplier.

## Setting modifiers

`SETTING_MODIFIER_OPTIONS` (`src/data/powersAndSetting.ts:489`) provides 60+
multi-selectable modifiers across 9 domains, including Franchise Universe
entries that tie the build to a specific world. See
[Settings menu](setting-section.md).

## Custom Forge

Author custom content without touching the built-in catalogs:

- **Custom chapters** — create groups (`customGroups` in the build state) and
  add options with cost/gain polarity, tag, rating, and prerequisites
  (`CustomForgeView`). Suggestions for prerequisites are drawn from all
  selected entities; unresolved prerequisite tokens are flagged.
- **Entry overrides** — inline-edit any catalog entry (title, universe, tag,
  prerequisites, description, CP) via `updateEntryOverride`
  (`src/utils/cyoaEngine.ts:867`). Overrides are stored per option id in
  `entryOverrides` and applied on read by the `apply*Override` helpers; the
  original data is never mutated. `clearEntryOverride`
  (`src/utils/cyoaEngine.ts:925`) reverts an entry.

## Build summary, ledger & export

- `BuildLedgerSidebar` — always-visible sidebar with CP total, tags granted,
  requirement warnings, and grouped selections.
- `BuildSummaryView` — full-page summary of the finished build with lore
  glossary (`LORE_GLOSSARY` in `src/data/powersAndSetting.ts:1360`).
- `ExportSheetModal` — copies a Markdown character sheet
  (`exportBuildMarkdown`, `src/utils/cyoaEngine.ts:1550`) to the clipboard,
  downloads the full `BuildState` as JSON, and imports a JSON build back in
  (validated before acceptance).

## Persistence

The build autosaves to `localStorage` under `multiverse_codex_build_v1`
(`src/App.tsx`, `STORAGE_KEY`) on every state change. On load,
`loadInitialState` field-validates the parsed JSON so corrupt or older saves
fall back to defaults instead of crashing.
