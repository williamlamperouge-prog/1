# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Drag-and-drop card reordering on the main deck view: grab any card by its hover handle and drop it on another card to reorder, including across rows; the visual order persists per grid in `localStorage`.
- Quick-Add Ghost Cards: hovering between two cards reveals a + button that inserts a custom choice (title, universe, CP, requirements, description) at that spot in compendium chapters, section panels, and powers domains.
- Settings toggle to show or hide the Build Ledger sidebar (the main column expands to full width while hidden).
- Export List button in the Id / Name List that downloads a text file of all Perks, Drawbacks, Powers, and Items entries as `Title {Universe} {Req: ...}` lines.
- Custom Forge entries now merge into existing chapters instead of creating mirrored "House Rules" chapters.
- Data-driven single source of truth for tag, chapter, and entry-section lists (`src/data/constants.ts`).
- `ErrorBoundary` around the app root; render crashes no longer blank the page silently.
- Versioned persisted state (`schemaVersion` envelope) with a forward-compatibility guard.
- Debounced localStorage writes to reduce quota churn during rapid edits.
- A notice surfaces stale/persisted keys pruned from saved builds.
- Lazy rendering (IntersectionObserver) for compendium groups.
- Memorized `combineGroups` merges in every view.
- Engine tests for the Custom Forge merge behavior and data-integrity (unique IDs).
- Component tests for `LoreText` and `ErrorBoundary` (Vitest + Testing Library).
- ESLint (flat config), Prettier, CI workflow, and typecheck/tests in the Windows build script.
- This changelog.

### Removed
- All plate images and captions.
- Content rating (SFW/Mature/NSFW) labels, filters, and data fields.
- World filter tabs other than "All Worlds".
- Unused `requestFramePermissions`/`majorCapabilities` metadata keys.

### Fixed
- Drag-and-drop card reordering never started: the drag handle's mousedown handler canceled the browser's drag initiation. The handle is now the draggable element.
- Quick-added and forged entries with an empty description had no way to edit it: empty description fields now render a visible "Double-click to add a description" placeholder, and forged/quick-added cards gained full double-click editing (title, universe, CP, prerequisites, description).
- Quick-Add (and Forge) edits did not persist in the offline exe: the launcher now runs a loopback-only save server that stores edits in `%LocalAppData%\MultiverseCodex\codex-edits.json`, and the app merges that sidecar back in at startup.
- Build-breaking unescaped apostrophes in lore strings.
- Windows-unsafe `clean` script; `__dirname` usage replaced with `import.meta.dirname`.
