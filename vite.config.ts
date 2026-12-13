import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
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
