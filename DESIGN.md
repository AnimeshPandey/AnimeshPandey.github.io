---
name: anmshpndy.com
description: A paper pattern graded for awkward data. The headline is the pattern piece, each kind of data is a cut line in its own colour and dash, and one typeface stretches to fit.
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
  small: "2px"
components:
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.page}"
    rounded: "{rounded.small}"
    padding: "0.5rem 0.9rem"
    height: "2.75rem"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.small}"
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

**Creative North Star: "The graded pattern"**

A dressmaker's pattern is drawn once and then graded: the same piece is cut again at every size, each size on its own nested line in its own dash, so one sheet fits everyone. This page does that with data. The headline sits on a pattern piece. Its seam is cut 1, the real data, and seven cut lines fan out from its corner, one for each kind of data that breaks layouts. The eight keys at the foot of the screen are the size key: pressing one cuts the whole page at that size.

The cut lines and the keys are the one loud thing. Everything else is one typeface in one ink on one flat colour, separated by 2 px rules.

**Key characteristics:**
- The keys and cut lines are content, controls and decoration at once. Nothing else decorates.
- Every state has a colour and a dash. Colour is never the only signal.
- The headline always fills its line, whatever the data puts in it.
- Phones first. Every control can be reached with a thumb.

## Colors

Two colours on screen at a time: the page and its ink. `assets/theme.css` holds every value, and a static test rejects raw colours anywhere else.

Each state has a background and an ink (`--long` and `--long-i`). Setting `data-break` on `<html>` swaps `--bg` and `--ink`, and everything else follows. `--soft` (80% ink) and `--tint` (20% ink) are mixed from those two. A cut line takes its state's colour (`--c`); the pressed state's line is drawn in ink, and the others fade to 30%.

### The six themes

Each one is a different answer to "what if this pattern were drawn on another machine", so each one behaves differently when a key is pressed.

| Theme | What it is | What a key does |
|---|---|---|
| Light | The pattern on white paper | Floods the page with its colour |
| Dark | The pattern on black card | Colours the words; the page stays black |
| Pocket | An old handheld: one green in eight steps, with a pixel grid | Moves the page up or down the steps |
| Blueprint | One blue and white ink; cut lines are white dashes, patterns fill the keys | Swaps the pattern drawn behind the page; the headline gets a ruler |
| Thermal | A heat camera | Takes the page from cold to hot |
| High contrast | Black and white; cut lines are told apart by dash alone | Changes no colour; the pressed key turns white |

Auto follows the system, including a request for more contrast.

### Named rules

**The One Job Rule.** A colour stands for one kind of data. If it appears anywhere else, it is wrong.

**The Never Alone Rule.** Every key carries its name and its dash, and the pressed one says so to a screen reader. Blueprint and High contrast prove the page works without hue.

**The One Dash Rule.** Each state owns one dash, drawn the same on its key and its cut line: Long names long dashes, Missing dots, Arabic dash-dot, Huge triplets, 10,000 rows short dashes, Slow the longest dash, Empty pairs of dots, Real data solid. `DASH` in `assets/break.js` holds them.

## Typography

**One family:** Anek, Latin and Devanagari, self-hosted, weights 400 to 700 and widths 75% to 125%. It covers English, Spanish and Hindi with the same drawing. The Hindi file loads only on the Hindi page.

### Hierarchy
- **Display** (640): the home headline, the 404 and the shelf numeral. Each line has its own size and width.
- **Headline** (640, 34 px, 56 px when wide): section titles.
- **Title** (600, 21 px): results, projects, questions.
- **Lead** (400, 21 px, 26 px when wide): the first line of a section.
- **Body** (400, 18 px, 1.45).
- **Small** (400, 16 px): dates, captions and tags, in `--soft`.

Article pages use a fixed `.title`, and code uses the system monospace. Every stack is a token at the top of `site.css` (`--f-body`, `--f-tight`, `--f-narrow`, `--f-brand`, `--f-hi`, `--f-deva`, `--f-sys`, `--f-mono`); rules use the token, never a list of fonts.

### Named rules

**The Width Before Size Rule.** When text does not fit, change its width first, then its size, then where it breaks. Never cut it.

**The Solved Ahead Rule.** Headline sizes are worked out by `tests/scripts/fit-headline.mjs` for three widths and stored in the locale files, so nothing moves on load. Run it again after changing a headline.

