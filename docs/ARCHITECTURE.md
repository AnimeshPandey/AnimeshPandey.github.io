# Architecture

**Live:** https://anmshpndy.com. Static pages from Eleventy, plain CSS and JavaScript, GitHub Pages. No framework, no bundler.

## How a page is made

1. Templates in `site/src/` read their text from `assets/i18n/locales/en.json` through two shortcodes: `{% t "p", "key" %}` writes an element, `{% ta "aria-label", "key" %}` writes an attribute. A missing key fails the build.
2. `site/src/_data/home.js` holds the home page's facts and builds the structured data from them.
3. After Eleventy finishes, `site/build-locales.js` writes `/es/` and `/hi/` (text, meta tags, structured data, `hreflang`), and `site/build-markdown.js` writes `index.md` beside each page. Last, `site/build-csp.js` adds a Content-Security-Policy meta tag to every page, with a hash for each of its inline scripts; `tests/static/assert-csp.mjs` fails the deploy if a script and its hash drift apart.
4. CI builds the resume from LaTeX, stamps `__AP_BUILD_ID__`, minifies the scripts, runs the static tests, injects the two secrets and deploys.

Everything readable is in the HTML. Without JavaScript the page still reads, folds and links; the bars, the handle and the typing field are hidden.

## Scripts

| File | Loaded | Does |
|---|---|---|
| inline in `head.njk` | first | Picks the theme before the first paint; maps the old names (Sage, Slate, Dusk) to the new ones |
| `theme.js` | every page | Theme cards, Auto, and `flood()`: the colour change that rises from the control that was pressed |
| `i18n/i18n.js` | every page | Switches language in place and moves the address. Waits for the Hindi font before showing Hindi |
| `site.js` | every page | Dialogs, copying, keyboard shortcuts, messages, opening everything for print |
| `fit.js` | home | `fitInto(h1, text)`: breaks a headline into lines and solves each line's size and width |
| `break.js` | home | The bars. Swaps data, the fixes switch, the width handle, the typed headline, `breakAudit()` |
| `home.js` | home | Result bars and replays, Casebook marks, the book, readings from this visit |
| `contact.js` | home | Web3Forms, with the draft kept until the tab closes |
| `constellation.js` | on request | The skills globe |
| `koi.js` | home, when the pond nears the screen; 404, after `load` | The koi pond on a canvas; the home section and the 404's full-width pond (`data-spell`, lily-pad links) |
| `koi-water.js` | home, once the pond plays in a colour theme with WebGL2 | The GPU water: waves that bend the pond floor and the koi |
| `zen.js` | home, when the browser is idle | Leaf shade on the pond and the Tian Tan Buddha band |
| `buddha.js` | home, when the rest band nears the screen | The Buddha figure and a Norfolk Island pine for `zen.js`, traced from a CC BY-SA 4.0 photograph (the file is CC BY-SA 4.0) |
| `buddha-photo.webp` | home, with `buddha.js`, in the stone themes unless Save-Data or reduced data is on | The statue cut out of the same photograph in grays, for `zen.js` to tone per theme (CC BY-SA 4.0) |
| `eggs.js` | on request, from the `?` list or a typed word | The site-wide easter eggs: x-ray, Casey, print and the rest |
| `review.js` | /review-desk/ | The code review desk |
| `sw-migrate.js` | every page | Clears old service-worker caches and workers once |
| `hairline/kernel.js`, `hairline/drawers.js` | 404 | The drawer catalogue: the Hairline kernel (MIT, unchanged) and the figure |

They are separate files with no imports. What they share is on `window`: `AP_I18N`, `applyTheme`, `flood`, `tintBar`, `toast`, `fit`, `fitInto`, `breakAudit`, `openConstellation`, `koiPond`, and on the 404 `HL` and `hairline`. Events on `document` carry the rest: `beforelocale`, `localechange` and `barkey`.

## State

`<html>` carries all of it, so CSS can do the rest.

| Where | Values |
|---|---|
| `data-theme` | `light`, `dark`, `pocket`, `blueprint`, `thermal`, `high-contrast` |
| `data-break` | unset, `long`, `missing`, `arabic`, `huge`, `rows`, `slow`, `empty` |
| `class="naive"` | The fixes are off |
| `localStorage` | `theme`, `themev`, `locale`, `keys` |
| `sessionStorage` | The contact form draft |
| Address | `?break=<state>`, `?brief=1` (`?recruiter=1` still works) |

`break.js` marks what it may replace with `data-odd` and keeps the original text, so **Real data** restores the page exactly. Adding a `data-odd` element means adding its long-name text to the `LONG` list in the same order.

## The headline

Each line is its own `<span>` with a font size and a font width per layout (`--n`, `--m`, `--l` for narrow, middle and large). `tests/scripts/fit-headline.mjs` solves them ahead of time and stores them in the locale files, so the first paint is already right. `fit.js` does the same sum in the browser when the words change. Sizes are in `cqi`, so resizing needs no script.

## Deploy and secrets

Push to `main` runs `static-pages.yml`. Secrets: `W3F_ACCESS_KEY` (contact form) and `CF_BEACON_TOKEN` (Cloudflare analytics), each with an older alias. They are injected at deploy and never committed.

`sw.js` has no fetch handler. It exists to replace an older caching worker on devices that still have it, and `sw-migrate.js` clears that worker's caches. Keep both until the old visitors are gone.

## Search engines and agents

- One `ProfilePage` graph on the home page, in the language of the page. `BlogPosting` on articles.
- `robots.txt` allows everyone. `sitemap.xml` is edited by hand. `cases/sitemap.xml` lists the old Casebook addresses so Google sees the move.
- `llms.txt` for agents, and a Markdown copy of every page linked with `rel="alternate"`.
- `/contrast-audit/` is `noindex` on purpose: it is a tool, not a page to land on.

## Tests

See [tests/README.md](../tests/README.md).
