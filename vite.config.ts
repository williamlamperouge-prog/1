import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { codexDevMiddlewarePlugin } from './vite-plugins/codexDevMiddleware.ts';
import {
  copyUnbundledSrcAssetsPlugin,
  inlineOfflineSinglefilePlugin,
} from './vite-plugins/offlineBuildPlugins.ts';

export default defineConfig(() => {
  const allowProxyHost =
    process.env.CODEX_DEV_HOST === '0.0.0.0' ||
    process.env.VITE_ALLOW_EXTERNAL_HOST === 'true' ||
    process.env.DISABLE_HMR === 'true' ||
    Boolean(process.env.K_SERVICE || process.env.CLOUD_RUN_JOB || process.env.AI_STUDIO);
  const devHost = process.env.CODEX_DEV_HOST || (allowProxyHost ? '0.0.0.0' : '127.0.0.1');
  const allowedHosts: true | string[] = allowProxyHost ? true : ['localhost', '127.0.0.1'];
  const rootDir = import.meta.dirname;

  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      codexDevMiddlewarePlugin(rootDir),
      copyUnbundledSrcAssetsPlugin(rootDir),
      inlineOfflineSinglefilePlugin(rootDir),
    ],
    build: {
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
        '@': path.resolve(rootDir, '.'),
      },
    },
    server: {
      host: devHost,
      port: 3000,
      allowedHosts,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
