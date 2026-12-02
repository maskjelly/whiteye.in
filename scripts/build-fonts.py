"""Subset the site's webfonts. Usage: python3 scripts/build-fonts.py <libertinus-otf-dir> <inconsolata.ttf> <notosansmono.ttf> <out-dir>"""
import sys, os
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

lib_dir, inconsolata, noto, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)

def rng(*parts):
    s = set()
    for p in parts:
        if isinstance(p, tuple): s.update(range(p[0], p[1] + 1))
        elif isinstance(p, str): s.update(ord(c) for c in p)
        else: s.add(p)
    return s

LATIN = rng((0x20, 0x7E), (0xA0, 0xFF), (0x100, 0x17F), 0x2BC, (0x2C6, 0x2C7), (0x2D8, 0x2DD))
PUNCT = rng((0x2002, 0x200A), (0x2010, 0x2015), (0x2018, 0x201E), (0x2020, 0x2022), 0x2026, 0x202F, 0x2030,
            (0x2032, 0x2033), (0x2039, 0x203A), 0x2044, 0x20AC, 0x20B9, 0x2116, 0x2122)
SCI = rng((0x391, 0x3A9), (0x3B1, 0x3C9), 0x1D62, 0x2C7C, (0x2070, 0x2071), (0x2074, 0x207F), (0x2080, 0x208E), (0x2090, 0x209C),
          (0x2190, 0x2199), 0x21B5, 0x2202, 0x2206, 0x220F, (0x2211, 0x2212), 0x2215, (0x2219, 0x221A), 0x221E, (0x2227, 0x222B),
          0x2248, (0x2260, 0x2261), (0x2264, 0x2265), (0x2295, 0x2297), 0x22C5, (0x2605, 0x2606), 0x2713, 0x2717)

TEXT_FEATURES = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "onum", "lnum", "pnum", "tnum",
                 "smcp", "c2sc", "sups", "subs", "sinf", "frac", "case", "zero"]
PLAIN_FEATURES = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "onum", "lnum", "pnum", "tnum", "case"]

def run(font, unicodes, features, dest):
    o = subset.Options()
    o.flavor = "woff2"
    o.layout_features = features
    o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    o.name_languages = ["*"]
    o.notdef_outline = True
    o.glyph_names = False
    o.legacy_kern = False
    o.symbol_cmap = False
    o.prune_unicode_ranges = True
    o.drop_tables += ["DSIG", "FFTM", "MATH"]
    s = subset.Subsetter(o)
    s.populate(unicodes=sorted(unicodes))
    s.subset(font)
    font.flavor = "woff2"
    font.save(dest)
    print(f"{os.path.basename(dest):40s} {os.path.getsize(dest)/1024:6.1f} KB  glyphs={font['maxp'].numGlyphs}")

def lib(name): return TTFont(os.path.join(lib_dir, name))

run(lib("LibertinusSerif-Regular.otf"), LATIN | PUNCT | SCI, TEXT_FEATURES, os.path.join(out, "LibertinusSerif-Regular.woff2"))
run(lib("LibertinusSerif-Italic.otf"), LATIN | PUNCT | SCI, TEXT_FEATURES, os.path.join(out, "LibertinusSerif-Italic.woff2"))
run(lib("LibertinusSerif-Semibold.otf"), LATIN | PUNCT | SCI, PLAIN_FEATURES, os.path.join(out, "LibertinusSerif-Semibold.woff2"))
run(lib("LibertinusSerifDisplay-Regular.otf"), LATIN | PUNCT, PLAIN_FEATURES, os.path.join(out, "LibertinusSerifDisplay-Regular.woff2"))

# Inconsolata: subset first, then pin the width axis and keep weights 400 to 700
BOX = rng((0x2500, 0x257F), (0x25A0, 0x25A1), 0x25B2, 0x25B6, 0x25BC, 0x25C0, 0x25CF, 0x25CB, 0x2318, 0x2325, 0x21E7, 0x232B, 0x23CE)
def run_var(src, unicodes, features, limits, dest):
    o = subset.Options()
    o.layout_features = features
    o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14, 25]
    o.name_languages = ["*"]
    o.notdef_outline = True
    o.glyph_names = False
    o.drop_tables += ["DSIG"]
    f = TTFont(src)
    s = subset.Subsetter(o)
    s.populate(unicodes=sorted(unicodes))
    s.subset(f)
    tmp = dest + ".tmp.ttf"
    f.save(tmp)
    f = instancer.instantiateVariableFont(TTFont(tmp), limits)
    f.flavor = "woff2"
    f.save(dest)
    os.remove(tmp)
    print(f"{os.path.basename(dest):40s} {os.path.getsize(dest)/1024:6.1f} KB  glyphs={f['maxp'].numGlyphs}")
run_var(inconsolata, LATIN | PUNCT | SCI | BOX, ["kern", "ccmp", "locl", "mark", "mkmk", "zero", "ss01", "ss02", "ss03"], {"wdth": 100, "wght": (400, 700)}, os.path.join(out, "Inconsolata.woff2"))

# Noto Sans Mono: only the few symbols Inconsolata lacks
have = set(TTFont(os.path.join(out, "Inconsolata.woff2")).getBestCmap())
want = (SCI | rng("⌘⌥⇧⌫⏎↵")) - have
run_var(noto, want, ["ccmp"], {"wdth": 100, "wght": 400}, os.path.join(out, "NotoSansMono-Symbols.woff2"))
got = set(TTFont(os.path.join(out, "NotoSansMono-Symbols.woff2")).getBestCmap())
print("symbols font covers:", "".join(chr(c) for c in sorted(got)))
print("unicode-range:", ", ".join(f"U+{c:04X}" for c in sorted(got)))
