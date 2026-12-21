# Turns the wordmark text into SVG outlines so the concepts look the same without the fonts installed.
# Fonts (all SIL Open Font License 1.1) are fetched by fetch_fonts.sh into $FONT_DIR, not committed.
# Run: FONT_DIR=... uv run --with fonttools docs/brand/logo-concepts/src/glyphs.py
import json
import os
import pathlib

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

FONT_DIR = pathlib.Path(os.environ.get("FONT_DIR", pathlib.Path.home() / "scd-agent-os/tmp/kankan-logo-fonts"))
HERE = pathlib.Path(__file__).parent

# id -> (font file, text, tracking in font units)
JOBS = {
    "batang": ("GowunBatang-Bold.ttf", "칸칸대한민국", 20),
    "pretendard": ("Pretendard-ExtraBold.otf", "칸칸대한민국", -10),
    "blackhan": ("BlackHanSans-Regular.ttf", "칸칸대한민국", 10),
    "pretendard_kankan": ("Pretendard-ExtraBold.otf", "칸칸", -10),
    "pretendard_korea": ("Pretendard-ExtraBold.otf", "대한민국", -10),
    "blackhan_kankan": ("BlackHanSans-Regular.ttf", "칸칸", 10),
    "blackhan_korea": ("BlackHanSans-Regular.ttf", "대한민국", 10),
    "batang_kankan": ("GowunBatang-Bold.ttf", "칸칸", 20),
    "batang_korea": ("GowunBatang-Bold.ttf", "대한민국", 20),
}

out = {}
fonts = {}
for key, (file, text, track) in JOBS.items():
    f = fonts.get(file) or TTFont(FONT_DIR / file)
    fonts[file] = f
    gs = f.getGlyphSet()
    cmap = f.getBestCmap()
    upm = f["head"].unitsPerEm
    hhea = f["hhea"]
    x = 0
    parts = []
    for i, ch in enumerate(text):
        name = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        # flip y so the baseline sits at y = 0 and ascenders go negative, as in SVG
        gs[name].draw(TransformPen(pen, (1, 0, 0, -1, x, 0)))
        parts.append(pen.getCommands())
        x += gs[name].width + (track if i < len(text) - 1 else 0)
    # tight box of the ink, from the glyph bounds
    from fontTools.pens.boundsPen import BoundsPen
    bp = BoundsPen(gs)
    xx = 0
    for i, ch in enumerate(text):
        name = cmap[ord(ch)]
        gs[name].draw(TransformPen(bp, (1, 0, 0, 1, xx, 0)))
        xx += gs[name].width + (track if i < len(text) - 1 else 0)
    xmin, ymin, xmax, ymax = bp.bounds
    out[key] = {
        "d": " ".join(parts),
        "advance": x,
        "upm": upm,
        "ink": [round(xmin, 1), round(-ymax, 1), round(xmax, 1), round(-ymin, 1)],  # in SVG y (top < 0)
        "font": file,
    }
    print(key, file, "advance", x, "ink", out[key]["ink"])

(HERE / "glyphs.json").write_text(json.dumps(out), encoding="utf-8")
