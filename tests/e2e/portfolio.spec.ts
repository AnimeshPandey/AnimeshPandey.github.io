import { test, expect } from '@playwright/test';

test.describe('Portfolio home', () => {
  test('loads with main landmarks and title, and the headline comes before anything else in main', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Animesh Pandey/i);
    await expect(page.locator('.platform-header')).toBeVisible();
    await expect(page.locator('main h1')).toHaveText('I build frontends for the data nobody planned for');
    expect(await page.evaluate(() => document.querySelector('main')!.textContent!.trim().startsWith('I build frontends'))).toBe(true);
  });

  test('links to the Casebook, the book and the open source tools', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#open h3 a')).toHaveText(['The Frontend Casebook', 'Frontend Design Mastery', 'Open source tools']);
    await expect(page.locator('#open h3 a').first()).toHaveAttribute('href', 'https://frontendcasebook.com/');
    await expect(page.locator('#open .tools h3 a')).toHaveAttribute('href', 'https://frontendcasebook.com/open-source/');
    await expect(page.locator('#open .pkgs li')).toHaveCount(6);
  });

  test('old /cases/ URLs redirect to frontendcasebook.com', async ({ page }) => {
    await page.route('https://frontendcasebook.com/**', (route) => route.fulfill({ body: 'moved' }));
    await page.goto('/cases/key-prop-identity/?track=react#takeaway');
    await expect(page).toHaveURL('https://frontendcasebook.com/key-prop-identity/?track=react#takeaway');
  });

  test('every old section and project link still lands', async ({ page }) => {
    await page.goto('/');
    for (const id of ['work', 'experience', 'projects', 'skills', 'writing', 'about', 'education', 'contact']) await expect(page.locator(`#${id}`)).toHaveCount(1);
    await expect(page.locator('[id^="proj-"]')).toHaveCount(15);
    await page.goto('/#proj-bundle');
    await expect(page.locator('#proj-bundle')).toHaveAttribute('open', '');
    await expect(page.locator('#proj-bundle .how')).toBeVisible();
  });

  test('sw-migrate script is present', async ({ page }) => {
    const res = await page.request.get('/assets/sw-migrate.js');
    expect(res.ok()).toBeTruthy();
  });

  test('a missing page says what is missing, fits it, and keeps the old article links working', async ({ page }) => {
    const res = await page.goto('/this-route-does-not-exist-xyz');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toContainText('/this-route-does-not-exist-xyz is missing');
    await page.setViewportSize({ width: 320, height: 800 });
    await expect.poll(() => page.locator('h1').evaluate((h) => Math.round(Math.max(...[...h.children].map((s) => s.getBoundingClientRect().right))))).toBeLessThanOrEqual(305);
    await page.goto('/how-well-do-you-know-this');
    await expect(page).toHaveURL(/\/how-well-do-you-know-this\/$/);
    for (const p of ['/labs/index.html', '/designs/index.html', '/CONTRIBUTING.html', '/104-desktop-shells-and-long-lived-clients/index.html']) {
      await page.goto(p);
      await expect(page).toHaveURL(new RegExp(`/frontend-design-mastery${p.replace(/\./g, '\\.')}$`));
    }
  });

  test('local runs never load the analytics beacon', async ({ page }) => {
    const beacon: string[] = [];
    page.on('request', (r) => { if (r.url().includes('cloudflareinsights')) beacon.push(r.url()); });
    for (const p of ['/', '/this-route-does-not-exist-xyz']) await page.goto(p, { waitUntil: 'load' });
    expect(beacon).toEqual([]);
  });

  test('the missing page draws a catalogue whose drawers come out empty', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/404.html');
    const stage = page.locator('#drawers');
    await expect(stage.locator('svg')).toBeAttached();
    await expect(stage).toHaveAttribute('role', 'img');
    await expect(page.locator('#drawers-read')).toHaveText('Pull a drawer');
    await stage.scrollIntoViewIfNeeded();
    const box = (await stage.boundingBox())!;
    await page.mouse.move(box.x + box.width * 192 / 400, box.y + box.height * 174 / 320);
    await expect(page.locator('#drawers-read')).toHaveText('drawer 2·2 · empty');
    await page.mouse.move(1, 1);
    await expect(page.locator('#drawers-read')).toHaveText('Pull a drawer');
    expect(errors).toEqual([]);
  });

  test('the pond swims, and Pause stops it', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    const koi = page.locator('#koi'), btn = page.locator('#koi-pause');
    await koi.scrollIntoViewIfNeeded();
    await expect(btn).toHaveClass(/ready/);
    await expect(btn).toHaveText('Pause');
    const frame = () => koi.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const first = await frame();
    await expect.poll(frame).not.toBe(first);
    await btn.click();
    await expect(btn).toHaveText('Play');
    const held = await frame();
    await page.waitForTimeout(300);
    expect(await frame()).toBe(held);
    expect(errors).toEqual([]);
  });

  test('the Tian Tan band draws the figure, drifts its mist, and holds still under reduced motion', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    const bed = page.locator('.bed.rest');
    await expect(bed).toHaveAttribute('aria-label', /Tian Tan Buddha/);
    await bed.scrollIntoViewIfNeeded();
    await expect(bed).toHaveClass(/\bon\b/);
    const inked = await bed.locator('canvas.land').evaluate((c: HTMLCanvasElement) => {
      const d = c.getContext('2d')!.getImageData(0, c.height * 0.45 | 0, c.width, 1).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i]) n++;
      return n;
    });
    expect(inked).toBeGreaterThan(20);
    const shift = () => bed.locator('.m1').evaluate((m) => getComputedStyle(m).transform);
    const first = await shift();
    await expect.poll(shift).not.toBe(first);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await shift()).toBe('none');
    for (const el of await bed.locator('.kite, .petal, .fly').all()) await expect(el).toBeHidden();
    expect(await bed.locator('.life .sw').first().evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
    expect(errors).toEqual([]);
  });

  test('the band draws the statue from the toned photo, and Save-Data keeps the trace', async ({ page }) => {
    const photo = async (p: typeof page, saveData: boolean) => {
      let asked = 0;
      p.on('request', (r) => { if (r.url().includes('/assets/buddha-photo.webp')) asked++; });
      if (saveData) await p.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
      await p.goto('/');
      const bed = p.locator('.bed.rest');
      await bed.scrollIntoViewIfNeeded();
      await expect(bed).toHaveClass(/\bon\b/);
      return asked;
    };
    expect(await photo(page, true)).toBe(0);
    expect(await photo(await page.context().newPage(), false)).toBe(1);
  });

  test('a tap on the pond drops a pellet that a koi swims over and eats', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const koi = page.locator('#koi');
    await koi.evaluate((c) => c.scrollIntoView({ block: 'center' }));
    await expect(page.locator('#koi-pause')).toHaveClass(/ready/);
    await koi.click();
    // A pellet may rest on a pad first, or be nibbled before it is taken.
    await expect(koi).toHaveAttribute('data-fed', /^[1-9]/, { timeout: 15000 });
  });

  test('the pond still loads and swims when a slow phone reports visibility late, in one batch', async ({ page }) => {
    await page.addInitScript(() => {
      const IO = window.IntersectionObserver;
      window.IntersectionObserver = class extends IO {
        constructor(cb: IntersectionObserverCallback, o?: IntersectionObserverInit) {
          let buf: IntersectionObserverEntry[] = [], t = 0;
          super((es, io) => { buf.push(...es); if (!t) t = window.setTimeout(() => { const b = buf; buf = []; t = 0; cb(b, io); }, 800); }, o);
        }
      };
    });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const koi = page.locator('#koi');
    await koi.evaluate((c) => c.scrollIntoView({ block: 'center' }));
    await expect(page.locator('#koi-pause')).toHaveClass(/ready/);
    await page.waitForTimeout(1000);
    await koi.evaluate((c) => new Promise<void>((done) => {
      scrollTo(0, 0);
      requestAnimationFrame(() => requestAnimationFrame(() => { c.scrollIntoView({ block: 'center' }); done(); }));
    }));
    await page.waitForTimeout(1200);
    const frame = () => koi.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const first = await frame();
    await expect.poll(frame, { timeout: 5000 }).not.toBe(first);
  });

  test('the missing page is one wide pond: the ways out float on lily pads and the koi spell 404', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/404.html');
    const koi = page.locator('.nf .pond #koi'), btn = page.locator('#koi-pause'), pads = page.locator('.nf .pond .lilies a');
    await expect(btn).toHaveClass(/ready/);
    await expect(btn).toHaveText('Pause the koi');
    await expect(pads).toHaveCount(5);
    await koi.scrollIntoViewIfNeeded();
    await expect(koi).toHaveAttribute('data-spelled', '1', { timeout: 10000 });
    const wrong = () => page.evaluate(() => {
      const pond = document.querySelector('.nf .pond')!.getBoundingClientRect(), out: string[] = [];
      const rects = [...document.querySelectorAll('.lilies a')].map((a) => a.getBoundingClientRect());
      if (pond.width < document.documentElement.clientWidth - 1) out.push('pond is not full width');
      if (document.documentElement.scrollWidth > document.documentElement.clientWidth) out.push('sideways scroll');
      rects.forEach((r, i) => {
        if (r.left < pond.left || r.right > pond.right || r.top < pond.top || r.bottom > pond.bottom) out.push(`pad ${i} leaves the water`);
        rects.slice(i + 1).forEach((o, j) => { if (r.right > o.left + 1 && r.left < o.right - 1 && r.bottom > o.top + 1 && r.top < o.bottom - 1) out.push(`pads ${i} and ${i + j + 1} overlap`); });
      });
      return out;
    });
    for (const [width, height] of [[1280, 720], [900, 700], [1024, 768], [375, 812], [320, 640], [280, 600]]) {
      await page.setViewportSize({ width, height });
      await expect.poll(wrong, `${width}x${height}`).toEqual([]);
    }
    await page.setViewportSize({ width: 375, height: 812 });
    const big = await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await expect.poll(wrong, 'text at 200%').toEqual([]);
    await big.evaluate((e) => (e as Element).remove());
    await page.setViewportSize({ width: 1280, height: 720 });
    await koi.scrollIntoViewIfNeeded();
    await koi.click({ position: { x: 200, y: 120 } });
    await expect(koi).toHaveAttribute('data-fed', /^[1-9]/, { timeout: 20000 });
    const frame = () => koi.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const first = await frame();
    await expect.poll(frame).not.toBe(first);
    await btn.click();
    await expect(btn).toHaveText('Play the koi');
    const held = await frame();
    await page.waitForTimeout(300);
    expect(await frame()).toBe(held);
    await pads.filter({ hasText: 'Work' }).click();
    await expect(page).toHaveURL(/\/#work$/);
    expect(errors).toEqual([]);
  });

  test('with reduced motion the still pond already reads 404', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/404.html');
    const koi = page.locator('#koi');
    await koi.scrollIntoViewIfNeeded();
    await expect(koi).toHaveAttribute('data-spelled', '1', { timeout: 10000 });
    await expect(page.locator('#koi-pause')).toHaveText('Play the koi');
    const held = await koi.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    await page.waitForTimeout(300);
    expect(await koi.evaluate((c: HTMLCanvasElement) => c.toDataURL())).toBe(held);
  });

  test('without scripting the missing page still lists the ways out', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/404.html');
    await expect(page.getByRole('navigation', { name: 'Ways out' }).getByRole('link')).toHaveCount(5);
    await expect(page.getByRole('link', { name: 'The Frontend Casebook' })).toBeVisible();
    await context.close();
  });

  test('a guessed Spanish or Hindi address opens the real page in that language', async ({ page }) => {
    await page.goto('/hi/review-desk/?from=guess');
    await expect(page).toHaveURL(/\/review-desk\/\?from=guess$/);
    expect(new URL(page.url()).pathname).toBe('/review-desk/');
    expect(await page.evaluate(() => localStorage.getItem('locale'))).toBe('hi');
    await page.goto('/es/redesign-2026');
    await expect(page).toHaveURL(/:\d+\/redesign-2026\/$/);
    expect(await page.evaluate(() => localStorage.getItem('locale'))).toBe('es');
  });

  test('a language address with no page behind it stays a 404', async ({ page }) => {
    for (const path of ['/hi/no-such-page/', '/es//example.com/']) {
      await page.goto(path);
      await expect(page.locator('h1')).toContainText('is missing');
      await page.waitForTimeout(400);
      expect(new URL(page.url()).pathname).toBe(path);
      expect(await page.evaluate(() => localStorage.getItem('locale'))).toBeNull();
    }
  });

  test('the pond starts still under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const koi = page.locator('#koi'), btn = page.locator('#koi-pause');
    await koi.scrollIntoViewIfNeeded();
    await expect(btn).toHaveClass(/ready/);
    await expect(btn).toHaveText('Play');
    await expect.poll(() => koi.evaluate((c: HTMLCanvasElement) => c.width)).not.toBe(300);
    const held = await koi.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    await page.waitForTimeout(300);
    expect(await koi.evaluate((c: HTMLCanvasElement) => c.toDataURL())).toBe(held);
  });

  test('feeding the koi from the hero feeds the pair, then the pond', async ({ page }) => {
    await page.goto('/');
    const cue = page.locator('#hero .to-pond'), koi = page.locator('#koi');
    await expect(cue).toHaveText('Feed the koi');
    await expect(cue).toHaveAttribute('href', '#pond');
    await cue.click();
    await expect(cue).toHaveClass(/fed/);
    await expect(page.locator('#pond')).toBeInViewport({ ratio: .6 });
    await expect(koi).toHaveAttribute('data-fed', /^[1-9]/, { timeout: 30_000 });
    await expect(cue).not.toHaveClass(/fed/);
  });

  test('the pond still gets fed when frames are slow', async ({ page }) => {
    await page.addInitScript(() => {
      let t = 0;
      const raf = window.requestAnimationFrame.bind(window);
      performance.now = () => t;
      window.requestAnimationFrame = (cb) => raf(() => cb(t += 2000));
    });
    await page.goto('/');
    await page.locator('#hero .to-pond').click();
    await expect(page.locator('#koi')).toHaveAttribute('data-fed', /^[1-9]/, { timeout: 30_000 });
  });

  test('from the keyboard, the hero cue jumps to the pond and focuses it, with no motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const cue = page.locator('#hero .to-pond');
    await expect(cue.locator('.lap')).toHaveCSS('animation-name', 'none');
    await cue.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#pond')).toBeInViewport({ ratio: .6 });
    await expect(page.locator('#koi')).toBeFocused();
  });
});

