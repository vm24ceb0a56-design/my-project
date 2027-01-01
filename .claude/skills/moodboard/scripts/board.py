#!/usr/bin/env python3
"""Make moodboards: nine pictures in a 3x3 grid, the feeling in one line, and the colours taken from the pictures.

python3 board.py boards.json out.png [--cell 420]

boards.json: {"boards": [{"name": "Slow morning", "line": "Soft blues, nowhere to be", "pictures": ["a.jpg", ...up to 9]}]}
Picture paths count from the folder of boards.json. Two to four boards go side by side, so the client can compare.
"""
import argparse
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

INK, PAPER, QUIET = "#16161a", "#f4f4f2", "#6d6d73"
FONTS = ("/usr/share/fonts/truetype/inter/Inter-Medium.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/System/Library/Fonts/Helvetica.ttc", "C:/Windows/Fonts/arial.ttf")


def font(size):
    for path in FONTS:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size)


def far(colour, others):
    return all(sum((a - b) ** 2 for a, b in zip(colour, other)) > 45**2 for other in others)


def palette(pictures, base=3, accents=2):
    """The colours that cover most of the board, then its strongest accents, without near-twins."""
    strip = Image.new("RGB", (64 * len(pictures), 64))
    for i, picture in enumerate(pictures):
        strip.paste(picture.resize((64, 64)), (64 * i, 0))
    small = strip.quantize(48, kmeans=2)
    raw = small.getpalette()
    found = [(n, tuple(raw[i * 3 : i * 3 + 3])) for n, i in sorted(small.getcolors(), reverse=True)]
    kept = []
    for _, colour in found:
        if len(kept) < base and far(colour, kept):
            kept.append(colour)
    strength = lambda item: (max(item[1]) - min(item[1])) * item[0] ** 0.25  # vivid counts more than large
    for _, colour in sorted(found, key=strength, reverse=True):
        if len(kept) < base + accents and far(colour, kept):
            kept.append(colour)
    return kept


def draw_board(board, folder, cell):
    paths = [folder / p for p in board.get("pictures", [])]
    if not 4 <= len(paths) <= 9:
        raise SystemExit(f"board {board.get('name')!r} has {len(paths)} pictures; give it 4 to 9, nine is best")
    try:
        pictures = [ImageOps.exif_transpose(Image.open(p)).convert("RGBA") for p in paths]
        pictures = [Image.alpha_composite(Image.new("RGBA", p.size, PAPER), p).convert("RGB") for p in pictures]
    except OSError as err:
        raise SystemExit(f"cannot open a picture: {err}") from err
    gap, head, foot = cell // 40, cell // 2, cell // 2
    rows = -(-len(pictures) // 3)
    width = cell * 3 + gap * 2
    sheet = Image.new("RGB", (width, head + rows * (cell + gap) + foot), PAPER)
    pen = ImageDraw.Draw(sheet)
    pen.text((0, 0), board.get("name", ""), INK, font(cell // 7))
    pen.text((0, cell // 5), board.get("line", ""), QUIET, font(cell // 13))
    for i, picture in enumerate(pictures):
        sheet.paste(ImageOps.fit(picture, (cell, cell)), ((i % 3) * (cell + gap), head + i // 3 * (cell + gap)))
    colours, top = palette(pictures), head + rows * (cell + gap) + gap
    step = width / len(colours)
    for i, colour in enumerate(colours):
        x = round(i * step)
        pen.rectangle((x, top, round((i + 1) * step) - 1, top + cell // 4), fill=colour)
        pen.text((x, top + cell // 4 + gap), "#%02x%02x%02x" % colour, QUIET, font(cell // 17))
    return sheet, ["#%02x%02x%02x" % c for c in colours]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("boards", type=Path), ap.add_argument("out"), ap.add_argument("--cell", type=int, default=420)
    a = ap.parse_args()
    boards = json.loads(a.boards.read_text())["boards"]
    done = [draw_board(b, a.boards.parent, a.cell) for b in boards]
    edge = a.cell // 4
    sheet = Image.new("RGB", (sum(d.width + edge for d, _ in done) + edge, max(d.height for d, _ in done) + 2 * edge), PAPER)
    x = edge
    for board, (drawn, colours) in zip(boards, done):
        sheet.paste(drawn, (x, edge))
        x += drawn.width + edge
        print(f"{board.get('name')}: {' '.join(colours)}")
    sheet.save(a.out)
    print("saved", a.out)


if __name__ == "__main__":
    sys.exit(main())
