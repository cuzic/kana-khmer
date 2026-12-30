# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools", "brotli", "skia-pathops"]
# ///
"""Build kana-multi.woff2: katakana + every mark the multi-language notation needs, in ONE font.

Why one font: on Android a base and its combining mark must be covered by a single font, else the cluster is tofu.

Contents
  - Katakana U+30A0-30FF from Noto Sans JP (wght 400, OFL).
  - The small final-consonant kana ㇰ..ㇿ (U+31F0-31FF), redrawn smaller and set on the baseline, and ㇷ + U+309A
    ligated to one glyph (the same treatment as kana-c.woff2).
  - Superscript letters, all drawn here from Noto Sans Latin letters at one scale so they look like one family:
      ʰ ʱ ʲ ʷ ⁿ ˣ ˠ ʶ ˀ ˤ 𐞥(U+107A5, q) ʳ ˡ ᶿ ᶞ ᵑ  and the vowel-quality set ᵓ ᵊ ᵋ ᵅ ᶤ.
  - ħ: the sequence ʰ + U+0335 (combining short stroke) ligates to one superscript ħ. Without GSUB it degrades to ʰ
    with a stroke, so the text keeps its meaning.
  - U+0323 (dot below): a real zero-advance mark centred under a kana. Hindi retroflex / Arabic emphatic.
  - U+0330 (tilde below): creaky voice, drawn as a wave under the kana (Burmese creaky tone).
  - English (en-kana): the vowel-quality superscripts ᶦ 𐞃(U+10783) ᶺ ᶷ, kept out of the tone width classes since
    English carries no tone; ˞ (U+02DE, r-colouring) as a superscript hook; U+032F (inverted breve below, a
    consonant with no vowel: チ̯ ジ̯ ツ̯ ヅ̯) as an arch under the kana; U+3099 (voiced mark) for a voiced coda on
    the small kana (ㇳ゙ ㇰ゙ ㇲ゙ ...), ligated onto each redrawn ㇰ..ㇿ like ㇷ゚.
    The en-kana short forms, each ligated in ccmp onto the kana it marks (see en_kana_marks()):
      l:  U+030D (vertical line above) on ラ リ ル レ ロ ゥ, a bar centred above the kana.
      th: U+0335 (short stroke overlay) across サ ス セ ソ ザ ズ ゼ ゾ ㇲ ㇲ゙, at the height where it crosses the
          fewest of the kana's own strokes. ʰ + U+0335 still ligates to ħ.
      ng: ン + U+309A, and the nasal g カ゚ キ゚ ク゚ ケ゚ コ゚ ㇰ゚: the ring set on the top right like パ / ㇷ゚.
    Plus 〜 (U+301C, from Noto Sans JP) and the archaic katakana 𛄠 𛄡 𛄢 (U+1B120-1B122), drawn here from strokes
    after the Unicode chart's reference shapes (not copied from any font), at the kana's stroke width.
    The marks en-kana writes (BIG: ᶦ 𐞃 ᶺ ᵅ ᵓ ᶷ ᵊ ᶿ ᶞ ˡ ʳ ʰ ᵑ and ˞) are drawn bigger and bolder than the other
    superscripts: at 0.62 they were too thin to read as ruby. 1.4x tall, emboldened by BOLD_R, set lower so the
    top stays under the tone lines. Those also in SUPERSCRIPTS keep their advance (the tone width classes and
    kana-multi-tone.json depend on it), so they only widen as far as that advance allows.
  - Tone: the canonical encoding is 1-3 Chao tone bars (U+02E5..U+02E9, high to low), per docs/tone-notation.md.
    A solo bar is a flat line at that level, no arrowhead; a 2- or 3-bar sequence is a polyline through those levels
    with an arrowhead at the end, against a thin reference stem so height reads. Every 1-3 length combination of the
    five levels has its own contour glyph (155 total: 5 solo + 25 pairs + 125 triples), reached either directly
    (a bar sequence ligates to it) or via the five legacy single-codepoint diacritic aliases (U+0304/0300/0302/0301/
    030C -- kept as shortcuts to the same glyphs; new data should write bar sequences).
    The contour is centred on, and stretched to, the whole syllable (kana + modifiers) rather than drawn over just
    the last kana, following the design settled by the docs/tone-spike.md CI spike (real iOS/Android devices):
    syllable data carries a U+E000 start marker plus a width hint right before the tone bars, because neither
    signal alone survives shaping in every engine (see docs/tone-notation.md §3.1.1). Superscripts vary in their
    real advance (about 160-490 units), so the hint distinguishes 3 width classes (SCLASS_WIDTH) instead of
    assuming one fixed width -- see build_sclasses() and the JSON manifest this script writes alongside the font.
    The line's length is capped at SPAN_MAX so it doesn't go flat on long syllables.

After this build, run add-en-small-hiragana.py on the result: it adds the private-use small hiragana (U+E100-E103: small す ず ふ る,
th dh f, and the clear l of Indian English, with no vowel) that en-kana's `simple` notation uses.

usage: uv run scripts/build-kana-multi-font.py NotoSansJP-VF.ttf NotoSans-Regular.ttf [out.woff2]
Both source fonts are OFL-licensed; keep the license notice when shipping.
"""
import itertools, json, math, os, sys, tempfile
import pathops
from fontTools import subset
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont, newTable
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.ttLib.tables._c_m_a_p import cmap_format_12
from fontTools.varLib import instancer

SUP_SCALE = 0.62     # Latin letter -> superscript size
SUP_RAISE = 400      # baseline of a superscript, in font units (kana cell is 1000 wide, ~880 tall)
STEM = 30            # thickness of the reference stem
STROKE = 58          # tone line thickness
SMALL_SCALE = 0.80   # ㇰ..ㇿ relative to Noto's own small kana
ANCHOR_X = 500
HANDAKUTEN_GAP, HANDAKUTEN_SCALE = 40, 0.8
SMALL = list(range(0x31F0, 0x3200))
MARK_H = 0x309A
OUT_DEFAULT = "public/kana-font/kana-multi.woff2"

