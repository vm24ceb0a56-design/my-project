#!/usr/bin/env python3
"""Cut hard-edged windows from one shot into another, on a beat: day / night, before / after, sketch / product.

python3 window_cuts.py base.mp4 over.mp4 out.mp4 [--seconds 8] [--size 1920x1080] [--focus "0.2,0.3 0.3,0.1"] [--end over]
Both inputs can be clips or pictures, filmed or framed the same way so that they line up.
"""
import argparse
import subprocess
import sys

import cv2
import numpy as np

MAX_CHANGE = 0.18  # share of the frame that may switch in one step; under a quarter keeps it from counting as a flash
GRID = (24, 14)  # windows snap to this many columns and rows


class Shot:
    """A picture or clip, cover-fitted to the frame, read by time. A clip that ends holds its last frame."""

    def __init__(self, path, size):
        self.size, self.still, self.index, self.frame = size, None, -1, None
        picture = cv2.imread(path)
        if picture is not None:
            self.still = self.fit(picture)
            return
        self.clip = cv2.VideoCapture(path)
        self.fps = self.clip.get(cv2.CAP_PROP_FPS)
        if not self.clip.isOpened() or not self.fps:
            raise SystemExit(f"cannot read {path}")

    def fit(self, frame):
        width, height = self.size
        h, w = frame.shape[:2]
        k = max(width / w, height / h)
        frame = cv2.resize(frame, (max(width, round(w * k)), max(height, round(h * k))), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
        y, x = (frame.shape[0] - height) // 2, (frame.shape[1] - width) // 2
        return frame[y : y + height, x : x + width]

    def at(self, seconds):
        if self.still is not None:
            return self.still
        while self.index < int(seconds * self.fps + 1e-6):
            ok, frame = self.clip.read()
            self.index += 1
            if not ok:
                break
            self.frame = frame
        if self.frame is None:
            raise SystemExit("empty clip")
        return self.fit(self.frame)


def cells(rects):
    mask = np.zeros((GRID[1], GRID[0]), bool)
    for x0, y0, x1, y1 in rects:
        mask[y0:y1, x0:x1] = True
    return mask


def window_near(rng, focus, wide=None):
    """A window that holds the focus point, or a stray one when there is none."""
    w = wide or int(rng.integers(4, 13))
    h = int(rng.integers(3, 9)) if w < 9 else int(rng.integers(2, 6))
    cx, cy = (focus[0] * GRID[0], focus[1] * GRID[1]) if focus is not None else (rng.uniform(0, GRID[0]), rng.uniform(2, GRID[1]))
    x0 = int(np.clip(round(cx - w * rng.uniform(0.25, 0.75)), 0, GRID[0] - w))
    y0 = int(np.clip(round(cy - h * rng.uniform(0.25, 0.75)), 0, GRID[1] - h))
    return (x0, y0, x0 + w, y0 + h)


def stretch(rng, rect):
    """Move one edge by one to four cells."""
    edge, by = int(rng.integers(4)), int(rng.choice([-4, -3, -2, 2, 3, 4]))
    new = list(rect)
    new[edge] = int(np.clip(new[edge] + by, 0, GRID[edge % 2]))
    return tuple(new) if new[2] - new[0] >= 2 and new[3] - new[1] >= 2 else rect


def next_layout(rng, rects, focus, most):
    """Change something every step, never too much of the frame at once."""
    before = cells(rects)
    for _ in range(60):
        new = list(rects)
        move = rng.random()
        if not new or (move < 0.28 and len(new) < most):
            new.append(window_near(rng, focus if len(new) == 0 else None))
        elif move < 0.42 and len(new) > 1:
            new.pop(int(rng.integers(1, len(new))))
        elif move < 0.62 and focus is not None:
            new[0] = window_near(rng, focus)
        else:
            i = int(rng.integers(len(new)))
            new[i] = stretch(rng, new[i])
        if focus is not None:
            x0, y0, x1, y1 = new[0]
            if not (x0 <= focus[0] * GRID[0] <= x1 and y0 <= focus[1] * GRID[1] <= y1):
                new[0] = window_near(rng, focus)
        change = (cells(new) != before).mean()
        if 0 < change <= MAX_CHANGE:
            return new
    return rects


def cut_times(seconds, fps, beat):
    """Steps in seconds: calm, then quicker toward the last third, then calm again. With a beat, every step lands on a half beat."""
    if beat:
        return np.arange(0, seconds, 60 / beat / 2)
    out, t = [], 0.0
    while t < seconds:
        out.append(t)
        p = t / seconds
        t += 0.2 - 0.12 * np.exp(-(((p - 0.68) / 0.16) ** 2))
    return np.round(np.array(out) * fps) / fps


def focus_at(path, p):
    if not path:
        return None
    q = p * (len(path) - 1)
    i = min(int(q), len(path) - 2) if len(path) > 1 else 0
    return path[0] if len(path) == 1 else tuple(path[i][k] + (path[i + 1][k] - path[i][k]) * (q - i) for k in (0, 1))


def closing(mask, k, focus):
    """Cells open outward from the focus until the whole frame has turned."""
    fx, fy = focus or (0.5, 0.5)
    y, x = np.mgrid[0 : GRID[1], 0 : GRID[0]]
    far = np.maximum(abs((x + 0.5) / GRID[0] - fx), abs((y + 0.5) / GRID[1] - fy))
    return mask | (far <= k * far.max() + 1e-6)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("base"), ap.add_argument("over"), ap.add_argument("out")
    ap.add_argument("--seconds", type=float, default=8)
    ap.add_argument("--size", default="1920x1080")
    ap.add_argument("--fps", type=int, default=60)
    ap.add_argument("--beat", type=float, help="beats per minute of the music; cuts land on half beats")
    ap.add_argument("--focus", default="", help='path of the thing to keep in view, "x,y x,y ..." in 0..1')
    ap.add_argument("--over-steps", type=float, default=0, help="show the inner clip at this many pictures a second (10 gives a timelapse feel)")
    ap.add_argument("--most", type=int, default=3, help="most windows at once")
    ap.add_argument("--end", choices=["open", "over"], default="over", help="over: the windows take the whole frame in the last second")
    ap.add_argument("--seed", type=int, default=4)
    a = ap.parse_args()
    width, height = (int(v) for v in a.size.lower().split("x"))
    if width % 2 or height % 2 or a.seconds <= 1.5:
        ap.error("size must be even and the film longer than 1.5 seconds")
    path = [tuple(float(v) for v in p.split(",")) for p in a.focus.split()]
    base, over, rng = Shot(a.base, (width, height)), Shot(a.over, (width, height)), np.random.default_rng(a.seed)
    cuts, rects, step = cut_times(a.seconds, a.fps, a.beat), [], 0
    xs, ys = np.round(np.linspace(0, width, GRID[0] + 1)).astype(int), np.round(np.linspace(0, height, GRID[1] + 1)).astype(int)
    pipe = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{width}x{height}", "-r", str(a.fps), "-i", "-", "-threads", "2", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", a.out], stdin=subprocess.PIPE)
    frames = round(a.seconds * a.fps)
    for n in range(frames):
        t = n / a.fps
        focus = focus_at(path, t / a.seconds)
        while step < len(cuts) and cuts[step] <= t + 1e-6:
            rects, step = next_layout(rng, rects, focus, a.most), step + 1
        mask = cells(rects)
        left = a.seconds - 0.35 - t
        if a.end == "over" and left < 0.9:
            mask = closing(mask, np.ceil(np.clip(1 - left / 0.9, 0, 1) * 9) / 9, focus)
        shown = np.repeat(np.repeat(mask, np.diff(ys), 0), np.diff(xs), 1)
        inner = np.floor(t * a.over_steps) / a.over_steps if a.over_steps else t
        pipe.stdin.write(np.where(shown[..., None], over.at(inner), base.at(t)).astype(np.uint8).tobytes())
    pipe.stdin.close()
    if pipe.wait():
        sys.exit("ffmpeg failed")
    print(f"{a.out}: {frames} frames, {step} cuts")


if __name__ == "__main__":
    main()