**The Same Lines Rule.** Before Anek arrives, text is drawn in a system font sized to take the same width (`Anek … Fallback` in `theme.css`): Arial at each width the site uses (100%, 88% in the header below 414 px, 75% for the headline and the name below 360 px), and Kohinoor Devanagari at 103% for Hindi. A slow first visit then breaks lines where Anek will, so nothing moves when it lands. A new width or a new stack gets its own fallback.

**The Floor Rule.** Running text is never below 16 px. Nothing is below 14, except the site name while it is being broken by long names (13).

## Layout

One column, up to 82rem, with 1rem of side padding. Sections are containers, so they respond to their own width and not the window's. That is what makes the width handle on desktop honest: dragging it runs the same rules a phone does.

From 50rem, rows split 5 to 7: the name on the left, the evidence on the right. Breakpoints are in rem, so larger text gets the narrow layout.

The pattern piece leaves room on its inline end and below for the cut lines: 44 px on phones, 80 px from 56rem. Lines are 3 px wide with 3 px gaps on phones, 6 px with 5 px gaps when wide, so the headline measure is narrower than the column. The fan mirrors in right-to-left.

The keys are 6rem tall on phones with upright names, 3rem from 40rem and 4rem from 56rem. The strip above them reads "Cut this page at another size" at rest. They thin out while reading down and come back on the way up, leave while the contact form is on screen, and fill the window behind the end of the page.

## Elevation & Depth

None. No shadows, blur or transparency. Layers are told apart by swapping ink and page: dialogs, messages and the strip above the keys are ink with page-coloured text.

## Shapes

Square, with 2 px corners on buttons and inputs; company logos keep their own soft corners. Rules are 2 px ink between things and 1 px tint inside them. The pattern piece has three notches on its seam, like the marks a dressmaker matches.

## Components

### The pattern piece
The headline, the field for the visitor's own words, the lead and the two buttons sit on one piece with a 2 px seam. A mark across its top reads "Front, cut 1" and "Graded for eight kinds of data", and a grainline runs along its foot. Seven cut lines fan from its corner, drawn by `break.js` to the piece's real size. With **My fixes** off they disappear, leaving the ungraded piece.

### Article and project pieces
Dated articles and the three project pages open on a smaller piece: the breadcrumb, the title and, for articles, the byline. It is as wide as the prose column, and the title is sized to the piece so its longest word stays whole. Its seven cut lines are drawn in CSS from the same dashes, so a reading page loads no extra script. Privacy and Contrast audit keep a plain title.

### The 404 catalogue
The missing page draws one figure under its pond: a card catalogue of nine drawers in thin lines, a few left ajar. Hover or tap pulls a drawer out, its neighbours follow a little, and every drawer is empty; the read-out under it names the drawer. It is a Hairline figure (`assets/hairline/`, MIT kernel unchanged), drawn in the page's own ink and ground, loaded on this page only, about 12 KB gzipped. Its box is reserved in CSS so nothing moves when it draws, it jumps straight to each pose under reduced motion, and it is hidden without JavaScript.

The missing page is mostly pond: the home pond, full width, under the headline, with the five ways out floating on it as lily pads (HTML links with a notch and veins, above the canvas, so no koi ever swims over their words and they work without scripting). When the water first comes into view the koi swim into the number 404 above the pads, hold it, and scatter; eight of them, drawn thinner while forming so the holes in the digits stay open. Under reduced motion the still pond simply reads 404 until Play. Pointing at or focusing a link ripples the water and draws two koi over. The boat, dragonfly and Casey arrive within the first quarter minute, because nobody stays long on a missing page. It takes the theme's page and ink, not the missing page's cyan, so the koi stay light on their water. A guessed `/es/…` or `/hi/…` address whose page exists goes to that page in that language instead.

