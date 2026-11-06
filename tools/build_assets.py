"""Generate all brand SVGs from assets/mark.svg + Red Hat Display. Needs: fonttools (pens), uharfbuzz."""
import re
from pathlib import Path
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets"
INK, SLATE, CANVAS, WHITE, NEUTRAL = "#0B0D17", "#1F2937", "#F8FAFC", "#FFFFFF", "#6B7280"

# Visible flask bounds inside the 200x240 mark viewBox.
FX0, FY0, FX1, FY1 = 23, 14, 177, 221
FW, FH = FX1 - FX0, FY1 - FY0


class Face:
    """HarfBuzz shapes and draws, so avar/variations match browser rendering."""
    def __init__(self, path, wght):
        face = hb.Face(Path(path).read_bytes())
        self.hbfont = hb.Font(face)
        self.hbfont.set_variations({"wght": wght})
        self.upm = face.upem
        self.cap = self.hbfont.get_glyph_extents(self.hbfont.get_nominal_glyph(ord("H"))).y_bearing

    def _shape(self, s):
        buf = hb.Buffer(); buf.add_str(s); buf.guess_segment_properties()
        hb.shape(self.hbfont, buf, {})
        return zip(buf.glyph_infos, buf.glyph_positions)

    def text(self, s, size, x=0.0, baseline=0.0, track=-0.02):
        """Return (svg path d, advance width) for s at size with baseline at y."""
        k = size / self.upm
        pen = SVGPathPen(None, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
        cx = 0
        for info, pos in self._shape(s):
            self.hbfont.draw_glyph_with_pen(info.codepoint, TransformPen(pen, (k, 0, 0, -k, x + (cx + pos.x_offset) * k, baseline)))
            cx += pos.x_advance + track * self.upm
        return pen.getCommands(), (cx - track * self.upm) * k

    def ink_bounds(self, s):
        ymin = 0
        for info, _ in self._shape(s):
            e = self.hbfont.get_glyph_extents(info.codepoint)
            ymin = min(ymin, e.y_bearing + e.height)
        return (None, ymin)


DISPLAY = Face(ROOT / "fonts/RedHatDisplay[wght].ttf", 800)
# Light-on-dark reads heavier; white wordmarks drop to 740 to match ink at 800.
DISPLAY_REV = Face(ROOT / "fonts/RedHatDisplay[wght].ttf", 740)
TEXT = Face(ROOT / "fonts/RedHatText[wght].ttf", 500)

src = (OUT / "mark.svg").read_text()
MARK_DEFS = re.search(r"<defs>(.*?)</defs>", src, re.S).group(1)
MARK_BODY = re.sub(r"<defs>.*?</defs>", "", re.search(r"<svg[^>]*>(.*)</svg>", src, re.S).group(1), flags=re.S).strip()
LIQUID_CLIP = re.search(r'<clipPath id="ae-liquid"><path d="([^"]+)"', MARK_DEFS).group(1)
TOP_LAYER = re.search(r'<path fill="url\(#ae-s0\)" d="([^"]+)"', MARK_BODY).group(1)
FLASK_D = "M82 40 V86 L30 192 Q22 214 46 214 H154 Q178 214 170 192 L118 86 V40"
RIM = '<rect x="70" y="20" width="60" height="18" rx="9"'


# Light-on-dark strokes read heavier (irradiation), so reversed outlines are thinned ~15%.
REVERSED_THIN = {'stroke-width="14"': 'stroke-width="12"', 'stroke-width="12"': 'stroke-width="10.5"'}


def thin(svg_body):
    return re.sub(r'stroke-width="1[24]"', lambda m: REVERSED_THIN[m.group(0)], svg_body)


def mark(outline=INK):
    body = MARK_BODY.replace('stroke="#0B0D17"', f'stroke="{outline}"')
    return body if outline == INK else thin(body)


def mark_mono(color):
    body = (f'<path clip-path="url(#ae-liquid)" fill="{color}" d="{TOP_LAYER}"/>'
            f'<path d="{FLASK_D}" fill="none" stroke="{color}" stroke-width="14" stroke-linejoin="round"/>'
            f'{RIM} fill="none" stroke="{color}" stroke-width="12"/>')
    return body if color == INK else thin(body)


SMALL_DEFS = ('<clipPath id="ae-sm"><path d="M92 104 L50 186 Q45 197 58 197 H142 Q155 197 150 186 L108 104 Z"/></clipPath>'
              + re.search(r'<linearGradient id="ae-s2".*?</linearGradient>', MARK_DEFS, re.S).group(0))


def mark_small(outline=INK):
    return (f'<path clip-path="url(#ae-sm)" fill="url(#ae-s2)" d="M30 162 C52 150 70 158 88 152 C104 146 110 132 124 132 C140 132 152 146 190 152 V220 H30Z"/>'
            f'<path d="M82 42 V86 L30 192 Q22 214 46 214 H154 Q178 214 170 192 L118 86 V42" fill="none" stroke="{outline}" stroke-width="22" stroke-linejoin="round"/>'
            f'<rect x="68" y="18" width="64" height="22" rx="11" fill="none" stroke="{outline}" stroke-width="20"/>')


def place(body, x, y, h):
    """Place a 200x240 mark so its visible flask is h tall with top-left at (x, y)."""
    k = h / FH
    return f'<g transform="translate({x - FX0 * k:.2f} {y - FY0 * k:.2f}) scale({k:.4f})">{body}</g>'


def svg(w, h, inner, defs=MARK_DEFS, label="Applied Entropy", extra=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}" role="img" aria-label="{label}">'
            f'{extra}<defs>{defs}</defs>{inner}</svg>\n')