test.describe('Themes', () => {
  test('follow the system until one is picked, then persist; Auto goes back', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto('/');
    const html = page.locator('html');
    const pick = (name: string) => page.locator('[data-theme-control] label', { hasText: name }).click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await expect(html).toHaveAttribute('data-theme', 'dark');
    for (const [name, id] of [['Pocket', 'pocket'], ['Blueprint', 'blueprint'], ['Thermal', 'thermal'], ['High contrast', 'high-contrast']]) {
      await pick(name);
      await expect(html).toHaveAttribute('data-theme', id);
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()));
    }
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'high-contrast');
    await pick('Auto');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull();
  });

  test('a theme saved before the redesign opens as its replacement', async ({ page }) => {
    for (const [old, now] of [['sage', 'pocket'], ['slate', 'blueprint'], ['dusk', 'thermal']]) {
      await page.goto('/');
      await page.evaluate((t) => localStorage.setItem('theme', t), old);
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-theme', now);
    }
  });
});

test.describe('Detail on demand', () => {
  test('results and projects open in place', async ({ page }) => {
    await page.goto('/');
    const row = page.locator('#proj-ci');
    await expect(row.locator('.v')).toHaveText(['25 min', 'about 8 min']);
    await expect(row.locator('.how')).toBeHidden();
    await row.locator('summary').click();
    await expect(row.locator('.how')).toBeVisible();
    await expect(page.locator('#projects > details')).toHaveCount(12);
  });

  test('a replay runs at the real ratio and ends on the real figure', async ({ page }) => {
    await page.goto('/#proj-ci');
    const row = page.locator('#proj-ci');
    await row.locator('[data-replay]').click();
    await expect(row.locator('.v').first()).not.toHaveText('25 min');
    await expect(row.locator('.v')).toHaveText(['25 min', 'about 8 min'], { timeout: 15_000 });
  });

  test('every skill links to its proof', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('#skills li > a');
    await expect(links).toHaveCount(15);
    const more = await page.locator('#skills .more-proof a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect([0, 18]).toContain(more.length);
    for (const href of more) expect(href).toMatch(/^https:\/\/frontendcasebook\.com\/(cases\/\?track=[a-z-]+|book\/\d{2,3}-[a-z0-9-]+\/)$/);
    for (const link of await links.all()) {
      const href = (await link.getAttribute('href'))!;
      if (href.startsWith('#')) await expect(page.locator(href)).toHaveCount(1);
      else if (href.startsWith('/')) expect((await page.request.get(href)).ok()).toBe(true);
      else expect(href).toMatch(/^https:\/\/(frontendcasebook\.com\/[a-z0-9-]+\/|github\.com\/AnimeshPandey\/AnimeshPandey\.github\.io\/tree\/main\/)/);
    }
  });

  test('each job shows its logo, and the photo and covers describe themselves and hold their size', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#experience .logo')).toHaveCount(3);
    for (const img of await page.locator('#open .cover, .me img').all()) {
      await expect(img).toHaveAttribute('loading', 'lazy');
      await expect(img).toHaveAttribute('alt', /\S/);
      const before = await img.boundingBox();
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth >= el.getBoundingClientRect().width * devicePixelRatio)).toBe(true);
      const after = await img.boundingBox();
      expect([Math.round(after!.width), Math.round(after!.height)]).toEqual([Math.round(before!.width), Math.round(before!.height)]);
    }
  });
});

