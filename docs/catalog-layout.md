# Catalog Layout & Cross-Grid Transfers

## Purpose

Documents how cards move across Compendium chapters, Powers domains, and
Objects of Power sub-sections without losing user state, and how custom section
headers and layouts persist and reconcile.

## Entry Points

- `src/utils/catalogTransfers.ts` — unified placement tokens (`CATALOG_DRAG_SCOPE`),
  container persistence, move counters, and reset helpers.
- `src/utils/cardOrder.ts` — per-grid ordering (`multiverse_codex_card_order_v1`)
  and container maps (`multiverse_codex_card_containers_v1`).
- `src/utils/sectionLayout.ts` — custom section CRUD (`powers`, `oop`,
  `difficulty`), `reconcileCustomSections`, override key builders, and header
  resolution (`resolveSectionHeader`).
- `src/components/ReorderableCardGrid.tsx` — drag handles, multi-select move
  toolbar, cross-grid drop callbacks, and Quick-Add ghost cards.
- `src/components/compendium/compendiumStorage.ts` — List/Folders layout and
  chapter/folder open-state persistence.

## Unified Placement Tokens

`catalogTransfers.ts` maps every card container into one namespace:

| Surface | Token Format | Helper |
| --- | --- | --- |
| Compendium chapter | `compendium:<groupId>` | `formatCompendiumToken(groupId)` |
| Powers domain | `powers:<categoryId>` | `formatPowerToken(categoryId)` |
| Objects of Power sub-section | `oop:<sectionId>` | `formatOopToken(sectionId)` |

`parseCatalogToken` parses tokens back into `{ surface, containerId }`.
`loadCatalogContainers` transparently merges legacy per-view container maps
(`compendium`, `powers`, `oop`) with the unified `catalog` scope so older moves
continue working.

## Built-In vs. Custom Card Moves

- **Built-in entries** — moved by writing `entryId -> targetToken` into
  `multiverse_codex_card_containers_v1`. Because the entry's ID never changes,
  its selection state, CP delta, `EntryOverride`, prerequisites, custom note,
  and 5:3 image all stay intact. Users can click **Reset Moves (N)** in the
  Compendium or Powers header to clear transfers for that side via
  `clearCatalogMovesForSide`.
- **Custom options & custom power entries** — mutated directly in
  `BuildState` through `src/utils/engine/selection/selectionMoves.ts`
  (`onMoveCustomOptionsToGroup`, `onMoveCustomOptionsToPowers`,
  `onMoveCustomPowersToCompendium`, `onMoveCustomPowersToCategory`).
- **Ordering** — `removeCardIdsFromOrder` removes moved IDs from the source
  grid order and `insertCardIdsAt` pins them at the drop index in the target
  grid.

## Custom Section Creation & Reconciliation

`src/utils/sectionLayout.ts` manages user-inserted sections across three
scopes: `'powers'`, `'oop'`, and `'difficulty'`.

- Custom section definitions persist under
  `multiverse_codex_custom_sections_v1` (`loadCustomSections`,
  `addCustomSection`, `removeCustomSection`).
- `reconcileCustomSections` recovers custom section headers whenever
  `entryOverrides` or `customSectionEntries` still reference a section ID even
  if `localStorage` was cleared—ensuring rebuilt/shared data restores custom
  sections automatically.
- `resolveSectionHeader` resolves section eyebrow, title, and subtitle from
  `entryOverrides` using `sectionOverrideKey`, `powerCategoryOverrideKey`,
  `oopSectionOverrideKey`, `groupOverrideKey`, `chapterOverrideKey`, and
  `compendiumModuleOverrideKey`.

## Invariants

- Cross-grid moves never rewrite built-in IDs or delete overrides/images.
- Tombstoned IDs (`deletedIds`) are excluded during `reconcileCustomSections`
  so removed custom sections do not reappear on reload.
- `ReorderableCardGrid` wraps grids in CSS `@container` so column counts adapt
  to the pane width when the Build Ledger sidebar is toggled.

## Tests & Verification

- `src/utils/catalogTransfers.test.ts`
- `src/utils/sectionLayout.test.ts`
- `src/components/PowersView.test.tsx` (custom OOP section recovery from empty `localStorage`)
- `src/components/ReorderableCardGrid.test.tsx`
- Run: `npm test`
