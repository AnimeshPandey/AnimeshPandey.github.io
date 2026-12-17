---
name: anmshpndy.com
description: A working engineer's field instrument. Paper, ink, hairlines and one signal colour.
colors:
  paper: "#F7F7F5"
  plate: "#EEEEEA"
  inset: "#E4E4DF"
  ink: "#141414"
  ink-secondary: "#4E4E4B"
  ink-meta: "#61615D"
  signal: "#D9481F"
  signal-ink: "#A93716"
  signal-wash: "#FBE2D9"
  hairline: "#E0E0DB"
  hairline-strong: "#CACAC4"
  control-line: "#7A7A75"
  ok: "#1F6A48"
  warn: "#8A5300"
  error: "#B3203E"
  dark-paper: "#111111"
  dark-plate: "#191918"
  dark-inset: "#222221"
  dark-ink: "#F2F2EF"
  dark-signal: "#F0643A"
typography:
  display:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(2.5rem, 1.4rem + 5vw, 4.75rem)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(1.875rem, 1.3rem + 2.6vw, 3rem)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  lead:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.6
  label:
    fontFamily: "JetBrains Mono, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0.06em"
rounded:
  sm: "4px"
  md: "8px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "24px"
  "6": "32px"
  "7": "48px"
  "8": "64px"
  "9": "96px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "44px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.ink}"
  chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.pill}"
    padding: "0 10px 0 9px"
    height: "40px"
  chip-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  tag:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "4px 7px"
  input:
    backgroundColor: "{colors.inset}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px"
    height: "48px"
  plate:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "24px"
---

# Design System: anmshpndy.com

## Overview

**Creative North Star: "The Field Instrument"**

The site reads as a working engineer's instrument: neutral paper, black ink, hairline rules and readings that come from the visitor's own device. A characterful serif carries the headlines, a quiet sans carries the reading, and a monospace face carries every number.

One signal colour marks what is live, current or interactive. Everything else is ink on paper. The hero holds the one showpiece, a table the visitor can break, and the rest of the page stays quiet so that piece can be remembered.

It rejects the stock developer portfolio: dark terminal slabs, `// comment` section labels, rainbow tag colours, card tilt, cursor glow, and text that fades in on scroll.

**Key Characteristics:**
- Hairlines and tone separate things. Shadows belong to overlays.
- Three radii, seven type sizes, nine spacing steps.
- Phones first: 44 px targets, checked at 375 and 320 px before desktop.
- Every reading says where it came from.

## Colors

Neutral paper and ink with one orange-red signal. Values live in `assets/theme.css`; a static test rejects raw colours anywhere else.

