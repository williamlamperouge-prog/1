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

- **Forge into any CYOA section** — besides chapter groups, entries can be
  forged directly into Meta, Difficulty, Scenario, Character, Powers Origin,
  Powers (across all 15 power domains), Skills, Items, Companions, Missions,
  and Setting. Forged entries are stored as `customSectionEntries` in the
  build state, render inside their section panels, integrate with the CP
  ledger, prerequisite engine, and Markdown export, and support edit/delete
  from the Forge. Forged Difficulty entries use their CP value as the
  starting budget; forged Scenario entries are single-select and their gains
  scale with the scenario multiplier.
- **Custom chapters** — create groups (`customGroups` in the build state) and
  add options with cost/gain polarity, tag, rating, and prerequisites
  (`CustomForgeView`). Suggestions for prerequisites are drawn from all
  selected entities; unresolved prerequisite tokens are flagged.
- **Entry overrides** — inline-edit any catalog entry (id, title, universe,
  tag, prerequisites, description, CP) via `updateEntryOverride`
  (`src/utils/cyoaEngine.ts:867`). Overrides are stored per option id in
  `entryOverrides` and applied on read by the `apply*Override` helpers; the
  original data is never mutated. `clearEntryOverride`
  (`src/utils/cyoaEngine.ts:925`) reverts an entry. An `id` override renames
  the effective ID of a built-in entry (old IDs keep resolving as aliases);
  custom entries and custom options can be renamed directly via
  `renameCustomSectionEntry` / `renameCustomOption`.

## Settings menu & ID tools

- **Settings menu** — a gear button at the top-left of the header opens a
  menu (`SettingsMenu`) with:
  - **Id / Name List** — a searchable modal (`IdRegistryModal`) listing every
    entry ID with its display name and source across all catalogs, custom
    chapters, and forged entries. Its **Export List** button downloads a text
    file (`codex-entries.txt`) with every Perk, Drawback, Power, and Item as
    `Title {Universe} {Req: ...}` lines (grouped under section headers).
  - **ID Editor** — the same modal in edit mode: rename any entry ID (built-ins
    via id overrides, custom content via direct rename) with uniqueness checks.
  - **Text Scaling** — a 75–150% slider that scales the root font size.
  - **Show/Hide Editor** — disables the double-click inline editing affordance
    on every card while keeping values readable.
  - **Show/Hide Prerequisites** — hides the prerequisite rows on all cards.
  - **Show/Hide Build Ledger** — shows or hides the build ledger sidebar;
    the main column expands to full width while it is hidden.
  Preferences persist to `localStorage` under `multiverse_codex_ui_prefs_v1`
  via the `UiPreferencesProvider` context.

## Card reordering & quick-add

On the main deck view, card grids (chapters in the compendium, section panels,
and powers domains) support:

- **Drag-and-drop reordering** — grab a card by its handle (top-right, visible
  on hover) and drop it on any other card; the gold insertion line shows where
  it will land. Cards can move across rows, and the visual order persists to
  `localStorage` under `multiverse_codex_card_order_v1` keyed per grid
  (`ReorderableCardGrid` + `src/utils/cardOrder.ts`).
- **Quick-Add Ghost Cards** — hovering between two cards reveals a subtle
  **+** button; clicking it opens a small form (`QuickAddChoiceModal`) that
  inserts a new custom choice (title, universe, CP, requirements, description)
  right at that spot, stored as a custom entry and pinned to that position.

## Meta Perks (Drawbacks Meta)

`group-31` in `src/data/cyoaGroups.ts` includes:

- **Item Fusion** (Universal) — Objects of Power of the same type fuse into a
  combined OoP that inherits the attributes, strengths, and abilities of its
  constituents.
- **Hybrid** (Universal, Cost 6) — become a hybrid of two Races; grants the
  `Hybrid` prerequisite tag.
- **Trybrid Wait More** (Universal, Cost 6, requires Hybrid) — repeatable
  (`maxRank`) perk that adds one more selectable Race per rank.

## Build summary, ledger & export

- `BuildLedgerSidebar` — sidebar with CP total, tags granted,
  requirement warnings, and grouped selections (hide/show via the Settings
  menu's Build Ledger toggle).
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

Editable codex state — double-click edits (`entryOverrides`), forged custom
chapters (`customGroups`), forged section entries (`customSectionEntries`), and
quick-added choices — lives in the source data files. While `npm run dev` is
running, a debounced effect in `App.tsx` POSTs those three slices to the
dev-server middleware `persist-codex-edits` (`/__codex-save` in
`vite.config.ts`), which sanitizes the payload, partitions the overrides by
which `src/data/*.ts` file defines each entry id, and rewrites each file's
managed `PERSISTED_EDITS` block (skipped when unchanged). On load,
`PERSISTED_EDITS` from all five data files seeds `DEFAULT_STATE` for any slice
that is absent from `localStorage`, so edits survive cache clears, other
browsers, and redeploys once the blocks are committed. Because both saves are
debounced, the app also flushes on `pagehide`/`beforeunload`: localStorage is
written synchronously and the endpoint save is re-sent as a beacon (keepalive
fetch fallback), so edits made right before closing the window survive.

The offline exe (`build-exe.bat`) can do the same: when
`MultiverseCodex.exe` runs from inside a checkout (its launcher walks up from
the exe looking for `src/data/cyoaGroups.ts`), its loopback-only server
(`http://localhost:48213`, falling back to 48214/48215) handles
`POST /__codex-save` by sanitizing the payload, partitioning the overrides the
same way, and rewriting each file's `PERSISTED_EDITS` block directly — no
Node needed, the launcher reimplements the write-back in C#. If no
`src/data` folder is found, the POST is refused and `localStorage` keeps the
edits. For one-time migration, the launcher still serves a read-only
`GET /codex-edits.json` for sidecar files written by older exe builds into
`%LocalAppData%\MultiverseCodex`; the app merges that file into the build on
startup (`mergeLegacySidecarEdits` in `src/App.tsx`; local data wins per key)
but never writes the sidecar again. The launcher never falls back to
`file://`: the app is always served over loopback HTTP, so any default browser
(Firefox, Chrome, Edge, …) gets the save endpoint. Since the browser runs as a
separate process, the launcher stays alive on a 2s app heartbeat
(`GET /__codex-ping`) and exits when the app sends a `POST /__codex-shutdown`
beacon at close (with a quiet-period timeout as a backstop). Deployed static
builds have no such endpoint; `localStorage` stays the only persistence layer
there.