### The pond
Low on the home page, between About and the live measures, a band of water runs the full width of the screen, about 26 to 38 rem tall; below 64 rem wide it fills exactly one screen above the dock, so on a phone or tablet the pond is the whole view. It has no box or heading on screen: the water fades out at its top and bottom edges, and a line under it says "Tap the water to feed the koi.", followed by Pause in the same grey: no box, just a lily pad 20 px across, in the pad green with a short notch, carrying the pause bars. Pressed, the pad dips; paused, it turns a little on the water, shows a play triangle, and a tiny pink bud opens on it. Where the pad green equals the page (high contrast, blueprint) the pad is an ink outline. The ground is the page's own; light grounds get soft shadows on the pond floor, dark grounds get a faint drifting sky reflection instead. Two to four lily pads float on the surface in the green state colour, one with a pink bloom and a yellow centre. Where those colours equal the page (high contrast, blueprint) the pads are drawn in outline. The koi swim under the pads. Each is a chain of joints that bends only so far, drawn with a full body, rounded flanks, a sheen down the back, soft-edged kohaku, tancho, sanke and showa patches in the red state colour and the darker ink, translucent fins with rays, and a long two-lobed tail on a spring, so it lags and overshoots the turn. Fish sit at different depths: deeper ones are smaller, fade toward the ground and pass under the near ones. Tap the water and two rings spread from the tap: a pellet drops and the nearest koi races over and eats it, with a bubble. A pad bobs as a ring passes under it. Drag and a wake follows the finger, and a fast swipe startles the fish nearby. A mouse that lingers draws one curious fish. Shallow koi now and then kiss the surface and leave a ring. A cluster of smooth river stones sits half out of the water at the right bank, lit from the upper left, mottled, with soft moss on top, a darker wet band at the waterline and a bright ring where the water meets them; pads, food, fry and koi all keep off them. Pads keep that same light as they turn: a bright rim on the lit side, a lip on the shaded side, veins that curve and fade toward the rim. Every koi longer than 30 px carries a faint scale net and a wet glint on the head. A paper boat that drifts through is a small body on the water: the breeze and any gust fill its sail, the current carries it, and its keel turns it to face the way it travels. It bumps pads aside and sets them bobbing, glances off the stones, is nudged by koi at the surface, turns when a ripple front reaches one end before the other, and parts the duckweed, petals and floating food around its hull. After a knock its sail sways, and it trails a wake behind its motion. With a mouse, gliding over the water leaves a trail of small rings with points of light peeling off to the sides. The koi have temperaments: a still pointer draws the bold ones over to look, a fast one scatters the shy ones. New petals flutter down from above, their shadow closing in until they touch the water with a ring, and scrolling past the pond sloshes the water, so petals, pads, fry and the boat drift with the scroll and settle. Under it all lies a floor of rounded pebbles with dark seams and patches of algae, lit on their upper-left rims; it shows near the banks and sinks out of sight in the deep middle, and it is baked once at half size. Where WebGL2 runs and the pad green has colour (light, dark, thermal), the floor, its shadows and the koi are seen through moving water: every tap, pellet and kiss starts a wave that spreads, crosses the others and fades, bending what lies under it, lit on the crest and shaded in the trough; koi near the surface push small wakes. Pads, flowers, boats and food float on top, unbent. Without float render targets the same shader draws single rings instead. Without WebGL2, on pocket, blueprint and high contrast, under reduced motion, or once frames run long, the 2D pond draws its rings as before. `assets/koi-water.js` (about 2.8 KB gzipped) loads only once the pond is playing. The 404 page reuses the same script for its faint shoal behind the text, without pads, shadows, reflections or input. `assets/koi.js` (about 26 KB gzipped) loads only when the pond comes near the screen. It stops when the pond is off screen or the tab is hidden, has a visible Pause button, starts paused on one still frame under reduced motion, caps the pixel ratio at 2, and drops fish when frames run long.

### The pond cue
Under the hero's buttons, a pill reads "Feed the koi" beside a pocket pond 44 px across: two pebbles, a lily pad with a pink bloom, and two koi, one red-spotted, one gold, nose to tail. They circle once, for under five seconds, and then rest, so nothing on the first screen keeps moving. Pointing at the pill or focusing it sets them circling again. Pressing it drops three pellets: the pair swirl in nose-first, eat, a ring spreads and a small pink heart rises. Then the page scrolls to the pond and drops a pinch of food there. From the keyboard, focus moves on to the pond. With reduced motion nothing in the pocket pond moves and the jump is instant.