# code point -> Latin letter it is drawn from
SUPERSCRIPTS = {
    0x02B0: "h", 0x02B1: "ɦ", 0x02B2: "j", 0x02B7: "w", 0x207F: "n", 0x02E3: "x", 0x02E0: "ɣ", 0x02B6: "ʁ",
    0x02C0: "ʔ", 0x02E4: "ʕ", 0x107A5: "q", 0x02B3: "r", 0x02E1: "l",
    0x1DBF: "θ", 0x1D9E: "ð", 0x1D51: "ŋ",
    0x1D53: "ɔ", 0x1D4A: "ə", 0x1D4B: "ɛ", 0x1D45: "ɑ", 0x1DA4: "ɨ",
}
# English vowel-quality superscripts (en-kana). Not in SUPERSCRIPTS: those set the tone width classes.
EN_SUPERSCRIPTS = {0x1DA6: "ɪ", 0x10783: "æ", 0x1DBA: "ʌ", 0x1DB7: "ʊ"}
RHOTIC_CP, NONSYL_CP, MARK_D = 0x02DE, 0x032F, 0x3099
BIG_SCALE, BIG_RAISE = SUP_SCALE * 1.4, 270   # BIG marks: size and baseline (ascender top ~955, under the tone lines)
BOLD_R, BIG_MARGIN = 10, 25                    # emboldening radius (strokes ~75-95, >= the small kana's); side gap
BIG = {*EN_SUPERSCRIPTS, 0x1D45, 0x1D53, 0x1D4A, 0x1DBF, 0x1D9E, 0x02E1, 0x02B3, 0x02B0, 0x1D51}
HBAR_CP = 0x0127     # ħ, drawn as the superscript for the ʰ + U+0335 ligature
STROKE_CP, DOT_CP, CREAKY_CP = 0x0335, 0x0323, 0x0330
# en-kana short forms (docstring). Kana strokes in Noto Sans JP 400 are ~84 units; the marks are drawn heavier
L_CP, L_BASES = 0x030D, [0x30E9, 0x30EA, 0x30EB, 0x30EC, 0x30ED, 0x30A5]          # ラ リ ル レ ロ ゥ
TH_BASES = [0x30B5, 0x30B9, 0x30BB, 0x30BD, 0x30B6, 0x30BA, 0x30BC, 0x30BE]       # サ ス セ ソ ザ ズ ゼ ゾ
SMALL_SU, WAVE_DASH = 0x31F2, 0x301C
RING_BASES = [0x30F3, 0x30AB, 0x30AD, 0x30AF, 0x30B1, 0x30B3]                    # ン カ キ ク ケ コ
L_W, L_H, L_GAP = 100, 200, 80          # the l bar: width, height, gap above the kana's ink
TH_W, TH_OVER = 100, 45                 # the th bar: thickness, overhang past the kana's ink on each side
KANA_STROKE = 84
ARCHAIC = {   # code point -> strokes ("M", x, y) / ("L", x, y) / ("Q", cx, cy, x, y); shapes after the Unicode chart
    0x1B120: [[("M", 450, 790), ("L", 450, 150)],                                           # 𛄠 YI
              [("M", 150, 45), ("L", 225, -20), ("Q", 560, 175, 890, 470)]],
    0x1B121: [[("M", 115, 300), ("Q", 420, 545, 770, 745)],                                # 𛄡 YE
              [("M", 440, None), ("L", 440, 85)], [("M", 84, 85), ("L", 916, 85)]],
    0x1B122: [[("M", 165, 700), ("L", 835, 700)], [("M", 84, 410), ("L", 916, 410)],      # 𛄢 WU
              [("M", 480, 700), ("L", 480, 20), ("L", 375, 115)]],
}
TONE_X0, TONE_X1 = -800, -200                          # relative to the cell centre (the mark sits at x=-500)
TONE_Y = {1: 1010, 2: 1130, 3: 1250, 4: 1370, 5: 1490}  # level -> height above the kana
TONE_BAR_CP = {5: 0x02E5, 4: 0x02E6, 3: 0x02E7, 2: 0x02E8, 1: 0x02E9}   # Chao tone bars ˥˦˧˨˩, canonical encoding
# legacy combining-diacritic aliases (docs/tone-notation.md §2.3): code point -> level tuple, same glyph as the bar form
TONE_LEGACY_CP = {0x0304: (3,), 0x0300: (2, 1), 0x0302: (5, 1), 0x0301: (4, 5), 0x030C: (1, 4)}

# Syllable-wide positioning (docs/tone-notation.md §3.1.1-3.1.3, settled by docs/tone-spike.md's device CI).
# U+2061-2064 (FUNCTION APPLICATION / INVISIBLE TIMES / SEPARATOR / PLUS) are the four code points in that block --
# same category (Cf), same Default_Ignorable=Yes, same ccc=0 as the two (U+2062/2063) the spike already validated
# on real iOS/Android; U+2061 and U+2064 are new to this script and are re-verified by glyph-check, not assumed.
SYLLABLE_MARKER_CP = 0xE000
HINT_A_CP = 0x2062                                   # nF-1 of these: full-width kana beyond the first
HINT_S_CP = {1: 0x2061, 2: 0x2063, 3: 0x2064}         # one of these per superscript, by its width class (below)
MAX_NF, MAX_NS, MAX_SYLLABLE_LEN = 5, 4, 9            # bounds the spike validated on real devices (== MAX_NF+MAX_NS)
SPAN_MARGIN, SPAN_MAX = 100, 2400                     # stretched line: margin each side, and a length cap
# Superscript width classes: real advances range ~160-487 (Latin letters at SUP_SCALE are not uniform), so the
# width formula buckets every superscript into the smallest class whose ceiling covers it, instead of assuming one
# fixed width (docs/tone-notation.md §3.1.3 previously assumed a single 480 for all of them; that was wrong).
# SCLASS_CEIL only decides *which* class a superscript falls into (sclass_of below); the width the formula
# actually adds per superscript is SCLASS_WIDTH, filled in from the real per-class average once every superscript
# has been measured (see "sclass" in main()). Using the ceiling itself for both would make W a systematic
# overestimate -- every superscript pads its class up to the ceiling, so the error is one-directional and adds up
# per superscript (an Opus re-review measured -85 units for a 2-superscript syllable, -240 for 4) -- so the two
# are kept separate: fixed classification boundaries, but a width that averages out per class instead of biasing
# every syllable's line to the left.
SCLASS_CEIL = {1: 280, 2: 400, 3: 500}
SCLASS_WIDTH = {}   # {1: avg, 2: avg, 3: avg}, populated in main() before width_combos()/sequences() are called