### Primary
- **Signal** (#D9481F, dark #F0643A): fills and strokes only. The headline's full stop, the active section line, the progress bar, the dot on a pressed chip.
- **Signal Ink** (#A93716, dark #F0643A): the same signal as text. Links, section numbers, headline emphasis, the focus ring.
- **Signal Wash** (#FBE2D9): selected text and a reading that has just changed.

### Neutral
- **Paper** (#F7F7F5, dark #111111): the page.
- **Plate** (#EEEEEA, dark #191918): cards, the footer, the instrument.
- **Inset** (#E4E4DF, dark #222221): inputs and selected segments.
- **Ink** (#141414, dark #F2F2EF): headings, body, primary buttons.
- **Ink Secondary** (#4E4E4B) and **Ink Meta** (#61615D): supporting text, then dates and source tags.
- **Hairline** (#E0E0DB): decorative rules and plate borders. **Control Line** (#7A7A75): borders of anything that can be operated, at 3:1 or better.
- **Ok, Warn, Error** (#1F6A48, #8A5300, #B3203E): readings and form messages only.

### Named Rules
**The One Signal Rule.** Orange-red means live, current or interactive. It never decorates, and no second accent joins it.

**The Two Signals Rule.** Signal fills, Signal Ink writes. Text never uses the fill colour on paper.

**The Never Alone Rule.** Colour never carries meaning by itself. A word, an icon or a shape says the same thing.

## Typography

**Display Font:** Newsreader (Georgia fallback)
**Body Font:** Plus Jakarta Sans (system fallback)
**Label/Mono Font:** JetBrains Mono (Menlo fallback)

A bookish serif against a plain sans. The mono is for measurement, not for looking technical. All three are self-hosted, with metric-matched fallbacks so the swap does not move the page.

### Hierarchy
- **Display** (500, 40 to 76 px, 1.05, -0.025em): the home headline only.
- **Headline** (500, 30 to 48 px, 1.05, -0.015em): section and article titles. Italic emphasis in Signal Ink.
- **Title** (600, 20 px, 24 px from 900 px, 1.25): sub-sections and cards.
- **Lead** (400, 18 px, 20 px from 900 px): the line under a headline.
- **Body** (400, 16 px, 17 px from 900 px, 1.6): running text.
- **Small** (500, 14 px): captions, buttons, form help.
- **Label** (mono, 500, 12 px, 0.06em, uppercase): section numbers and source tags.

### Named Rules
**The Mono Means Measured Rule.** Numbers that are readings use the mono face with tabular figures, so they do not jitter as they change.

**The Twelve Pixel Floor Rule.** Nothing is set below 12 px.

## Layout

One column up to 1120 px, with 16 to 32 px of side padding; headlines stop at 720 px and running text at about 70 characters (`--measure: 50ch`). The header is 56 px and sticky. From 900 px the hero splits into text and a 480 px instrument, and the section links replace the menu drawer.

The section gap is 48 px on phones, 64 px from 640 px and 96 px from 900 px. Each section opens with a hairline and a numbered label ("01 · Work"). Below 640 px long lists fold behind a button. Folding never removes content.

## Elevation & Depth

Flat. Depth comes from three tones (Paper, Plate, Inset) and hairlines.

### Shadow Vocabulary
- **Overlay** (`0 24px 48px -12px rgba(0,0,0,.28), 0 2px 6px rgba(0,0,0,.08)`): the drawer, dialogs, toasts and the floating buttons.

### Named Rules
**The Overlay Only Rule.** If it does not float above the page, it has no shadow.

## Shapes

Small radii, so things read as equipment: 4 px for tags, keys and table frames, 8 px for buttons, inputs and plates, and full pills for chips. Borders are 1 px. A 16 px graph-paper grid sits behind the instrument and nowhere else.

## Components

### Buttons
Solid and quiet.
- **Primary:** Ink fill, Paper text, 8 px radius, 44 px tall on phones and 36 px from 900 px. One per group.
- **Secondary:** transparent with a Control Line border.
- **Hover / Focus / Active:** primary lightens 8%, secondary fills with Plate. Focus is a 2 px Signal Ink ring, 2 px outside. Pressing scales to 0.98 in 120 ms. Disabled is 40% opacity.

### Chips
The stress test's switches. A pill with a hollow dot; pressed, it turns Ink with a Signal dot. They scroll sideways in one row on phones.

### Tags
Label type in a 4 px box with a hairline. One neutral style for every topic.

### Cards (plates)
Plate fill, hairline border, 8 px radius, 24 px padding, no shadow. Linked plates darken their border on hover. A plate reached by a link gets a Signal border.

### Inputs
Inset fill, Control Line border, 8 px radius, 48 px tall, with the label above. Focus adds the ring and an Ink border. Errors add an icon and a sentence under the field.

### Navigation
56 px sticky bar with the monogram, four section links, Casebook, theme, Resume and Brief. The current section has a 2 px Signal underline that slides between links. Phones get a right-hand drawer with serif links in 52 px rows, and the page behind it is inert.

### Segmented control
Theme and language. Radio buttons in one bordered track; the choice gets an Inset fill and a drawn check.

### The instrument
The signature piece: a plate on graph paper holding a live table, the chips that break it, row and render counts, and LCP, INP and CLS from the visitor's browser. Its height stays the same in every state.

## Do's and Don'ts

### Do:
- **Do** take every colour from `assets/theme.css` and every size, space and layer from `assets/styles/foundation.css`.
- **Do** tag a live number with its source ("Live, your device").
- **Do** keep touch targets at 44 px on phones and the focus ring at 2 px everywhere.
- **Do** keep state changes between 120 and 320 ms, ease-out, and drop them under reduced motion.
- **Do** reserve space for anything that loads or changes, so the page never jumps.

### Don't:
- **Don't** put a number on the page that nobody measured.
- **Don't** add a second accent colour or colour tags by topic.
- **Don't** put shadows on plates.
- **Don't** use `// comment` labels, terminal slabs, card tilt, cursor effects or scroll reveals.
- **Don't** give the instrument's graph paper to anything else.
- **Don't** make colour the only sign of a state.
