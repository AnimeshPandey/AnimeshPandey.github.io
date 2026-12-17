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
| `assert-critical-assets.mjs` | Shared chrome JS exists |
| `assert-html-contracts.mjs` | Required DOM hooks on the home page; ProfilePage `dateModified` has a time and zone on `/`, `/es/`, `/hi/` |
| `assert-portfolio-reading-time-honesty.mjs` | Article reading times match their prose |
| `assert-no-hardcoded-metrics.mjs` | No hand-typed "min read" literals in templates |

E2E: `portfolio.spec.ts` (home, Casebook link, `/cases/` redirect, theme, SW, 404, skill chips), `hero-layout.spec.ts`, `contrast-audit.spec.ts`.
