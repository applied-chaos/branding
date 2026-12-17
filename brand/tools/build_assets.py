"""Generate all brand SVGs from assets/mark.svg + Red Hat Display. Needs: fonttools (pens), uharfbuzz, shapely; rsvg-convert for PNGs."""
import math
import re
import subprocess
from pathlib import Path
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from shapely import affinity
from shapely.geometry import LinearRing, Polygon, box
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets"
INK, SLATE, CANVAS, WHITE, NEUTRAL = "#0B0D17", "#1F2937", "#F8FAFC", "#FFFFFF", "#6B7280"
BLACK = "#000000"  # for third-party sites that want true black, PNG exports only
TAGLINE = "Making something useful out of chaos."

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
TEXT_BOLD = Face(ROOT / "fonts/RedHatText[wght].ttf", 700)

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


def horizontal(text_color, mark_body, size=S, face=None):
    cap = DISPLAY.cap * size / DISPLAY.upm
    mh = cap * 1.55
    top = cap - mh + 0.06 * size
    mw = mh * FW / FH
    tx = mw + 0.26 * size
    face = face or (DISPLAY if text_color == INK else DISPLAY_REV)
    d, tw = face.text("Applied Entropy", size, tx, cap - top)
    h = max(mh, cap - top + DESC * size / S)
    return tx + tw, h, place(mark_body, 0, 0, mh) + f'<path fill="{text_color}" d="{d}"/>'


# Marks
write("mark-reversed.svg", svg(200, 240, mark(WHITE)))
write("mark-mono-ink.svg", svg(200, 240, mark_mono(INK), defs=f'<clipPath id="ae-liquid"><path d="{LIQUID_CLIP}"/></clipPath>'))
write("mark-mono-white.svg", svg(200, 240, mark_mono(WHITE), defs=f'<clipPath id="ae-liquid"><path d="{LIQUID_CLIP}"/></clipPath>'))
write("mark-small.svg", svg(200, 240, mark_small(), defs=SMALL_DEFS))
write("mark-small-reversed.svg", svg(200, 240, mark_small(WHITE).replace('stroke-width="22"', 'stroke-width="19"')
      .replace('stroke-width="20"', 'stroke-width="17"'), defs=SMALL_DEFS))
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

