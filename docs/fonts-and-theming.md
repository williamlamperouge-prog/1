# Fonts & Theming

## Purpose

Documents how typography is self-hosted for offline single-file builds and how
the dark navy/gold codex palette is centralized in Tailwind CSS v4 `@theme`
tokens.

## Entry Points

- `src/index.css` — `@import "tailwindcss"`, `@fontsource/*` font imports,
  `@theme` color tokens, font CSS variables, `content-visibility` helpers, and
  `prefers-reduced-motion` rules.
- `index.html` — pre-paint inline script applying stored `textScale` so
  non-100% scales do not jump on load.
- `src/utils/offlineBundle.ts` — `isSelfContainedOfflineHtml` check that
  enforces zero external stylesheet links.
- `biome.json` — enables `css.parser.tailwindDirectives: true` so Biome parses
  Tailwind v4 `@theme` cleanly.

## Self-Hosted Fonts (`@fontsource/*`)

Three font families are bundled locally via npm devDependencies:

| CSS Variable | Font Family | Imported Weights |
| --- | --- | --- |
| `--font-display` | `Cormorant Garamond` | `600`, `700` |
| `--font-sans` | `Plus Jakarta Sans` | `400`, `500`, `600`, `700` |
| `--font-mono` | `JetBrains Mono` | `400`, `600` (with `tabular-nums`) |

**Why not Google Fonts CDN `<link>` tags?**
`isSelfContainedOfflineHtml` (`src/utils/offlineBundle.ts`) explicitly rejects
any HTML containing external `<link rel="stylesheet" href="https://...">` or
protocol-relative `//` stylesheet links. Bundling `@fontsource/*` lets
`inline-offline-singlefile` inline fonts into `dist/index.html` so typography
works identically offline via `file://`.

## Tailwind v4 `@theme` Palette Tokens (`src/index.css`)

| Token | Hex | Typical Use |
| --- | --- | --- |
| `--color-codex-bg` | `#000000` | Page background & unselected card fill |
| `--color-codex-surface` | `#05070C` | Subtle elevated surface |
| `--color-codex-panel` | `#060910` | Section panels, modals, Settings popover |
| `--color-codex-input` | `#0B0F19` | Search boxes and form inputs |
| `--color-codex-selected` | `#1B2B5C` | Selected card / active button fill |
| `--color-codex-selected-hover` | `#1E3A8A` | Active button hover fill |
| `--color-codex-selected-deep` | `#0B1226` | Active badge / pressed button fill |
| `--color-codex-border` | `#856414` | Default gold-bronze border |
| `--color-codex-border-locked` | `#3F3518` | Dimmed locked card border |
| `--color-codex-gold-dim` | `#CA8A04` | Eyebrow labels, counters, outer borders |
| `--color-codex-gold` | `#EAB308` | Secondary headings and gold controls |
| `--color-codex-gold-bright` | `#FACC15` | Primary titles, focus rings, active borders |
| `--color-codex-gain` | `#FBBF24` | Positive CP gain values |
| `--color-codex-cost` | `#93C5FD` | Negative CP cost values |
| `--color-codex-warn` | `#FB923C` | Prerequisite warnings, locks, destructive hover |
| `--color-codex-ink` | `#F3F4F6` | Primary text |
| `--color-codex-body` | `#E5E7EB` | Card body copy |
| `--color-codex-muted` | `#CBD5E1` | Secondary labels and subtitles |
| `--color-codex-subtle` | `#94A3B8` | Helper text and disabled controls |
| `--color-codex-placeholder` | `#64748B` | Input placeholder text |

## Rendering & Accessibility Helpers

- `.codex-card-cv` / `.codex-section-cv` enable `content-visibility: auto`
  with intrinsic sizes to speed up long catalog rendering.
- `@media (prefers-reduced-motion: reduce)` collapses animations, transitions,
  and smooth scrolling.
- `textScale` sets `document.documentElement.style.fontSize` to
  `Math.round(16 * textScale)px` both pre-paint (`index.html`) and via
  `useLayoutEffect` (`UiPreferences.tsx`).

## Invariants

- Never add external font CDN links to `index.html`.
- Keep all styling in Tailwind CSS utility classes and `@theme` tokens (no
  separate component CSS files).

## Tests & Verification

- `src/utils/offlineBundle.test.ts` confirms self-containment checks reject
  external stylesheet tags.
- `npm run build` and `npm run lint` confirm Tailwind v4 + Biome compatibility.
