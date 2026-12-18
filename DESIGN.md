---
name: anmshpndy.com
description: A TV test card for awkward data. Eight flat colours, one typeface that stretches to fit, no decoration.
colors:
  page: "#FFFFFF"
  text: "#000000"
  real: "#C9C9C9"
  long: "#FFE000"
  missing: "#3BE0EA"
  arabic: "#3DDC71"
  huge: "#FF70D7"
  rows: "#FF5F42"
  slow: "#2A45F5"
  empty: "#000000"
typography:
  display:
    fontFamily: "Anek, Arial, system-ui, sans-serif"
    fontSize: "solved per line so each fills its row"
    fontWeight: 640
    lineHeight: 0.84
    letterSpacing: "-0.008em"
  headline:
    fontFamily: "Anek, Arial, system-ui, sans-serif"
    fontSize: "2.125rem, 3.5rem when wide"
    fontWeight: 640
    lineHeight: 1
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Anek, Arial, system-ui, sans-serif"
    fontSize: "1.3125rem"
    fontWeight: 600
    lineHeight: 1.2
  lead:
    fontFamily: "Anek, Arial, system-ui, sans-serif"
    fontSize: "1.3125rem, 1.625rem when wide"
    fontWeight: 400
    lineHeight: 1.35
  body:
    fontFamily: "Anek, Arial, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.45
  small:
    fontFamily: "Anek, Arial, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  none: "0"
  pill: "1.6rem"
components:
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.page}"
    rounded: "{rounded.pill}"
    padding: "0.5rem 0.9rem"
    height: "2.75rem"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "0.5rem 0.9rem"
    height: "2.75rem"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.none}"
    padding: "0.6rem 0.75rem"
    height: "3rem"
---

# Design System: anmshpndy.com

## Overview

**Creative North Star: "The test card"**

Broadcasters sent colour bars down the line to find out what the equipment did to a picture. This page does the same with data. Eight bars sit at the bottom of every screen, each one a kind of data that breaks layouts, and pressing one puts the whole page through it.

The bars are the one loud thing. Everything above them is one typeface in one ink on one flat colour, separated by 2 px rules.

**Key characteristics:**
- The bars are content, controls and decoration at once. Nothing else decorates.
- The headline always fills its line, whatever the data puts in it.
- A colour means a state. It never highlights a word or marks a link.
- Phones first. Every control can be reached with a thumb.

## Colors

Two colours on screen at a time: the page and its ink. `assets/theme.css` holds every value, and a static test rejects raw colours anywhere else.

Each state has a background and an ink (`--long` and `--long-i`). Setting `data-break` on `<html>` swaps `--bg` and `--ink`, and everything else follows. `--soft` (80% ink) and `--tint` (20% ink) are mixed from those two.

### The six themes

Each one is a different answer to "what if this page were another machine", so each one behaves differently when a bar is pressed.

| Theme | What it is | What a bar does |
|---|---|---|
| Light | The test card | Floods the page with its colour |
| Dark | The test card, lights off | Colours the words; the page stays black |
| Pocket | An old handheld: one green in eight steps, with a pixel grid | Moves the page up or down the steps |
| Blueprint | One blue and white ink | Swaps the pattern drawn behind the page; the headline gets a ruler |
| Thermal | A heat camera | Takes the page from cold to hot |
| High contrast | Black and white | Changes no colour; the pressed bar turns white |

Auto follows the system, including a request for more contrast.

### Named rules

**The One Job Rule.** A colour stands for one kind of data. If it appears anywhere else, it is wrong.

**The Never Alone Rule.** Every bar carries its name, and the pressed one says so to a screen reader. Blueprint and High contrast prove the page works without hue.

## Typography

**One family:** Anek, Latin and Devanagari, self-hosted, weights 400 to 700 and widths 75% to 125%. It covers English, Spanish and Hindi with the same drawing. The Hindi file loads only on the Hindi page.