def poly(pen, pts):
    """Closed clockwise polygon (TrueType outer contour); overlaps of same-direction contours fill under non-zero winding."""
    pen.moveTo(pts[0])
    for p in pts[1:]:
        pen.lineTo(p)
    pen.closePath()


def cw(pts):
    area = sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]))
    return pts if area < 0 else pts[::-1]


def segment(pen, p0, p1, w):
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    n = math.hypot(dx, dy)
    nx, ny = -dy / n * w / 2, dx / n * w / 2
    poly(pen, cw([(p0[0] + nx, p0[1] + ny), (p1[0] + nx, p1[1] + ny), (p1[0] - nx, p1[1] - ny), (p0[0] - nx, p0[1] - ny)]))


def stem(pen, x0):
    """Reference stem (as in printed Chao tone letters): top/bottom mark pitch levels 5 and 1, so a line's height
    reads. Anchored on x0 -- the same left edge the contour itself starts from -- so a stretched contour (x0 moved
    left to cover a whole syllable) keeps the stem at its own left end instead of stranded at the unstretched
    position (that mismatch was a real bug: the stem used to sit at a position fixed to the single-kana case,
    landing in the middle of a 2-kana line or floating past the end of a longer one)."""
    sx = x0 - 60
    poly(pen, [(sx, TONE_Y[1] - 40), (sx, TONE_Y[5] + 40), (sx + STEM, TONE_Y[5] + 40), (sx + STEM, TONE_Y[1] - 40)])


