# Testing

## Purpose

Explains the dual test runner setup, coverage configuration and thresholds,
linting/typechecking separation, and conventions for testing UI components and
lazy-loaded views.

## Entry Points & Commands

| Command | Tool | Scope |
| --- | --- | --- |
| `npm test` | `tsx --test` + `vitest run` | Runs all 4 Node suites plus all Vitest UI/hook/util tests |
| `npm run test:ui` | `vitest run` | Vitest suite only |
| `npm run test:coverage` | `vitest run --coverage` | Vitest with v8 coverage report (`text-summary` + `html`) and thresholds |
| `npm run lint` | `biome check src vite-plugins scripts` | Fast static checks (excludes `src/data/**`, `dist/**`, `node_modules/**`) |
| `npm run typecheck` | `tsc --noEmit` | Strict TypeScript typechecking |

## Why Two Test Runners?

1. **Node's built-in `node:test` runner (via `tsx --test`)** executes four
   non-DOM engine/data/bundle suites directly in Node:
   - `src/utils/cyoaEngine.test.ts`
   - `src/utils/exportDataFiles.test.ts`
   - `src/utils/multiOrigin.test.ts`
   - `src/utils/offlineBundle.test.ts`
2. **Vitest (`vitest.config.ts`)** runs all other `src/**/*.test.{ts,tsx}`
   files (excluding those four Node suites) using:
   - `environment: 'jsdom'` default (pure utility tests can opt into
     `// @vitest-environment node` at the top of the file for faster startup).
   - `pool: 'threads'` — faster than `forks` on Node 22 while preserving
     jsdom `window.location` mocking compatibility (unlike `vmThreads`, which
     throws `Cannot redefine property: location`).
   - `testTimeout: 15000`.

## Coverage Configuration (`vitest.config.ts`)

Coverage targets core engine, validation, serialization, and backup modules:

- **Included**:
  - `src/utils/engine/**`
  - `src/utils/prereqLogic.ts`
  - `src/utils/persistedEditsSchema.ts`
  - `src/utils/serialization.ts`
  - `src/utils/backup/**`
  - `src/utils/backupEngine.ts`
- **Excluded**: `src/**/*.test.{ts,tsx}`
- **Thresholds**: `lines: 50`, `functions: 50`, `branches: 40`,
  `statements: 50`.

## UI Testing Conventions

- **Wrap with `UiPreferencesProvider`** whenever testing components that read
  preference hooks (`OptionCard`, `InlineEditField`, `ReorderableCardGrid`,
  `SettingsMenu`, `QuickAddChoiceModal`, `CardDescription`, `CardImageSlot`).
- **Clear `localStorage` in `beforeEach`** so UI preference and layout tests
  remain isolated.
- **Await lazy-loaded views**: `CompendiumView`, `PowersView`, `SettingPanel`,
  and `BuildSummaryView` load via `React.lazy`. In full `<App />` integration
  tests (`src/App.quickadd.test.tsx`), use `await screen.findAllByLabelText(...)`
  or `waitFor(..., { timeout: 5000 })` so parallel test runs do not flake.
- **Accessible label queries**: Settings checkboxes link helper descriptions
  via `aria-describedby` (outside `<label>`), so query them directly by their
  concise label (e.g., `screen.getByLabelText('Show Hero Banner')`).

## Invariants

- Never commit `.only` or skipped failing tests.
- Keep `vitest.config.ts` exclusions in sync with the `npm test` `tsx --test`
  file list in `package.json`.
- Pure non-DOM tests should include `// @vitest-environment node`.
