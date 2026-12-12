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

// design-backlog idea #5: #skills chips for unambiguously-mapped skills get
// upgraded, client-side, to real Casebook links + article counts sourced from
// assets/casebook-stats.json (itself generated at build time from the
// casebook's own hub-facets.json) — never a hand-typed number.
test.describe('Skill chip Casebook cross-links', () => {
  test('mapped skill chip becomes a real, counted Casebook link', async ({ page }) => {
    const reactCount = 66;
    await page.route('https://frontendcasebook.com/casebook-stats.json', (route) =>
      route.fulfill({ json: { categories: { react: { label: 'React', count: reactCount } } } })
    );

    await page.goto('/');
    // "React", "React Native" and "React Query" all map to the same
    // Casebook category, so scope to the chip whose .sv-chip-text is
    // exactly "React" — a plain hasText filter on the chip itself also
    // matches the appended count span's text (e.g. "React" + "66").
    const reactLink = page
      .locator('a.sv-chip')
      .filter({ has: page.locator('.sv-chip-text', { hasText: /^React$/ }) });
    await expect(reactLink).toHaveAttribute('href', 'https://frontendcasebook.com/library/?category=react');
    await expect(reactLink).toHaveAttribute('data-skill-casebook-link', 'react');
    await expect(reactLink.locator('.sv-chip-text')).toHaveText('React');
    await expect(reactLink.locator('.sv-chip-count')).toHaveText(`${reactCount} articles`);
  });

  test('unmapped skill chip is left as plain text, not a link', async ({ page }) => {
    await page.goto('/');
    // "Design Systems" spans multiple ambiguous Casebook categories and is
    // deliberately excluded from SKILL_TO_CATEGORY — it must stay a <span>.
    const chip = page.locator('.sv-chip', { hasText: 'Design Systems' });
    await expect(chip).toBeVisible();
    await expect(page.locator('a.sv-chip', { hasText: 'Design Systems' })).toHaveCount(0);
  });
});