### Hierarchy
- **Display** (640): the home headline, the 404 and the shelf numeral. Each line has its own size and width.
- **Headline** (640, 34 px, 56 px when wide): section titles.
- **Title** (600, 21 px): results, projects, questions.
- **Lead** (400, 21 px, 26 px when wide): the first line of a section.
- **Body** (400, 18 px, 1.45).
- **Small** (400, 16 px): dates, captions and tags, in `--soft`.

Article pages use a fixed `.title`, and code uses the system monospace.

### Named rules

**The Width Before Size Rule.** When text does not fit, change its width first, then its size, then where it breaks. Never cut it.

**The Solved Ahead Rule.** Headline sizes are worked out by `tests/scripts/fit-headline.mjs` for three widths and stored in the locale files, so nothing moves on load. Run it again after changing a headline.

**The Floor Rule.** Running text is never below 16 px. Nothing is below 14, except the site name while it is being broken by long names (13).

## Layout

One column, up to 82rem, with 1rem of side padding. Sections are containers, so they respond to their own width and not the window's. That is what makes the width handle on desktop honest: dragging it runs the same rules a phone does.

From 50rem, rows split 5 to 7: the name on the left, the evidence on the right. Breakpoints are in rem, so larger text gets the narrow layout.

The bars are 6rem tall on phones with upright names, 3rem from 40rem and 4rem from 56rem. They thin out while reading down and come back on the way up, leave while the contact form is on screen, and fill the window behind the end of the page.

## Elevation & Depth

None. No shadows, blur or transparency. Layers are told apart by swapping ink and page: dialogs, messages and the strip above the bars are ink with page-coloured text.

## Shapes

Square, with two exceptions: buttons are pills, so they never look like a bar, and company logos keep their own soft corners. Rules are 2 px ink between things and 1 px tint inside them.

## Components

### The bars
Eight equal buttons in one `nav`. Press, drag across, or use keys 1 to 8. The pressed bar gets a notch, and a strip above says what happened and links to the Casebook case about it. The strip holds the **My fixes** switch.

### The headline
Fills its line in every state and language. A field under it takes the visitor's own words.

### Result rows
A title over two drawn bars, before and after, at the real ratio. Some can be replayed at that ratio in time. The write-up opens in place.

### The shelf
Two things worth opening. The Casebook shows its live case count over one mark per case, grouped by topic. The book shows its cover and turns over to its contents.

### Jobs
Logo, company, then roles with dates. The one-line outcome is always visible.

### Buttons
Ink pill, or the same in outline. 2.75rem tall. Pressing scales to 0.97. One solid button per group.

### Inputs
A 2 px ink border, the label above, at least 16 px so iOS does not zoom. Errors thicken the border and add a sentence.

### Colour cards and languages
Radio buttons. Each card is a working miniature of its theme. The choice is marked by inverted text, not by colour.

### Dialogs
Native `<dialog>`: the brief, shortcuts, resume preview and skills globe. Ink background.

## Motion

Motion answers a press. The new colour floods up out of the bar that was pressed (420 ms), the result bars draw once when first seen, the switch and bars spring a little. With reduced motion everything changes at once. Nothing fades in on scroll.

## Do's and Don'ts

### Do:
- **Do** test every change in all eight states, with the fixes on.
- **Do** run `tests/scripts/sweep.mjs` after any layout change. It checks 29 screen sizes.
- **Do** keep touch targets at 44 px and the focus ring at 3 px of ink.
- **Do** take colours from `theme.css` and layers from the `--z-*` values at the top of `site.css`.
- **Do** write what a number measured and where, next to the number.

### Don't:
- **Don't** put a number on the page that nobody measured.
- **Don't** add a second typeface, a second accent, a card, a shadow or a gradient that fades.
- **Don't** set one word of a headline apart with colour or italics.
- **Don't** label sections with small capitals, numbers or code comments.
- **Don't** hide text to make it fit.
