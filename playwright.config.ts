import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for end-to-end smoke tests.
 *
 * These tests need a running app connected to a seeded Supabase project.
 * Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in `.env` (or export them)
 * before running `npm run test:e2e`. Without credentials the suite still runs
 * the shell tests and skips the data-backed ones with a clear reason.
 *
 * To test a deployed environment instead of the local dev server, set
 * E2E_BASE_URL (for example https://collegedesk.example.com).
 */
const PORT = 5173;
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `npm run dev -- --port ${PORT} --strictPort`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
