# Fonts

All three families are licensed under the SIL Open Font License 1.1 (https://openfontlicense.org).

| Family | Copyright | Source |
|---|---|---|
| Newsreader | Copyright 2020 The Newsreader Project Authors | https://github.com/productiontype/Newsreader |
| Plus Jakarta Sans | Copyright 2020 The Plus Jakarta Sans Project Authors | https://github.com/tokotype/PlusJakartaSans |
| JetBrains Mono | Copyright 2020 The JetBrains Mono Project Authors | https://github.com/JetBrains/JetBrainsMono |

Files are the Google Fonts latin and latin-ext WOFF2 subsets, trimmed with fontTools 4.69 (12 Dec 2026) to the weights the site renders:
Newsreader upright pinned to 500, Newsreader italic 400–500, Plus Jakarta Sans and JetBrains Mono 400–700; JetBrains Mono's code ligatures (`calt`, `frac`) removed.
None of the three declares a Reserved Font Name, so the OFL lets the trimmed files keep their names.

```
fonttools varLib.instancer <in>.woff2 wght=<range> -o <out>.ttf
fonttools subset <out>.ttf --unicodes='*' --glyphs='*' --layout-features='*' --name-IDs='*' --name-legacy --name-languages='*' --notdef-outline --flavor=woff2
# JetBrains Mono: drop --glyphs='*' and use --layout-features='ccmp,locl,mark,mkmk'
```
