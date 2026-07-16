#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Regenerate the Markwell drag-install DMG background.

Run from the repository root:

    python packaging/dmg/make_background.py

Writes packaging/dmg/assets/dmg-background.png: a 1200x800 image tagged 144 dpi
so Finder renders it at 600x400 logical points (crisp on Retina displays). The
layout mirrors packaging/dmg/settings.py -- the app icon sits at logical
(140, 190) and the /Applications drop target at (460, 190); this backdrop draws
a single muted arrow in the gap between them and nothing else.

Pillow is a REGENERATION-TIME-ONLY tool. It is deliberately NOT a project or
release dependency: the installed app stays Python standard-library only, and
the PNG below is committed as a static asset. Install Pillow ad hoc only when
you need to regenerate the image:

    python -m pip install Pillow

The script is deterministic -- for a given Pillow version it produces
byte-identical output on every run (no timestamps, no randomness), so the
committed PNG can be diffed against a fresh regeneration.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

# Logical layout is 600x400 points; the PNG is 2x (1200x800) tagged 144 dpi so
# Finder maps one logical point to two crisp pixels. Shapes are drawn on a
# further-supersampled canvas and downsampled once with LANCZOS, which is how the
# rounded edges get their anti-aliasing (PIL's draw primitives are aliased).
SCALE = 2          # pixel = 2 x logical (Retina)
SUPERSAMPLE = 4    # draw at 4x the pixel size, then shrink for smooth edges
F = SCALE * SUPERSAMPLE  # logical -> supersampled-pixel factor (8)
DPI = (144, 144)

PIXEL_SIZE = (600 * SCALE, 400 * SCALE)          # 1200 x 800
DRAW_SIZE = (600 * F, 400 * F)                   # 4800 x 3200

PAPER = (250, 248, 245)      # #FAF8F5 warm paper
ARROW = (176, 163, 149)      # muted warm gray, subtle on paper
WORDMARK = (192, 181, 169)   # a shade lighter, kept faint

OUT = Path(__file__).resolve().parent / "assets" / "dmg-background.png"

# macOS system faces, tried in order. dmgbuild only runs on macOS, so the
# regeneration environment always has one of these. If none load, the wordmark
# is simply omitted rather than falling back to an unrelated bitmap font.
_FONTS = (
    ("/System/Library/Fonts/HelveticaNeue.ttc", 0),
    ("/System/Library/Fonts/Helvetica.ttc", 0),
    ("/System/Library/Fonts/Supplemental/Arial.ttf", 0),
)


def _load_font(px):
    for path, index in _FONTS:
        try:
            return ImageFont.truetype(path, px, index=index)
        except (OSError, ValueError):
            continue
    return None


def _draw_arrow(draw):
    """A single left-to-right arrow in the gap between the two icon slots.

    Logical y is centered on the icons (190). The shaft is a rounded rectangle
    (radius == half its thickness, so the left end is a clean semicircular cap)
    and the head is a triangle laid over the shaft's right end -- same fill, so
    they merge into one elegant shape that reads as "drag this way".
    """
    cy = 190
    shaft_left = 226
    head_base = 350
    tip = 378
    shaft_half = 6.0
    head_half = 20

    draw.rounded_rectangle(
        [shaft_left * F, (cy - shaft_half) * F, (head_base + 2) * F, (cy + shaft_half) * F],
        radius=shaft_half * F,
        fill=ARROW,
    )
    draw.polygon(
        [
            (head_base * F, (cy - head_half) * F),
            (tip * F, cy * F),
            (head_base * F, (cy + head_half) * F),
        ],
        fill=ARROW,
    )


def _draw_wordmark(draw):
    font = _load_font(16 * F)
    if font is None:
        return
    draw.text((300 * F, 44 * F), "Markwell", font=font, fill=WORDMARK, anchor="mm")


def main():
    img = Image.new("RGB", DRAW_SIZE, PAPER)
    draw = ImageDraw.Draw(img)
    _draw_arrow(draw)
    _draw_wordmark(draw)

    img = img.resize(PIXEL_SIZE, Image.LANCZOS)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    img.save(OUT, "PNG", dpi=DPI, optimize=True)


if __name__ == "__main__":
    main()
