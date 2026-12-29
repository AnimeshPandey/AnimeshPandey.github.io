import { readFileSync } from 'fs';
import { test, expect, type Page } from '@playwright/test';

const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const item = (number: number, title: string) => ({
  repository_url: 'https://api.github.com/repos/AnimeshPandey/AnimeshPandey.github.io',
  html_url: `https://github.com/AnimeshPandey/AnimeshPandey.github.io/pull/${number}`,
  number,
  title,
  pull_request: { merged_at: new Date(Date.UTC(2026, 11, 28) - number * 36e5).toISOString() },
});

const stub = async (page: Page, items: object[], built: object[] = []) => {
  const headers = { 'access-control-allow-origin': '*' };
  await page.route('https://frontendcasebook.com/releases/log.json', (route) => route.fulfill({ headers, json: { items: built } }));
  await page.route('https://api.github.com/**', (route) => route.fulfill({ headers, json: { total_count: items.length, items } }));
};

test('release notes list merged changes under the page policy and fit a narrow screen', async ({ page }) => {
  const blocked: string[] = [];
  page.on('console', (m) => m.text().includes('Content Security Policy') && blocked.push(m.text()));
  await page.setViewportSize({ width: 280, height: 653 });
  await stub(page, [item(1, '<img src=x onerror=alert(1)>'), item(2, `${'a'.repeat(120)} 🎉 नमस्ते`)]);
  await page.goto('/releases/');
  await expect(page.getByRole('link', { name: '<img src=x onerror=alert(1)>' })).toBeVisible();
  await expect(page.locator('[data-status]')).toContainText('2 changes since');
  await expect(page.locator('[data-list] img')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(blocked).toEqual([]);
});

test('the footer button opens the release notes, one entry per day', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await stub(page, [item(1, 'Add a thing'), item(2, 'Fix a thing'), item(40, 'Add an older thing')]);
  await page.goto('/');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Release notes' }).click();
  await expect(page).toHaveURL(/\/releases\/$/);
  await expect(page.locator('.rel-day')).toHaveCount(2);
  await expect(page.locator('[data-list] h2')).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('links the page a Casebook change added, filters by kind, and passes axe', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await stub(page, [item(2, 'Fix a thing'), item(3, 'CI: shard the tests')], [{ at: new Date(Date.UTC(2026, 11, 28)).toISOString(), project: 'frontendcasebook', kind: 'new', number: 1, title: 'Add a case on labels', url: 'https://github.com/AnimeshPandey/frontendcasebook/pull/1', pages: [{ url: '/labels/', title: 'The labels', type: 'Case' }] }]);
  await page.goto('/releases/');
  await expect(page.getByRole('link', { name: 'The labels' })).toHaveAttribute('href', 'https://frontendcasebook.com/labels/');
  await expect(page.getByRole('link', { name: 'CI: shard the tests' })).toBeHidden();
  await page.getByRole('group', { name: 'Show' }).getByRole('button', { name: 'New 1' }).click();
  await expect(page.getByRole('link', { name: 'The labels' })).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Find' }).fill('fix a');
  await expect(page.locator('[data-status]')).toContainText('1 match since');
  await page.evaluate(axeSource);
  expect(await page.evaluate(async () => (await (window as any).axe.run('main', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })).violations.map((v: any) => `${v.id}: ${v.nodes[0].target}`))).toEqual([]);
});

const changes = (hoursAgo: number[], titles: string[]) => ({
  items: titles.map((title, i) => ({ title, at: new Date(Date.now() - hoursAgo[i] * 36e5).toISOString(), in: 'frontendcasebook' })),
});
const feed = (page: Page, body: object) => page.route('**/releases/latest.json', (route) => route.fulfill({ json: body }));
const tag = (page: Page) => page.locator('[data-news]');

test('the home page hangs a tag with the newest change until it is dismissed', async ({ page }) => {
  await feed(page, changes([1, 2], ['Add the newest thing', 'Add an older thing']));
  await page.goto('/');
  await expect(tag(page)).toContainText('Just shipped');
  await expect(tag(page)).toContainText('Add the newest thing');
  await expect(tag(page)).toContainText('frontendcasebook');
  await tag(page).getByRole('button', { name: 'Dismiss' }).click();
  await expect(tag(page)).toBeHidden();
  await page.reload();
  await page.waitForTimeout(1500);
  await expect(tag(page)).toBeHidden();
});

test('a returning visitor sees how much is new, and the notes mark it', async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('releases-seen')) localStorage.setItem('releases-seen', new Date(Date.UTC(2026, 11, 27)).toISOString()); });
  await feed(page, changes([1, 2], ['Add the newest thing', 'Add an older thing']));
  await stub(page, [item(1, 'Change after'), item(72, 'Change before')]);
  await page.goto('/');
  await expect(tag(page)).toContainText('2 new since you last looked');
  await tag(page).getByRole('link', { name: /Release notes/ }).click();
  await expect(page.locator('li.is-new')).toContainText('Change after');
  await expect(page.locator('li.is-new')).toHaveCount(1);
});

test('with no room for the tag, only the dot shows', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 260 });
  await feed(page, changes([1], ['Add the newest thing']));
  await page.addInitScript(() => localStorage.setItem('releases-seen', '2020-01-01T00:00:00Z'));
  await page.goto('/');
  await expect(page.locator('[data-ships]')).toHaveClass(/has-news/);
  await page.waitForTimeout(1600);
  await expect(tag(page)).toBeHidden();
});

for (const width of [280, 375, 1440]) {
  test(`the tag fits at ${width} px with a long title and stays above the dock`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await feed(page, changes([1], [`${'a'.repeat(120)} ${'long words '.repeat(12)} 🎉 नमस्ते <img src=x>`]));
    await page.goto('/');
    await expect(tag(page)).toBeVisible();
    await expect(tag(page).locator('img')).toHaveCount(0);
    await page.waitForTimeout(1300);
    const box = (await tag(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.height).toBeLessThanOrEqual(200);
    const dock = await page.locator('.dock').boundingBox();
    if (dock) expect(box.y + box.height).toBeLessThanOrEqual(dock.y + 2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect.poll(async () => {
      const last = (await page.locator('.site-footer .meta').boundingBox())!;
      return (await tag(page).boundingBox())!.y - last.y - last.height;
    }).toBeGreaterThanOrEqual(0);
  });
}

for (const scheme of ['light', 'dark'] as const) {
  test(`the tag passes axe in ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await feed(page, changes([1], ['Add the newest thing']));
    await page.goto('/');
    await expect(tag(page)).toBeVisible();
    await page.evaluate(axeSource);
    const found = await page.evaluate(async () => (await (window as any).axe.run('[data-news]', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } })).violations.map((v: any) => `${v.id}: ${v.nodes[0].target}`));
    expect(found).toEqual([]);
  });
}
