# Card Images

## Purpose

Documents how per-card 5:3 imagery is cropped, validated, stored, served in
development, bundled for offline builds, and persisted in IndexedDB. See also
the short directory note in [src/data/images/README.md](../src/data/images/README.md).

## Entry Points

- `src/utils/cardImageCrop.ts` — 5:3 aspect ratio math, zoom/focal clamping,
  safe URL validation (`isSafeImageUrl`), and canvas export (`WebP` preferred,
  `JPEG` fallback).
- `src/utils/cardImageFolder.ts` — client helpers talking to
  `/__codex-images`.
- `src/utils/cardImageStore.ts` — IndexedDB fallback database
  (`multiverse-codex-images`, object store `cardImages`, keyPath `entryId`).
- `src/components/CardImagesProvider.tsx` — resolves image sources across
  layers and flushes queued image deletes on unload.
- `src/components/CardImageSlot.tsx` & `src/components/CardImageModal.tsx` —
  card slot and interactive crop/URL modal.
- `vite-plugins/codexDevMiddleware.ts` — dev-server `/__codex-images` routes.
- `scripts/card-images-schema.ts` — shared validation limits and MIME/filename
  checks used by Node and client code.

## 5:3 Crop & Focal Model

- Locked aspect ratio: `CARD_IMAGE_ASPECT = 5 / 3`.
- Target output dimensions: `600 × 360` (`CARD_IMAGE_TARGET_WIDTH` ×
  `CARD_IMAGE_TARGET_HEIGHT`).
- Zoom range: `CARD_IMAGE_MIN_ZOOM = 1` to `CARD_IMAGE_MAX_ZOOM = 3`.
- Focal coordinates: `focalX`, `focalY` percentages in `[0, 100]` (`50` =
  centered), converted to CSS `object-position` by `formatObjectPosition`.
- `computeCropRect` guarantees the source rectangle never leaves natural image
  bounds (no black letterboxing or out-of-bounds reads).
- Output blobs encode as `image/webp` (quality `0.86`) with `image/jpeg`
  (`0.88`) fallback. Cross-origin images without CORS raise a clear error
  prompting the user to download or paste the image directly.

## `/__codex-images` Endpoints & Limits

Both the Vite dev plugin (`vite-plugins/codexDevMiddleware.ts`) and the Windows
EXE loopback server (`scripts/build-win-exe.ps1`) expose:

| Method & Path | Behavior |
| --- | --- |
| `GET /__codex-images` | Returns reconciled `src/data/images/manifest.json` |
| `GET /__codex-images/file/<filename>` | Serves a validated local image file from `src/data/images/` |
| `POST /__codex-images` | Saves a cropped image file (strict canonical base64) or external `http`/`https` URL + focal coordinates |
| `DELETE /__codex-images?entryId=<id>` | Deletes the manifest entry and its local image file |

Validation limits (`scripts/card-images-schema.ts` & `cardImageStore.ts`):

- **Max image file size**: `MAX_IMAGE_UPLOAD_BYTES = 5 MB` (also enforced by
  `cardImageStore.ts`).
- **Max JSON request body**: `MAX_IMAGE_BODY_BYTES = 8 MB` (accounts for base64
  overhead).
- **Content-Type & origin**: POST requests require same-origin headers and
  `application/json` (`415` otherwise); mutations execute through a serialized
  async queue.
- **External URLs**: `isSafeImageUrl` accepts `http:` and `https:` only.

## Resolution Precedence & Offline Bundling

`CardImagesProvider` resolves each card's image in this order:

1. **Bundled manifest** — static assets and `src/data/images/manifest.json`
   imported by Vite at build time (`O(1)` lookup).
2. **Dev / EXE folder endpoint** — live `/__codex-images` responses when
   running on an `http:`/`https:` origin that exposes the endpoint.
3. **Browser IndexedDB fallback** — `multiverse-codex-images` store when the
   endpoint is absent (static web deploys or `file://` offline HTML).

When **Show Card Images** is turned off in Settings, `CardImageSlot` hides
image slots without deleting stored images. Pending deletes triggered during
undo/redo persist in `multiverse_codex_pending_image_deletes_v1` and flush via
`closeFlushCoordinator` (priority `10`).

## Invariants

- All filenames are validated strictly inside `src/data/images/` (no path
  traversal).
- Offline single-file builds bundle manifest images automatically without
  external stylesheet dependencies.

## Tests & Verification

- `src/utils/cardImageCrop.test.ts`
- `src/utils/cardImageFolder.test.ts`
- `src/utils/cardImagesSchema.test.ts`
- `src/components/CardImageSlot.test.tsx`
- Run: `npm test`
