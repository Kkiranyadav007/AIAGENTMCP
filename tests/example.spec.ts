import { test, expect } from '@playwright/test';

test('homepage has title and links', async ({ page }) => {
  await page.goto('https://playwright.dev/');

  await expect(page).toHaveTitle(/Playwright/);
  const getStarted = page.locator('text=Get started');
  await expect(getStarted).toHaveCount(1);
});