test.describe('Proof shelf', () => {
  test('marks show cases per topic, follow the live count, and the book turns to its contents', async ({ page }) => {
    const item = (c: string) => `<item><category>${c}</category></item>`;
    await page.route('https://frontendcasebook.com/casebook-stats.json', (r) => r.fulfill({ json: { liveCases: 240 }, headers: { 'Access-Control-Allow-Origin': '*' } }));
    await page.route('https://frontendcasebook.com/feed.xml', (r) => r.fulfill({ contentType: 'application/xml', headers: { 'Access-Control-Allow-Origin': '*' }, body: `<rss><channel>${item('Accessibility')}${item('React')}${item('React')}</channel></rss>` }));
    await page.goto('/');
    await page.locator('#marks').scrollIntoViewIfNeeded();
    await expect(page.locator('#case-count')).toHaveText('240');
    const marks = page.locator('#marks i');
    await expect(marks).toHaveCount(2);
    const h = await marks.evaluateAll((els) => els.map((e) => (e as HTMLElement).offsetHeight));
    expect(h[0]).toBe(2 * h[1]);
    const btn = page.locator('.flip-btn');
    await expect(page.locator('.face.back')).toHaveAttribute('inert', '');
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.face').first()).toHaveAttribute('inert', '');
    await expect(page.locator('.face.back li')).toHaveCount(4);
  });
});

