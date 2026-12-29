# UI

## Purpose

Architecture of the React 19 + Tailwind CSS v4 + `lucide-react` UI layer,
including lazy-loaded views, modular subcomponent directories, and shared
primitives.

## Entry Points

- `src/App.tsx` — top-level layout, workspace tabs, hoisted section constants,
  memoized `openSectionSet`, and `React.lazy` + `Suspense` loading for
  `CompendiumView`, `PowersView`, `SettingPanel`, and `BuildSummaryView`.
- `src/hooks/useBuildHandlers.ts` — memoized lookup `Map`s, `useCallback`
  `getTitleById`, unified cascade-removal notice helper, and pure-engine wiring.
- `src/components/UiPreferences.tsx` — split preference contexts (`Layout`,
  `CardDisplay`, `EditingLock`, `QuickAddField`, `CardUi`, plus `useCanEdit`)
  and cross-tab `storage` event sync.
- `src/index.css` — self-hosted `@fontsource/*` imports and Tailwind v4
  `@theme` palette tokens (see [Fonts & Theming](fonts-and-theming.md)).

## Top-Level Structure (`src/App.tsx`)

```text
App (wrapped in ErrorBoundary + UiPreferencesProvider + CardImagesProvider)
├── Header                  SettingsMenu popover, workspace tabs, Undo/Redo, Edits Backup, Export Sheet
├── HeroSection             landing banner (deck workspace; live franchiseCount)
├── SectionsHub             ALL + 13 section tiles with live selection counts
├── Section panels          active section, or all stacked in 'ALL'
│   ├── Meta panel          character name + budget editing
│   ├── DifficultySectionPanel (src/components/sections/)
│   ├── ScenarioPanel
│   ├── EntrySectionPanel   (src/components/sections/)
│   ├── CompendiumView      (lazy; src/components/compendium/*)
│   ├── PowersView          (lazy; src/components/powers/*)
│   ├── SettingPanel        (lazy; src/components/SettingView.tsx)
│   ├── FranchiseOriginsView
│   └── CustomForgeView     (src/components/forge/*)
├── BuildLedgerSidebar      memoized index lookups; toggleable via Show Build Ledger
├── ExportSheetModal        Markdown copy, JSON download/import
├── EditsBackupModal        Backup v4 export/import + snapshots (src/components/backup/)
└── IdRegistryModal         Id / Name List + ID Editor
```

## Workspaces

`Header.tsx` defines `WorkspaceTab = 'deck' | 'forge' | 'summary'`:

- **deck** — section browser (hub + panels + optional ledger sidebar).
- **forge** — full-width Custom Forge authoring view.
- **summary** — full-page character sheet and `LORE_GLOSSARY`.

## Section Panels & Submodules

- `src/components/SectionPanelView.tsx` — barrel re-exporting
  `src/components/sections/DifficultySectionPanel.tsx` and
  `src/components/sections/EntrySectionPanel.tsx`, both using narrow
  `useCanEdit('card')` and `useCardDisplayPreferences()` hooks.
- `src/components/CompendiumView.tsx` — orchestrates filtering, cross-grid
  drops, and lazy chapter rendering, delegating helpers/UI to
  `src/components/compendium/` (`compendiumStorage.ts`, `CompendiumModuleBar.tsx`,
  `CompendiumGroupHeader.tsx`).
- `src/components/PowersView.tsx` — orchestrates power domains, OOP matrix, and
  cross-grid drops, delegating helpers/UI to `src/components/powers/`
  (`powerTypes.ts`, `PowerDomainHeader.tsx`, `OopSectionsMatrix.tsx`).
- `src/components/ScenarioView.tsx` — single-select scenario picker.
- `src/components/FranchiseOriginsView.tsx` — franchise origins compendium with
  narrow `useCanEdit('card')` + `useCardDisplayPreferences()` hooks.
- `src/components/SettingView.tsx` — see [Setting & World Modifiers](setting-section.md).

## Shared Primitives

- `OptionCard.tsx` — universal selectable card: title, universe, memoized
  secondary tags, CP delta, description, rank stepper (`maxRank`), custom note
  input (`customInputLabel`), lock state, unlocked badge gating, and Reset Edits.
- `InlineEditField.tsx` — **double-click** inline editor for text, textarea,
  and tag-select fields, gated by `useCanEdit(editScope)` (`'card'`, `'chapter'`,
  or `'section'`).
- `CardDescription.tsx` — 4-line clamping with Read More / Show Less, reading
  `useCardDisplayPreferences()` and sharing one singleton `ResizeObserver` pool
  (`src/utils/cardDescriptionObserver.ts`).
- `ReorderableCardGrid.tsx` — wraps grids in CSS `@container` queries so 2–5
  column layouts respond to actual pane width (especially with the Build Ledger
  open); supports drag handles, multi-select checkboxes, cross-grid drops, and
  Quick-Add ghost cards.
- `SettingsMenu.tsx` — header `role="dialog"` popover driven by
  `settingsSchema.ts` (see [Settings Popover](settings-popover.md)).
- `LoreText.tsx` — renders Markdown subset with `LORE_GLOSSARY` term tooltips.
- `BuildLedgerSidebar.tsx` — memoized `optionIndex`/`powerIndex`/`settingIndex`/
  `entryIndex` maps for live CP totals, multipliers, tags, warnings, and removals.
- `BuildSummaryView.tsx` — full-page sheet and glossary (lazy-loaded).
- `ModalShell.tsx` — accessible dialog wrapper with focus trap, Escape handling
  (respecting `defaultPrevented`), and ref-counted scroll lock.
- `CardImagesProvider.tsx` — coordinates bundled manifest, dev folder images,
  and IndexedDB fallback.

## Invariants

- High-frequency card primitives subscribe to narrow preference hooks rather
  than the full `UiPreferences` facade to prevent broad re-renders.
- No content rating badges or SFW/mature toggles exist anywhere in the UI.
- Secondary views remain lazy-loaded behind `Suspense` (note: offline single-file
  production builds disable code splitting in `vite.config.ts`).

## Tests & Verification

- `src/components/SettingsMenu.test.tsx`, `CardDescription.test.tsx`,
  `CardImageSlot.test.tsx`, `ReorderableCardGrid.test.tsx`,
  `SectionsHub.test.tsx`, `BuildSummaryView.test.tsx`, `LoreText.test.tsx`,
  `InlineEditField.test.tsx`, `ErrorBoundary.test.tsx`, `App.quickadd.test.tsx`.
- Run: `npm test`
