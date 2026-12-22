import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react() as any],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: [
      'src/utils/cyoaEngine.test.ts',
      'src/utils/exportDataFiles.test.ts',
      'src/utils/multiOrigin.test.ts',
      'src/utils/offlineBundle.test.ts',
    ],
    globals: true,
    testTimeout: 15000,
  },
});
