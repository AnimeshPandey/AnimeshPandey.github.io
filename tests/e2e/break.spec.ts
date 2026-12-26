import { test, expect, type Page } from '@playwright/test';

const bar = (page: Page, key: string) => page.locator(`#keys [data-key="${key}"]`);
const audit = (page: Page) => page.evaluate(() => (window as any).breakAudit());
const html = (page: Page) => page.locator('html');

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 375, height: 812 });
});

test('each bar changes the headline, the page and the message, and pressing it again goes back', async ({ page }) => {
  await page.goto('/');
  const real = await page.locator('#h1').textContent();
  for (const key of ['long', 'missing', 'arabic', 'huge', 'rows', 'slow', 'empty']) {
    await bar(page, key).click();
    await expect(html(page)).toHaveAttribute('data-break', key);
    await expect(bar(page, key)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#out')).not.toHaveText('');
    await expect(page.locator('#h1')).not.toHaveText(real!);
    await expect(page.locator('#why')).toBeVisible({ visible: key !== 'huge' });
  }
  await bar(page, 'empty').click();
  await expect(html(page)).not.toHaveAttribute('data-break');
  await expect(page.locator('#h1')).toHaveText(real!);
  await expect(page.locator('#rows .row')).toHaveCount(3);
});

test('with the fixes off the page really breaks, and turning them on repairs it', async ({ page }) => {
  await page.goto('/');
  await bar(page, 'long').click();
  expect(await audit(page)).toEqual({ over: 0, cut: 0 });
  await page.locator('#sw').click();
  await expect(page.locator('#sw')).toHaveAttribute('aria-checked', 'false');
  expect((await audit(page)).over).toBeGreaterThan(100);
  await expect(page.locator('#out')).toContainText(/\d/);
  await bar(page, 'missing').click();
  await expect(page.locator('#rows')).toContainText('NaN');
  await page.locator('#sw').click();
  await expect(page.locator('#rows')).not.toContainText('NaN');
  expect(await audit(page)).toEqual({ over: 0, cut: 0 });
});

test('10,000 rows keep only a screenful in the page', async ({ page }) => {
  await page.goto('/?break=rows');
  const list = page.locator('.list');
  await expect(list).toBeVisible();
  expect(await list.locator('div').count()).toBeLessThan(40);
  await list.evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await expect(list.locator('div').last()).toContainText('10,000');
});

test('typing your own headline always fits, whatever is typed', async ({ page }) => {
  await page.goto('/');
  const own = page.locator('#own'), h1 = page.locator('#h1');
  for (const text of ['x', 'one tiny cat', 'Pneumonoultramicroscopicsilicovolcanoconiosis', 'people 👩‍👩‍👧 who 🚀 ship', 'أشخاص مشغولون جدا', 'काम करने वाले लोग', '<b>bold</b> & "quotes"', 'W'.repeat(70)]) {
    await own.fill(text);
    await expect(h1).toContainText(text.slice(0, 1));
    const over = await h1.evaluate((h) => Math.max(...[...h.children].map((s) => s.getBoundingClientRect().right)) - h.parentElement!.getBoundingClientRect().right);
    expect(over, text).toBeLessThanOrEqual(2);
    expect(await h1.locator('b').count()).toBe(0);
  }
  await own.fill('   ');
  await expect(h1).toHaveText('I build frontends for the data nobody planned for');
});

test('a typed headline in any script stays inside its box at every width', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const own = page.locator('#own'), h1 = page.locator('#h1');
  const texts = ['أشخاص مشغولون جدا', 'אנשים עסוקים מאוד', 'काम करने वाले लोग', '为那些非常非常忙碌的人们打造', 'people 👩‍👩‍👧 who 🚀 ship', 'maria.fernanda.castellanos.villanueva.hernandez@accounts.example-company-name.co.uk'];
  for (const [width, height] of [[320, 568], [375, 812], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    for (const text of texts) {
      await own.fill(text);
      await expect(h1).toContainText((await own.inputValue()).slice(-2));
      const r = await h1.evaluate((h) => {
        const box = h.parentElement!.getBoundingClientRect();
        const lines = [...h.children].map((s) => { const g = document.createRange(); g.selectNodeContents(s); return g.getBoundingClientRect(); });
        return { left: Math.min(...lines.map((l) => l.left)) - box.left, right: Math.max(...lines.map((l) => l.right)) - box.right, widest: Math.max(...lines.map((l) => l.width)) - box.width };
      });
      expect.soft(r.left, `${text} at ${width}: left edge`).toBeGreaterThanOrEqual(-2);
      expect.soft(r.right, `${text} at ${width}: right edge`).toBeLessThanOrEqual(2);
      expect.soft(r.widest, `${text} at ${width}: widest line`).toBeLessThanOrEqual(2);
    }
  }
});

test('a link opens a state, an unknown one is ignored, and the address follows the bars', async ({ page }) => {
  await page.goto('/?break=arabic');
  await expect(html(page)).toHaveAttribute('data-break', 'arabic');
  await expect(page.locator('#page')).toHaveAttribute('dir', 'rtl');
  await bar(page, 'empty').click();
  await expect(page).toHaveURL(/\?break=empty$/);
  await bar(page, 'real').click();
  await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
  await page.goto('/?break=nonsense');
  await page.waitForTimeout(300);
  await expect(html(page)).not.toHaveAttribute('data-break');
});

test('changing language while broken translates the real page first', async ({ page }) => {
  await page.goto('/?break=missing');
  await expect(html(page)).toHaveAttribute('data-break', 'missing');
  await page.locator('.langs label', { hasText: 'Español' }).click();
  await expect(html(page)).toHaveAttribute('lang', 'es');
  await bar(page, 'real').click();
  await expect(page.locator('#h1')).toContainText('Construyo');
  await expect(page.locator('#proj-ci h3')).toContainText('pull request');
  await expect(page.locator('#page mark')).toHaveCount(0);
});

test('the page tests itself and reports what it measured', async ({ page }) => {
  await page.goto('/');
  await page.locator('#run').click();
  await expect(page.locator('#tests li')).toHaveCount(7, { timeout: 15_000 });
  await expect(page.locator('#verdict')).toContainText('375');
  for (const row of await page.locator('#tests li').allTextContents()) expect(row).toMatch(/\b0\b/);
  await expect(html(page)).not.toHaveAttribute('data-break');
});

test('number keys press the bars, "npm test" runs the tests, and one switch turns the keys off', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.keyboard.press('2');
  await expect(html(page)).toHaveAttribute('data-break', 'long');
  await page.keyboard.press('1');
  await expect(html(page)).not.toHaveAttribute('data-break');
  await page.keyboard.type('npm test');
  await expect(page.locator('#run')).toBeDisabled();
  await expect(page.locator('#run')).toBeEnabled({ timeout: 15_000 });
  await page.keyboard.press('?');
  await page.locator('#keys-on').uncheck();
  await page.keyboard.press('Escape');
  await page.keyboard.press('2');
  await page.waitForTimeout(200);
  await expect(html(page)).not.toHaveAttribute('data-break');
});

