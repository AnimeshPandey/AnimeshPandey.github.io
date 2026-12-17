# Portfolio test suite

Regression harness for **anmshpndy.com**. Mirrors `static-pages.yml`: build `site/`, stage `_deploy/`, then run static contracts and Playwright E2E against a local server. The Casebook's tests live in [AnimeshPandey/frontendcasebook](https://github.com/AnimeshPandey/frontendcasebook).

## Quick start

```bash
cd tests
npm install
npm test                    # build + static + e2e
```

```bash
npm run build:deploy        # site → tests/_deploy/
npm run test:static         # HTML/asset contracts (no browser)
npm run test:e2e            # Playwright (starts serve on :8765)
```

## What is covered

| Script | Checks |
|--------|--------|
| `assert-deploy-routes.mjs` | Home, 404, SW, contrast audit, and every `/cases/` redirect points at frontendcasebook.com and is listed in `/cases/sitemap.xml` |
| `assert-critical-assets.mjs` | Scripts, styles and fonts every page needs exist |
| `assert-html-contracts.mjs` | Required DOM hooks on the home page; ProfilePage `dateModified` has a time and zone on `/`, `/es/`, `/hi/` |
| `assert-no-raw-colours.mjs` | `site.css` takes its colours and layers from tokens |
| `assert-no-em-dashes.mjs` | No em dashes in page text |
| `assert-portfolio-reading-time-honesty.mjs` | Article reading times match their prose |
| `assert-no-hardcoded-metrics.mjs` | No hand-typed "min read" literals in templates |

| E2E spec | Checks |
|----------|--------|
| `break.spec.ts` | Each data state, the fixes switch, the typed headline, the width handle, the self-test |
| `layout.spec.ts` | Also in Safari's engine. Nothing spills, overlaps or is cut at several sizes, with text doubled and with WCAG 1.4.12 spacing; layout shift |
| `a11y.spec.ts` | axe on every page in six themes and every state, a keyboard walk, the shortcuts |
| `portfolio.spec.ts` | Links, themes, results, shelf, dialogs, contact form, files for search engines and agents |
| `mobile.spec.ts` | Touch: bars, dragging, the language switch |
| `contrast-audit.spec.ts` | The audit page agrees with itself |

## Every screen size

`sweep.mjs` opens pages at 29 sizes, 280 to 2560 px wide, upright and sideways, and prints what a person would call broken. It works on any address, the live site included. The rules are in `lib/layout-audit.js`, shared with `layout.spec.ts`.

```bash
node scripts/sweep.mjs http://127.0.0.1:8765
node scripts/sweep.mjs http://127.0.0.1:8765 --pages=/,/es/ --states=long,arabic --themes=dark,thermal --text=200
```
