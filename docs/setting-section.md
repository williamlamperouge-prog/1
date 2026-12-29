# Setting & World Modifiers

## Purpose

Documents the **Setting** section of the CYOA deck (`SettingPanel`), where a
build binds itself to a world and applies world-bending modifiers. This is a
CYOA build section—not the header Preferences dialog (see
[Settings Popover](settings-popover.md)).

## Entry Points

- `src/components/SettingView.tsx` — exports `SettingPanel`, mounted lazily by
  `App.tsx` when `activeSection` is `'setting'` (and inside the `ALL` view).
- `src/data/powersAndSetting.ts` — defines `SETTING_CATEGORIES` and
  `SETTING_MODIFIER_OPTIONS`.
- `src/utils/engine/selection/selectionToggles.ts` — exports
  `toggleSettingModifierSelection` (re-exported by `src/utils/cyoaEngine.ts`).
- `src/utils/engine/overrides.ts` — exports `applySettingOverride`,
  `updateEntryOverride`, and `clearEntryOverride`.

## Core Behavior & Rules

### Domains & State

The Setting panel provides 60+ multi-selectable modifiers across **9 domains**:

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
exclusively through `toggleSettingModifierSelection`, which enforces
prerequisites and prunes newly invalid selections. Each modifier's signed
`cpDelta` flows into `calculateBuildMetrics` (`src/utils/engine/metrics.ts`);
positive gains scale with the active difficulty's `drawbackMultiplier`.

### Panel Layout

1. **Module header** — "Setting & World Modifiers" title, domain count, and a
   live `N active selections` counter.
2. **Category navigation** — a full-width `ALL (total)` button plus one button
   per domain showing either `selected/total` or `(total)`.
3. **Modifier cards** — responsive grid of cards (`ReorderableCardGrid`)
   supporting drag-and-drop reordering and Quick-Add custom entries scoped to
   `section: 'setting'`.

### Franchise Universe Toolbar

The `Franchise Universe` domain renders an extra toolbar
(`data-testid="franchise-universe-toolbar"`):

- **Search box** — free-text search across title, universe, tag, description,
  and prerequisites.
- **Selected Worlds (N)** — toggle showing only selected universes.
- **Genre tabs** — `All Worlds` (other genre tabs were removed).
- **Open Franchise Origins link** — jumps to `FranchiseOriginsView` via
  `onOpenCharacterOrigins`, showing the current origin or `Unassigned`.

### Modifier Cards & Inline Editing

Each card (`article[data-testid="setting-card-<id>"]`) displays:

- **Universe label** — `universe`, falling back to title for Franchise Universe
  entries or `Universal` otherwise.
- **Primary tag** — override-editable chip.
- **CP delta** — formatted by `formatCpDelta` (blue for costs, amber for gains).
- **Requirement state** — unmet prerequisites dim the card and block selection
  with the missing tokens reported via `areRequirementsMet`.

Double-click any editable field (`InlineEditField`) to commit an
`EntryOverride` via `onUpdateOverride` → `updateEntryOverride`:

- Universe label (text)
- Primary tag (tag select)
- Title, prerequisites (comma-separated, parsed by `parsePrerequisitesInput`),
  CP delta (`parseCpInput`), and description

Overrides apply on read through `applySettingOverride`. A **Reset Edits**
button calls `onClearOverride` → `clearEntryOverride` to restore built-in
values.

## Invariants

- Built-in setting modifiers are never mutated in place.
- Custom setting entries (`customSectionEntries` with `section: 'setting'`)
  filter strictly by section so entries from other sections cannot leak into
  `SettingPanel`.

## Tests & Verification

- `src/components/SettingsMenu.test.tsx` — verifies `SettingPanel` custom
  entry section filtering and inline editing.
- `src/utils/cyoaEngine.test.ts` — covers `toggleSettingModifierSelection`,
  universe prerequisite token grants, overrides, and metric contributions.
- Run: `npm test`