def contour_glyph(levels, x0=TONE_X0, x1=TONE_X1):
    """Chao tone contour through 1-3 levels, from x0 to x1: a flat line (1 level) or a polyline ending in an
    arrowhead (2-3 levels). x0/x1 default to a single kana's width; the syllable-wide stretch (below) passes a
    wider span so the same shape covers the whole syllable."""
    n = len(levels)
    xs = [x0, x1] if n <= 2 else [x0, (x0 + x1) // 2, x1]
    pts = [(x0, TONE_Y[levels[0]]), (x1, TONE_Y[levels[0]])] if n == 1 else [(x, TONE_Y[l]) for x, l in zip(xs, levels)]
    pen = TTGlyphPen(None)
    stem(pen, x0)
    last = len(pts) - 1
    head, half = 190, 105
    for i in range(last):
        p0, p1 = pts[i], pts[i + 1]
        if n > 1 and i == last - 1:
            dx, dy = p1[0] - p0[0], p1[1] - p0[1]
            d = math.hypot(dx, dy); ux, uy = dx / d, dy / d
            base = (p1[0] - ux * head, p1[1] - uy * head)
            segment(pen, p0, base, STROKE)
            px, py = -uy, ux
            poly(pen, cw([p1, (base[0] + px * half, base[1] + py * half), (base[0] - px * half, base[1] - py * half)]))
        else:
            segment(pen, p0, p1, STROKE)
        if 0 < i:   # square at the joint hides the notch between two rectangles
            r = STROKE / 2
            poly(pen, cw([(p0[0] - r, p0[1] - r), (p0[0] - r, p0[1] + r), (p0[0] + r, p0[1] + r), (p0[0] + r, p0[1] - r)]))
    return pen.glyph()


def dot_glyph(cx, cy, r):
    pen = TTGlyphPen(None)
    k = r / math.cos(math.pi / 8)
    pts = [(cx + k * math.cos(-i * math.pi / 4), cy + k * math.sin(-i * math.pi / 4)) for i in range(8)]   # clockwise
    pen.qCurveTo(*pts, None)
    pen.closePath()
    return pen.glyph()


def wave_glyph(cx, cy, half_w, amp, w):
    """A tilde: one sine period drawn as a stroked polyline (U+0330, creaky voice)."""
    pen = TTGlyphPen(None)
    pts = [(cx - half_w + 2 * half_w * i / 16, cy + amp * math.sin(2 * math.pi * i / 16)) for i in range(17)]
    for a, b in zip(pts, pts[1:]):
        segment(pen, a, b, w)
    return pen.glyph()


def rect_glyph(x0, y0, x1, y1):
    pen = TTGlyphPen(None)
    poly(pen, [(x0, y0), (x0, y1), (x1, y1), (x1, y0)])
    return pen.glyph()


def stroke_glyph(strokes, w=KANA_STROKE):
    """Strokes (see ARCHAIC) stroked w wide with flat ends, merged into one clockwise outline. A ("M", x, None)
    start lands on the first stroke's centreline at that x, so a stroke can start exactly where it joins another."""
    out = pathops.Path()
    first = None
    for st in strokes:
        p = pathops.Path()
        for cmd, *a in st:
            if cmd == "M" and a[1] is None:
                ys = [y for x, y in first if abs(x - a[0]) < 8]
                a = [a[0], sum(ys) / len(ys)]
            getattr(p, {"M": "moveTo", "L": "lineTo", "Q": "quadTo"}[cmd])(*a)
        if first is None:   # centreline samples of the first stroke, for a later ("M", x, None)
            q = st[1] if st[1][0] == "Q" else None
            (x0, y0), (cx, cy, x1, y1) = st[0][1:], (q[1:] if q else (*st[1][1:], *st[1][1:]))
            first = [((1-t)**2*x0 + 2*(1-t)*t*cx + t*t*x1, (1-t)**2*y0 + 2*(1-t)*t*cy + t*t*y1)
                     for t in (i / 400 for i in range(401))]
        p.stroke(w, pathops.LineCap.BUTT_CAP, pathops.LineJoin.ROUND_JOIN, 4)
        p.convertConicsToQuads()
        out = pathops.op(out, p, pathops.PathOp.UNION, clockwise=True)
    pen = TTGlyphPen(None); out.draw(pen)
    return pen.glyph()


def sk_path(gs, name):
    r = DecomposingRecordingPen(gs); gs[name].draw(r)
    p = pathops.Path(); r.replay(p.getPen())
    return p


def scaled(gs, name, sx, cx=ANCHOR_X):
    rec = DecomposingRecordingPen(gs); gs[name].draw(rec)
    pen = TTGlyphPen(None)
    rec.replay(TransformPen(pen, (sx, 0, 0, sx, cx - cx * sx, 0)))
    return pen.glyph()


def sclass_of(adv):
    """Which width class (1=narrowest..3=widest) a superscript's real advance falls into: the smallest class
    whose ceiling covers it. Raises if a future superscript is wider than every class -- silently reusing the top
    class for something far wider would just reintroduce the centring error this scheme exists to remove."""
    for k in (1, 2, 3):
        if adv <= SCLASS_CEIL[k]:
            return k
    raise ValueError(f"superscript advance {adv} exceeds the widest class {SCLASS_CEIL[3]}; add a wider class")


def width_combos():
    """Every (nf, n1, n2, n3) whose stretched width the font must have a lookup for: nf full-width kana (1..MAX_NF)
    plus up to MAX_NS superscripts split across the 3 width classes. Both the marker path (a literal glyph
    sequence) and the hint path (per-class counts) draw their widths from this same domain, so a width computed
    either way always has a matching SUB_<w> lookup."""
    out = []
    for nf in range(1, MAX_NF + 1):
        for n1 in range(MAX_NS + 1):
            for n2 in range(MAX_NS + 1 - n1):
                for n3 in range(MAX_NS + 1 - n1 - n2):
                    if (nf, n1 + n2 + n3) == (1, 0): continue   # a bare single kana needs no stretch rule
                    out.append((nf, n1, n2, n3))
    return out


def w_of(nf, n1, n2, n3):
    return 1000 * nf + SCLASS_WIDTH[1] * n1 + SCLASS_WIDTH[2] * n2 + SCLASS_WIDTH[3] * n3


def sequences():
    """Every (nf, n1, n2, n3, pattern) a syllable body can take, as a literal glyph-class sequence starting with a
    full-width kana: at most MAX_NF of them and MAX_NS superscripts (any mix of the 3 width classes), at most
    MAX_SYLLABLE_LEN glyphs. Excludes (nf=1, ns=0): a single bare kana already sits at the default (unwidened)
    position, so it needs no stretch rule. This is the marker path's rule set -- it must match the syllable's
    actual glyph-by-glyph order, unlike the hint path below, which the data always writes in a fixed class order."""
    out = []
    for n in range(1, MAX_SYLLABLE_LEN + 1):
        for pat in itertools.product("F123", repeat=n):
            if pat[0] != "F": continue
            nf = pat.count("F")
            n1, n2, n3 = pat.count("1"), pat.count("2"), pat.count("3")
            ns = n1 + n2 + n3
            if nf <= MAX_NF and ns <= MAX_NS and (nf, ns) != (1, 0):
                out.append((nf, n1, n2, n3, pat))
    return out


def en_kana_marks(t, put, cmap0, bold_names):
    """The en-kana short forms (module docstring): ligature glyphs for l / th / ng, the fallback U+030D mark, and the
    archaic kana. Returns the ccmp ligature rules and the full-width glyphs made (for @F). Call after the small kana and ㇲ゙ are in place."""
    gs = t.getGlyphSet()   # fresh: sees the redrawn small kana and the ㇲ゙ ligature

    def ink(name):
        bp = BoundsPen(gs); gs[name].draw(bp); return bp.bounds

    def with_rect(name, out_name, x0, y0, x1, y1):
        pen = TTGlyphPen(None)
        r = DecomposingRecordingPen(gs); gs[name].draw(r); r.replay(pen)
        poly(pen, cw([(x0, y0), (x0, y1), (x1, y1), (x1, y0)]))
        put(out_name, pen.glyph(), 1000); bold_names.append(out_name)   # bar over strokes: merged by removeOverlaps
        return out_name

    ligs = []
    # l: a bar centred above the kana's ink
    for cp in L_BASES:
        x0, _, x1, y1 = ink(cmap0[cp]); cx = (x0 + x1) / 2
        lig = with_rect(cmap0[cp], f"uni{cp:04X}_030D", round(cx - L_W / 2), y1 + L_GAP, round(cx + L_W / 2), y1 + L_GAP + L_H)
        ligs.append(f"  sub {cmap0[cp]} uni030D by {lig};")
    put("uni030D", rect_glyph(-500 - L_W // 2, 800, -500 + L_W // 2, 800 + L_H), 0, L_CP)   # on any other kana

    # th: a bar across the kana. Measured on the unvoiced kana (ザ -> サ), so the overhang ignores the dakuten
    def th_bar(base, ink_name, out_name, w, over):
        x0, y0, x1, y1 = ink(ink_name)
        shape = sk_path(gs, ink_name)

        def overlap(y):   # ink the bar would cover: lowest where it crosses no horizontal stroke of the kana
            r = pathops.Path(); poly(r.getPen(), cw([(x0, y), (x0, y + w), (x1, y + w), (x1, y)]))
            return pathops.op(shape, r, pathops.PathOp.INTERSECTION).area
        h = y1 - y0
        y = min(range(round(y0 + 0.3 * h), round(y0 + 0.62 * h - w) + 1, 5), key=lambda y: (overlap(y), abs(y + w / 2 - (y0 + y1) / 2)))
        return with_rect(base, out_name, max(10, round(x0 - over)), y, min(990, round(x1 + over)), y + w)
    for cp in TH_BASES:
        unvoiced = cmap0[cp - 1] if cp in (0x30B6, 0x30BA, 0x30BC, 0x30BE) else cmap0[cp]
        ligs.append(f"  sub {cmap0[cp]} uni0335 by {th_bar(cmap0[cp], unvoiced, f'uni{cp:04X}_0335', TH_W, TH_OVER)};")
    su, d = cmap0[SMALL_SU], cmap0[MARK_D]
    lig = th_bar(su, su, "uni31F2_0335", round(TH_W * 0.8), TH_OVER * 0.6)
    ligs.append(f"  sub {su} uni0335 by {lig};")
    lig = th_bar("uni31F2_3099", su, "uni31F2_3099_0335", round(TH_W * 0.8), TH_OVER * 0.6)
    # both orders: HarfBuzz/CoreText sort the marks by combining class (U+0335 is 1, U+3099 is 8) before GSUB
    ligs[:0] = [f"  sub {su} {d} uni0335 by {lig};", f"  sub {su} uni0335 {d} by {lig};"]

    # ng / nasal g: ン カ キ ク ケ コ + ゚, the ring where パ has it, raised until it clears the kana's strokes
    h = cmap0[MARK_H]
    pa = sk_path(gs, cmap0[0x30D1])
    ring = pathops.Path(); pen_r = ring.getPen()   # パ's own ring: the contours (outer + hole) in its top right
    for c in pa.contours:
        if c.bounds[0] > 650 and c.bounds[1] > 450: c.draw(pen_r)
    for cp in RING_BASES:
        n = cmap0[cp]; n_shape = sk_path(gs, n)
        dy = 0
        while True:
            moved = pathops.Path(); ring.draw(TransformPen(moved.getPen(), (1, 0, 0, 1, 0, dy)))
            grown = pathops.Path(); moved.draw(grown.getPen())
            grown.stroke(2 * HANDAKUTEN_GAP, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4); grown.convertConicsToQuads()
            if pathops.op(n_shape, pathops.op(moved, grown, pathops.PathOp.UNION), pathops.PathOp.INTERSECTION).area < 1: break
            dy += 10
        pen = TTGlyphPen(None)
        r = DecomposingRecordingPen(gs); gs[n].draw(r); r.replay(pen)
        moved.draw(pen)
        put(f"uni{cp:04X}_309A", pen.glyph(), 1000)
        ligs.append(f"  sub {n} {h} by uni{cp:04X}_309A;")

    for cp, strokes in ARCHAIC.items():
        put(f"u{cp:X}", stroke_glyph(strokes), 1000, cp)
    return ligs, [r.split(" by ")[1].rstrip(";") for r in ligs] + [f"u{cp:X}" for cp in ARCHAIC]


def main(jp_path, latin_path, out, keep_names=False):
    tmp = tempfile.mkdtemp()
    jp = TTFont(jp_path)
    if "fvar" in jp:
        jp = instancer.instantiateVariableFont(jp, {"wght": 400})
    jp.save(f"{tmp}/jp400.ttf")

    o = subset.Options(); o.layout_features = []; o.notdef_outline = True; o.name_IDs = ["*"]
    f = subset.load_font(f"{tmp}/jp400.ttf", o); s = subset.Subsetter(o)
    s.populate(unicodes=[*range(0x30A0, 0x3100), *SMALL, MARK_H, MARK_D, WAVE_DASH]); s.subset(f)
    f.save(f"{tmp}/base.ttf")
    t = TTFont(f"{tmp}/base.ttf")
    for tag in ("GSUB", "GPOS", "GDEF", "BASE", "vmtx", "vhea", "STAT"):   # OTS rejects vmtx lacking new glyphs
        if tag in t: del t[tag]

    glyf, hmtx = t["glyf"], t["hmtx"]
    order = list(t.getGlyphOrder())
    lat = TTFont(latin_path); lgs = lat.getGlyphSet(); lcmap = lat.getBestCmap()
    new_cmap = {}

    def put(name, glyph, advance, cp=None):
        if name not in order: order.append(name)
        glyf.glyphs[name] = glyph
        glyph.recalcBounds(glyf)
        hmtx.metrics[name] = (advance, getattr(glyph, "xMin", 0))
        if cp is not None: new_cmap[cp] = name

    # small final-consonant kana: redraw every ㇰ..ㇿ in place, then build ㇷ゚ (゚ is drawn left of the pen at the
    # base's advance, so it is shrunk and moved onto the top of the small ㇷ)
    gs = t.getGlyphSet(); cmap0 = t.getBestCmap()
    small_top = {}
    for cp in SMALL:
        g = scaled(gs, cmap0[cp], SMALL_SCALE)
        put(cmap0[cp], g, 1000)
        small_top[cp] = g.yMax
    bp = BoundsPen(gs); gs[cmap0[MARK_H]].draw(bp); mx0, my0, mx1, my1 = bp.bounds
    pen = TTGlyphPen(None)
    fgs = t.getGlyphSet()   # fresh: the small ㇷ was just redrawn
    r1 = DecomposingRecordingPen(fgs); fgs[cmap0[0x31F7]].draw(r1); r1.replay(pen)
    hs = HANDAKUTEN_SCALE
    r2 = DecomposingRecordingPen(gs); gs[cmap0[MARK_H]].draw(r2)
    r2.replay(TransformPen(pen, (hs, 0, 0, hs, 1000 + mx1 - mx1 * hs, small_top[0x31F7] + HANDAKUTEN_GAP - my0 * hs)))
    put("uni31F7_309A", pen.glyph(), 1000)
    pen = TTGlyphPen(None)   # ㇰ゚ (nasal g coda), the same way
    r1 = DecomposingRecordingPen(fgs); fgs[cmap0[0x31F0]].draw(r1); r1.replay(pen)
    r2 = DecomposingRecordingPen(gs); gs[cmap0[MARK_H]].draw(r2)
    r2.replay(TransformPen(pen, (hs, 0, 0, hs, 1000 + mx1 - mx1 * hs, small_top[0x31F0] + HANDAKUTEN_GAP - my0 * hs)))
    put("uni31F0_309A", pen.glyph(), 1000)
    # voiced coda: ゙ shrunk onto the top right of each small kana, the same way
    bp = BoundsPen(gs); gs[cmap0[MARK_D]].draw(bp); dx0, dy0, dx1, dy1 = bp.bounds
    dak_ligs = []
    for cp in SMALL:
        pen = TTGlyphPen(None)
        r1 = DecomposingRecordingPen(fgs); fgs[cmap0[cp]].draw(r1); r1.replay(pen)
        r2 = DecomposingRecordingPen(gs); gs[cmap0[MARK_D]].draw(r2)
        r2.replay(TransformPen(pen, (hs, 0, 0, hs, 1000 + dx1 - dx1 * hs, small_top[cp] + HANDAKUTEN_GAP - dy0 * hs)))
        put(f"uni{cp:04X}_3099", pen.glyph(), 1000)
        dak_ligs.append(f"  sub {cmap0[cp]} {cmap0[MARK_D]} by uni{cp:04X}_3099;")
    d_name = cmap0[MARK_D]
    fu_name, h_name = cmap0[0x31F7], cmap0[MARK_H]

    bold_names = []   # emboldened glyphs: overlapping copies, merged by removeOverlaps once all are in

    def bold(rec, m):
        """rec drawn through the affine m, dilated by BOLD_R: the union of copies shifted to 8 points on a circle."""
        pen = TTGlyphPen(None)
        for ox, oy in [(0, 0), *((BOLD_R * math.cos(i * math.pi / 4), BOLD_R * math.sin(i * math.pi / 4)) for i in range(8))]:
            rec.replay(TransformPen(pen, (*m[:4], m[4] + ox, m[5] + oy)))
        return pen.glyph()

    def sup(letter, cp=None):
        name = lcmap[ord(letter)]
        rec = DecomposingRecordingPen(lgs); lgs[name].draw(rec)
        adv = round(lgs[name].width * SUP_SCALE)
        if cp not in BIG:
            pen = TTGlyphPen(None)
            rec.replay(TransformPen(pen, (SUP_SCALE, 0, 0, SUP_SCALE, 0, SUP_RAISE)))
            return pen.glyph(), adv
        bp = BoundsPen(lgs); lgs[name].draw(bp); x0, x1 = bp.bounds[0], bp.bounds[2]
        pad = 2 * (BIG_MARGIN + BOLD_R)
        if cp in SUPERSCRIPTS:   # advance fixed (tone width classes): narrow the letter to fit, never below the old width
            sx = max(SUP_SCALE, min(BIG_SCALE, (adv - pad) / (x1 - x0)))
        else:
            sx = BIG_SCALE
            adv = max(round(lgs[name].width * BIG_SCALE), round((x1 - x0) * sx) + pad)
        bold_names.append(f"sup_{cp:X}")
        return bold(rec, (sx, 0, 0, BIG_SCALE, (adv - (x1 - x0) * sx) / 2 - x0 * sx, BIG_RAISE)), adv

    en_ligs, en_full = en_kana_marks(t, put, cmap0, bold_names)

    sclass = {}    # superscript glyph name -> width class (1..3), used for @S1/@S2/@S3 below
    sadv = {}      # superscript glyph name -> its real advance, used only to average SCLASS_WIDTH per class
    for cp, letter in SUPERSCRIPTS.items():
        g, adv = sup(letter, cp)
        name = f"sup_{cp:X}"
        put(name, g, adv, cp)
        sclass[name] = sclass_of(adv)
        sadv[name] = adv
    for cp, letter in EN_SUPERSCRIPTS.items():
        g, adv = sup(letter, cp)
        put(f"sup_{cp:X}", g, adv, cp)
    # ˞: Noto's own hook, as big as the BIG marks, centred on their x-height band. Noto hangs it left of its origin
    # (it hooks onto the letter before); place it by its ink so it clears a superscript
    rec = DecomposingRecordingPen(lgs); lgs[lcmap[RHOTIC_CP]].draw(rec)
    bp = BoundsPen(lgs); lgs[lcmap[RHOTIC_CP]].draw(bp); x0, y0, x1, y1 = bp.bounds
    rs, gap = 0.8 * 1.4, BIG_MARGIN + BOLD_R
    ymid = BIG_RAISE + 546 * BIG_SCALE / 2     # 546: Noto Sans x-height
    put("uni02DE", bold(rec, (rs, 0, 0, rs, gap - x0 * rs, ymid - (y0 + y1) / 2 * rs)), round((x1 - x0) * rs) + 2 * gap, RHOTIC_CP)
    bold_names.append("uni02DE")
    g, adv = sup("ħ")
    put("sup_hbar", g, adv)                         # only reachable through the ʰ + U+0335 ligature
    sclass["sup_hbar"] = sclass_of(adv)
    sadv["sup_hbar"] = adv
    # R1 (Opus re-review): SCLASS_WIDTH is each class's *average* real advance, not its ceiling -- averaging
    # keeps the per-superscript error close to zero and unbiased in sign, instead of every superscript padding
    # its class up to the ceiling and every one of them pushing the line further left.
    for k in (1, 2, 3):
        members = [sadv[n] for n in sclass if sclass[n] == k]
        SCLASS_WIDTH[k] = round(sum(members) / len(members))
    h_adv = hmtx.metrics["sup_2B0"][0]
    # U+0335 as a real mark: a short bar over the preceding ʰ (fallback when the ligature does not fire)
    bar_y = BIG_RAISE + round(250 / SUP_SCALE * BIG_SCALE)   # ʰ is BIG: same spot on its ascender as before
    put("uni0335", rect_glyph(-h_adv + 10, bar_y, -10, bar_y + 34), 0, STROKE_CP)
    # U+0323: dot under the kana (mark shifted half an em left so it sits under a 1000-wide cell)
    put("uni0323", dot_glyph(-500, -190, 50), 0, DOT_CP)
    # U+0330: creaky voice (Burmese creaky tone), a tilde under the kana
    put("uni0330", wave_glyph(-500, -190, 170, 45, 42), 0, CREAKY_CP)
    # U+032F: an arch (inverted breve) under the kana, a consonant with no vowel
    pen = TTGlyphPen(None)
    arch = [(-500 - 150 * math.cos(math.pi * i / 12), -220 + 110 * math.sin(math.pi * i / 12)) for i in range(13)]
    for a, b in zip(arch, arch[1:]):
        segment(pen, a, b, 44)
    put("uni032F", pen.glyph(), 0, NONSYL_CP)

    # Tone: one contour glyph per distinct level-tuple (155: 5 solo + 25 pairs + 125 triples), shared by the
    # canonical bar sequence and any legacy single-codepoint alias.
    combos = [c for n in (1, 2, 3) for c in itertools.product((5, 4, 3, 2, 1), repeat=n)]
    shape_glyph = {levels: f"tone_{''.join(map(str, levels))}" for levels in combos}
    for levels, name in shape_glyph.items():
        put(name, contour_glyph(levels), 0)

    bar_name = {level: shape_glyph[(level,)] for level in TONE_BAR_CP}   # solo bar = flat tone at that level
    for level, cp in TONE_BAR_CP.items():
        new_cmap[cp] = bar_name[level]
    for cp, levels in TONE_LEGACY_CP.items():                            # old diacritics point at the same shapes
        new_cmap[cp] = shape_glyph[levels]
    # bar sequence -> contour glyph. Longest first: a 3-bar rule must be tried before a 2-bar rule that is its
    # prefix, or the shorter rule would consume the first two bars and strand the third with no match. This is a
    # required composition (the bars alone are not the intended presentation), so it lives in ccmp, not the
    # discretionary liga/calt a UA may switch off for non-zero letter-spacing or font-variant-ligatures: none.
    tone_ligs = [f"  sub {' '.join(bar_name[l] for l in levels)} by {shape_glyph[levels]};"
                 for levels in reversed(combos) if len(levels) > 1]

    # Syllable-wide tone (docs/tone-notation.md §3.1.1-3.1.3): stretch and centre the contour on the whole syllable
    # (kana + modifiers), using two width signals in parallel -- CI on real devices (docs/tone-spike.md §8) found
    # neither survives shaping alone in every engine:
    #   marker: U+E000 syllable start + the actual glyph sequence (works on iOS/WebKit; it ignores the hint glyphs)
    #   hint:   HINT_A x(nF-1), one HINT_S_CP[class] per superscript, right before the tone bars, in class order
    #           1,2,3 regardless of the superscripts' actual order in the text (works on Android/Chrome; a script
    #           change between kana and a Latin-script superscript splits the shaping run, so a rule anchored on
    #           the marker can't reach across it, but the hint sits right next to the tone and always shares its
    #           run -- and since it's a synthetic signal, not a transcription of the text, writing it in a fixed
    #           class order keeps the hint rule count small: a multiset, not every ordering)
    F = [cmap0[cp] for cp in [*range(0x30A1, 0x30FB), 0x30FC, *SMALL] if cp in cmap0 and hmtx.metrics[cmap0[cp]][0] == 1000]
    F.append("uni31F7_309A")                          # ㇷ゚ ligature result: full-width once ligated
    F += ["uni31F0_309A", *dict.fromkeys(en_full)]     # ㇰ゚ and the en-kana ligatures / archaic kana, likewise
    S = {k: [name for name, c in sclass.items() if c == k] for k in (1, 2, 3)}
    put("sylB", TTGlyphPen(None).glyph(), 0, SYLLABLE_MARKER_CP)
    put("hintA", TTGlyphPen(None).glyph(), 0, HINT_A_CP)
    for k, cp in HINT_S_CP.items():
        put(f"hintS{k}", TTGlyphPen(None).glyph(), 0, cp)

    combos_w = width_combos()
    widths = sorted({w_of(*c) for c in combos_w})
    stretch_lookups, stretch_names = [], []
    for w in widths:
        half = min(w - 2 * SPAN_MARGIN, SPAN_MAX) / 2
        cx = -w / 2   # the pen sits at the syllable's right edge, so the syllable spans x = -w .. 0
        for levels, name in shape_glyph.items():
            wname = f"{name}_w{w}"
            put(wname, contour_glyph(levels, round(cx - half), round(cx + half)), 0)
            stretch_names.append(wname)
        body = " ".join(f"sub {name} by {name}_w{w};" for name in shape_glyph.values())
        stretch_lookups.append(f"lookup SUB_{w} {{ {body} }} SUB_{w};")

    seqs = sequences()
    marker_rules = [
        f"  sub sylB {' '.join('@F' if p == 'F' else f'@S{p}' for p in pat)} @T' lookup SUB_{w_of(nf, n1, n2, n3)};"
        for nf, n1, n2, n3, pat in seqs
    ]
    # hint rules: longest first (e.g. "hintS2 hintS2" also matches the tail of "hintA hintS2 hintS2", so the more
    # specific 3-glyph rule must be tried first or the 2-glyph one would fire on the wrong width). The hint is
    # always written class 1, then 2, then 3 (see sequences() docstring), so this is a canonical-order multiset,
    # not every interleaving -- keeps the rule count in the low hundreds instead of exploding with class count.
    hint_combos = sorted(
        ((a, n1, n2, n3) for a in range(MAX_NF) for n1 in range(MAX_NS + 1) for n2 in range(MAX_NS + 1 - n1)
         for n3 in range(MAX_NS + 1 - n1 - n2) if (a, n1, n2, n3) != (0, 0, 0, 0)),
        key=lambda c: -sum(c))
    hint_rules = [
        f"  sub {' '.join(['hintA'] * a + ['hintS1'] * n1 + ['hintS2'] * n2 + ['hintS3'] * n3)} @T'"
        f" lookup SUB_{w_of(a + 1, n1, n2, n3)};"
        for a, n1, n2, n3 in hint_combos
    ]

    # The format-12 subtable (needed for any code point above the BMP, e.g. U+107A5) must exist *before* the merge
    # loop below, seeded only from what's already in the font -- otherwise a supplementary-plane entry in new_cmap
    # has nowhere to go (the loop skips it for every non-format-12 table) and is silently dropped.
    if not any(st.format == 12 and st.isUnicode() for st in t["cmap"].tables):
        st12 = cmap_format_12(12); st12.platformID, st12.platEncID, st12.language = 3, 10, 0
        st12.cmap = {cp: n for st in t["cmap"].tables if st.isUnicode() for cp, n in st.cmap.items()}
        t["cmap"].tables.append(st12)
    for st in t["cmap"].tables:
        if not st.isUnicode(): continue
        for cp, name in new_cmap.items():
            if cp > 0xFFFF and st.format != 12: continue
            st.cmap[cp] = name

    t.setGlyphOrder(order); glyf.glyphOrder = order
    removeOverlaps(t, bold_names)
    if keep_names:   # verify-kana-multi.py: keeps glyph names (tone_431 etc.) readable in test failures
        t["post"].formatType = 2.0
        t["post"].extraNames, t["post"].mapping = [], {}
    else:
        t["post"].formatType = 3.0   # smaller; the shipped font doesn't need glyph names at runtime
    t["maxp"].numGlyphs = len(order)
    for rec in t["name"].names:
        if rec.nameID in (1, 16): rec.string = "Kana Multi"
        elif rec.nameID in (4, 6): rec.string = "Kana Multi" if rec.nameID == 4 else "KanaMulti-Regular"

    hint_glyphs = ["sylB", "hintA", "hintS1", "hintS2", "hintS3"]
    marks = " ".join([h_name, d_name, "uni0335", "uni030D", "uni0323", "uni0330", "uni032F", *hint_glyphs, *shape_glyph.values(), *stretch_names])
    # UseMarkFilteringSet, not IgnoreMarks: sylB/hintA/hintS*/the tone glyphs (both the unwidened @T members and
    # their widened tone_*_w<W> variants) are themselves GDEF Mark (zero advance), and the marker-path rules need
    # to see them, not skip them -- in particular, a PRECEDING syllable's already-substituted tone_*_w<W> glyph
    # must stay visible as an ordinary (non-@F/@S) glyph, so it still blocks a rule's backtrack from reaching past
    # it into that earlier syllable (leaving it out of @CTX made an earlier syllable's tone glyph invisible to
    # matching, so a second syllable's context scan walked straight through it into the first syllable's kana --
    # a real regression, caught by testing two syllables in a row, not just one). @CTX names exactly what should
    # still count as an ordinary glyph during context matching; every *other* Mark (U+0323/0330/0335/the
    # semi-voiced mark itself) is skipped, so a dot-below/creaky/handakuten between the kana and the tone no
    # longer breaks the marker path the way it used to.
    ctx = " ".join([*hint_glyphs, *shape_glyph.values(), *stretch_names])
    fea = f"""
languagesystem DFLT dflt;
languagesystem kana dflt;
languagesystem latn dflt;
table GDEF {{ GlyphClassDef , , [{marks}], ; }} GDEF;
@F = [{' '.join(F)}];
@S1 = [{' '.join(S[1])}];
@S2 = [{' '.join(S[2])}];
@S3 = [{' '.join(S[3])}];
@T = [{' '.join(shape_glyph.values())}];
@CTX = [{ctx}];
feature ccmp {{
  sub sup_2B0 uni0335 by sup_hbar;
  sub {fu_name} {h_name} by uni31F7_309A;
  sub {cmap0[0x31F0]} {h_name} by uni31F0_309A;
{chr(10).join(dak_ligs)}
{chr(10).join(en_ligs)}
{chr(10).join(tone_ligs)}
}} ccmp;
{chr(10).join(stretch_lookups)}
feature rclt {{
  lookupflag UseMarkFilteringSet @CTX;
{chr(10).join(marker_rules)}
{chr(10).join(hint_rules)}
}} rclt;
"""
    addOpenTypeFeaturesFromString(t, fea)
    t.flavor = "woff2"; t.save(out)
    print(out, os.path.getsize(out), "bytes,", len(order), "glyphs")

    # Manifest for khmer-kana (or anything else generating tone data): which codepoint carries which width class,
    # and the constants the width formula needs, so the class table is not hand-copied into docs/other packages
    # and left to drift (docs/tone-notation.md §4 links here instead of repeating the table).
    manifest = {
        "sclassWidth": SCLASS_WIDTH, "sclassCeil": SCLASS_CEIL,
        "maxNf": MAX_NF, "maxNs": MAX_NS,
        "syllableMarkerCp": SYLLABLE_MARKER_CP, "hintACp": HINT_A_CP, "hintSCp": HINT_S_CP,
        "fRange": "U+30A1-30FA, U+30FC, U+31F0-31FF (excludes U+30A0 U+30FB U+30FD U+30FE U+30FF)",
        "superscriptClass": {f"U+{cp:04X}": sclass[f"sup_{cp:X}"] for cp in SUPERSCRIPTS},
    }
    with open(os.path.join(os.path.dirname(out), "kana-multi-tone.json"), "w") as fp:
        json.dump(manifest, fp, indent=2, ensure_ascii=False)


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else OUT_DEFAULT)