test.describe('Dialogs', () => {
  test('close only on a press that starts and ends outside', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const keys = page.locator('#shortcuts');
    const open = async () => { await page.keyboard.press('?'); await expect(keys).toBeVisible(); };
    await open();
    const b = (await keys.boundingBox())!;
    await page.mouse.click(b.x + 4, b.y + b.height / 2);
    await expect(keys).toBeVisible();
    await page.mouse.move(b.x + b.width - 40, b.y + 20);
    await page.mouse.down();
    await page.mouse.move(10, 10, { steps: 4 });
    await page.mouse.up();
    await expect(keys).toBeVisible();
    await page.mouse.click(10, 10);
    await expect(keys).toBeHidden();
    await open();
    await keys.locator('[data-close]').click();
    await expect(keys).toBeHidden();
  });

  test('the brief opens from its link and from the address', async ({ page }) => {
    await page.goto('/?brief=1');
    await expect(page.locator('#brief')).toBeVisible();
    await expect(page.locator('#brief')).toContainText('CPI 7.9');
  });

  test('the skills globe loads only when asked for and closes on Escape', async ({ page }) => {
    const asked: string[] = [];
    page.on('request', (r) => { if (/constellation/.test(r.url())) asked.push(r.url()); });
    await page.goto('/');
    expect(asked).toEqual([]);
    await page.locator('[data-constellation]').click();
    await expect(page.locator('dialog.globe canvas')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog.globe')).toBeHidden();
  });
});

