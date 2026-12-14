import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const CYOA_GROUPS_SOURCE = path.resolve(__dirname, 'src/data/cyoaGroups.ts');
const EDITS_BLOCK_START = '/* PERSISTED_EDITS_START';
const EDITS_BLOCK_END = '/* PERSISTED_EDITS_END */';
const MAX_SAVE_BODY_BYTES = 8 * 1024 * 1024;

const CYOA_TAG_VALUES = [
  'Mental',
  'Physical',
  'Wardrobe',
  'Enemy',
  'Movement',
  'Social',
  'Behaviour',
  'Species',
  'Power',
  'Device',
  'System',
  'Meta Perk',
];

const CYOA_CHAPTER_VALUES = [
  'Mind & Psyche',
  'Form & Species',
  'Wardrobe & Restraint',
  'Fate & Systems',
  'Drawbacks Meta',
];

const ENTRY_SECTION_VALUES = [
  'meta',
  'character',
  'powers-origin',
  'skills',
  'items',
  'companions',
  'missions',
  'difficulty',
  'scenario',
  'powers',
  'setting',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeEntryOverrides(value: unknown): Record<string, Record<string, unknown>> {
  if (!isRecord(value)) return {};
  const overrides: Record<string, Record<string, unknown>> = {};
  for (const [entryId, rawOverride] of Object.entries(value)) {
    if (!isRecord(rawOverride)) continue;
    const override: Record<string, unknown> = {};
    if (typeof rawOverride.id === 'string') override.id = rawOverride.id;
    if (typeof rawOverride.title === 'string') override.title = rawOverride.title;
    if (typeof rawOverride.universe === 'string') override.universe = rawOverride.universe;
    if (typeof rawOverride.primaryTag === 'string') override.primaryTag = rawOverride.primaryTag;
    if (Array.isArray(rawOverride.requires) && rawOverride.requires.every((r) => typeof r === 'string')) {
      override.requires = rawOverride.requires;
    }
    if (typeof rawOverride.description === 'string') override.description = rawOverride.description;
    if (typeof rawOverride.cpDelta === 'number' && Number.isFinite(rawOverride.cpDelta)) {
      override.cpDelta = Math.round(rawOverride.cpDelta);
    }
    overrides[entryId] = override;
  }
  return overrides;
}

function sanitizeCyoaOption(value: unknown): Record<string, unknown> | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== 'string' ||
    typeof value.title !== 'string' ||
    typeof value.universe !== 'string' ||
    typeof value.description !== 'string' ||
    typeof value.cpDelta !== 'number' ||
    !Number.isFinite(value.cpDelta) ||
    (value.rating !== 'sfw' && value.rating !== 'mature')
  ) {
    return null;
  }
  const option: Record<string, unknown> = {
    id: value.id,
    title: value.title,
    universe: value.universe,
    tags: Array.isArray(value.tags)
      ? value.tags.filter(
          (tag): tag is string => typeof tag === 'string' && (CYOA_TAG_VALUES as string[]).includes(tag)
        )
      : [],
    cpDelta: Math.round(value.cpDelta),
    rating: value.rating,
    description: value.description,
  };
  if (typeof value.originalTitle === 'string') option.originalTitle = value.originalTitle;
  if (Array.isArray(value.requires) && value.requires.every((r) => typeof r === 'string')) {
    option.requires = value.requires;
  }
  if (Array.isArray(value.grantsTags) && value.grantsTags.every((r) => typeof r === 'string')) {
    option.grantsTags = value.grantsTags;
  }
  if (typeof value.maxRank === 'number' && Number.isFinite(value.maxRank)) {
    option.maxRank = Math.round(value.maxRank);
  }
  if (Array.isArray(value.rankLabels) && value.rankLabels.every((r) => typeof r === 'string')) {
    option.rankLabels = value.rankLabels;
  }
  if (typeof value.customInputLabel === 'string') option.customInputLabel = value.customInputLabel;
  if (typeof value.customInputPlaceholder === 'string') {
    option.customInputPlaceholder = value.customInputPlaceholder;
  }
  if (value.isCustom === true) option.isCustom = true;
  return option;
}

function sanitizeCyoaGroup(value: unknown): Record<string, unknown> | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== 'string' ||
    typeof value.number !== 'string' ||
    typeof value.title !== 'string' ||
    typeof value.subtitle !== 'string' ||
    typeof value.chapter !== 'string' ||
    !(CYOA_CHAPTER_VALUES as string[]).includes(value.chapter) ||
    !Array.isArray(value.options)
  ) {
    return null;
  }
  const group: Record<string, unknown> = {
    id: value.id,
    number: value.number,
    title: value.title,
    subtitle: value.subtitle,
    chapter: value.chapter,
    options: value.options.map(sanitizeCyoaOption).filter(Boolean),
  };
  if (value.polarity === 'perk' || value.polarity === 'drawback' || value.polarity === 'mixed') {
    group.polarity = value.polarity;
  }
  if (typeof value.plateImage === 'string') group.plateImage = value.plateImage;
  if (typeof value.plateCaption === 'string') group.plateCaption = value.plateCaption;
  if (value.isCustom === true) group.isCustom = true;
  return group;
}

