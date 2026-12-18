// Draws assets/og-image.png and apple-touch-icon.png from the site's own fonts, styles and bars.
// Usage: node scripts/share-image.mjs
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => readFileSync(root + p, 'utf8');
const css = read('assets/theme.css').replace(/url\('\/(assets\/fonts\/[\w-]+\.woff2)'\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(root + f).toString('base64')})`) + read('assets/site.css');
const en = JSON.parse(read('assets/i18n/locales/en.json'));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<html data-theme="light"><style>${css}
  body { width: 1200px; height: 630px; display: grid; grid-template-rows: 1fr auto 7rem; background: white; overflow: hidden; }
  .fit { margin: 3rem 3.5rem 0; } p { margin: 0 3.5rem 2rem; font-size: 2.25rem; font-weight: 600; }
</style><body><div class="fit"><h1 class="big" style="height:auto"></h1></div><p>Animesh Pandey, Senior Frontend Engineer</p><div class="tc">${'<i></i>'.repeat(8)}</div></body></html>`);
await page.addScriptTag({ content: read('assets/fit.js') });
await page.evaluate(async (text) => {
  await document.fonts.load('640 100px Anek');
  const h1 = document.querySelector('h1');
  const lines = window.fit(text, 1088, 345, h1);
  h1.replaceChildren(...lines.map((l) => { const s = document.createElement('span'); s.className = 'line'; s.textContent = l.t; s.style.cssText = `font-size:${l.size}px;font-stretch:${l.st}%;line-height:${l.lh}`; return s; }));
}, en.hero.pattern.replace('{x}', en.hero.real));
await page.screenshot({ path: root + 'assets/og-image.png' });
await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(`<style>body{margin:0}svg{display:block;width:180px;height:180px}</style>${read('favicon.svg').replace('rx="5"', '')}`);
await page.screenshot({ path: root + 'apple-touch-icon.png' });
await browser.close();