test.describe('Keyboard moves without motion', () => {
  test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'no-preference' }); });

  test('? opens the shortcuts sheet with no entrance; a click still animates it', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('?');
    await expect(page.locator('#shortcuts')).toBeVisible();
    expect(await page.locator('#shortcuts').evaluate((d) => d.getAnimations().length)).toBe(0);
    await page.keyboard.press('Escape');
    await page.locator('[data-dialog="shortcuts"]').first().click();
    expect(await page.locator('#shortcuts').evaluate((d) => d.getAnimations().length)).toBeGreaterThan(0);
  });

  test('the arrow keys jump between sections at once', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('ArrowRight');
    const now = await page.evaluate(() => scrollY);
    await page.waitForTimeout(600);
    expect(now).toBeGreaterThan(0);
    expect(await page.evaluate(() => scrollY)).toBe(now);
  });
});

test.describe('Contact', () => {
  test('an empty submit points at the first field; a sent message says so', async ({ page }) => {
    await page.route('https://api.web3forms.com/submit', (r) => r.fulfill({ json: { success: true }, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } }));
    await page.route('**/assets/contact.js*', async (r) => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace('YOUR_WEB3FORMS_ACCESS_KEY', 'test-key') }); });
    await page.goto('/');
    const name = page.locator('#fname');
    await page.locator('#contactForm [type="submit"]').click();
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toBeFocused();
    await name.fill('Jo');
    await page.locator('#femail').fill('jo@example.com');
    await page.locator('#fmsg').fill('Hello');
    await page.locator('#contactForm [type="submit"]').click();
    await expect(page.locator('#formSuccess')).toContainText('Message sent');
    await expect(page.locator('#formSuccess svg')).toHaveCount(1);
  });

  test('a draft restores all three fields after a reload', async ({ page }) => {
    await page.goto('/');
    await page.fill('#fname', 'Jo');
    await page.fill('#femail', 'jo@example.com');
    await page.fill('#fmsg', 'Hello');
    await page.waitForTimeout(600);
    await page.reload();
    await expect(page.locator('#fname')).toHaveValue('Jo');
    await expect(page.locator('#femail')).toHaveValue('jo@example.com');
    await expect(page.locator('#fmsg')).toHaveValue('Hello');
  });

  test('the bars leave while the form is on screen', async ({ page }) => {
    await page.goto('/');
    await page.locator('#fmsg').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(page.locator('#dock')).toHaveClass(/away/);
  });

  test('pointing at the thin bars lifts them and shows their names', async ({ page }) => {
    await page.goto('/');
    const dock = page.locator('#dock'), name = dock.locator('.keys b').first();
    await page.evaluate(() => window.scrollTo({ top: 2400, behavior: 'instant' }));
    await expect(dock).toHaveClass(/thin/);
    await expect(name).toHaveCSS('opacity', '0');
    await dock.locator('.keys button').first().hover();
    await expect(name).toHaveCSS('opacity', '1');
    await expect(dock).toHaveCSS('transform', 'none');
  });

  test('Copy email says it was copied', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    await page.locator('[data-copy-email]').click();
    await expect(page.locator('#toast')).toHaveText(/copied/i);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('animeshpandey1909@gmail.com');
  });
});

