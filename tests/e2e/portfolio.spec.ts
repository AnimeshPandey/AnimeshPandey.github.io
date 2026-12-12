import { test, expect } from '@playwright/test';

test.describe('Portfolio home', () => {
  test('loads with main landmarks and title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Animesh Pandey/i);
    await expect(page.locator('main, #hero').first()).toBeVisible();
    await expect(page.locator('.platform-header, header').first()).toBeVisible();
  });

  test('links to Casebook', async ({ page }) => {
    await page.goto('/');
    const link = page.getByRole('link', { name: /casebook|explore the casebook/i }).first();
    await expect(link).toHaveAttribute('href', 'https://frontendcasebook.com/');
  });

  test('old /cases/ URLs redirect to frontendcasebook.com', async ({ page }) => {
    await page.route('https://frontendcasebook.com/**', (route) => route.fulfill({ body: 'moved' }));
    await page.goto('/cases/key-prop-identity/?track=react#takeaway');
    await expect(page).toHaveURL('https://frontendcasebook.com/key-prop-identity/?track=react#takeaway');
  });

  test('theme control exists in header', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#theme-pick-btn-header, .theme-pick-btn').first()).toBeVisible();
  });

  test('sw-migrate script is present', async ({ page }) => {
    await page.goto('/');
    const res = await page.request.get('/assets/sw-migrate.js');
    expect(res.ok()).toBeTruthy();
  });

  test('404 page loads', async ({ page }) => {
    const res = await page.goto('/this-route-does-not-exist-xyz');
    expect(res?.status()).toBe(404);
  });
});

test.describe('Skills', () => {
  test('every skill chip links to its proof', async ({ page }) => {
    await page.goto('/');
    const chips = page.locator('#skills a.sv-chip');
    await expect(chips).toHaveCount(15);
    for (const chip of await chips.all()) {
      const href = (await chip.getAttribute('href'))!;
      if (href.startsWith('#')) await expect(page.locator(`.pc${href}`)).toHaveCount(1);
      else expect(href).toMatch(/^https:\/\/(frontendcasebook\.com\/[a-z0-9-]+\/|github\.com\/AnimeshPandey\/AnimeshPandey\.github\.io\/tree\/main\/)/);
    }
  });

  test('a project chip scrolls to its card', async ({ page }) => {
    await page.goto('/');
    await page.locator('#skills a.sv-chip', { hasText: 'Design systems' }).click();
    await expect(page.locator('#proj-components')).toBeInViewport();
  });
});

test.describe('About and Contact', () => {
  test('career legend names each role with years; FAQ lives in Contact without duplicate schema', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#about .career-key')).toHaveText([/Vassar Labs\s*2019–21/, /Tekion\s*2021–25/, /Lifesight\s*2025–now/]);
    await expect(page.locator('#contact .faq-item')).toHaveCount(3);
    await expect(page.locator('#about .faq-item')).toHaveCount(0);
    await expect(page.locator('[itemtype*="FAQPage"]')).toHaveCount(0);
    expect(await page.locator('script[type="application/ld+json"]').allTextContents()).toContainEqual(expect.stringContaining('"FAQPage"'));
  });
});
