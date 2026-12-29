import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react() as any],
  test: {
    environment: 'jsdom',
    pool: 'threads',
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: [
      'src/utils/cyoaEngine.test.ts',
      'src/utils/exportDataFiles.test.ts',
      'src/utils/multiOrigin.test.ts',
      'src/utils/offlineBundle.test.ts',
    ],
    globals: true,
    testTimeout: 15000,
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'html'],
      include: [
        'src/utils/engine/**',
        'src/utils/prereqLogic.ts',
        'src/utils/persistedEditsSchema.ts',
        'src/utils/serialization.ts',
        'src/utils/backup/**',
        'src/utils/backupEngine.ts',
      ],
      exclude: ['src/**/*.test.{ts,tsx}'],
      thresholds: {
        lines: 50,
        functions: 50,
        branches: 40,
        statements: 50,
      },
    },
  },
});
