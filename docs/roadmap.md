# Roadmap — Feature Ideas

Fifty candidate features for the Multiverse Codex, grouped by area. Nothing here
is committed — each item is a starting point for a future change request.
Items already shipped (drag reorder, Quick-Add ghost cards, multi-select
moving, folder layout, double-click rank editing, forge move tools, split
persisted write-back) are not repeated.

## Build & CP economy

1. **CP budget presets** — save/apply named starting budgets (e.g. "Low Power 25", "God Tier 200") alongside the difficulty tiers.
2. **Refund preview** — hover a selected entry to see exactly what deselecting it refunds, including cascaded prerequisite removals.
3. **Build cost breakdown chart** — a small bar/pie view of spent vs gained CP by section, tag, or universe.
4. **Drawback limit rules** — per-section or per-tag caps on drawback gains (e.g. "max +40 CP from Drawbacks"), enforced by the engine with a warning.
5. **Discount & bundle mechanics** — entries can declare bundle pricing ("2 for 20 CP") or cross-entry discounts resolved by the engine.
6. **Currency types** — secondary point pools (e.g. "Essence", "Favor") alongside CP, with per-entry costs charged against a chosen pool.
7. **Loan / deferred payment entries** — gain CP now, pay it back later via an enforced drawback-like obligation tracked in the ledger.
8. **CP history timeline** — an append-only log of every gain/spend with timestamps, exportable with the build.

## Prerequisites & logic

9. **Prerequisite groups (AND/OR)** — declare `requiresAll` / `requiresAny` lists so entries can demand "any one of these three".
10. **Mutual exclusions** — `excludes: string[]` on entries so conflicting options lock each other out instead of silently coexisting.
11. **Conditional CP deltas** — an entry costs less when another entry is selected (synergy pricing) or more (overpowered combo tax).
12. **Rank-gated prerequisites** — require a specific rank of another entry ("Requires Telekinesis rank 3+"), not just its presence.
13. **Prerequisite graph view** — a visual node graph of entries and their dependencies, with selected/locked states colored.
14. **Unmet-requirement suggestions** — when an entry is locked, list the cheapest selectable entries that would unlock it.

## Selection & navigation

15. **Cross-entry search** — one search box that sweeps compendium, powers, setting, scenarios, and forge entries at once with result counts per area.
16. **Bookmarks / shortlist** — flag entries while browsing and review the shortlist before committing selections.
17. **Recently viewed strip** — a horizontal strip of the last ~10 cards viewed for quick back-and-forth.
18. **Keyboard navigation** — arrow keys to move between cards, Space to select, `/` to focus search.
19. **Build diff view** — compare the current build against a saved snapshot side-by-side, showing added/removed entries and the CP delta.
20. **Multiple saved builds** — named build slots in `localStorage` (plus export/import per slot) instead of a single autosave.
21. **Random build generator** — roll a random legal build within a budget, honoring prerequisites and exclusions.

## Compendium & content

22. **Per-chapter cover art slots** — optional image per group/chapter rendered in the folder header.
23. **Entry screenshots/plates** — attach an optional image to individual entries shown inside the card.
24. **Tag synonyms & aliases** — alternate spellings/franchise terms map to canonical tags so filtering catches them.
25. **Universe filter dropdown** — filter the compendium by universe (derived from entry data) alongside the tag filter.
26. **Entry footnotes** — small-numbered designer notes rendered at the bottom of a chapter.
27. **Read-progress tracking** — mark chapters as read; the hub shows unread counts.
28. **In-app data validation report** — a settings page listing dangling prerequisites, unknown tags, and duplicate titles (extending the existing unique-id test into a live report).

## Custom Forge

29. **Forge entry duplication** — duplicate any existing catalog entry as a starting point for a forged edit.
30. **Bulk import from text** — paste a `Title {Universe} {Req: ...}` list (the same format the export produces) and forge all lines at once.
31. **Forge templates** — reusable field presets (e.g. "Standard perk", "Stacking drawback") that prefill the forge form.
32. **Custom categories** — user-defined values alongside `CYOA_TAG_VALUES` and `CYOA_CHAPTER_VALUES`, persisted in the edits block.
33. **Forge changelog** — per-entry edit history (who/when/what changed) stored beside the override.
34. **Validation on forge submit** — warn when a forged entry's CP is wildly out of band for its section or its description is empty.

## Export & sharing

35. **Markdown/JSON/CSV export formats** — format selector in the export sheet, not just the current Markdown sheet.
36. **Shareable build URL** — encode the build state into a compressed URL fragment; opening the link restores the build.
37. **Export theme presets** — pick a heading/emoji style for the exported sheet (plain, ornate, forum-BBCode).
38. **Print stylesheet** — a print-optimized layout of the build summary.
39. **Permalink to a build diff** — two build URLs in, one diff out (builds on #19).

## UI & layout

40. **Column density control** — grid density setting (comfortable/compact) shrinking card padding and font for large catalogs.
41. **Drag-handle always-visible option** — a UI preference so reorder handles don't require hover.
42. **Sticky chapter header** — the current chapter's header stays visible while scrolling its cards.
43. **Dark/light accent themes** — swappable accent palettes persisted with the UI preferences.
44. **Collapsible sections in the build ledger** — fold ledger groups the same way compendium folders collapse.
45. **Fullscreen focus mode** — hide all chrome except the current section panel and the CP ticker.

## Platform & persistence

46. **Build autosave versioning** — keep the last N autosaves so a bad edit can be rolled back.
47. **Cloud sync (opt-in)** — push/pull build state and edits to a user-configured remote (e.g. a Gist) with a manual sync button.
48. **Offline exe auto-update check** — the launcher pings the repo's latest release and offers to update (never auto-installs).
49. **Command palette** — Ctrl/Cmd+K palette that can jump to sections, run toggles, and execute forge actions.
50. **Accessibility audit pass** — axe-core in CI, focus-trap for modals, and ARIA live regions for CP changes and notices.
