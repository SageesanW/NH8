"""Extract Coastal Change N/H. The trial 8 is a license notice and is excluded."""
import argparse
import json
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("archive", type=Path)
parser.add_argument("output", type=Path)
args = parser.parse_args()
with ZipFile(args.archive) as archive:
    font = TTFont(BytesIO(archive.read("Coastal Change Demo.otf")))
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    scale = .126
    result = {"bevel": .8, "depthOffset": {"x": 3.25, "y": -2.5}}
    for char, key, left in [("N", "N", 7.75), ("H", "H", 135)]:
        glyph = glyphs[cmap[ord(char)]]
        bounds = BoundsPen(glyphs)
        glyph.draw(bounds)
        x0, y0, x1, y1 = bounds.bounds
        x = left if left is not None else 338 - (x1 - x0) * scale / 2
        baseline = 73 + (y1 - y0) * scale / 2
        pen = SVGPathPen(glyphs)
        glyph.draw(TransformPen(pen, (scale, 0, 0, -scale, x - x0 * scale, baseline)))
        result[key] = pen.getCommands()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result))
