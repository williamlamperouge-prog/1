import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {
  sanitizeEntryOverrides,
  sanitizeCyoaGroup,
  sanitizeSectionEntry,
  writePersistedEdits,
  MAX_SAVE_BODY_BYTES,
} from './scripts/persisted-edits-schema.ts';

const CYOA_GROUPS_SOURCE = path.resolve(import.meta.dirname, 'src/data/cyoaGroups.ts');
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
            // Same-origin enforcement: browsers always attach an Origin header
            // to POST requests, and the app page is served by this same
            // server, so a matching origin proves the write came from the
            // app. A mismatching or missing origin (CSRF from another page,
            // a non-browser client) is rejected before touching the data
            // files. The offline exe launcher should mirror this check.
            const originHeader = req.headers.origin;
            const hostHeader = req.headers.host;
            let originHost: string | null = null;
            if (typeof originHeader === 'string' && typeof hostHeader === 'string') {
              try {
                originHost = new URL(originHeader).host;
              } catch {
                originHost = null;
              }
            }
            if (originHost === null || originHost !== hostHeader) {
              res.statusCode = 403;
              res.setHeader('Content-Type', 'application/json');
              res.end('{"ok":false,"error":"cross-origin request rejected"}');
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
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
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
          const distDir = path.resolve(import.meta.dirname, 'dist');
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
        '@': path.resolve(import.meta.dirname, '.'),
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