def write(name, content):
    (OUT / name).write_text(content)


S = 100
CAP = DISPLAY.cap * S / DISPLAY.upm
DESC = -DISPLAY.ink_bounds("py")[1] * S / DISPLAY.upm


def stacked(text_color, mark_body):
    lead = 0.9 * S
    h = CAP + lead + DESC
    mh = h
    mw = mh * FW / FH
    gap = 0.22 * S
    tx = mw + gap
    face = DISPLAY if text_color == INK else DISPLAY_REV
    d1, w1 = face.text("Applied", S, tx, CAP)
    d2, w2 = face.text("Entropy", S, tx, CAP + lead)
    w = tx + max(w1, w2)
    return w, h, place(mark_body, 0, 0, mh) + f'<path fill="{text_color}" d="{d1} {d2}"/>'


def horizontal(text_color, mark_body, size=S):
    cap = DISPLAY.cap * size / DISPLAY.upm
    mh = cap * 1.55
    top = cap - mh + 0.06 * size
    mw = mh * FW / FH
    tx = mw + 0.26 * size
    face = DISPLAY if text_color == INK else DISPLAY_REV
    d, tw = face.text("Applied Entropy", size, tx, cap - top)
    h = max(mh, cap - top + DESC * size / S)
    return tx + tw, h, place(mark_body, 0, 0, mh) + f'<path fill="{text_color}" d="{d}"/>'


# Marks
write("mark-reversed.svg", svg(200, 240, mark(WHITE)))
write("mark-mono-ink.svg", svg(200, 240, mark_mono(INK), defs=f'<clipPath id="ae-liquid"><path d="{LIQUID_CLIP}"/></clipPath>'))
write("mark-mono-white.svg", svg(200, 240, mark_mono(WHITE), defs=f'<clipPath id="ae-liquid"><path d="{LIQUID_CLIP}"/></clipPath>'))
write("mark-small.svg", svg(200, 240, mark_small(), defs=SMALL_DEFS))
fav_style = '<style>@media (prefers-color-scheme: dark){.o{stroke:#FFFFFF}}</style>'
write("favicon.svg", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 13 208 208" width="32" height="32">{fav_style}<defs>{SMALL_DEFS}</defs>'
      + mark_small(INK).replace(f'stroke="{INK}"', f'class="o" stroke="{INK}"') + "</svg>\n")

