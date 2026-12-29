import fs from 'fs';
import path from 'path';
import type { Plugin } from 'vite';

/**
 * Copies `src/assets` into `dist/src/assets` so unbundled asset references
 * remain valid in production builds.
 */
export function copyUnbundledSrcAssetsPlugin(rootDir: string): Plugin {
  return {
    name: 'copy-unbundled-src-assets',
    apply: 'build',
    closeBundle(error?: Error): void {
      if (error) return;
      const distDir = path.resolve(rootDir, 'dist');
      const srcAssets = path.resolve(rootDir, 'src/assets');
      const distAssets = path.resolve(distDir, 'src/assets');
      if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
        fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
      }
    },
  };
}

/**
 * Inlines built JS & CSS into `dist/index.html` so the app runs offline
 * directly via `file://` or a standalone `.exe` wrapper with zero server.
 */
export function inlineOfflineSinglefilePlugin(rootDir: string): Plugin {
  return {
    name: 'inline-offline-singlefile',
    apply: 'build',
    closeBundle(error?: Error): void {
      if (error) return;
      const distDir = path.resolve(rootDir, 'dist');
      const htmlPath = path.resolve(distDir, 'index.html');
      if (!fs.existsSync(htmlPath)) return;
      let html = fs.readFileSync(htmlPath, 'utf-8');

      html = html.replace(
        /<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/gi,
        (tag, href: string) => {
          const cleanHref = href.replace(/^\.\//, '');
          const cssPath = path.resolve(distDir, cleanHref);
          if (!fs.existsSync(cssPath)) return tag;
          const css = fs.readFileSync(cssPath, 'utf-8');
          return `<style>${css}</style>`;
        }
      );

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
        }
      );

      fs.writeFileSync(htmlPath, html, 'utf-8');
    },
  };
}
