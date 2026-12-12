# CLAUDE.md

Personal portfolio for anmshpndy.com. Read `README.md` first.

## Shape

- Every page is Eleventy in `site/src/` (home `index.njk`, `404.njk`, articles) sharing `_includes/partials/`; `assets/` is passthrough. Deployed by `.github/workflows/static-pages.yml`.
- Copy in `data-i18n` elements is overwritten by `assets/i18n/locales/en.json` at boot: change both together.
- Phone first: check 375 and 320 before desktop. Run `cd tests && npm run test:static && npx playwright test` before a PR.
- The Frontend Casebook moved to [AnimeshPandey/frontendcasebook](https://github.com/AnimeshPandey/frontendcasebook) (frontendcasebook.com). This repo only keeps redirect pages for the old `/cases/` URLs: `site/src/cases-redirect.njk` + `site/src/_data/casesRedirects.json`. Don't add Casebook code back here.
- `ideas/IDEAS.md` is an unrelated scratch note; planning lives in the sibling `ideas` repo.

## Git workflow

Branch → PR → merge to `main` after the checks in `tests/` pass.