# Lockups
for name, tc, mb in [("light", INK, mark()), ("dark", CANVAS, mark(WHITE)),
                     ("mono-ink", INK, mark_mono(INK)), ("mono-white", WHITE, mark_mono(WHITE))]:
    defs = MARK_DEFS if not name.startswith("mono") else f'<clipPath id="ae-liquid"><path d="{LIQUID_CLIP}"/></clipPath>'
    w, h, inner = stacked(tc, mb); write(f"lockup-stacked-{name}.svg", svg(w, h, inner, defs))
    w, h, inner = horizontal(tc, mb); write(f"lockup-horizontal-{name}.svg", svg(w, h, inner, defs))

# App icon (1024, macOS/iOS grid)
icon_bg = ('<linearGradient id="ae-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F2937"/><stop offset="1" stop-color="#0B0D17"/></linearGradient>')
mh = 620
write("app-icon.svg", svg(1024, 1024, f'<rect width="1024" height="1024" rx="228" fill="url(#ae-bg)"/>'
                          + place(mark(WHITE), 512 - mh * FW / FH / 2, 512 - mh / 2 + 10, mh), MARK_DEFS + icon_bg))

# GitHub avatar (circle-safe)
mh = 340
write("avatar.svg", svg(512, 512, f'<rect width="512" height="512" fill="{CANVAS}"/>' + place(mark(), 256 - mh * FW / FH / 2, 256 - mh / 2 + 8, mh)))

# README headers
for name, bg, tc, sub, mb in [("light", CANVAS, INK, NEUTRAL, mark()), ("dark", INK, CANVAS, "#9CA3AF", mark(WHITE))]:
    lw, lh, inner = horizontal(tc, mb, 104)
    x, y = 96, 70
    tag, _ = TEXT.text("Inventive software for a messier universe.", 36, x + 4, y + lh + 52, track=0)
    write(f"readme-header-{name}.svg", svg(1280, 320, f'<rect width="1280" height="320" fill="{bg}"/><g transform="translate({x} {y})">{inner}</g><path fill="{sub}" d="{tag}"/>'))

# Die-cut sticker
ms, mh = 150, 420
mw = mh * FW / FH
lead = 0.9 * ms
cap = DISPLAY.cap * ms / DISPLAY.upm
d1, w1 = DISPLAY.text("Applied", ms, 0, 0)
d2, w2 = DISPLAY.text("Entropy", ms, 0, 0)
W = max(w1, w2, mw) + 160
ty = 80 + mh + 40 + cap
d1, _ = DISPLAY.text("Applied", ms, (W - w1) / 2, ty)
d2, _ = DISPLAY.text("Entropy", ms, (W - w2) / 2, ty + lead)
H = ty + lead + DESC * ms / S + 80
mx = (W - mw) / 2
k = mh / FH
silhouette = (f'<g transform="translate({mx - FX0 * k:.2f} {80 - FY0 * k:.2f}) scale({k:.4f})">'
              f'<path d="{FLASK_D} Z"/>{RIM}/></g>'
              + "".join(f'<path d="M{c}"/>' for c in f"{d1} {d2}".split("M") if c.strip()))
write("sticker.svg", svg(W, H,
      f'<g fill="#D1D5DB" stroke="#D1D5DB" stroke-width="68" stroke-linejoin="round">{silhouette}</g>'
      f'<g fill="{WHITE}" stroke="{WHITE}" stroke-width="66" stroke-linejoin="round">{silhouette}</g>'
      + place(mark(), mx, 80, mh) + f'<path fill="{INK}" d="{d1} {d2}"/>'))

print("wrote", sorted(p.name for p in OUT.glob("*.svg")))
