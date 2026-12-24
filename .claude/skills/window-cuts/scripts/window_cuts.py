#!/usr/bin/env python3
"""Cut hard-edged windows from one shot into another, on a beat: day / night, before / after, sketch / product.

python3 window_cuts.py base.mp4 over.mp4 out.mp4 [--seconds 8] [--size 1920x1080] [--focus "0.2,0.3 0.3,0.1"] [--end over]
Both inputs can be clips or pictures, filmed or framed the same way so that they line up. Transparent pictures sit on white.
"""
import argparse
import os
import subprocess
import sys

import cv2
import numpy as np

MAX_CHANGE = 0.18  # share of the frame that may switch in one step; under a quarter keeps it from counting as a flash
GRID = (24, 14)  # windows snap to this many columns and rows
CLOSE_STEPS, CLOSE_SECONDS, HOLD_SECONDS = 9, 0.9, 0.35  # the ending: steps, how long they take, how long the full frame holds


def read_picture(path):
    """A picture as 8-bit colour, transparency laid on white; None if it is not a picture."""
    raw = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if raw is None or raw.ndim < 3 or raw.shape[2] < 4:
        return None if raw is None else cv2.imread(path)  # the plain read also turns phone photos upright
    raw = raw.astype(np.float32) / np.iinfo(raw.dtype).max
    return ((raw[..., :3] * raw[..., 3:] + 1 - raw[..., 3:]) * 255).round().astype(np.uint8)


def frame_times(path):
    """When each frame is shown: phone and screen recordings do not have an even frame rate."""
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "packet=pts_time,flags", "-of", "csv=p=0", path], capture_output=True, text=True, check=False).stdout
    rows = [line.split(",") for line in out.splitlines()]
    times = np.sort([float(r[0]) for r in rows if len(r) > 1 and r[0] not in ("", "N/A") and "D" not in r[1]])
    return times - times[0] if len(times) else times


class Shot:
    """A picture or clip, cover-fitted to the frame, read by time. A clip that ends holds its last frame."""

    def __init__(self, path, size):
        self.size, self.still, self.index, self.frame = size, None, -1, None
        picture = read_picture(path)
        if picture is not None:
            self.still = self.fit(picture)
            return
        self.clip = cv2.VideoCapture(path)
        self.fps = self.clip.get(cv2.CAP_PROP_FPS)
        if not self.clip.isOpened() or not self.fps:
            raise SystemExit(f"cannot read {path}")
        self.times = frame_times(path)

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
        wanted = np.searchsorted(self.times, seconds + 1e-4, "right") - 1 if len(self.times) else int(seconds * self.fps + 1e-6)
        while self.index < wanted:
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


def holds(rect, points):
    return all(rect[0] <= x * GRID[0] <= rect[2] and rect[1] <= y * GRID[1] <= rect[3] for x, y in points)


def around(points):
    """The smallest window that holds these points."""
    x, y = [p[0] * GRID[0] for p in points], [p[1] * GRID[1] for p in points]
    x0, y0 = (int(np.clip(np.floor(min(v)) - 1, 0, g - 3)) for v, g in ((x, GRID[0]), (y, GRID[1])))
    return (x0, y0, max(x0 + 3, min(GRID[0], int(np.ceil(max(x))) + 1)), max(y0 + 3, min(GRID[1], int(np.ceil(max(y))) + 1)))


def next_layout(rng, rects, points, most):
    """Change something every step, never too much of the frame at once. points: where the subject is until the next step."""
    focus = points[0] if points else None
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
            if not holds(new[0], points):
                new[0] = window_near(rng, focus)
            if not holds(new[0], points):
                continue
        change = (cells(new) != before).mean()
        if 0 < change <= MAX_CHANGE:
            return new
    if focus is None or (rects and holds(rects[0], points)):
        return rects
    small = around(points)  # no free change fits: reach the subject in the way that switches least
    options = [[small, *rects[1:]]]
    if rects:
        old = rects[0]
        options.append([(min(old[0], small[0]), min(old[1], small[1]), max(old[2], small[2]), max(old[3], small[3])), *rects[1:]])
    return min(options, key=lambda o: (cells(o) != before).sum())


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


def closing(mask, steps_left, focus):
    """Open the cells nearest the focus: an even share each step, so the last step completes the frame without a jump."""
    fx, fy = focus or (0.5, 0.5)
    y, x = np.mgrid[0 : GRID[1], 0 : GRID[0]]
    far = np.maximum(abs((x + 0.5) / GRID[0] - fx), abs((y + 0.5) / GRID[1] - fy))
    order = np.argsort(np.where(mask, np.inf, far), axis=None, kind="stable")[: int(np.ceil((~mask).sum() / steps_left))]
    out = mask.copy()
    out.flat[order] = True
    return out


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
    if os.path.realpath(a.out) in (os.path.realpath(a.base), os.path.realpath(a.over)):
        ap.error("the output would overwrite an input")
    path = [tuple(float(v) for v in p.split(",")) for p in a.focus.split()]
    base, over, rng = Shot(a.base, (width, height)), Shot(a.over, (width, height)), np.random.default_rng(a.seed)
    cuts, rects, step = cut_times(a.seconds, a.fps, a.beat), [], 0
    mask, closed, close_at = cells(rects), 0, a.seconds - HOLD_SECONDS - CLOSE_SECONDS
    xs, ys = np.round(np.linspace(0, width, GRID[0] + 1)).astype(int), np.round(np.linspace(0, height, GRID[1] + 1)).astype(int)
    pipe = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{width}x{height}", "-r", str(a.fps), "-i", "-", "-threads", "2", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", a.out], stdin=subprocess.PIPE)
    frames = round(a.seconds * a.fps)
    for n in range(frames):
        t = n / a.fps
        focus = focus_at(path, t / a.seconds)
        if a.end == "over" and t >= close_at:
            if closed < CLOSE_STEPS and t >= close_at + closed * CLOSE_SECONDS / CLOSE_STEPS - 1e-6:
                mask, closed = closing(mask, CLOSE_STEPS - closed, focus), closed + 1
        elif step < len(cuts) and cuts[step] <= t + 1e-6:
            step += 1
            until = cuts[step] if step < len(cuts) else a.seconds
            points = [focus_at(path, min(1, v / a.seconds)) for v in np.linspace(t, until, 5)] if path else []
            rects = next_layout(rng, rects, points, a.most)
            mask = cells(rects)
        shown = np.repeat(np.repeat(mask, np.diff(ys), 0), np.diff(xs), 1)
        inner = np.floor(t * a.over_steps) / a.over_steps if a.over_steps else t
        pipe.stdin.write(np.where(shown[..., None], over.at(inner), base.at(t)).astype(np.uint8).tobytes())
    pipe.stdin.close()
    if pipe.wait():
        sys.exit("ffmpeg failed")
    print(f"{a.out}: {frames} frames, {step} cuts")


if __name__ == "__main__":
    main()
