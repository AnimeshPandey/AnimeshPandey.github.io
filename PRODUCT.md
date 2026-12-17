# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two readers, equally important. When a choice helps one and costs the other, it is decided case by case.

- **Recruiters and hiring managers** deciding whether to interview Animesh for a senior or staff frontend role. Many arrive on a phone from LinkedIn and give the page a minute or less.
- **Frontend engineers** who arrive from an article, the Casebook or a search, and check whether the author knows the subject.

## Product Purpose

anmshpndy.com is the personal site of Animesh Pandey, Senior Frontend Engineer in Bangalore. It shows what he has built and how he works, and makes it easy to get in touch. It works when a visitor can say what he does, name one piece of proof and reach the resume or email without hunting.

## Positioning

The headline is "I build frontends for the data nobody planned for", and the page tests that claim in front of the visitor: a table they can break with long names, missing values, 10,000 rows, Arabic and a slow network, with live speed readings from their own device.

## Operating Context

- Static pages built with Eleventy and served by GitHub Pages. No server and no database.
- Sits beside two products by the same author: The Frontend Casebook (frontendcasebook.com) and frontend-design-mastery, a book on GitHub.
- The Quick brief (`/?brief=1`) is the short version for recruiters. `/resume.pdf` is built from LaTeX at deploy.

## Capabilities and Constraints

- English, Hindi and Spanish. English strings in the templates and `assets/i18n/locales/en.json` must match.
- Light, Dark, Auto and High contrast themes. Sage, Slate and Dusk are an easter egg.
- Plain CSS and JavaScript, no framework. The page is readable with JavaScript off.
- Phones first: 375 and 320 px are checked before desktop. The home page stays under 9,000 px tall at 375 px.
- The Casebook's code lives in its own repository. Only redirects for old `/cases/` addresses remain here.

## Brand Commitments

- Voice: plain, first person, specific. No em dashes in site copy.
- "AP" monogram, the Newsreader headline face and one signal colour.
- Shares its paper-and-ink look with the Casebook, so both read as one author.

## Evidence on Hand

- Live: Web Vitals from the visitor's own device, the Casebook case count from `casebook-stats.json`, build id and deploy time in the footer, the theme contrast audit at `/contrast-audit/`.
- Real artefacts: a Casebook case screenshot, the book cover, articles on this site and elsewhere, the resume.
- Not available, never to be invented: recommendations or quotes, employer screenshots, customer names, internal figures.

## Product Principles

1. Every number is measured or sourced. If it cannot be, it is left out.
2. Show the thing working instead of describing it.
3. Recruiters get an answer in a minute; engineers can dig further.
4. One signature piece. Everything else stays quiet.
5. Nothing moves unless it answers the visitor or explains something.

## Accessibility & Inclusion

WCAG 2.2 AA, checked by axe in CI on 9 pages in 6 themes. Every page works by keyboard, at 200% text, with custom text spacing, in forced colours and with reduced motion.
