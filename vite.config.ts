import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { execFile } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {
  sanitizeEntryOverrides,
  sanitizeCyoaGroup,
  sanitizeSectionEntry,
  sanitizeDeletedIds,
  writePersistedEdits,
  MAX_SAVE_BODY_BYTES,
} from './scripts/persisted-edits-schema.ts';
import {
  ALLOWED_EXT_TO_MIME,
  ALLOWED_MIME_TO_EXT,
  CARD_IMAGES_DIR,
  MAX_IMAGE_BODY_BYTES,
  MAX_IMAGE_UPLOAD_BYTES,
  clampFocal,
  isCanonicalBase64,
  isSafeHttpUrl,
  isSafeImageFilename,
  isSameOriginRequest,
  isValidEntryId,
  readImageManifest,
  removeConfinedFileIfExists,
  resolveConfinedImagePath,
  sanitizeImageEntryFilename,
  verifyImageMagicBytes,
  writeConfinedImageFile,
  writeImageManifest,
} from './scripts/card-images-schema.ts';

function isJsonContentType(header: string | string[] | undefined): boolean {
  const raw = Array.isArray(header) ? header[0] : header;
  if (typeof raw !== 'string') return false;
  return raw.split(';')[0]?.trim().toLowerCase() === 'application/json';
}

function createSerialQueue() {
  let chain: Promise<void> = Promise.resolve();
  return <T>(task: () => T | Promise<T>): Promise<T> => {
    const next = chain.then(task, task);
    chain = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  };
}

const CYOA_GROUPS_SOURCE = path.resolve(import.meta.dirname, 'src/data/cyoaGroups.ts');
const WRITE_TOKEN_HEADER = 'x-codex-write-token';
const WRITE_TOKEN_META = 'codex-write-token';

