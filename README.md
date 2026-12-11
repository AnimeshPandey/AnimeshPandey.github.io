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
    Index[index.html passthrough]
    SiteEleventy[site/ Eleventy]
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

**Deploy artifact:** `site/_site/` at repo root paths. `site/src/cases-redirect.njk` writes one redirect page per old `/cases/` URL (list in `site/src/_data/casesRedirects.json`). Root `index.html` is copied into `site/_site` before upload (homepage passthrough). Duplicate root article HTML is **not** deployed — articles come from `site/src/*/index.njk` only.

---

## Stack

| Layer | Tech |
|-------|------|
| **Homepage** | Root `index.html` + shared `assets/` |
| **Articles** | Eleventy [`site/`](site/) |
| **Chrome** | `assets/platform/*`, i18n `en` / `hi` / `es`, 6 portfolio themes |
| **SW** | `sw.js` — pass-through (no fetch handler); CI replaces `__AP_BUILD_ID__`; `sw-migrate.js` clears old caches |
| **CI** | [`.github/workflows/static-pages.yml`](.github/workflows/static-pages.yml) |

---

## Key features

| Feature | Entry / notes |
|---------|----------------|
| Section rail + hash nav | `history.pushState` / `replaceState` for `#section` URLs |
| Quick brief | `?brief=1` (or the old `?recruiter=1`), header toggle; `profile-facts.js` + lazy panel JS |
| Resume modal | PDF iframe preview from `resume.pdf` |
| Theme picker | 6 themes + FOUC guard (`theme.js`, `prefs-chrome.js`) |
| Language picker | `en` / `hi` / `es` (`i18n.js`, partial homepage strings) |
| Device-tier easter eggs | Mobile / tablet / desktop lazy bundles |
| Contact | Web3Forms POST; key injected at deploy |
| Skill chips | `skills-casebook-links.js` — links skills to Casebook library categories, counts from `frontendcasebook.com/casebook-stats.json` |
| Service worker | Pass-through (no caching); clears stale `ap-v*` caches via `sw-migrate.js` on deploy |

For file-level detail, LOC notes, and subsystem diagrams see **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

---

## Local development

**Full preview (homepage + articles):**

```bash
cd site && npm i && npm run build
python3 -m http.server 8200 -d _site
```

**Platform shell check** (header SSOT, stylesheet stack, Eleventy builds):

```bash
./scripts/verify-platform-shell.sh
```

**Homepage-only quick edit** (passthrough root `index.html` + `assets/`):

```bash
npx serve -l 8181 .
```

After changing shared platform assets, bump `CACHE` in `sw.js` to invalidate caches.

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
| Facts, hero copy, brief dates | `index.html` + `assets/profile-facts.js` |
| Platform chrome / themes / i18n | `assets/platform/`, `prefs-chrome.js`, `theme.js`, `i18n.js` |
| Service worker | SW is pass-through — no cache to bump. CI auto-stamps `__AP_BUILD_ID__` on deploy. |
| Platform shell | [docs/PLATFORM-SHELL.md](docs/PLATFORM-SHELL.md) · `./scripts/verify-platform-shell.sh` |
| New article | `site/src/<slug>/index.njk` — rebuild `site/` |

---

## Documentation

| Path | Purpose |
|------|---------|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Exhaustive technical reference |
| [docs/PLATFORM-SHELL.md](docs/PLATFORM-SHELL.md) | Shared portfolio + Casebook chrome contract |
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
