import { expect, test, type Page } from '@playwright/test';

/**
 * Public-page smoke tests.
 *
 * The app deliberately renders a configuration screen when the Supabase
 * environment variables are missing. Tests that need live data detect this and
 * skip with an explanatory message rather than failing spuriously.
 */

async function isAppConfigured(page: Page): Promise<boolean> {
  await page.goto('/');
  await expect(page.locator('#root')).not.toBeEmpty();
  const bodyText = await page.locator('body').innerText();
  return !bodyText.includes('CollegeDesk is not configured');
}

test.describe('application shell', () => {
  test('serves the SPA with the CollegeDesk document title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/CollegeDesk/i);
    await expect(page.locator('#root')).toBeVisible();
    await expect(page.locator('#root')).not.toBeEmpty();
  });

  test('renders either the home page or the configuration notice', async ({ page }) => {
    await page.goto('/');
    const body = page.locator('body');
    await expect(body).toContainText(/CollegeDesk/);
    await expect(body).toContainText(/CollegeDesk is not configured|CollegeDesk/);
  });
});

test.describe('public pages', () => {
  test('home page shows the institution name and sign-in links', async ({ page }) => {
    const configured = await isAppConfigured(page);
    test.skip(!configured, 'Requires a seeded Supabase project (VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY).');

    await expect(page.getByRole('heading', { name: 'CollegeDesk', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: /student login/i }).first()).toBeVisible();
  });

  test('admission enquiry page exposes the enquiry form', async ({ page }) => {
    const configured = await isAppConfigured(page);
    test.skip(!configured, 'Requires a seeded Supabase project (VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY).');

    await page.goto('/admission');
    await expect(page.getByRole('heading', { name: /admission/i }).first()).toBeVisible();
    await expect(page.getByLabel(/full name/i).first()).toBeVisible();
  });

  test('track request page asks for a reference number', async ({ page }) => {
    const configured = await isAppConfigured(page);
    test.skip(!configured, 'Requires a seeded Supabase project (VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY).');

    await page.goto('/track');
    await expect(page.getByRole('heading', { name: /track/i }).first()).toBeVisible();
    await expect(page.getByLabel(/reference/i).first()).toBeVisible();
  });

  test('student login page shows email and password fields', async ({ page }) => {
    const configured = await isAppConfigured(page);
    test.skip(!configured, 'Requires a seeded Supabase project (VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY).');

    await page.goto('/student/login');
    await expect(page.getByLabel(/email/i).first()).toBeVisible();
    await expect(page.getByLabel(/password/i).first()).toBeVisible();
  });

  test('unknown routes fall back to the home page', async ({ page }) => {
    const configured = await isAppConfigured(page);
    test.skip(!configured, 'Requires a seeded Supabase project (VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY).');

    await page.goto('/this-route-does-not-exist');
    await expect(page).toHaveURL(/\/$/);
  });
});
