// Opens every page at every size and lists what breaks. Works on any site.
// node scripts/sweep.mjs <origin> --pages=/,/es/ [--states=,long,empty --param=break] [--themes=light,dark --theme-key=theme] [--text=200] [--sizes=320x568,...] [--except='#a,.b' (may clip their own text)]
import { chromium } from '@playwright/test';
import { layoutAudit } from '../lib/layout-audit.js';

const origin = process.argv[2];
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const list = (k, d) => arg(k, d).split(',');
const SIZES = '280x653,320x568,344x882,360x640,375x812,390x844,412x915,430x932,480x800,540x720,600x960,653x280,667x375,720x1280,768x1024,820x1180,844x390,853x1280,912x1368,932x430,1024x600,1024x1366,1180x820,1280x720,1366x768,1440x900,1536x864,1920x1080,2560x1440';
const sizes = list('sizes', SIZES).map((s) => s.split('x').map(Number));
const [param, themeKey, text] = [arg('param', 'break'), arg('theme-key', 'theme'), +arg('text', 100)];
const except = arg('except', '') ? [{ selector: arg('except') }] : [];

const browser = await chromium.launch();
const seen = new Map();
let checks = 0;
for (const touch of [true, false]) {
  const mine = sizes.filter(([w]) => (w < 1024) === touch);
  if (!mine.length) continue;
  for (const theme of list('themes', '')) {
    const context = await browser.newContext({ viewport: { width: mine[0][0], height: mine[0][1] }, isMobile: touch, hasTouch: touch, reducedMotion: 'reduce' });
    if (theme) await context.addInitScript(([k, v]) => localStorage.setItem(k, v), [themeKey, theme]);
    await context.route(/cloudflareinsights\.com/, (r) => r.abort());
    const page = await context.newPage();
    // The browser's own text size setting, so media queries in rem follow it too.
    if (text !== 100) await (await context.newCDPSession(page)).send('Page.setFontSizes', { fontSizes: { standard: Math.round(0.16 * text), fixed: Math.round(0.13 * text) } });
    for (const path of list('pages', '/')) for (const state of list('states', '')) {
      await page.setViewportSize({ width: mine[0][0], height: mine[0][1] });
      await page.goto(origin + path + (state ? `?${param}=${state}` : ''), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(state === 'slow' ? 2600 : 350);
      for (const [width, height] of mine) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30)))));
        checks++;
        for (const p of await page.evaluate(layoutAudit, { width, touch, except })) {
          const key = `${path}${state ? ' ' + state : ''}: ${p.replace(/-?\d+ (to|by) -?\d+|\d+px on \d+px/, '').trim()}`;
          if (!seen.has(key)) seen.set(key, { at: [], first: p });
          seen.get(key).at.push(`${width}x${height}${theme ? ' ' + theme : ''}`);
        }
      }
    }
    await context.close();
  }
}
await browser.close();
for (const [k, v] of seen) console.log(`${k}\n    ${v.at.length} times: ${v.at.slice(0, 8).join(', ')}   ${v.first.match(/-?\d+ (to|by) -?\d+|\d+px on \d+px/)?.[0] || ''}`);
console.log(`${checks} checks at ${sizes.length} sizes, ${seen.size} problems`);
process.exit(seen.size ? 1 : 0);
