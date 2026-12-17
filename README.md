# anmshpndy.com

[![Site](https://img.shields.io/badge/Site-anmshpndy.com-BF5A32?style=flat-square)](https://anmshpndy.com)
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
    SiteEleventy[site/ Eleventy: home, 404, articles]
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

**Deploy artifact:** `site/_site/` at repo root paths. Every page is an Eleventy template: the home page is `site/src/index.njk`, the 404 is `site/src/404.njk`, articles are `site/src/<slug>/index.njk`. All of them share `site/src/_includes/partials/` (`head`, `icons`, `chrome` for the header and drawer, `footer` for the footer, dialogs and scripts). `site/src/cases-redirect.njk` writes one redirect page per old `/cases/` URL (list in `site/src/_data/casesRedirects.json`). `site/src/cases-sitemap.njk` lists the same URLs in `/cases/sitemap.xml`, which is registered in Search Console so Google recrawls them and sees the move. It is left out of `sitemap.xml` and `robots.txt` on purpose. Around March 2027, check whether the old pages have left Google's index; if they have, delete that file, its check in `tests/static/assert-deploy-routes.mjs` and the Search Console entry.

---

## Stack

| Layer | Tech |
|-------|------|
| **Pages** | Eleventy [`site/`](site/): home, 404 and articles |
| **Styles** | `assets/styles/foundation.css` (type, space, radius tokens) → `assets/theme.css` (colour per theme) → `assets/site.css` (everything else) |
| **Scripts** | `theme.js`, `i18n/i18n.js`, `nav.js` on every page; `stress.js`, `vitals-readout.js`, `visuals.js`, `contact.js` on the home page only |
| **Themes** | Light, Dark, Auto (system), High contrast; Sage, Slate and Dusk are an easter egg. Theme changes ripple out from the pressed control (View Transitions, skipped under reduced motion) |
| **i18n** | `en` / `hi` / `es` (`assets/i18n/locales/*.json`; `en.json` must match the template text) |
| **SW** | `sw.js` — pass-through (no fetch handler); CI replaces `__AP_BUILD_ID__`; `sw-migrate.js` clears old caches |
| **CI** | [`.github/workflows/static-pages.yml`](.github/workflows/static-pages.yml) |

---

## Key features

| Feature | Entry / notes |
|---------|----------------|
| Header + drawer | Section links with scroll-spy (`nav.js`); phone drawer with theme and language radios, swipe right to close |
| Stress-test card | Hero table you can break with seven chips (long names, missing values, slow network, 10,000 virtualised rows, huge numbers, Arabic RTL, empty); `assets/stress.js` |
| Quick brief | `?brief=1` (or the old `?recruiter=1`), header toggle; `profile-facts.js` + lazy panel JS |
| Resume preview | `dialog#resume-preview` with the PDF on desktop; a plain download on touch |
| Theme | Header toggle (light/dark) + footer and drawer radios; FOUC guard in `head.njk` |
| Language | Footer and drawer radios (`i18n.js`) |
| Keyboard | `?` shortcuts sheet, ←/→ section jump, Shift+P perf panel |
| Device-tier easter eggs | Mobile / tablet / desktop lazy bundles |
| Contact | Web3Forms POST; key injected at deploy |
| Skills | Each skill chip links to its proof (a Casebook case, a project, or code); the case count comes from `frontendcasebook.com/casebook-stats.json` |
| Service worker | Pass-through (no caching); clears stale `ap-v*` caches via `sw-migrate.js` on deploy |

For file-level detail, LOC notes, and subsystem diagrams see **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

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
| Facts, hero copy, brief dates | `site/src/index.njk` + `assets/profile-facts.js` (+ `assets/i18n/locales/en.json` for any `data-i18n` text) |
| Header, footer, themes, i18n | `site/src/_includes/partials/`, `theme.js`, `nav.js`, `i18n.js` |
| Service worker | SW is pass-through — no cache to bump. CI auto-stamps `__AP_BUILD_ID__` on deploy. |
| New article | `site/src/<slug>/index.njk` — rebuild `site/` |

---

## Documentation

| Path | Purpose |
|------|---------|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Exhaustive technical reference |
| [docs/README.md](docs/README.md) | Documentation index |
| [.github/REPO_IDENTITY.md](.github/REPO_IDENTITY.md) | Git author + deploy identity |

Planning backlog lives in the private [`ideas`](https://github.com/AnimeshPandey/ideas) repo — see [ideas/IDEAS.md](ideas/IDEAS.md) for the pointer stub.

---

## Contributing

This is a personal site; external PRs are uncommon. If you fork for reference:

1. Do not commit Web3Forms or Cloudflare tokens.
2. Keep factual data in `profile-facts.js` consistent with `index.html`.
3. Run the `site/` build before judging article paths.

---

## Testing checklist

- [ ] Theme + language pickers; no FOUC; persistence across reload
- [ ] Section rail updates URL hash; back/forward restores section
- [ ] Quick brief: `?brief=1` opens panel; facts match `profile-facts.js`
- [ ] Resume modal loads PDF; no layout clip on mobile
- [ ] `/cases/<slug>/` redirects to `https://frontendcasebook.com/<slug>/`
- [ ] Contact form: in-page success only (no `mailto:` on submit)
- [ ] Service worker is pass-through; Application tab shows no active cache entries
- [ ] CI deploy green on `main` after doc-only changes
