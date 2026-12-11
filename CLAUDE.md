# CLAUDE.md

Personal portfolio for anmshpndy.com. Read `README.md` first.

## Shape

- Root `index.html` + `assets/` (passthrough) and `site/` (Eleventy articles) deploy together via `.github/workflows/static-pages.yml`.
- The Frontend Casebook moved to [AnimeshPandey/frontendcasebook](https://github.com/AnimeshPandey/frontendcasebook) (frontendcasebook.com). This repo only keeps redirect pages for the old `/cases/` URLs: `site/src/cases-redirect.njk` + `site/src/_data/casesRedirects.json`. Don't add Casebook code back here.
- `ideas/IDEAS.md` is an unrelated scratch note; planning lives in the sibling `ideas` repo.

## Git workflow

Branch → PR → merge to `main` after the checks in `tests/` pass.
