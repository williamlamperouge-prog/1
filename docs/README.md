# Multiverse Codex — Codebase Documentation

Documentation for the Multiverse Codex interactive CYOA character builder
(React 19 + TypeScript + Vite 8 + Tailwind CSS v4).

## Documentation Map

| Page | Contents |
| --- | --- |
| [Features](features.md) | End-to-end feature map: CP economy, sections, compendium, origins, Custom Forge, Settings popover, export. |
| [Engine](engine.md) | Pure engine modules (`src/utils/engine/*`), prerequisite expression grammar, mutations, metrics, export. |
| [UI](ui.md) | Component tree, workspaces, lazy-loaded views, section panels, ledger sidebar, shared primitives. |
| [Settings Popover](settings-popover.md) | Header `SettingsMenu` dialog (`role="dialog"`), `SETTINGS_SCHEMA`, and split `UiPreferences` contexts. |
| [Setting & World Modifiers](setting-section.md) | The `SettingView` CYOA section: 9 domains, Franchise Universe toolbar, and inline edits. |
| [Catalog Layout & Transfers](catalog-layout.md) | Cross-grid drag/move transfers (`catalogTransfers.ts`), token formats, custom sections (`sectionLayout.ts`). |
| [Card Images](card-images.md) | 5:3 crop math, `/__codex-images` validation limits, `CardImagesProvider` precedence, offline bundling. |
| [Persistence](persistence.md) | Three persistence layers, full `localStorage` & IndexedDB key table, tombstones, schema versioning. |
| [Backup & Export](backup-and-export.md) | Backup v4 envelope, SHA-256 checksums, diff preview, snapshots, offline HTML, ZIP, Markdown/JSON. |
| [Fonts & Theming](fonts-and-theming.md) | Self-hosted `@fontsource/*` fonts, offline constraints, Tailwind v4 `@theme` tokens. |
| [Testing](testing.md) | Dual runners (`node:test` via `tsx` + Vitest `threads`), coverage thresholds, UI test conventions. |
| [Troubleshooting](troubleshooting.md) | Common issues with save endpoints, `file://` vs. HTTP origins, recovery keys, EXE locking, offline builds. |

See also [README.md](../README.md), [CHANGELOG.md](../CHANGELOG.md), and
[src/data/images/README.md](../src/data/images/README.md).

## Quick Orientation

```text
vite-plugins/
├── codexDevMiddleware.ts     /__codex-save, /__codex-images, /__offline-bundle.html
└── offlineBuildPlugins.ts    Asset copy + single-file HTML inlining

src/
├── main.tsx                  React root
├── index.css                 @fontsource/* imports + Tailwind v4 @theme tokens
├── App.tsx                   Top-level layout, lazy views, workspace tabs, modals
├── hooks/
│   ├── useBuildPersistence.ts Coordinated autosave pipeline
│   ├── useBuildHandlers.ts   Action handlers & cascade notices
│   ├── useEditsHistory.ts    Undo/redo + image delete flush
│   └── persistence/          persistenceState.ts, conflictMerge.ts
├── types/cyoa.ts             BuildState, option/section types, tags, categories
├── utils/
│   ├── cyoaEngine.ts         Barrel re-export for src/utils/engine/*
│   ├── engine/               lookups, overrides, metrics, filters, formatting, export, selection/*
│   ├── backupEngine.ts       Barrel re-export for src/utils/backup/*
│   ├── backup/               envelope, parse, diff, apply
│   ├── storage.ts            Canonical StorageKeys & error reporting
│   ├── serialization.ts      isRecord, clampRank, canonicalStringify
│   ├── prereqLogic.ts        Boolean prerequisite parser & evaluator
│   └── editsBlock.ts         Shared PERSISTED_EDITS block formatting & replacement
├── data/                     Immutable catalogs + partitioned PERSISTED_EDITS + images/
└── components/               Views, sections/, compendium/, powers/, catalog/, forge/, backup/
```

## Core Invariants

- All build mutations flow through pure engine functions re-exported by `src/utils/cyoaEngine.ts`.
- Catalogs in `src/data/` are immutable at runtime; inline edits live in `EntryOverride` records.
- Every `localStorage` access goes through `src/utils/storage.ts` using canonical `StorageKeys`.
- Verification commands: `npm run lint`, `npm run typecheck`, `npm test`, and `npm run test:coverage`.
