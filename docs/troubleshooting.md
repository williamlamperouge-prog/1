# Troubleshooting

## Purpose

Quick diagnostics and fixes for the most common development, persistence,
offline bundle, and Windows EXE issues.

## Entry Points

- `vite-plugins/codexDevMiddleware.ts` — `/__codex-save`, `/__codex-images`,
  `/__offline-bundle.html`.
- `src/hooks/useBuildPersistence.ts` & `src/hooks/persistence/persistenceState.ts`
  — save failures, `.corrupt`, `.future`.
- `scripts/build-win-exe.ps1` — Windows EXE build & loopback server.
- `src/utils/offlineBundle.ts` — offline HTML self-containment checks.

## Common Issues

### Save endpoint returns `415 Unsupported Media Type` or rejects same-origin

- **Cause**: `/__codex-save` and `/__codex-images` enforce same-origin headers
  and require `Content-Type: application/json` on `POST` requests. They also
  cap bodies at `8 MB` (`MAX_SAVE_BODY_BYTES`, `MAX_IMAGE_BODY_BYTES`) and
  image uploads at `5 MB` (`MAX_IMAGE_UPLOAD_BYTES`).
- **Fix**: Ensure requests originate from the same host/port serving the app,
  include `Content-Type: application/json`, and stay within size limits.
  Outside dev or a local-checkout EXE session, the endpoints do not exist—use
  **Edits Backup** in the header to export/import edits.

### Edits disappeared when switching between `file://` and `http://localhost:...`

- **Cause**: Browsers isolate `localStorage` and IndexedDB per origin. Data
  saved under a `file://` offline HTML file lives in a separate bucket from
  `http://localhost:3000` or the EXE loopback ports (`48213`, `48214`, `48215`).
- **Fix**: Open the original origin, export via **Edits Backup** (or **Export
  Sheet → Download JSON**), then import into the new origin.

### Build reset after a reload (`multiverse_codex_build_v1.corrupt` or `.future`)

- **Cause**:
  - **`.corrupt`**: The stored JSON in `multiverse_codex_build_v1` could not be
    parsed. The app preserved the raw text under
    `multiverse_codex_build_v1.corrupt` rather than overwriting it.
  - **`.future`**: The stored envelope had a `schemaVersion` higher than
    `PERSISTED_SCHEMA_VERSION` (`3`), so the app refused to downgrade it and
    preserved it under `multiverse_codex_build_v1.future`.
- **Fix**:
  1. Inspect the preserved key in browser DevTools → Application → Local
     Storage (copy it to a file before clearing anything).
  2. For `.future`, open a newer version of the app that understands that
     schema version.
  3. For `.corrupt`, fix the JSON syntax error or restore from your latest
     **Edits Backup** JSON / IndexedDB safety snapshot (`multiverse-codex-backups`).

### `build-exe.bat` fails with `EPERM` or uses stale data

- **Cause**: Windows locks `dist\MultiverseCodex.exe` while it is running, so
  rebuilding `dist/` throws `EPERM`. `scripts/build-win-exe.ps1` guards against
  a running EXE first and rebuilds whenever files in `src/`, `public/`,
  `index.html`, `vite.config.ts`, `vite-plugins/`, `package.json`, or
  `scripts/*.ts` are newer than `dist/index.html`.
- **Fix**: Close any running `MultiverseCodex.exe` window (wait ~5s for the
  quiet-period shutdown if needed), then re-run `build-exe.bat`.

### Offline single-file HTML download fails (`not a self-contained offline bundle`)

- **Cause**: `isSelfContainedOfflineHtml` (`src/utils/offlineBundle.ts`)
  rejects HTML containing dev scripts (`/src/main.tsx`, `/@vite/client`),
  external `http(s)://` or `//` `<link rel="stylesheet">` tags, or
  `<link rel="modulepreload">` tags.
- **Fix**: Run `npm run build` to verify `inline-offline-singlefile` succeeds,
  confirm fonts come from `@fontsource/*` imports in `src/index.css` rather
  than CDN `<link>` tags in `index.html`, and re-test via
  `npm test` (`src/utils/offlineBundle.test.ts`).

### Biome reports warnings after splitting modules

- **Cause**: `biome check` runs with `noUnusedImports` and
  `noUnusedVariables` as warnings (not errors) and excludes `src/data/**`.
- **Fix**: Run `npm run lint` to inspect warnings and `npm run typecheck` to
  confirm zero TypeScript errors.

### Cross-origin image cropping error

- **Cause**: Remote `http(s)` images that omit CORS headers taint the canvas
  and throw `SecurityError` during `renderCroppedImageBlob`.
- **Fix**: Download the image locally and upload or paste it into the 5:3 image
  modal so cropping runs against a local blob.

## Verification Checklist

When debugging any persistence or build issue, run:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
