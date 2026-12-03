import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import path from 'path';

const rootDir = import.meta.dirname;

/**
 * Vitest configuration.
 *
 * Unit and integration tests run in jsdom. End-to-end tests live in
 * `tests/e2e` and are executed by Playwright (`npm run test:e2e`) against a
 * running dev server bound to a real Supabase project — they are excluded here.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/unit/**/*.test.{ts,tsx}', 'tests/integration/**/*.test.{ts,tsx}'],
    exclude: ['tests/e2e/**', 'node_modules/**', 'dist/**'],
    restoreMocks: true,
    clearMocks: true,
  },
});
