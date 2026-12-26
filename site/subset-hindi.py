"""Cut Anek Devanagari down to the letter shapes hi.json uses (433 kB to about 110 kB)."""
import io, json, pathlib, re, sys
import uharfbuzz as hb
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root = pathlib.Path(__file__).resolve().parent.parent


def strings(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, (dict, list)):
        for v in o.values() if isinstance(o, dict) else o:
            yield from strings(v)


def flat(font):
    b = io.BytesIO()
    font.flavor = None
    font.save(b)
    return b.getvalue()


font = TTFont(sys.argv[1])
shaper = hb.Font(hb.Face(flat(font)))
used = set()
for s in strings(json.loads((root / 'assets/i18n/locales/hi.json').read_text())):
    buf = hb.Buffer()
    buf.add_str(re.sub('[^\u0900-\u097f\u200c\u200d\u25cc]+', ' ', s))  # Latin text uses the Latin font
    buf.guess_segment_properties()
    buf.set_message_func(lambda m, b=buf: m.startswith(('start lookup', 'end lookup')) and used.update(g.codepoint for g in b.glyph_infos) or True)  # keeps in-between forms
    hb.shape(shaper, buf)
    used |= {g.codepoint for g in buf.glyph_infos}

cmap, order = font.getBestCmap(), font.getGlyphOrder()
keep = [c for c in cmap if 0x900 <= c <= 0x97F or c in (0x200C, 0x200D, 0x25CC)]
opts = Options()
opts.hinting, opts.layout_features, opts.layout_closure, opts.name_IDs = False, ['*'], False, [1, 2, 3, 4, 6, 13, 14]
sub = Subsetter(opts)
sub.populate(glyphs=[order[g] for g in used], unicodes=keep)
sub.subset(font)
out = instantiateVariableFont(TTFont(io.BytesIO(flat(font))), {'wght': (400, 500, 700), 'wdth': (75, 100, 100)})
out.flavor = 'woff2'
out.save(root / 'assets/fonts/anek-devanagari.woff2')
