# anmshpndy.com

[![Site](https://img.shields.io/badge/Site-anmshpndy.com-000000?style=flat-square)](https://anmshpndy.com)
[![Deploy](https://img.shields.io/github/actions/workflow/status/AnimeshPandey/AnimeshPandey.github.io/static-pages.yml?branch=main&label=deploy&style=flat-square)](https://github.com/AnimeshPandey/AnimeshPandey.github.io/actions/workflows/static-pages.yml)
[![Eleventy](https://img.shields.io/badge/Eleventy-2-1B1B1B?style=flat-square&logo=eleventy)](https://www.11ty.dev/)
[![Vanilla JS](https://img.shields.io/badge/JS-vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://anmshpndy.com)

Personal portfolio and technical writing — static site deployed via GitHub Pages. The Frontend Casebook moved to its own repo, [AnimeshPandey/frontendcasebook](https://github.com/AnimeshPandey/frontendcasebook), and lives at https://frontendcasebook.com/.

---

## Live URLs

| Surface | URL |
|---------|-----|
| **Canonical** | https://anmshpndy.com |
| **GitHub Pages origin** | https://animeshpandey.github.io |
| **Casebook** | https://frontendcasebook.com/ (old `/cases/` URLs redirect there) |
| **Quick brief** | https://anmshpndy.com/?brief=1 |

---

## Architecture at a glance

```mermaid
flowchart TB
  subgraph sources [Source]
    SiteEleventy[site/ Eleventy: home, 404, articles, review desk]
    Assets[assets/ shared static]
  end
  subgraph ci [GitHub Actions]
    BuildSite[npm run build in site]
    Merge[rsync _deploy]
    Inject[Inject Web3Forms + CF secrets]
    Pages[GitHub Pages]
  end
  sources --> BuildSite
  BuildSite --> Merge
  Merge --> Inject --> Pages
```

**Deploy artifact:** `site/_site/` at repo root paths. Every page is an Eleventy template: the home page is `site/src/index.njk`, the 404 is `site/src/404.njk`, articles are `site/src/<slug>/index.njk`. The home page's facts (results, projects, jobs, skills, articles, structured data) are in `site/src/_data/home.js`, and all page text is in `assets/i18n/locales/`. All of them share `site/src/_includes/partials/` (`head`, `icons`, `chrome` for the header, `footer` for the footer, dialogs and scripts). `site/src/cases-redirect.njk` writes one redirect page per old `/cases/` URL (list in `site/src/_data/casesRedirects.json`). `site/src/cases-sitemap.njk` lists the same URLs in `/cases/sitemap.xml`, which is registered in Search Console so Google recrawls them and sees the move. It is left out of `sitemap.xml` and `robots.txt` on purpose. Around March 2027, check whether the old pages have left Google's index; if they have, delete that file, its check in `tests/static/assert-deploy-routes.mjs` and the Search Console entry.

---

## Stack

| Layer | Tech |
|-------|------|
| **Pages** | Eleventy [`site/`](site/): home, 404, articles and the review desk (`site/src/review-desk/`, a made-up pull request to review; its script is `assets/review.js`). After the build, `build-locales.js` writes `/es/` and `/hi/`, and `build-markdown.js` writes an `index.md` next to every page, then `build-csp.js` adds each page's Content-Security-Policy |
| **Styles** | `assets/theme.css` (fonts, six palettes, eight states) → `assets/site.css` (everything else), both inlined into each page's `<style>` so the first paint waits on no request |
| **Scripts** | `theme.js`, `i18n/i18n.js`, `site.js` on every page; `fit.js`, `break.js`, `home.js`, `contact.js` on the home page; `constellation.js` only when the skills globe is opened; `koi.js` when the home pond nears the screen and after the 404 has loaded; `hairline/kernel.js` and `hairline/drawers.js` on the 404 |
| **Type** | Anek, self-hosted and subset. Its width axis is what lets the headline fit any data |
| **SW** | `sw.js` is a pass-through (no fetch handler); `sw-migrate.js` clears old caches |
| **CI** | [`static-pages.yml`](.github/workflows/static-pages.yml) deploys, [`test.yml`](.github/workflows/test.yml) tests |

---

## Key features

| Feature | Notes |
|---------|-------|
| Colour bars | Swap the page's data for long names, missing values, Arabic, huge numbers, 10,000 rows, a slow network or nothing. Press, drag across, or keys 1 to 8. Link to one with `?break=arabic` |
| My fixes | The switch above the bars turns the layout fixes off, to show what they do |
| Your own headline | Type anything under the headline and it is fitted to the line |
| Width handle | Desktop only: drag the right edge to see the phone layout |
| Self-test | "Try all seven on this screen" in About, or type `npm test`: runs every state and reports what spills |
| Themes | Light, Dark, Pocket, Blueprint, Thermal, High contrast, and Auto (follows the system) |
| Languages | English, Spanish and Hindi as real pages, switched in place |
| Quick brief | `?brief=1` (or the old `?recruiter=1`): the short version for recruiters |
| Resume | Preview in a dialog where the browser can show a PDF, a plain link elsewhere |
| Keyboard | `?` lists the shortcuts and has a switch to turn single keys off |
| Agents | `llms.txt`, a Markdown copy of every page, structured data in each language |
| Print | Every folded section opens |

How the pieces fit together: **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**. How it should look: **[DESIGN.md](DESIGN.md)**.

---

## Local development

**Full preview** (what CI deploys, served on 127.0.0.1:8765):

```bash
cd tests && npm run build:deploy && node scripts/serve-deploy.mjs
```

**Checks** (run before every PR):

```bash
cd tests && npm run test:static && npx playwright test
```

**Every screen size** (280 to 2560 px wide, against the preview above or the live site):

```bash
cd tests && node scripts/sweep.mjs http://127.0.0.1:8765 --states=long,arabic --text=200
```

---

## Deploy & secrets

Push to `main`. Workflow builds `site/` into `_deploy`, injects secrets, uploads to GitHub Pages (~1–2 min).

**Repo secrets:** `W3F_ACCESS_KEY` (Web3Forms; alias `WEB3FORMS_ACCESS_KEY`), `CF_BEACON_TOKEN` (Cloudflare; alias `CLOUDFLARE_BEACON_TOKEN`).  
Injected into built HTML / `contact.js` at deploy — never committed.

Repo identity and commit author: **[`.github/REPO_IDENTITY.md`](.github/REPO_IDENTITY.md)**

---

## Maintainer workflows

| Change | Where |
|--------|--------|
| Page text | `assets/i18n/locales/en.json`, then the same key in `es.json` and `hi.json` |
| The headline | The locale files, then `cd tests && node scripts/fit-headline.mjs` to solve its sizes again |
| Hindi text | Also `python3 site/subset-hindi.py <AnekDevanagari[wdth,wght].ttf>` (the font from google/fonts `ofl/anekdevanagari`; needs `pip install 'fonttools[woff]' uharfbuzz`), which cuts the font to the letters in use, then `fit-headline.mjs` |
| Jobs, results, projects, skills, brief facts | `site/src/_data/home.js` |
| Colours | `assets/theme.css` |
| New article | `site/src/<slug>/index.njk`, plus `posts` in `home.js`, `sitemap.xml` and `llms.txt` |
| The share image | `cd tests && node scripts/share-image.mjs` |

---

## Documentation

| Path | Purpose |
|------|---------|
| [DESIGN.md](DESIGN.md) | The design system: colours, type, layout, rules |
| [PRODUCT.md](PRODUCT.md) | Who the site is for and what it must do |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the code fits together |
| [docs/README.md](docs/README.md) | Documentation index |
| [.github/REPO_IDENTITY.md](.github/REPO_IDENTITY.md) | Git author + deploy identity |

Planning backlog lives in the private [`ideas`](https://github.com/AnimeshPandey/ideas) repo — see [ideas/IDEAS.md](ideas/IDEAS.md) for the pointer stub.

---

## Contributing

This is a personal site; external PRs are uncommon. If you fork it for reference, do not commit Web3Forms or Cloudflare tokens.

---

## Before a release

- [ ] `cd tests && npm test` is green
- [ ] `node scripts/sweep.mjs http://127.0.0.1:8765` finds nothing (29 screen sizes)
- [ ] Looked at on a real phone
- [ ] After the deploy: the contact form sends, and the resume opens
