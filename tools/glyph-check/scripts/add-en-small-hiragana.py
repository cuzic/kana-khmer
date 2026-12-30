# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools", "brotli", "skia-pathops"]
# ///
"""Add the en-kana small hiragana to kana-multi.woff2 (a post-build step: run it on the built font).

English (en-kana `simple`) writes th, dh and f as hiragana (す ず ふ), as Sanseido's kana pronunciations do. A
consonant with no vowel after it (a coda: bath, bathe, if; or the first of a cluster: three, free) is the small
version of the hiragana, which Unicode does not have. They are drawn here as private-use glyphs:

    U+E100  small す   th, voiceless (bath)
    U+E101  small ず   dh, voiced (bathe)
    U+E102  small ふ   f (if, leaf)
    U+E103  small る   clear l with no vowel (Indian English, accent 'in': feel ふィーる; elsewhere a coda l is the dark l, ゥ)
    U+E100-U+E1FF is reserved for the en-kana small hiragana. A code point the font already has is left as it is, so the
    script can be run again on a font that has the earlier ones.

Each is the hiragana from Noto Sans JP (OFL) scaled to the ink size of the font's own small kana (ㇲ ㇷ ...) and set on
the same baseline, then emboldened so the stroke is as thick as theirs (a scaled-down hiragana would be thinner).
Without this font the code points show as tofu; en-kana has plainHiragana() to map them back to full-size hiragana.

usage: uv run scripts/add-en-small-hiragana.py kana-multi.woff2 NotoSansJP-Regular.otf [out.woff2]
"""
import sys
import pathops
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.perimeterPen import PerimeterPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._c_m_a_p import cmap_format_12

GLYPHS = {0xE100: "す", 0xE101: "ず", 0xE102: "ふ", 0xE103: "る"}
REF = [0x31F0, 0x31F2, 0x31F7, 0x31F3, 0x31FA]   # ㇰ ㇲ ㇷ ㇳ ㇺ: the small kana whose size and stroke the new ones follow
BODY = 0.58                                       # hiragana -> the small kana's size (す: 846 tall -> about ㇲ's 488)


def thickness(gs, name):
    """Stroke thickness of a glyph: 2 * area / perimeter (exact for a thin even stroke)."""
    rec = DecomposingRecordingPen(gs); gs[name].draw(rec)
    p = pathops.Path(); rec.replay(p.getPen())
    pp = PerimeterPen(gs); gs[name].draw(pp)
    return 2 * abs(p.area) / pp.value


def main(font_path, jp_path, out):
    t = TTFont(font_path)
    gs, cmap = t.getGlyphSet(), t.getBestCmap()
    jp = TTFont(jp_path); jgs, jcmap = jp.getGlyphSet(), jp.getBestCmap()
    ref_t = sum(thickness(gs, cmap[c]) for c in REF) / len(REF)
    bp = BoundsPen(gs); gs[cmap[0x31F2]].draw(bp); su = bp.bounds          # ㇲ: baseline and horizontal centre to match
    order = list(t.getGlyphOrder())
    new_cmap = {}
    for cp, ch in GLYPHS.items():
        if cp in cmap:
            continue
        name = jcmap[ord(ch)]
        pp = PerimeterPen(jgs); jgs[name].draw(pp)
        rec = DecomposingRecordingPen(jgs); jgs[name].draw(rec)
        path = pathops.Path(); rec.replay(TransformPen(path.getPen(), (BODY, 0, 0, BODY, 0, 0)))
        p0 = pathops.Path(); path.draw(p0.getPen())
        t0 = 2 * abs(p0.area) / (pp.value * BODY)
        r = max(0.0, (ref_t - t0) / 2)                                      # emboldening radius
        if r:
            grown = pathops.Path(); path.draw(grown.getPen())
            grown.stroke(2 * r, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
            grown.convertConicsToQuads()
            path = pathops.op(path, grown, pathops.PathOp.UNION, clockwise=True)
        # re-centre on ㇲ's ink centre and sit on its baseline (hiragana ink bottom is a little below 0)
        b = path.bounds
        dx = (su[0] + su[2]) / 2 - (b[0] + b[2]) / 2
        dy = su[1] - b[1]
        moved = pathops.Path(); path.draw(TransformPen(moved.getPen(), (1, 0, 0, 1, dx, dy)))
        pen = TTGlyphPen(None); moved.draw(Cu2QuPen(pen, 1.0, reverse_direction=False))
        g = pen.glyph(); gname = f"enhira_{cp:X}"
        g.recalcBounds(t["glyf"])
        t["glyf"].glyphs[gname] = g
        t["hmtx"].metrics[gname] = (1000, getattr(g, "xMin", 0))
        order.append(gname); new_cmap[cp] = gname
        print(f"U+{cp:04X} {ch}: bounds {tuple(round(v) for v in moved.bounds)}, thickness {t0:.0f} -> {ref_t:.0f} (r={r:.0f})")
    t.setGlyphOrder(order); t["glyf"].glyphOrder = order; t["maxp"].numGlyphs = len(order)
    for st in t["cmap"].tables:
        if st.isUnicode():
            st.cmap.update(new_cmap)
    t.flavor = "woff2"; t.save(out)
    print(out)


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else sys.argv[1])
