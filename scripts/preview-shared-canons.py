"""Start a loopback-only Next.js preview using a local Shared Canons file."""

import argparse
import json
import os
import sys
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile, is_zipfile

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont


def open_face(source):
    if not is_zipfile(source):
        return TTFont(source)
    with ZipFile(source) as archive:
        candidates = [n for n in archive.namelist() if n.lower().endswith((".otf", ".ttf"))]
        if not candidates:
            raise ValueError("Archive contains no OpenType or TrueType font.")
        filename = sorted(candidates, key=lambda n: (not n.lower().endswith(".otf"), n))[0]
        print(f"Reading {filename}", file=sys.stderr, flush=True)
        return TTFont(BytesIO(archive.read(filename)))


def extract_letters(font):
    family = font["name"].getDebugName(1) or ""
    if "shared canons" not in family.lower():
        raise ValueError(f"Expected Shared Canons, found {family!r}.")
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    outlines = {}
    for char in "NH":
        pen = BoundsPen(glyphs)
        glyph = glyphs[cmap[ord(char)]]
        glyph.draw(pen)
        outlines[char] = (glyph, pen.bounds)
    # Reserve the rightmost bay for the independent eight and its sweep.
    # A single scale preserves both font proportions and the common baseline.
    scale = 122 / max(box[2] - box[0] for _, box in outlines.values())
    bevel = 0.95
    offset = {"x": 1.3, "y": -1.4}
    # Outside N contact is x=2; the finished contact bevel rests at y=151.
    left = 2 + bevel + offset["x"]
    baseline = 151 - bevel + offset["y"]
    result = {"bevel": bevel, "depthOffset": offset}
    for char, (glyph, box) in outlines.items():
        pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.4f}".rstrip("0").rstrip(".") if v else "0")
        glyph.draw(TransformPen(pen, (scale, 0, 0, -scale, left - box[0] * scale, baseline)))
        result[char] = pen.getCommands()
        left += (box[2] - box[0]) * scale + 14
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("font", type=Path, nargs="?", default=Path("/Users/sagee/Downloads/shared-canons-font.zip"), help="Local font or ZIP")
    parser.add_argument("--port", type=int, default=3189)
    args = parser.parse_args()
    with open_face(args.font) as font:
        result = extract_letters(font)
    root = Path(__file__).resolve().parents[1]
    os.chdir(root)
    executable = root / "node_modules/.bin/next"
    env = {**os.environ, "NH8_LOCAL_DEMO_GLYPHS": json.dumps(result)}
    print("Development/demo only · Shared Canons N/H · existing independent 8", flush=True)
    os.execve(executable, ["next", "dev", "--hostname", "127.0.0.1", "--port", str(args.port)], env)


if __name__ == "__main__":
    main()
