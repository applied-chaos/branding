#!/usr/bin/env python3
"""Export one app icon for every platform: plate + white Tabler glyph. Needs rsvg-convert, iconutil (macOS only, for .icns).

python3 brand/tools/build_app_icons.py <glyph.svg> <out-dir> [--name AppName]
python3 brand/tools/build_app_icons.py --self-test
"""
import argparse
import re
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

PLATE = (Path(__file__).resolve().parent.parent / "assets/app-icon-plate.svg").read_text()
GLYPH_WIDTH_FRAC, GLYPH_CENTRE_Y_FRAC, TABLER_STROKE = 0.46, 0.34, 2.5
TABLER_GRID = 24
ICO_SIZES = (16, 24, 32, 48, 64, 256)
LINUX_SIZES = (16, 24, 32, 48, 64, 128, 256, 512)
DENSITIES = {"mdpi": 108, "hdpi": 162, "xhdpi": 216, "xxhdpi": 324, "xxxhdpi": 432}


def glyph_group(glyph_svg, colour, canvas, cx, cy):
    inner = re.search(r"<svg[^>]*>(.*)</svg>", glyph_svg, re.S).group(1).replace("currentColor", colour)
    k = GLYPH_WIDTH_FRAC * canvas / TABLER_GRID
    half = TABLER_GRID / 2 * k
    return (f'<g transform="translate({cx - half:.3f} {cy - half:.3f}) scale({k:.4f})" fill="none" stroke="{colour}" '
            f'stroke-width="{TABLER_STROKE}" stroke-linecap="round" stroke-linejoin="round">{inner}</g>')


def plate(square):
    return PLATE.replace('rx="228"', 'rx="0"') if square else PLATE


def composite(glyph_svg, square=False):
    return plate(square).replace("</svg>", glyph_group(glyph_svg, "#FFFFFF", 1024, 512, GLYPH_CENTRE_Y_FRAC * 1024) + "</svg>")


def macos_canvas(icon_svg):
    """Apple grid: 824px body centred in a 1024 canvas."""
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">'
            f'<svg x="100" y="100" width="824" height="824" viewBox="0 0 1024 1024">{icon_svg}</svg></svg>')


def android_svgs(glyph_svg):
    """108dp adaptive layers; foreground squeezes the 1024 layout into the 72dp safe zone (18dp inset)."""
    k = 72 / 1024
    head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="108" height="108">'
    glyph = lambda colour: head + glyph_group(glyph_svg, colour, 1024 * k, 54, 18 + GLYPH_CENTRE_Y_FRAC * 72) + "</svg>"
    return plate(True).replace('width="1024" height="1024"', 'width="108" height="108"', 1), glyph("#FFFFFF"), glyph("#000000")


def raster(svg, px):
    return subprocess.run(["rsvg-convert", "-w", str(px), "-h", str(px)], input=svg.encode(), capture_output=True, check=True).stdout


def ico(pngs: list[tuple[int, bytes]]) -> bytes:
    offset = 6 + 16 * len(pngs)
    head, body = struct.pack("<HHH", 0, 1, len(pngs)), b""
    for size, data in pngs:
        head += struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(data), offset + len(body))
        body += data
    return head + body


def export(glyph_svg, out, name):
    def put(path, data):
        p = out / path
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(data) if isinstance(data, str) else p.write_bytes(data)

    icon = composite(glyph_svg)
    put("icon.svg", icon)
    put("icon-1024.png", raster(icon, 1024))

    mac = macos_canvas(icon)
    for s in (16, 32, 128, 256, 512):
        put(f"AppIcon.iconset/icon_{s}x{s}.png", raster(mac, s))
        put(f"AppIcon.iconset/icon_{s}x{s}@2x.png", raster(mac, s * 2))
    subprocess.run(["iconutil", "-c", "icns", out / "AppIcon.iconset", "-o", out / "AppIcon.icns"], check=True)

    put("ios-1024.png", raster(composite(glyph_svg, square=True), 1024))

    bg, fg, mono = android_svgs(glyph_svg)
    put("android/background.svg", bg)
    put("android/foreground.svg", fg)
    put("android/monochrome.svg", mono)
    for d, px in DENSITIES.items():
        put(f"android/mipmap-{d}/ic_launcher_background.png", raster(bg, px))
        put(f"android/mipmap-{d}/ic_launcher_foreground.png", raster(fg, px))

    put("app.ico", ico([(s, raster(icon, s)) for s in ICO_SIZES]))

    for s in LINUX_SIZES:
        put(f"hicolor/{s}x{s}/apps/{name}.png", raster(icon, s))
    put(f"hicolor/scalable/apps/{name}.svg", icon)


def self_test():
    data = ico([(16, b"\x89PNG-a"), (256, b"\x89PNG-bb")])
    n = struct.unpack_from("<H", data, 4)[0]
    assert n == 2
    for i, (size, payload) in enumerate([(16, b"\x89PNG-a"), (256, b"\x89PNG-bb")]):
        w, h, _, _, _, bpp, length, off = struct.unpack_from("<BBBBHHII", data, 6 + 16 * i)
        assert (w, h) == (size % 256,) * 2 and bpp == 32 and data[off:off + length] == payload, i
    g = glyph_group('<svg viewBox="0 0 24 24"><path d="M0 0"/></svg>', "#FFF", 1024, 512, GLYPH_CENTRE_Y_FRAC * 1024)
    tx, ty, k = map(float, re.search(r"translate\(([-\d.]+) ([-\d.]+)\) scale\(([\d.]+)\)", g).groups())
    assert abs(TABLER_GRID * k - GLYPH_WIDTH_FRAC * 1024) < 0.1, "glyph width"
    assert abs(tx + TABLER_GRID / 2 * k - 512) < 0.01, "glyph centre x"
    assert abs(ty + TABLER_GRID / 2 * k - GLYPH_CENTRE_Y_FRAC * 1024) < 0.01, "glyph centre y"
    assert f'stroke-width="{TABLER_STROKE}"' in g and "currentColor" not in g
    print("ok")


if __name__ == "__main__":
    if "--self-test" in sys.argv:
        self_test()
        sys.exit()
    ap = argparse.ArgumentParser()
    ap.add_argument("glyph", type=Path)
    ap.add_argument("out", type=Path)
    ap.add_argument("--name", help="Linux icon name (default: out-dir name)")
    a = ap.parse_args()
    export(a.glyph.read_text(), a.out, a.name or a.out.resolve().name)
