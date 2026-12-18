# Fonts

Anek Latin and Anek Devanagari, Copyright 2021 The Anek Project Authors (https://github.com/EkType/Anek), SIL Open Font License 1.1 (https://openfontlicense.org). No Reserved Font Name.

| File | What it holds |
|---|---|
| `anek-latin.woff2` | Latin, weights 400 to 700, widths 75 to 125 |
| `anek-latin-ext.woff2` | Accented letters beyond Western Europe, same ranges |
| `anek-devanagari.woff2` | Only the letter shapes used in `hi.json`, widths 75 to 100. Loads on `/hi/` only |

After changing Hindi copy, rebuild the last one: `python3 site/subset-hindi.py <path to AnekDevanagari variable font>` (needs `fonttools`, `brotli` and `uharfbuzz`).