function isValidWriteToken(provided: string | string[] | undefined, expected: string): boolean {
  const raw = Array.isArray(provided) ? provided[0] : provided;
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  const a = Buffer.from(trimmed, 'utf-8');
  const b = Buffer.from(expected, 'utf-8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export default defineConfig(() => {
  const sessionWriteToken = crypto.randomBytes(24).toString('hex');
  const allowProxyHost =
    process.env.CODEX_DEV_HOST === '0.0.0.0' ||
    process.env.VITE_ALLOW_EXTERNAL_HOST === 'true' ||
    process.env.DISABLE_HMR === 'true' ||
    Boolean(process.env.K_SERVICE || process.env.CLOUD_RUN_JOB || process.env.AI_STUDIO);
  const devHost = process.env.CODEX_DEV_HOST || (allowProxyHost ? '0.0.0.0' : '127.0.0.1');
  const allowedHosts: true | string[] = allowProxyHost ? true : ['localhost', '127.0.0.1'];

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
        transformIndexHtml(html) {
          const metaTag = `<meta name="${WRITE_TOKEN_META}" content="${sessionWriteToken}" />`;
          return html.replace('</head>', `    ${metaTag}\n  </head>`);
        },
        configureServer(server) {
          const isAuthorizedWrite = (headers: {
            origin?: string | string[];
            host?: string | string[];
            'x-forwarded-host'?: string | string[];
            [key: string]: string | string[] | undefined;
          }): boolean =>
            isSameOriginRequest(headers) &&
            isValidWriteToken(headers[WRITE_TOKEN_HEADER], sessionWriteToken);

          const runSaveExclusive = createSerialQueue();
          const runImagesExclusive = createSerialQueue();

          server.middlewares.use('/__codex-save', (req, res) => {
            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.end();
              return;
            }
            // Enforce both same-origin (supporting preview X-Forwarded-Host)
            // and the ephemeral per-session write token on every mutation.
            if (!isAuthorizedWrite(req.headers)) {
              res.statusCode = 403;
              res.setHeader('Content-Type', 'application/json');
              res.end('{"ok":false,"error":"unauthorized write request rejected"}');
              return;
            }
            if (!isJsonContentType(req.headers['content-type'])) {
              res.statusCode = 415;
              res.setHeader('Content-Type', 'application/json');
              res.end('{"ok":false,"error":"Expected application/json content type"}');
              return;
            }
            let body = '';
            let bodyBytes = 0;
            let settled = false;
            req.on('error', () => {
              if (settled) return;
              settled = true;
              body = '';
              if (!res.writableEnded) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end('{"ok":false,"error":"Request stream error"}');
              }
            });
            req.on('data', (chunk) => {
              if (settled) return;
              const chunkBytes =
                typeof chunk === 'string' ? Buffer.byteLength(chunk, 'utf-8') : chunk.byteLength;
              bodyBytes += chunkBytes;
              if (bodyBytes > MAX_SAVE_BODY_BYTES) {
                settled = true;
                body = '';
                res.statusCode = 413;
                res.setHeader('Content-Type', 'application/json');
                res.end('{"ok":false,"error":"Edits payload exceeds size limit"}');
                return;
              }
              body += typeof chunk === 'string' ? chunk : chunk.toString('utf-8');
            });
            req.on('end', () => {
              if (settled) return;
              settled = true;
              let parsed: Record<string, unknown>;
              try {
                parsed = JSON.parse(body) as Record<string, unknown>;
              } catch {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end('{"ok":false,"error":"Failed to save edits"}');
                return;
              }
              const hasKnownKey = [
                'entryOverrides',
                'customGroups',
                'customSectionEntries',
                'deletedIds',
              ].some((key) => key in parsed);
              if (!hasKnownKey) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end('{"ok":false,"error":"Missing edits payload"}');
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
                deletedIds: sanitizeDeletedIds(parsed.deletedIds),
              };
              void runSaveExclusive(() => {
                writePersistedEdits(edits);
              })
                .then(() => {
                  res.statusCode = 200;
                  res.setHeader('Content-Type', 'application/json');
                  res.end('{"ok":true}');
                })
                .catch(() => {
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json');
                  res.end('{"ok":false,"error":"Failed to save edits"}');
                });
            });
          });

          let pendingOfflineBuild: Promise<void> | null = null;
          const rootDir = import.meta.dirname;
          const distHtmlPath = path.resolve(rootDir, 'dist/index.html');
          const newestMtimeMs = (targetPath: string): number => {
            if (!fs.existsSync(targetPath)) return 0;
            const stat = fs.statSync(targetPath);
            if (!stat.isDirectory()) return stat.mtimeMs;
            let latest = stat.mtimeMs;
            for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
              const childMtime = newestMtimeMs(path.join(targetPath, entry.name));
              if (childMtime > latest) latest = childMtime;
            }
            return latest;
          };
          const ensureOfflineBundle = async (): Promise<void> => {
            const distMtime = fs.existsSync(distHtmlPath) ? fs.statSync(distHtmlPath).mtimeMs : 0;
            const latestSourceMtime = Math.max(
              newestMtimeMs(path.resolve(rootDir, 'src')),
              newestMtimeMs(path.resolve(rootDir, 'index.html')),
              newestMtimeMs(path.resolve(rootDir, 'vite.config.ts')),
            );
            if (distMtime > 0 && distMtime >= latestSourceMtime) {
              return;
            }
            if (!pendingOfflineBuild) {
              const viteBin = path.resolve(rootDir, 'node_modules/vite/bin/vite.js');
              pendingOfflineBuild = new Promise<void>((resolve, reject) => {
                execFile(process.execPath, [viteBin, 'build'], { cwd: rootDir }, (err) => {
                  pendingOfflineBuild = null;
                  if (err) reject(err);
                  else resolve();
                });
              });
            }
            await pendingOfflineBuild;
          };

          server.middlewares.use('/__codex-images', (req, res) => {
            const sendJson = (status: number, body: Record<string, unknown>) => {
              res.statusCode = status;
              res.setHeader('Content-Type', 'application/json');
              res.setHeader('Cache-Control', 'no-store');
              res.end(JSON.stringify(body));
            };

            const isAuthorized = (): boolean => isAuthorizedWrite(req.headers);

            const rawUrl = typeof req.url === 'string' ? req.url : '/';
            const parsedUrl = new URL(rawUrl, 'http://localhost');
            const subPath = parsedUrl.pathname;

            // GET /__codex-images/file/<filename>
            if (req.method === 'GET' && subPath.startsWith('/file/')) {
              let requested = '';
              try {
                requested = decodeURIComponent(subPath.slice('/file/'.length));
              } catch {
                sendJson(400, { ok: false, error: 'Invalid filename encoding' });
                return;
              }
              if (!isSafeImageFilename(requested)) {
                sendJson(400, { ok: false, error: 'Invalid filename' });
                return;
              }
              const filePath = resolveConfinedImagePath(CARD_IMAGES_DIR, requested);
              if (!filePath || !fs.existsSync(filePath)) {
                sendJson(404, { ok: false, error: 'Image not found' });
                return;
              }
              const ext = path.extname(filePath).toLowerCase();
              const mime = ALLOWED_EXT_TO_MIME[ext];
              if (!mime) {
                sendJson(400, { ok: false, error: 'Unsupported file type' });
                return;
              }
              res.statusCode = 200;
              res.setHeader('Content-Type', mime);
              res.setHeader('X-Content-Type-Options', 'nosniff');
              res.setHeader('Referrer-Policy', 'no-referrer');
              res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
              res.setHeader('Cache-Control', 'no-store');
              fs.createReadStream(filePath).pipe(res);
              return;
            }

            // GET /__codex-images -> live manifest
            if (req.method === 'GET' && (subPath === '/' || subPath === '')) {
              const manifest = readImageManifest(CARD_IMAGES_DIR);
              sendJson(200, { ok: true, manifest });
              return;
            }

            // DELETE /__codex-images?entryId=...
            if (req.method === 'DELETE') {
              if (!isAuthorized()) {
                sendJson(403, { ok: false, error: 'unauthorized write request rejected' });
                return;
              }
              const entryId = parsedUrl.searchParams.get('entryId');
              if (!isValidEntryId(entryId)) {
                sendJson(400, { ok: false, error: 'Invalid entryId' });
                return;
              }
              void runImagesExclusive(() => {
                const manifest = readImageManifest(CARD_IMAGES_DIR);
                const existing = manifest.entries[entryId];
                if (existing?.mode === 'file' && existing.filename) {
                  removeConfinedFileIfExists(existing.filename, CARD_IMAGES_DIR);
                }
                delete manifest.entries[entryId];
                writeImageManifest(manifest, CARD_IMAGES_DIR);
                return Boolean(existing);
              })
                .then((deleted) => {
                  sendJson(200, { ok: true, deleted });
                })
                .catch(() => {
                  sendJson(500, { ok: false, error: 'Failed to remove image from src/data/images' });
                });
              return;
            }

            // POST /__codex-images -> save blob or external URL + focal metadata
            if (req.method === 'POST') {
              if (!isAuthorized()) {
                sendJson(403, { ok: false, error: 'unauthorized write request rejected' });
                return;
              }
              if (!isJsonContentType(req.headers['content-type'])) {
                sendJson(415, { ok: false, error: 'Expected application/json content type' });
                return;
              }
              let body = '';
              let bodyBytes = 0;
              let settled = false;
              req.on('error', () => {
                if (settled) return;
                settled = true;
                body = '';
                if (!res.writableEnded) {
                  sendJson(400, { ok: false, error: 'Request stream error' });
                }
              });
              req.on('data', (chunk) => {
                if (settled) return;
                const chunkBytes =
                  typeof chunk === 'string' ? Buffer.byteLength(chunk, 'utf-8') : chunk.byteLength;
                bodyBytes += chunkBytes;
                if (bodyBytes > MAX_IMAGE_BODY_BYTES) {
                  settled = true;
                  body = '';
                  sendJson(413, { ok: false, error: 'Image request exceeds 8 MB limit' });
                  return;
                }
                body += typeof chunk === 'string' ? chunk : chunk.toString('utf-8');
              });
              req.on('end', () => {
                if (settled) return;
                settled = true;
                let parsed: Record<string, unknown>;
                try {
                  parsed = JSON.parse(body) as Record<string, unknown>;
                } catch {
                  sendJson(400, { ok: false, error: 'Malformed request body' });
                  return;
                }
                const entryId = parsed.entryId;
                if (!isValidEntryId(entryId)) {
                  sendJson(400, { ok: false, error: 'Invalid entryId' });
                  return;
                }
                const focalX = clampFocal(parsed.focalX);
                const focalY = clampFocal(parsed.focalY);
                const updatedAt = new Date().toISOString();

                if (parsed.mode === 'url') {
                  if (!isSafeHttpUrl(parsed.url)) {
                    sendJson(400, { ok: false, error: 'Only http/https URLs are allowed' });
                    return;
                  }
                  const safeUrl = parsed.url.trim();
                  void runImagesExclusive(() => {
                    const manifest = readImageManifest(CARD_IMAGES_DIR);
                    const prevEntry = manifest.entries[entryId];
                    if (prevEntry?.mode === 'file' && prevEntry.filename) {
                      removeConfinedFileIfExists(prevEntry.filename, CARD_IMAGES_DIR);
                    }
                    const nextEntry = {
                      entryId,
                      mode: 'url' as const,
                      url: safeUrl,
                      focalX,
                      focalY,
                      updatedAt,
                    };
                    manifest.entries[entryId] = nextEntry;
                    writeImageManifest(manifest, CARD_IMAGES_DIR);
                    return nextEntry;
                  })
                    .then((entry) => sendJson(200, { ok: true, entry }))
                    .catch(() =>
                      sendJson(500, { ok: false, error: 'Failed to save image to src/data/images' })
                    );
                  return;
                }

                if (parsed.mode === 'blob') {
                  const mimeType =
                    typeof parsed.mimeType === 'string' ? parsed.mimeType.toLowerCase() : '';
                  const ext = ALLOWED_MIME_TO_EXT[mimeType];
                  if (!ext) {
                    sendJson(400, { ok: false, error: 'Unsupported image MIME type' });
                    return;
                  }
                  const dataBase64 =
                    typeof parsed.dataBase64 === 'string' ? parsed.dataBase64 : '';
                  if (!isCanonicalBase64(dataBase64)) {
                    sendJson(400, { ok: false, error: 'Invalid base64 image data' });
                    return;
                  }
                  const buffer = Buffer.from(dataBase64, 'base64');
                  if (buffer.length === 0 || buffer.length > MAX_IMAGE_UPLOAD_BYTES) {
                    sendJson(413, { ok: false, error: 'Image exceeds 5 MB limit' });
                    return;
                  }
                  if (!verifyImageMagicBytes(buffer, mimeType)) {
                    sendJson(400, { ok: false, error: 'Image bytes do not match declared type' });
                    return;
                  }
                  void runImagesExclusive(() => {
                    const manifest = readImageManifest(CARD_IMAGES_DIR);
                    const prevEntry = manifest.entries[entryId];
                    const filename = sanitizeImageEntryFilename(entryId, ext);
                    writeConfinedImageFile(filename, buffer, CARD_IMAGES_DIR);
                    if (
                      prevEntry?.mode === 'file' &&
                      prevEntry.filename &&
                      prevEntry.filename !== filename
                    ) {
                      removeConfinedFileIfExists(prevEntry.filename, CARD_IMAGES_DIR);
                    }
                    const nextEntry = {
                      entryId,
                      mode: 'file' as const,
                      filename,
                      focalX,
                      focalY,
                      updatedAt,
                    };
                    manifest.entries[entryId] = nextEntry;
                    writeImageManifest(manifest, CARD_IMAGES_DIR);
                    return nextEntry;
                  })
                    .then((entry) => sendJson(200, { ok: true, entry }))
                    .catch(() =>
                      sendJson(500, { ok: false, error: 'Failed to save image to src/data/images' })
                    );
                  return;
                }

                sendJson(400, { ok: false, error: 'Invalid mode' });
              });
              return;
            }

            sendJson(405, { ok: false, error: 'Method not allowed' });
          });

          server.middlewares.use('/__offline-bundle.html', (req, res) => {
            if (req.method !== 'GET') {
              res.statusCode = 405;
              res.end();
              return;
            }
            ensureOfflineBundle()
              .then(() => {
                if (!fs.existsSync(distHtmlPath)) {
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json');
                  res.end('{"ok":false,"error":"Offline bundle missing"}');
                  return;
                }
                const html = fs.readFileSync(distHtmlPath, 'utf-8');
                res.statusCode = 200;
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                if (typeof req.url === 'string' && req.url.includes('download=1')) {
                  res.setHeader('Content-Disposition', 'attachment; filename="multiverse-codex-offline.html"');
                }
                res.setHeader('Cache-Control', 'no-store');
                res.end(html);
              })
              .catch(() => {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end('{"ok":false,"error":"Failed to build offline bundle"}');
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
      // Kept intentionally high so the single-file offline HTML bundle and
      // Windows .exe launcher work with zero external asset requests (L2).
      assetsInlineLimit: 10 * 1024 * 1024,
      cssCodeSplit: false,
      rolldownOptions: {
        output: {
          codeSplitting: false,
        },
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      host: devHost,
      port: 3000,
      allowedHosts,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
