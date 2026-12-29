# UI

The UI is React 19 function components styled with Tailwind CSS v4 (via
`@tailwindcss/vite`) and `lucide-react` icons, with an archive/plate
"codex" visual theme (dark navy + gold). State orchestration lives in
`src/hooks/` (`useBuildPersistence`, `useEditsHistory`, `useBuildHandlers`,
`useCatalogSelectors`); view components receive state and callbacks.

## Top-level structure (`src/App.tsx`)

```
App
├── Header                  workspace tabs + Export Sheet button
├── HeroSection             landing hero (deck workspace only)
├── SectionsHub             ALL + 13 section tiles with live counts
├── Section panels          rendered for the active section, or all in 'ALL'
│   ├── Meta panel          (inline character name + budget editing)
│   ├── DifficultySectionPanel
│   ├── ScenarioPanel
│   ├── EntrySectionPanel   character / skills / items / companions / missions / powers-origin
│   ├── Perks/Drawbacks     CompendiumView filtered by polarity
│   ├── PowersView
│   ├── SettingPanel
│   ├── FranchiseOriginsView
│   └── CustomForgeView
├── BuildLedgerSidebar      persistent CP ledger
└── ExportSheetModal        opened from the header
```

## Workspaces

`Header.tsx` defines `WorkspaceTab = 'deck' | 'forge' | 'summary'`:

- **deck** — the section browser (hub + panels + ledger sidebar).
- **forge** — the Custom Forge authoring view, full width.
- **summary** — the final character sheet.

The header also hosts the **Export Sheet** button, which opens
`ExportSheetModal` (Markdown copy, JSON download, JSON import). Navigation is
keyboard/aria friendly (`aria-current`, `aria-pressed`, visible focus rings),
with a compact 3-column nav row on mobile.

## Sections hub

`SectionsHub.tsx` renders a full-width **ALL** tile plus the 13 section tiles
in a responsive grid (the Setting tile spans the full row). Each tile shows a
live selection count derived from `BuildState` (e.g. `character` counts
`selectedCharacterIds` plus the origin). Selecting a tile sets `activeSection`;
the `ALL` view renders every panel stacked.

## Section panels

- `SectionPanelView.tsx` exports `DifficultySectionPanel` (tier cards showing
  starting CP and multipliers) and `EntrySectionPanel` (a generic panel for
  `SECTION_ENTRIES`-driven sections with search and requirement states).
- `CompendiumView.tsx` — the 31-group compendium with search, tag chips, and
  polarity filter; used directly for the perks/drawbacks sections.
- `PowersView.tsx` — powers grouped by the 16 `POWER_CATEGORIES` with
  per-category counts.
- `ScenarioView.tsx` — one-shot scenario picker with timing badges.
- `FranchiseOriginsView.tsx` — the 32-franchise origins compendium with
  SFW/mature toggle.
- `SettingView.tsx` — see [Settings menu](setting-section.md).

## Shared primitives

- `OptionCard.tsx` — the universal selectable card: title, universe, tags, CP
  delta, rating badge, description, rank stepper for `maxRank` options, custom
  text input for `customInputLabel`, lock state with missing prerequisites,
  and a reset-to-default affordance when overridden.
- `InlineEditField.tsx` — click-to-edit text/number/tag-select field used for
  entry overrides; commits via `onUpdateOverride` callbacks.
- `LoreText.tsx` — renders descriptions with `LORE_GLOSSARY` term highlighting.
- `BuildLedgerSidebar.tsx` — sticky ledger: remaining CP, spent/gained,
  perk/drawback counts, active multipliers, granted tags, requirement
  warnings, and the grouped selection list with remove buttons.
- `BuildSummaryView.tsx` — full-page build sheet with sections, metrics, and
  lore glossary.
- `ExportSheetModal.tsx` — modal for Markdown copy, JSON download/import.
- `EditsBackupModal.tsx` — unified Backup v4 export/import with checksum
  verification, diff preview, and IndexedDB safety snapshots.
- `ModalShell.tsx` — accessible dialog wrapper with focus trapping, Escape
  handling (respecting `defaultPrevented`), and ref-counted scroll locking.
- `CardImagesProvider.tsx` — coordinates bundled manifest, dev folder images,
  and IndexedDB fallback storage.

## State flow

All callbacks funnel through `useBuildHandlers` to pure engine functions
(`toggleOptionSelection`, `selectOrigin`, `updateEntryOverride`, …), which
return the next `BuildState`. `useBuildPersistence` persists it to
`localStorage` and (in dev / local checkout EXE sessions) `/__codex-save`,
while `useEditsHistory` manages undo/redo and reconciles selections after
reverting edits.
