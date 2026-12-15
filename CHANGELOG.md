# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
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
- Build-breaking unescaped apostrophes in lore strings.
- Windows-unsafe `clean` script; `__dirname` usage replaced with `import.meta.dirname`.