test.describe('Weight', () => {
  test('only the Hindi page loads the Hindi font', async ({ page }) => {
    const fonts: string[] = [];
    page.on('request', (r) => { if (r.resourceType() === 'font') fonts.push(r.url()); });
    await page.goto('/', { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    expect(fonts.join()).toContain('anek-latin.woff2');
    expect(fonts.join()).not.toContain('devanagari');
    await page.goto('/hi/', { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    expect(fonts.join()).toContain('devanagari');
  });
});

test.describe('Search engines and agents', () => {
  test('without scripts every word is there and nothing dead is offered', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    for (const text of ['Pull request checks', 'Lifesight', 'Kerala-WRIS', 'IIITDM Jabalpur', 'How do I reach you?']) await expect(page.locator('main')).toContainText(text);
    await expect(page.locator('.dock')).toBeHidden();
    await page.locator('#proj-ci summary').click();
    await expect(page.locator('#proj-ci .how')).toBeVisible();
    await ctx.close();
  });

  test('each page offers itself as Markdown, and each language describes itself in its own words', async ({ request }) => {
    for (const path of ['/', '/how-well-do-you-know-this/', '/redesign-2026/']) {
      const page = await (await request.get(path)).text();
      const md = page.match(/rel="alternate" type="text\/markdown" href="([^"]+)"/)![1];
      const body = await (await request.get(md)).text();
      expect(body).toMatch(/^> .+\n> Source: https:\/\/anmshpndy\.com\//);
      expect(body).toContain('\n# ');
      expect(body.replace(/```[\s\S]*?```|`[^`\n]+`/g, '')).not.toMatch(/<\/?[a-z]+[ >]|\[\]\(|\]\(undefined/);
    }
    for (const loc of ['es', 'hi']) {
      const page = await (await request.get(`/${loc}/`)).text();
      const graph = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1])['@graph'];
      const faq = graph.find((n: any) => n['@type'] === 'FAQPage');
      expect(faq.inLanguage).toBe(loc);
      expect(page).toContain(`>${faq.mainEntity[0].name}<`);
    }
  });

  test('robots, llms.txt and the share image are served', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Content-Signal: search=yes, ai-input=yes, ai-train=no');
    expect(robots).toMatch(/User-agent: Applebot-Extended\nDisallow: \/\n/);
    expect(robots).not.toMatch(/User-agent: \*\n(?:.+\n)*Disallow/);
    expect(await (await request.get('/llms.txt')).text()).toContain('## When to use this');
    expect((await request.get('/assets/og-image.png')).headers()['content-type']).toBe('image/png');
  });
});

test.describe('Easter eggs', () => {
  test('typing casey walks Casey along the bottom, then off again', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.type('casey');
    await expect(page.locator('.walk img')).toBeVisible();
    await expect(page.locator('.walk')).toHaveCount(0, { timeout: 9000 });
  });

  test('x-ray outlines and labels the boxes; Esc and the Konami code toggle it', async ({ page }) => {
    await page.goto('/');
    const root = page.locator('html');
    await page.keyboard.type('xray');
    await expect(root).toHaveClass(/xray/);
    await expect(page.locator('.xray-tag').first()).toHaveText(/^\w+(#[\w-]+)? \d+ × \d+$/);
    await page.keyboard.press('Escape');
    await expect(root).not.toHaveClass(/xray/);
    await expect(page.locator('.xray-tag')).toHaveCount(0);
    for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']) await page.keyboard.press(k);
    await expect(root).toHaveClass(/xray/);
  });

  test('the title misses you while the tab is hidden', async ({ page }) => {
    await page.goto('/');
    const real = await page.title();
    const hide = (h: boolean) => page.evaluate(v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, h);
    await hide(true);
    await expect(page).toHaveTitle('The koi miss you');
    await hide(false);
    await expect(page).toHaveTitle(real);
  });

  test('Casey says hi in the console once, and the source starts with a note', async ({ page }) => {
    const said: string[] = [];
    page.on('console', m => { if (m.text().includes('Hi, I am Casey')) said.push(m.text()); });
    await page.goto('/');
    await expect.poll(() => said.length).toBe(1);
    expect(said[0]).toContain('https://github.com/AnimeshPandey/AnimeshPandey.github.io');
    const html = await (await page.request.get('/')).text();
    const note = html.match(/<!--[\s\S]*?-->/)![0];
    expect(note).toContain('Press ? on the page');
    expect(note.length).toBeLessThan(1024);
  });

  test('printing adds the koi and a line to the footer', async ({ page }) => {
    await page.goto('/how-well-do-you-know-this/');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.printed')).toHaveText("Printed a website? Let's talk.");
    await expect(page.locator('.printed')).toBeVisible();
  });

  test('the shortcuts list every egg, and their buttons run them', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('?');
    const list = page.locator('#shortcuts .eggs');
    await expect(list.locator('dt')).toHaveCount(10);
    await expect(list).toContainText('casey');
    await list.getByRole('button', { name: 'X-ray' }).click();
    await expect(page.locator('#shortcuts')).not.toHaveAttribute('open');
    await expect(page.locator('html')).toHaveClass(/xray/);
    await page.keyboard.press('Escape');
    await page.keyboard.press('?');
    await list.getByRole('button', { name: 'Show me' }).click();
    await expect(page.locator('#koi')).toHaveAttribute('data-gold', '1');
  });

  test('away from home the list keeps only the site-wide eggs', async ({ page }) => {
    await page.goto('/how-well-do-you-know-this/');
    await page.keyboard.press('?');
    await expect(page.locator('#shortcuts .eggs dt')).toHaveCount(6);
  });

  test('the footer paw calls Casey', async ({ page }) => {
    await page.goto('/');
    await page.locator('.paw').dispatchEvent('click');
    await expect(page.locator('.walk')).toHaveCount(1);
  });
});
