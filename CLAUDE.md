# CLAUDE.md

Personal portfolio for anmshpndy.com. Read `README.md` first.

## Shape

- Every page is Eleventy in `site/src/` (home `index.njk`, `404.njk`, articles) sharing `_includes/partials/`; `assets/` is passthrough. How it fits together: `docs/ARCHITECTURE.md`. How it should look: `DESIGN.md`. Deployed by `.github/workflows/static-pages.yml`.
- Page text lives in `assets/i18n/locales/*.json` (change all three), facts in `site/src/_data/home.js`. After a headline change run `tests/scripts/fit-headline.mjs`.
- Phone first: check 375 and 320 before desktop. Run `cd tests && npm run test:static && npx playwright test` before a PR, and `node scripts/sweep.mjs <origin>` after any layout change.
- Every change has to hold in all eight data states and six themes, not only on the real data.
- The Frontend Casebook moved to [AnimeshPandey/frontendcasebook](https://github.com/AnimeshPandey/frontendcasebook) (frontendcasebook.com). This repo only keeps redirect pages for the old `/cases/` URLs: `site/src/cases-redirect.njk` + `site/src/_data/casesRedirects.json`. Don't add Casebook code back here.
- `ideas/IDEAS.md` is an unrelated scratch note; planning lives in the sibling `ideas` repo.

## Git workflow

Branch → PR → merge to `main` after the checks in `tests/` pass.