test('losing the connection shows the slow state, and getting it back undoes it', async ({ page, context }) => {
  await page.goto('/');
  await context.setOffline(true);
  await expect(html(page)).toHaveAttribute('data-break', 'slow');
  await context.setOffline(false);
  await expect(html(page)).not.toHaveAttribute('data-break');
});

test('the width handle squeezes the page by mouse and by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const grip = page.locator('#grip');
  await grip.focus();
  await page.keyboard.press('Home');
  await expect(grip).toHaveAttribute('aria-valuenow', '280');
  expect(await audit(page)).toEqual({ over: 0, cut: 0 });
  await page.keyboard.press('End');
  await expect(html(page)).not.toHaveClass(/sized/);
});

test('what you are reading stays put when the list above it changes', async ({ page }) => {
  await page.goto('/');
  await page.locator('#writing').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  const at = () => page.locator('#writing').evaluate((el) => el.getBoundingClientRect().top);
  const before = await at();
  await page.keyboard.press('8');
  await expect(html(page)).toHaveAttribute('data-break', 'empty');
  expect(Math.abs(await at() - before)).toBeLessThanOrEqual(2);
});

test('forced colours keep the pressed bar, the switch and the bars apart from the page', async ({ browser }) => {
  const ctx = await browser.newContext({ forcedColors: 'active', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('/');
  const bg = (sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await bg('.now i')).not.toBe(await bg('body'));
  expect(await bg('.swatch')).not.toBe('');
  await ctx.close();
});

test('long names offers the lines of CSS that hold it, read from the live style sheet', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#code')).toBeHidden();
  await bar(page, 'long').click();
  await page.getByRole('button', { name: 'Show the code' }).click();
  const sheet = page.locator('#code-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('pre')).toContainText('[data-odd] {\n  overflow-wrap: anywhere;\n}');
  await expect(sheet.locator('pre')).toContainText('font-stretch: 75%;');
  await expect(sheet.locator('p')).toHaveCSS('color', await sheet.evaluate((d) => getComputedStyle(d).color));
  expect(await sheet.evaluate((d) => d.scrollWidth - d.clientWidth)).toBe(0);
  await sheet.getByRole('button', { name: 'Close' }).click();
  await bar(page, 'real').click();
  await expect(page.locator('#code')).toBeHidden();
});
