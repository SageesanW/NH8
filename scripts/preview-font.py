"""Extract demo glyphs for local development preview of NH8 wordmark (Albatross / DX Slight / Shared Canons)."""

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
        # Prefer upright medium/regular over slant/italic
        upright = [n for n in candidates if not any(k in n.lower() for k in ["slant", "italic", "oblique"])]
        chosen_list = upright if upright else candidates
        filename = sorted(chosen_list, key=lambda n: (not n.lower().endswith(".otf"), n))[0]
        print(f"Reading {filename}", file=sys.stderr, flush=True)
        return TTFont(BytesIO(archive.read(filename)))


def extract_letters(font):
    family = (font["name"].getDebugName(1) or "").lower()
    glyphs = font.getGlyphSet()
    cmap = font.getBestCmap()
    outlines = {}
    for char in "NH":
        if ord(char) not in cmap:
            raise ValueError(f"Glyph '{char}' not found in font.")
        pen = BoundsPen(glyphs)
        glyph = glyphs[cmap[ord(char)]]
        glyph.draw(pen)
        outlines[char] = (glyph, pen.bounds)

    if "albatross" in family:
        # Albatross: geometric display font
        # Baseline at 148.2, Cap height 138, Width 121 per letter, Gap 15, Clearance to 8 is 18.75.
        sx = 121.0 / 900.0
        sy = 138.0 / 900.0
        bevel = 1.2
        offset = {"x": 1.6, "y": -1.6}
        left = 6.0
        baseline = 151.0 - bevel + offset["y"]
        result = {"bevel": bevel, "depthOffset": offset}
        for char in "NH":
            glyph, box = outlines[char]
            pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.3f}".rstrip("0").rstrip(".") if v else "0")
            glyph.draw(TransformPen(pen, (sx, 0, 0, -sy, left - box[0] * sx, baseline)))
            result[char] = pen.getCommands()
            left += (box[2] - box[0]) * sx + 15.0
        return result
    elif any(k in family for k in ["slight", "dx"]):
        # DX Slight: Ultra-condensed display typeface.
        sx = 0.375
        sy = 140.0 / 1200.0
        bevel = 1.8
        offset = {"x": 2.2, "y": -1.8}
        left = 12.0
        baseline = 151.0 - bevel + offset["y"]
        result = {"bevel": bevel, "depthOffset": offset}
        for char in "NH":
            glyph, box = outlines[char]
            pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.3f}".rstrip("0").rstrip(".") if v else "0")
            glyph.draw(TransformPen(pen, (sx, 0, 0, -sy, left - box[0] * sx, baseline)))
            result[char] = pen.getCommands()
            left += (box[2] - box[0]) * sx + 18.0
        return result
    else:
        # Shared Canons or proportional square sans fallback
        scale = 122.0 / max(box[2] - box[0] for _, box in outlines.values())
        bevel = 0.95
        offset = {"x": 1.3, "y": -1.4}
        left = 2.0 + bevel + offset["x"]
        baseline = 151.0 - bevel + offset["y"]
        result = {"bevel": bevel, "depthOffset": offset}
        for char in "NH":
            pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.4f}".rstrip("0").rstrip(".") if v else "0")
            glyph.draw(TransformPen(pen, (scale, 0, 0, -scale, left - box[0] * scale, baseline)))
            result[char] = pen.getCommands()
            left += (box[2] - box[0]) * scale + 14.0
        return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    default_zip = Path("/Users/sagee/Downloads/albatross.zip")
    if not default_zip.exists():
        default_zip = Path("/Users/sagee/Downloads/dx-slight-font.zip")
    if not default_zip.exists():
        default_zip = Path("/Users/sagee/Downloads/shared-canons-font.zip")
    parser.add_argument("font", type=Path, nargs="?", default=default_zip, help="Local font or ZIP")
    parser.add_argument("--port", type=int, default=3189)
    parser.add_argument("--json-only", action="store_true", help="Print extracted JSON and exit")
    args = parser.parse_args()

    with open_face(args.font) as font:
        result = extract_letters(font)

    if args.json_only:
        print(json.dumps(result))
        return

    root = Path(__file__).resolve().parents[1]
    os.chdir(root)
    executable = root / "node_modules/.bin/next"
    env = {**os.environ, "NH8_LOCAL_DEMO_GLYPHS": json.dumps(result)}
    print("Development/demo only · Custom N/H preview · existing independent 8", file=sys.stderr, flush=True)
    os.execve(executable, ["next", "dev", "--hostname", "127.0.0.1", "--port", str(args.port)], env)


if __name__ == "__main__":
    main()
