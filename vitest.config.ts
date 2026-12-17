import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react() as any],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.tsx'],
    globals: true,
    testTimeout: 15000,
  },
});
