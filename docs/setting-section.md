# Settings Menu (Setting & World Modifiers)

The "Settings" area of the app is the **Setting** section of the CYOA deck,
implemented in `src/components/SettingView.tsx` and mounted by `App.tsx` when
`activeSection` is `'setting'` (and inside the `ALL` view). Its data comes
from `SETTING_MODIFIER_OPTIONS` and `SETTING_CATEGORIES`
(`src/data/powersAndSetting.ts:449` and `:489`).

## What it does

The Setting panel lets a build bind itself to a world and then bend that
world: 60+ multi-selectable modifiers across **9 domains**:

- Franchise Universe
- Location
- World & Reality Modifiers
- Biology & Species Modifiers
- Event & History Modifiers
- Powers Modifiers
- Character & Organization
- Social, Cultural & Political Modifiers
- Other Modifiers

Selections are stored in `state.selectedSettingModifierIds` and mutated
exclusively through `toggleSettingModifierSelection`
(`src/utils/cyoaEngine.ts:989`), which enforces prerequisites and prunes
stale selections. Each modifier's signed `cpDelta` flows into
`calculateBuildMetrics` (positive gains are scaled by the difficulty's
drawback multiplier).

## Panel layout

1. **Module header** — "Setting & World Modifiers" title, domain count, and a
   live `N active selections` counter.
2. **Category navigation** — a full-width `ALL (total)` button plus one button
   per domain in a responsive grid. Each button shows either `selected/total`
   (when at least one modifier in that domain is selected) or `(total)`.
3. **Modifier cards** — per selected/filtered domain, a 2-column grid of
   cards (see below).

## Franchise Universe toolbar

The `Franchise Universe` domain gets an extra toolbar
(`data-testid="franchise-universe-toolbar"`):

- **Search box** — free-text search across title, universe, tag, description,
  and prerequisites (e.g. "Worm", "Wheel of Time", "Star Wars", "Naruto",
  "Dune").
- **Selected Worlds (N)** — toggle to show only currently selected universes.
- **Genre tabs** — `All Worlds`, `Sci-Fi`, `Fantasy`, `Superhero`,
  `Anime & Isekai`, `Crossover Rules`, each with live counts; filtering is by
  the modifier's `primaryTag`.
- **Open 32-Franchise Origins link** — jumps to the character-origins
  compendium (`onOpenCharacterOrigins` callback in `App.tsx`); the current
  origin is shown, or `Unassigned`.

Empty results show a "No matching universes" state with the total count, so
filters can be cleared knowingly.

## Modifier cards

Each card (`article[data-testid="setting-card-<id>"][data-selected]`) shows:

- **Universe label** — `universe`, falling back to the title for Franchise
  Universe entries or `Universal` otherwise.
- **Primary tag** — tag chip (override-editable).
- **CP delta** — formatted by `formatCpDelta` (blue for costs, amber for
  gains).
- **Rating badge** — a mature-content marker when `rating === 'mature'`.
- **Requirement state** — unmet prerequisites dim the card
  (`opacity-75`, dark border); selection is blocked with the missing tokens
  reported, via `areRequirementsMet`.

Selected cards switch to the active gold/navy treatment; hovering unselected
cards highlights the gold border.

## Inline editing (entry overrides)

Every editable field on the card is an `InlineEditField` that commits an
`EntryOverride` for that modifier id through `onUpdateOverride` (wired to
`updateEntryOverride` in the engine):

- Universe label (text)
- Primary tag (tag select; options include the setting tags plus `System` and
  `Meta Perk`)
- Title, prerequisites (comma-separated, parsed by `parsePrerequisitesInput`),
  CP delta (`parseCpInput`), and description

Overrides are read back through `applySettingOverride`, so edits re-skin the
catalog without mutating it. A reset control on an overridden card calls
`onClearOverride` → `clearEntryOverride` to restore the built-in values.

## Tests

The engine tests cover setting-modifier toggling, prerequisite gating against
universe tokens, override application/clearing, and metric contributions of
setting modifiers (`npm test`).
