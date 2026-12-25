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

The headline is "I build frontends for the data nobody planned for", and the page itself is the proof. Eight coloured bars swap its real data for long names, missing values, Arabic, huge numbers, 10,000 rows, a slow network or an empty list, and a switch turns the layout fixes off so the visitor can see what they do.

## Operating Context

- Static pages built with Eleventy and served by GitHub Pages. No server and no database.
- Sits beside two products by the same author: The Frontend Casebook (frontendcasebook.com) and frontend-design-mastery, a book on GitHub.
- The Quick brief (`/?brief=1`) is the short version for recruiters. `/resume.pdf` is built from LaTeX at deploy.

## Capabilities and Constraints

- English, Hindi and Spanish. Page text lives in `assets/i18n/locales/`; the templates read `en.json` at build time.
- Six themes (Light, Dark, Pocket, Blueprint, Thermal, High contrast) and Auto. Each changes how the bars behave, not only the colours.
- Plain CSS and JavaScript, no framework. The page is readable with JavaScript off.
- Phones first: 375 and 320 px are checked before desktop. Every page, state, theme and language must hold from 280 to 2560 px wide and at 200% text.
- The Casebook's code lives in its own repository. Only redirects for old `/cases/` addresses remain here.

## Brand Commitments

- Voice: plain, first person, specific. No em dashes in site copy.
- Eight graded cut lines, each in its state's colour and dash; one typeface, Anek, whose width changes to fit.
- The Casebook keeps its own paper-and-ink look. The two sites link to each other and do not have to match.

## Evidence on Hand

- Live: Web Vitals from the visitor's own device, a self-test of all seven states on the visitor's screen, the Casebook case count from `casebook-stats.json`, build id and deploy time in the footer, the theme contrast audit at `/contrast-audit/`.
- Real artefacts: the book cover, the logos of past employers, a photo of Animesh, articles on this site and elsewhere, the resume.
- Not available, never to be invented: recommendations or quotes, employer screenshots, customer names, internal figures.

## Product Principles

1. Every number is measured or sourced. If it cannot be, it is left out.
2. Show the thing working instead of describing it.
3. Recruiters get an answer in a minute; engineers can dig further.
4. One signature piece. Everything else stays quiet.
5. Nothing moves unless it answers the visitor or explains something.

## Accessibility & Inclusion

WCAG 2.2 AA, checked by axe in CI on 9 pages in 6 themes, and on the home page in every state. Every page works by keyboard, at 200% text, with custom text spacing, in forced colours and with reduced motion.
