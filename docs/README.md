# Multiverse Codex — Codebase Documentation

Documentation for the Multiverse Codex interactive CYOA character builder
(React 19 + TypeScript + Vite + Tailwind CSS v4).

| Page | Contents |
| --- | --- |
| [Features](features.md) | What the app does end-to-end: CP economy, sections, compendium, origins, Custom Forge, export, persistence. |
| [Engine](engine.md) | `src/utils/cyoaEngine.ts`: state mutations, prerequisite tokens, pruning, overrides, metrics, export, tests. |
| [UI](ui.md) | Component tree, workspaces, section panels, ledger sidebar, and shared primitives. |
| [Settings Menu](setting-section.md) | The Setting & World Modifiers panel (`SettingView.tsx`): categories, universe filters, and inline edits. |
| [Persistence](persistence.md) | The three persistence layers (browser state, data-file write-back, legacy sidecar), authority rules, tombstones, backups, and schema versioning. |

## Quick orientation

```
src/
├── main.tsx              React root
├── App.tsx               Top-level layout, workspace tabs, modal coordination
├── hooks/                useBuildPersistence, useEditsHistory, useBuildHandlers, …
├── types/cyoa.ts         BuildState, option/section types, tags, categories
├── utils/
│   ├── cyoaEngine.ts     Barrel re-export for split src/utils/engine/* modules
│   ├── engine/           Selection, lookups, overrides, filters, metrics, export
│   ├── editsBlock.ts     Shared PERSISTED_EDITS block formatting & safe replacement
│   └── cyoaEngine.test.ts Engine tests (node:test via tsx)
├── data/                 Static catalogs (groups, origins, powers, setting, sections)
└── components/           Views and UI primitives
```

All build mutations flow through pure engine functions; catalogs in `src/data/`
are immutable data; `useBuildPersistence` owns the `BuildState` and persists it
to `localStorage` under `multiverse_codex_build_v1`.