### The rest band
At the end of the home page, under the colophon, a band in a 2 px ink frame shows the Tian Tan Buddha at Ngong Ping: the bronze figure on its lotus above a three-tier altar with white marble balustrades, a red door and a stair between balustrades, raked gravel in front and three misty ridges behind. The figure in `assets/buddha.js` (about 17 KB gzipped, loaded only when the band nears the screen) is traced from Dinkun Chen's photograph "TIAN TAN BUDDHA (4)" on Wikimedia Commons (CC BY-SA 4.0), so the file is CC BY-SA 4.0 too: the statue is cut from the sky and pines, its local contrast evened out, and its light reduced to five tone bands. The face, curls, both hands and the ribbed lotus petals keep the photo's fine tones; the robe, sash and lap keep their broad shading, smoothed along the folds rather than across them, with the deepest folds traced as grooves. Each band is filled in the theme's stone tones with soft edges and the grooves are drawn over them; ink themes draw the darkest band's edges and the grooves as lines. In the stone themes (light, dark, pocket and thermal) the statue is drawn from the photograph itself: `assets/buddha-photo.webp` (about 26 KB, CC BY-SA 4.0, loaded with `buddha.js`) is the statue cut from the same photograph in grays, its contrast stretched and sharpened after scaling, its shoulder glare burned down, the chest symbol filled from the plating beside it as in the trace, and the lap's right end, hidden by a pine in the photo, filled from its mirrored left end. `zen.js` maps each gray to the theme's stone tones along a gentle S-curve that reaches past the lightest band, so the bronze keeps its sheen, and clips it to the traced outline. Ink themes keep the traced lines, and Save-Data or reduced data keeps the traced bands and never fetches the photo. The tracing and cutout scripts and the photo stay outside the repo. Norfolk Island pines stand at both ends of the altar, as on Ngong Ping: one pine traced from the same photograph into four tones, smoothed across rather than down so its whorls stay legible, then mirrored and scaled into near, main and far trees, the far pair paler in the haze. Mist drifts across the ridges and the altar's foot, two black kites circle off the statue's axis, two butterflies wander, and three orchid-tree petals fall now and then. In front, a separate SVG layer holds potted Buddha's belly bamboo, grass with small flowers, a resting cow and two sparrows: the culms sway, the leaves rustle, the cow chews and flicks its tail and ear, and the sparrows peck. All of it is CSS, runs only while the band is on screen, and is still under reduced motion (the kites, butterflies and petals are hidden). `assets/zen.js` loads when the browser is idle. The colophon credits the photograph and its licence.

### The size key
Eight equal buttons in one `nav`, each its state's colour with its dash drawn on it. Press, drag across, or use keys 1 to 8. The pressed key gets a notch, and the strip above says what happened and links to the Casebook case about it. The strip holds the **My fixes** switch.

### The headline
Fills its line in every state and language. A field under it takes the visitor's own words.

### Result rows
A title over two drawn bars at the real ratio: before is the old cut, a dashed outline; after is the trimmed piece, solid. Some can be replayed at that ratio in time. The write-up opens in place.

### The shelf
Two things worth opening. The Casebook shows its live case count over one mark per case, grouped by topic. The book shows its cover and turns over to its contents.

### Jobs
Logo, company, then roles with dates. The one-line outcome is always visible.

### Buttons
Ink fill, or the same in outline, 2 px corners. 2.75rem tall. Pressing scales to 0.97. One solid button per group. While a button is busy (running the seven states, sending a message) it is disabled and drawn as a dashed outline on the page ground.

### Inputs
A 2 px ink border, the label above, at least 16 px so iOS does not zoom. Errors thicken the border and add a sentence.

### Colour cards and languages
Radio buttons. Each card is a working miniature of its theme. The choice is marked by inverted text, not by colour.

### Easter eggs
Listed openly in the `?` dialog, never hidden behind a riddle. Pond eggs: feeding, the koi spelling AP, a rare gold koi, paper boats, a dragonfly and Casey fishing. Site eggs: Casey walking along the bottom of the screen (176 px WebP poses, about 8 KB each), an x-ray of the layout with the column grid and box sizes, a hello in the console, a note at the top of the source, a koi on printed pages, and a tab title that misses you. Word eggs share the keyboard guard of the other shortcuts, so they never fire in a field or a dialog, and the single-key switch turns them off. The code that moves things loads on first use; the pond's Pause also stops its eggs.

### Dialogs
Native `<dialog>`: the brief, shortcuts, resume preview and skills globe. Ink background.

## Motion

Motion answers a press. The new colour floods up out of the key that was pressed (420 ms), the other cut lines fade (250 ms), the result bars draw once when first seen, the switch and keys spring a little. With reduced motion everything changes at once. Nothing fades in on scroll.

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
- **Don't** give a state a colour without its dash, or reuse a dash for anything else.
- **Don't** set one word of a headline apart with colour or italics.
- **Don't** label sections with small capitals, numbers or code comments.
- **Don't** hide text to make it fit.