function sanitizeSectionEntry(value: unknown): Record<string, unknown> | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== 'string' ||
    typeof value.title !== 'string' ||
    typeof value.section !== 'string' ||
    !ENTRY_SECTION_VALUES.includes(value.section) ||
    typeof value.categoryLabel !== 'string' ||
    typeof value.description !== 'string' ||
    typeof value.cpDelta !== 'number' ||
    !Number.isFinite(value.cpDelta) ||
    (value.rating !== 'sfw' && value.rating !== 'mature')
  ) {
    return null;
  }
  const entry: Record<string, unknown> = {
    id: value.id,
    section: value.section,
    title: value.title,
    categoryLabel: value.categoryLabel,
    cpDelta: Math.round(value.cpDelta),
    rating: value.rating,
    description: value.description,
  };
  if (typeof value.originalTitle === 'string') entry.originalTitle = value.originalTitle;
  if (typeof value.universe === 'string') entry.universe = value.universe;
  if (typeof value.category === 'string') entry.category = value.category;
  if (Array.isArray(value.requires) && value.requires.every((r) => typeof r === 'string')) {
    entry.requires = value.requires;
  }
  if (Array.isArray(value.grantsTags) && value.grantsTags.every((r) => typeof r === 'string')) {
    entry.grantsTags = value.grantsTags;
  }
  if (typeof value.customInputLabel === 'string') entry.customInputLabel = value.customInputLabel;
  if (typeof value.customInputPlaceholder === 'string') {
    entry.customInputPlaceholder = value.customInputPlaceholder;
  }
  if (value.isCustom === true) entry.isCustom = true;
  return entry;
}

function buildEditsBlock(edits: Record<string, unknown>): string {
  return [
    `${EDITS_BLOCK_START} -- Auto-written by the dev server when in-app edits change. Do not edit manually. */`,
    `export const PERSISTED_EDITS: PersistedEdits = ${JSON.stringify(edits, null, 2)};`,
    EDITS_BLOCK_END,
  ].join('\n');
}

function writePersistedEdits(edits: Record<string, unknown>): boolean {
  if (!fs.existsSync(CYOA_GROUPS_SOURCE)) return false;
  const source = fs.readFileSync(CYOA_GROUPS_SOURCE, 'utf-8');
  const block = buildEditsBlock(edits);
  const startIdx = source.indexOf(EDITS_BLOCK_START);
  const endIdx = source.indexOf(EDITS_BLOCK_END);
  let next: string;
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    next = source.slice(0, startIdx) + block + source.slice(endIdx + EDITS_BLOCK_END.length);
  } else {
    next = `${source.replace(/\s*$/, '')}\n\n${block}\n`;
  }
  if (next === source) return false;
  fs.writeFileSync(CYOA_GROUPS_SOURCE, next, 'utf-8');
  return true;
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Dev-only: persists double-click edits (entryOverrides), forged custom
      // chapters, and forged section entries from the app into the
      // PERSISTED_EDITS block of src/data/cyoaGroups.ts so they survive cache
      // clears, other browsers, and redeploys. Production/offline builds keep
      // localStorage as the only persistence layer.
      {
        name: 'persist-codex-edits',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use('/__codex-save', (req, res) => {
            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.end();
              return;
            }
            let body = '';
            let overflow = false;
            req.on('data', (chunk) => {
              body += typeof chunk === 'string' ? chunk : chunk.toString('utf-8');
              if (body.length > MAX_SAVE_BODY_BYTES) {
                overflow = true;
                req.destroy();
              }
            });
            req.on('end', () => {
              if (overflow) return;
              try {
                const parsed = JSON.parse(body) as Record<string, unknown>;
                const hasKnownKey = [
                  'entryOverrides',
                  'customGroups',
                  'customSectionEntries',
                ].some((key) => key in parsed);
                if (!hasKnownKey) {
                  res.statusCode = 400;
                  res.end('{"ok":false}');
                  return;
                }
                const edits = {
                  entryOverrides: sanitizeEntryOverrides(parsed.entryOverrides),
                  customGroups: Array.isArray(parsed.customGroups)
                    ? parsed.customGroups.map(sanitizeCyoaGroup).filter(Boolean)
                    : [],
                  customSectionEntries: Array.isArray(parsed.customSectionEntries)
                    ? parsed.customSectionEntries.map(sanitizeSectionEntry).filter(Boolean)
                    : [],
                };
                writePersistedEdits(edits);
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.end('{"ok":true}');
              } catch {
                res.statusCode = 400;
                res.end('{"ok":false}');
              }
            });
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Inlines built JS & CSS into dist/index.html so the app runs offline
      // directly via file:// or a standalone .exe wrapper with zero server.
      {
        name: 'inline-offline-singlefile',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const htmlPath = path.resolve(distDir, 'index.html');
          if (!fs.existsSync(htmlPath)) {
            return;
          }
          let html = fs.readFileSync(htmlPath, 'utf-8');

          // Inline stylesheets
          html = html.replace(
            /<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/gi,
            (tag, href: string) => {
              const cleanHref = href.replace(/^\.\//, '');
              const cssPath = path.resolve(distDir, cleanHref);
              if (!fs.existsSync(cssPath)) return tag;
              const css = fs.readFileSync(cssPath, 'utf-8');
              return `<style>${css}</style>`;
            },
          );

          // Inline module scripts
          html = html.replace(
            /<script\b([^>]*)src="([^"]+)"([^>]*)><\/script>/gi,
            (tag, before: string, src: string, after: string) => {
              const cleanSrc = src.replace(/^\.\//, '');
              const jsPath = path.resolve(distDir, cleanSrc);
              if (!fs.existsSync(jsPath)) return tag;
              const js = fs
                .readFileSync(jsPath, 'utf-8')
                .replace(/<\/script>/gi, '<\\/script>');
              const attrs = `${before} ${after}`
                .replace(/\bcrossorigin(?:="[^"]*")?/gi, '')
                .trim();
              return `<script ${attrs}>${js}</script>`;
            },
          );

          fs.writeFileSync(htmlPath, html, 'utf-8');
        },
      },
    ],
    build: {
      assetsInlineLimit: 10 * 1024 * 1024,
      cssCodeSplit: false,
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
