# Card Images Storage

This flat folder stores per-card 5:3 images keyed by card ID (`.webp`, `.jpg`, or `.png`), along with `manifest.json` recording local filenames, external `http`/`https` URLs, focal coordinates (`focalX`, `focalY`), and timestamps.

- In **development**, uploads, URL changes, and removals inside the app write directly into this folder through the local Vite dev server (`/__codex-images`).
- In **production / offline builds**, Vite bundles every image and `manifest.json` from this folder automatically, and new runtime edits fall back transparently to browser IndexedDB.
