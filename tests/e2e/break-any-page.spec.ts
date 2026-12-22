import { test, expect, type Page } from '@playwright/test';

const panel = (page: Page) => page.locator('[data-ap-stress] section');
const status = (page: Page) => panel(page).getByRole('status');
// Attribute order changes when one is put back; what matters is each element's set.
const shape = (page: Page, sel: string) => page.locator(sel).evaluate((root) => {
  const out: string[] = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode as Element;
    out.push(n.nodeType === 3 ? n.textContent! : n.tagName + [...n.attributes].map((a) => `${a.name}=${a.value}`).sort().join('|') + ((n as HTMLInputElement).value ?? ''));
  }
  return out;
});

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }));

test('the crew list breaks, the box names what broke, and the page goes back exactly', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/break-any-page/');
  const before = await shape(page, '#demo');
  await page.locator('#sd-run').click();
  await expect(panel(page).getByRole('heading', { name: 'Stress test' })).toBeFocused();
  await expect(status(page)).toHaveText(/^\d+ problems? at 375 px wide\.$/);
  await expect(panel(page).locator('li')).toContainText([/cut off: span\.sd-role/]);
  await expect(page.locator('#demo .sd-list > li')).toHaveCount(1000);
  await expect(page.locator('#demo img').first()).toHaveAttribute('src', 'data:,');
  await expect(page.locator('#sd-run')).toHaveText('Put it back');
  await panel(page).getByRole('button', { name: 'Put the page back' }).click();
  await expect(panel(page)).toHaveCount(0);
  await expect(page.locator('#sd-run')).toBeFocused();
  await expect(page.locator('#sd-run')).toHaveText('Break it');
  expect(await shape(page, '#demo')).toEqual(before);
});

test('with the fixed CSS, the same data breaks nothing at any width', async ({ page }) => {
  await page.goto('/break-any-page/');
  await page.locator('#sd-fix').check();
  for (const [width, height] of [[320, 568], [375, 812], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.locator('#sd-run').click();
    await expect(status(page)).toHaveText(`Nothing broke at ${width} px wide. Narrow the window and check again.`);
    await page.locator('#sd-run').click();
    await expect(panel(page)).toHaveCount(0);
  }
});

test('the box can be hidden, so it never covers the end of a page for good', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/break-any-page/');
  await page.locator('#sd-run').click();
  const hide = panel(page).getByRole('button', { name: 'Hide' });
  await hide.click();
  await expect(status(page)).toBeHidden();
  await expect(panel(page).getByRole('button', { name: 'Show' })).toHaveAttribute('aria-expanded', 'false');
});

test('past 100 problems the buttons stay first and the rest go to the console', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/break-any-page/');
  await page.locator('article').evaluate((article) => {
    const box = document.createElement('div');
    for (let i = 0; i < 140; i++) {
      const p = Object.assign(document.createElement('p'), { id: `w${i}`, textContent: 'long word' });
      p.style.cssText = 'width:4rem;overflow:hidden;white-space:nowrap';
      box.append(p);
    }
    article.prepend(box);
    (window as unknown as { apStress: (r: Element) => void }).apStress(box);
  });
  await expect(status(page)).toHaveText(/^\d{3} problems at 375 px wide\.$/);
  await expect(panel(page).getByRole('button').nth(1)).toHaveText('Check again');
  await expect(panel(page).locator('li')).toHaveCount(100);
  await expect(panel(page).locator('ol + p')).toHaveText(/^and \d+ more, listed in the console$/);
});

test.describe('the bookmarklet itself', () => {
  test.use({ bypassCSP: true });

  test('runs from its own address, sends nothing, and a second click puts the page back', async ({ page }) => {
    await page.goto('/break-any-page/', { waitUntil: 'networkidle' });
    const href = await page.locator('#bm').getAttribute('href');
    expect(href).toMatch(/^javascript:/);
    const code = decodeURIComponent(href!.slice('javascript:'.length));
    expect(code).toContain(await page.locator('.snippet code').textContent().then((s) => s!.replace('apStress(document.body);\n', '')));
    const before = await shape(page, 'main');
    const sent: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith('data:')) sent.push(r.url()); });
    await page.evaluate((c) => (0, eval)(c), code);
    await expect(status(page)).toHaveText(/px wide/);
    expect(sent).toEqual([]);
    await page.evaluate((c) => (0, eval)(c), code);
    await expect(panel(page)).toHaveCount(0);
    expect(await shape(page, 'main')).toEqual(before);
  });
});

test('clicking the install button here says to drag it instead', async ({ page }) => {
  await page.goto('/break-any-page/');
  await page.locator('#bm').click();
  await expect(page.locator('#bm-note')).toContainText('Drag it to your bookmarks bar');
  await expect(panel(page)).toHaveCount(0);
});

test('without JavaScript the page still says what it changes and reports', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/break-any-page/');
  await expect(page.locator('.faults-how dt')).toHaveText(['Text', 'Numbers', 'Images', 'Lists', 'Text fields']);
  await expect(page.locator('.js-only').first()).toBeHidden();
  await context.close();
});