PLATE_DEFS = re.sub(r'<clipPath id="ae-liquid">.*?</clipPath>', "", MARK_DEFS, flags=re.S)
LIQUID = re.search(r'<g clip-path="url\(#ae-liquid\)">(.*?)</g>\s*<path d="M82', src, re.S).group(1)
LIQUID_X0, LIQUID_X1, LIQUID_CREST_Y, LIQUID_BOTTOM_Y, PLATE_CREST_Y = 40, 166, 132, 230, 700
psx, psy = 1024 / (LIQUID_X1 - LIQUID_X0), (1024 - PLATE_CREST_Y) / (LIQUID_BOTTOM_Y - LIQUID_CREST_Y)
write("app-icon-plate.svg", f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
<defs>{PLATE_DEFS}
<linearGradient id="plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F2937"/><stop offset="1" stop-color="#0B0D17"/></linearGradient>
<clipPath id="sq"><rect width="1024" height="1024" rx="228"/></clipPath></defs>
<g clip-path="url(#sq)"><rect width="1024" height="1024" fill="url(#plate)"/>
<g transform="translate(0 {1024 - LIQUID_BOTTOM_Y * psy:.2f}) scale({psx:.4f} {psy:.4f}) translate({-LIQUID_X0} 0)">{LIQUID}</g></g></svg>''')

# macOS template images must be black on transparent; the OS recolours them.
TRAY_DEFS = '<clipPath id="ae-tray"><path d="M92 104 L50 186 Q45 197 58 197 H142 Q155 197 150 186 L108 104 Z"/></clipPath>'
TRAY_SVG = svg(200, 240, mark_small(BLACK).replace("ae-sm", "ae-tray").replace('fill="url(#ae-s2)"', f'fill="{BLACK}"'), defs=TRAY_DEFS)
write("tray-template.svg", TRAY_SVG)

# GitHub avatar (circle-safe)
mh = 340
write("avatar.svg", svg(512, 512, f'<rect width="512" height="512" fill="{CANVAS}"/>' + place(mark(), 256 - mh * FW / FH / 2, 256 - mh / 2 + 8, mh)))

# README headers
for name, bg, tc, sub, mb in [("light", CANVAS, INK, NEUTRAL, mark()), ("dark", INK, CANVAS, "#9CA3AF", mark(WHITE))]:
    lw, lh, inner = horizontal(tc, mb, 104)
    x, y = 96, 70
    tag, _ = TEXT.text(TAGLINE, 36, x + 4, y + lh + 52, track=0)
    write(f"readme-header-{name}.svg", svg(1280, 320, f'<rect width="1280" height="320" fill="{bg}"/><g transform="translate({x} {y})">{inner}</g><path fill="{sub}" d="{tag}"/>'))

# Spectrum bar, matches --ae-spectrum
spectrum = [(0, "#C21CF0"), (14, "#FF2D8A"), (28, "#FF5A2D"), (40, "#FF9A00"), (50, "#FFE000"), (62, "#3EE05A"), (76, "#00C8FF"), (90, "#3D5AFE"), (100, "#8E2DE2")]
grad = '<linearGradient id="ae-spectrum">' + "".join(f'<stop offset="{o}%" stop-color="{c}"/>' for o, c in spectrum) + '</linearGradient>'
write("spectrum.svg", svg(1280, 48, '<rect width="1280" height="48" rx="24" fill="url(#ae-spectrum)"/>', defs=grad, label="Applied Entropy spectrum"))

# PNG exports: flask, lockup, lockup + tagline in six treatments. Needs rsvg-convert (brew install librsvg).
MH = CAP * 1.55  # flask height inside the horizontal lockup, so all three layouts share a scale
B = 0.08 * S     # outline width
C = 0.03 * S     # outline gaps narrower than 2C are filled


def logo(layout, colour, mark_body, face):
    if layout == "flask":
        return MH * FW / FH, MH, place(mark_body, 0, 0, MH)
    w, h, inner = horizontal(colour, mark_body, face=face)
    if layout == "lockup":
        return w, h, inner
    ts = 0.36 * S
    base = h + 0.5 * S
    d, tw = face.text(TAGLINE, ts, 0, base)
    return max(w, tw), base + DESC * ts / S, inner + f'<path fill="{colour}" d="{d}"/>'


def flatten(d, steps=12):
    """Absolute M/L/H/V/Q/C/Z path data to point rings."""
    rings, ring, cmd, pt = [], [], None, (0.0, 0.0)
    toks = re.findall(r"[MLHVQCZ]|-?\d*\.?\d+", d)
    i = 0
    take = lambda n: [float(t) for t in toks[i:i + n]]
    while i < len(toks):
        if toks[i] in "MLHVQCZ":
            cmd = toks[i]; i += 1
            if cmd == "Z":
                rings.append(ring); ring = []
                continue
        if cmd == "M":
            if ring: rings.append(ring)
            pt = tuple(take(2)); ring = [pt]; i += 2; cmd = "L"
        elif cmd in "LHV":
            n = 1 if cmd in "HV" else 2
            v = take(n); i += n
            pt = (v[0], pt[1]) if cmd == "H" else (pt[0], v[0]) if cmd == "V" else tuple(v)
            ring.append(pt)
        else:
            n = 4 if cmd == "Q" else 6
            v = take(n); i += n
            ctrl = [pt] + [tuple(v[j:j + 2]) for j in range(0, n, 2)]
            for k in range(1, steps + 1):
                t = k / steps
                pts = ctrl
                while len(pts) > 1:  # de Casteljau
                    pts = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(pts, pts[1:])]
                ring.append(pts[0])
            pt = ring[-1]
    if ring: rings.append(ring)
    return [r for r in rings if len(r) > 2]


def filled(d):
    """Nonzero fill of glyph outlines: union of outer-wound contours minus counters."""
    rings = [LinearRing(r) for r in flatten(d)]
    outer = max(rings, key=lambda r: Polygon(r).area).is_ccw
    pos = unary_union([Polygon(r).buffer(0) for r in rings if r.is_ccw == outer])
    neg = unary_union([Polygon(r).buffer(0) for r in rings if r.is_ccw != outer])
    return pos.difference(neg)


def halo(layout, face):
    """Outline shape: logo silhouette grown by B, gaps under 2C closed, enclosed pockets filled."""
    _, _, inner = logo(layout, INK, "", face)
    tx, ty, k = map(float, re.search(r"translate\(([-\d.]+) ([-\d.]+)\) scale\(([\d.]+)\)", inner).groups())
    flask = unary_union([Polygon(flatten(FLASK_D + " Z")[0]).buffer(7), box(70, 20, 130, 38).buffer(7)])
    texts = [filled(d) for d in re.findall(r' d="([^"]+)"', inner)]
    # close each line separately so the wordmark and tagline halos don't bridge
    lines = [unary_union([affinity.affine_transform(flask, [k, 0, 0, k, tx, ty])] + texts[:1])] + texts[1:]
    shape = unary_union([ln.buffer(B + C).buffer(-C) for ln in lines])
    ring_d = lambda r: "M" + " L".join(f"{x:.2f} {y:.2f}" for x, y in r.coords) + " Z"
    return " ".join(ring_d(p.exterior) for p in getattr(shape, "geoms", [shape]))


PNG = OUT / "png"
PNG.mkdir(exist_ok=True)
for vname, colour, mb, bg, outline in [
        ("light", CANVAS, mark(WHITE), None, None),
        ("dark", INK, mark(), None, None),
        ("dark-on-white", INK, mark(), WHITE, None),
        ("light-on-black", CANVAS, mark(WHITE), BLACK, None),
        ("dark-outlined", INK, mark(), None, WHITE),
        ("light-outlined", CANVAS, mark(WHITE), None, BLACK)]:
    face = DISPLAY if colour == INK else DISPLAY_REV
    for layout, size in [("flask", ("-h", "1024")), ("lockup", ("-w", "2400")), ("lockup-tagline", ("-w", "2400"))]:
        w, h, inner = logo(layout, colour, mb, face)
        pad = 0.25 * S
        under = ""
        if outline:
            under = f'<path fill="{outline}" d="{halo(layout, face)}"/>'
        fill = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ""
        doc = svg(w + 2 * pad, h + 2 * pad, f'{fill}<g transform="translate({pad} {pad})">{under}{inner}</g>')
        subprocess.run(["rsvg-convert", *size, "-o", PNG / f"{layout}-{vname}.png"], input=doc.encode(), check=True)

for px in (16, 18, 22, 32):
    for suffix, scale in (("", 1), ("@2x", 2)):
        subprocess.run(["rsvg-convert", "-h", str(px * scale), "-o", PNG / f"tray-template-{px}{suffix}.png"], input=TRAY_SVG.encode(), check=True)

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

# ---------- Spectrum artwork (hero waves, business cards) ----------
STOPS = re.search(r'<linearGradient id="ae-s0"[^>]*>(.*?)</linearGradient>', MARK_DEFS, re.S).group(1)
DEEP_STOPS = re.search(r'<linearGradient id="ae-d0"[^>]*>(.*?)</linearGradient>', MARK_DEFS, re.S).group(1)


def grad(gid, x1, y1, x2, y2, stops=STOPS):
    return f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}">{stops}</linearGradient>'


def smooth(pts, closed=False):
    """Catmull-Rom spline through pts, as SVG cubic Béziers."""
    n, f = len(pts), lambda v: f"{v:.0f}"
    d = f"M{f(pts[0][0])} {f(pts[0][1])}"
    for i in range(n if closed else n - 1):
        p0 = pts[(i - 1) % n] if closed else pts[max(i - 1, 0)]
        p1, p2 = pts[i], pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if closed else pts[min(i + 2, n - 1)]
        d += (f" C{f(p1[0] + (p2[0] - p0[0]) / 6)} {f(p1[1] + (p2[1] - p0[1]) / 6)}"
              f" {f(p2[0] - (p3[0] - p1[0]) / 6)} {f(p2[1] - (p3[1] - p1[1]) / 6)} {f(p2[0])} {f(p2[1])}")
    return d + (" Z" if closed else "")


def wave_y(t, base, rise, amp, phase, freq):
    """Centre line: rises left to right with two travelling swells."""
    return (base - rise * math.copysign(abs(t) ** 1.4, t) + amp * math.sin(2 * math.pi * freq * t + phase)
            + 0.4 * amp * math.sin(2 * math.pi * 2.3 * freq * t + 1.7 * phase))


def mix(c, other, u):
    return "#" + "".join(f"{round(int(c[i:i + 2], 16) * (1 - u) + int(other[i:i + 2], 16) * u):02X}" for i in (1, 3, 5))


# Settings pasted from tools/hero-tuner.html ("Copy settings").
HERO = {"cx":1550,"cy":365,"y0":586,"left":532,"roll":0.7,"drop":110,"ex":900,"exlen":500,"c2":1,"c2gap":820,"c2y":500,"t2y":550,"t2pos":0.5,"c2hue":0,"n":3,"gap0":38,"gap1":17,"th":38,"th_k":1,"wob":5,"per":350,"phase":0,"hue":4,"hue_k":0.95,"cycles":0.8,"col_x":-570,"col_y":-355,"hv":-2.55,"hr":0.57,"rx":490,"ry":0,"rr":1600,"haze":0,"blend":0,"glow_op":0.44,"glow_k":1.95,"glow_sd":23,"mid_op":0.39,"mid_sd":0,"core_op":0.37,"core_sd":8.5,"lines":0,"line_op":0.7,"line_w":0.3,"line_wob":3,"bg_n":4,"bg_amp":0.95,"bg_dy":30,"bg_dx":180,"bg_gap":36,"bg_th":220,"bg_op":0.07,"bg_blur":8,"bg_dark":0.39,"bg_hue":3.05,"bg_blue":0.39,"bg_tint":1,"bg_wob":64,"shade":0,"shade_d":0,"fade_top":-150,"fade_len":10,"grain":0}
SPEC = ["#00C8FF", "#3D5AFE", "#C21CF0", "#FF2D8A", "#FF5A2D", "#FF9A00", "#FFE000", "#3EE05A", "#00C8FF"]


def spec(t):
    t = (t % 1) * (len(SPEC) - 1)
    i = min(int(t), len(SPEC) - 2)
    return mix(SPEC[i], SPEC[i + 1], t - i)


def hermite(pts):
    xs, ys = zip(*pts)
    n = len(xs)
    sl = [(ys[min(i + 1, n - 1)] - ys[max(i - 1, 0)]) / (xs[min(i + 1, n - 1)] - xs[max(i - 1, 0)]) for i in range(n)]
    def f(x):
        for i in range(n - 1):
            if x <= xs[i + 1] or i == n - 2:
                h = xs[i + 1] - xs[i]
                u = min(max((x - xs[i]) / h, 0), 1)
                return ((2 * u**3 - 3 * u**2 + 1) * ys[i] + (u**3 - 2 * u**2 + u) * h * sl[i]
                        + (-2 * u**3 + 3 * u**2) * ys[i + 1] + (u**3 - u**2) * h * sl[i + 1])
    return f


def hero_waves(W=1600, H=600, p=HERO):
    """Port of tools/hero-tuner.html build() for the features HERO uses."""
    assert p["c2"] and not any(p[k] for k in ("blend", "haze", "lines", "shade", "grain")), "tuner feature not ported"
    sm = lambda u: u * u * (3 - 2 * u)
    cl = lambda v: min(max(v, 0), 1)
    cx, cy, n, roll = p["cx"], p["cy"], p["n"], p["roll"]
    # centre line: exits bottom-left, small crest, trough, main crest, rolls over at the right
    x2 = cx - p["c2gap"]
    xt = x2 + p["c2gap"] * p["t2pos"]
    pts = [(-300, p["left"])] + ([(x2 / 2, (p["left"] + p["c2y"]) / 2 + 10)] if x2 > 0 else [])
    pts += [(x2, p["c2y"]), (xt, p["t2y"])] + [(xt + (cx - xt) * u, p["t2y"] + (cy - p["t2y"]) * sm(u)) for u in (.33, .66)] + [(cx, cy)]
    if cx < 1500:
        pts += [(cx + (1700 - cx) * .5, cy + roll * (12 + (1700 - cx) * .05)), (1700, cy + roll * (22 + (1700 - cx) * .1))]
    else:
        pts += [(max(cx + 90, 1700) if cx + 90 > 1650 else cx + 90, cy + roll * 14)]
    out = []
    for q in pts:
        if not out or q[0] > out[-1][0] + 20:
            out.append(q)
    if out[-1][0] < 1700:
        out.append((1700, out[-1][1] + 8 * roll))
    h = hermite(out)
    wave = lambda x: h(x) + p["drop"] * sm(cl((p["ex"] - x) / p["exlen"]))

    cidx = lambda x: 1 + 4.2 * sm(cl((x - 250) / max(cx - 250, 1))) + p["c2hue"] * (1 - sm(cl((x - cx + p["c2gap"]) / p["c2gap"])))
    didx = lambda x: (.3 + sm(cl((x - 400) / 1000))) * p["cycles"] * 4 / max(n - 1, 1)
    hue_at = lambda x, y, k: ((1 - p["hr"]) * cidx(x) + p["hr"] * (9 - 8 * math.hypot(x - p["rx"], y - p["ry"]) / p["rr"])
                              + p["hv"] * (y - 450) / 100 + k * didx(x))
    xs = range(-60, 1661, 43)
    ribbon = lambda f, th: f"{smooth([(x, f(x) - th(x)) for x in xs])} L{smooth([(x, f(x) + th(x)) for x in reversed(xs)])[1:]} Z"
    blur = lambda i, sd: f'<filter id="{i}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="2000" height="1100"><feGaussianBlur stdDeviation="{sd}"/></filter>'
    stops = lambda colour: "".join(f'<stop offset="{(x + 60) / 1720:.3f}" stop-color="{colour(x)}"/>' for x in range(-60, 1661, 50))
    lin = lambda i, colour: f'<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="-60" y1="0" x2="1660" y2="0">{stops(colour)}</linearGradient>'
    filt = lambda i, sd: f' filter="url(#{i})"' if sd else ""
    defs = blur("ae-bb", p["bg_blur"]) + blur("ae-bg", p["glow_sd"]) + (p["mid_sd"] and blur("ae-bm", p["mid_sd"]) or "") + blur("ae-bc", p["core_sd"])
    body = ""
    # faint, darker, bluer ribbons behind
    for i in range(p["bg_n"]):
        k, ph = i - (p["bg_n"] - 1) / 2, i * 1.7 + 2 + p["phase"]
        f = lambda x, k=k, ph=ph: 560 + (wave(x - p["bg_dx"]) - 560) * p["bg_amp"] + p["bg_dy"] + k * p["bg_gap"] + p["bg_wob"] * math.sin(x / 420 + ph)
        defs += lin(f"ae-bgg{i}", lambda x, f=f, k=k: mix(mix(spec((p["hue"] + p["bg_hue"] + hue_at(x, f(x), k * .5) * p["hue_k"]) / 8), spec(p["bg_tint"] / 8), p["bg_blue"]), INK, p["bg_dark"]))
        body += f'<path d="{ribbon(f, lambda x, i=i: p["bg_th"] * (.7 + .3 * math.sin(x / 500 + i * 2.3)))}" fill="url(#ae-bgg{i})" opacity="{p["bg_op"]}" filter="url(#ae-bb)"/>'
    # main ribbons: wide glow, sharp mid, soft core
    spread = lambda x: p["gap0"] + p["gap1"] * sm(cl((x - 500) / max(cx - 500, 1)))
    for i in range(n):
        k, ph = i - (n - 1) / 2, i * .9 + p["phase"]
        f = lambda x, k=k, ph=ph: (wave(x) + k * spread(x) + p["wob"] * math.sin(x / p["per"] + ph) * (.35 + .65 * sm(cl(x / 900)))
                                   + .5 * p["wob"] * math.sin(x / 700 + ph * .7 + 1))
        defs += lin(f"ae-g{i}", lambda x, f=f, k=k: spec((p["hue"] + hue_at(x - p["col_x"], f(x) - p["col_y"], k) * p["hue_k"]) / 8))
        tt = lambda x, i=i: max(2, (p["th"] + 12 * math.sin(x / 350 + i * 2)) * p["th_k"] * (.75 + .5 * sm(cl((x - 400) / 900))))
        core = ribbon(f, tt)
        body += f'<path d="{ribbon(f, lambda x, tt=tt: tt(x) * p["glow_k"])}" fill="url(#ae-g{i})" opacity="{p["glow_op"]}" filter="url(#ae-bg)"/>'
        body += f'<path d="{core}" fill="url(#ae-g{i})" opacity="{p["mid_op"]}"{filt("ae-bm", p["mid_sd"])}/>'
        body += f'<path d="{core}" fill="url(#ae-g{i})" opacity="{p["core_op"]}"{filt("ae-bc", p["core_sd"])}/>'
    return W, H, defs, f'<rect width="{W}" height="{H}" fill="{INK}"/>{body}'


def liquid_band(W, H):
    """Flask-style layered liquid rising into the bottom-right corner."""
    layers = []
    for k, (lift, rise, amp, ph) in enumerate([(-6, 150, 9, 0.6), (-16, 112, 7, 2.2), (-26, 78, 5, 3.9)]):
        pts = [(W * i / 40, wave_y(i / 40, H - lift, rise, amp, ph, 1.1)) for i in range(-1, 42)]
        layers.append(smooth(pts) + f" V{H + 10} H{-W / 40:.1f} Z")
    defs = [grad(f"ae-c{k}", 0, H, W, H - 160) for k in range(3)]
    defs += [grad(f"ae-cd{k}", 0, H, W, H - 160, DEEP_STOPS) for k in range(3)]
    defs += [f'<clipPath id="ae-cl{k}"><path d="{d}"/></clipPath>' for k, d in enumerate(layers)]
    defs.append('<filter id="ae-csoft" x="-5%" y="-50%" width="110%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>')
    body = ""
    for k, d in enumerate(layers):
        if k:
            body += (f'<g clip-path="url(#ae-cl{k - 1})"><path fill="url(#ae-cd{k})" fill-opacity=".85" '
                     f'filter="url(#ae-csoft)" transform="translate(0 -3)" d="{d}"/></g>')
        body += f'<path fill="url(#ae-c{k})" d="{d}"/><path fill="url(#ae-gloss)" d="{d}"/>'
    return "".join(defs), body


def contours(cx, cy, rings=19):
    """Topographic rings around (cx, cy); wobble drifts slowly per ring so lines never cross."""
    paths = []
    for i in range(rings):
        r = 34 + 27 * i
        pts = []
        for j in range(120):
            a = 2 * math.pi * j / 120
            w = (0.4 + i / 12) * (16 * math.sin(3 * a + 0.22 * i) + 9 * math.sin(5 * a - 0.17 * i + 1) + 6 * math.sin(2 * a + 0.1 * i + 2))
            pts.append((cx + (r + w) * math.cos(a), cy + (r + w) * 0.82 * math.sin(a)))
        paths.append(f'<path d="{smooth(pts, True)}" stroke-opacity="{max(0.3, 1 - i * 0.04):.2f}"/>')
    return "".join(paths)


# Website hero artwork (CSS background for .ae-hero)
W, H, defs, inner = hero_waves()
write("web-hero.svg", svg(W, H, inner, defs, label="Spectrum waves"))

# Business cards: 85 x 55 mm, 1 unit = 0.1 mm
CW, CH = 850, 550
card = lambda inner, defs, label: svg(CW, CH, inner, defs, label).replace(f'width="{CW}" height="{CH}"', 'width="85mm" height="55mm"', 1)
lw, lh, lockup = horizontal(INK, mark())
k = 560 / lw
lx, ly = (CW - 560) / 2, 150
tx = (CAP * 1.55 * FW / FH + 0.26 * S) * k  # wordmark x within lockup, as in horizontal()
tag, _ = TEXT.text("SOFTWARE STUDIO", 21, lx + tx, ly + lh * k + 44, track=0.32)
band_defs, band = liquid_band(CW, CH)
gloss = re.search(r'<linearGradient id="ae-gloss".*?</linearGradient>', MARK_DEFS, re.S).group(0)
write("business-card-front.svg", card(
    f'<rect width="{CW}" height="{CH}" fill="{WHITE}"/><g transform="translate({lx:.1f} {ly}) scale({k:.4f})">{lockup}</g>'
    f'<path fill="{NEUTRAL}" d="{tag}"/>{band}', MARK_DEFS + band_defs, "Applied Entropy business card, front"))

lines = [(TEXT_BOLD, "Jessica Smith", 32, CANVAS), (TEXT, "jess@mintopia.net", 23, "#9CA3AF"),
         (TEXT, "mintopia.net", 23, "#9CA3AF"), (TEXT, "github.com/mintopia", 23, "#9CA3AF")]
y, text = 386, ""
for face, s_, size, col in lines:
    d, _ = face.text(s_, size, 64, y, track=0)
    text += f'<path fill="{col}" d="{d}"/>'
    y += 40 if face is TEXT_BOLD else 34
write("business-card-back.svg", card(
    f'<rect width="{CW}" height="{CH}" fill="{INK}"/>'
    f'<g fill="none" stroke="url(#ae-topo)" stroke-width="2.4">{contours(800, 40)}</g>{text}',
    grad("ae-topo", 330, 520, 860, 0), "Applied Entropy business card, back"))

print("wrote", sorted(p.name for p in OUT.glob("*.svg")))
