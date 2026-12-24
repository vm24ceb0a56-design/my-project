"""Keeps the edit under three flashes in any second, in every part of the picture.
A flash is a pair of opposite jumps of 10% of full brightness where the darker side is below 80% (the WCAG 2.3.1 definition)."""
from collections import deque
import cv2
import numpy as np

CELLS = [(0, 0, 9, 9)] + [(x, y, 4.5, 4.5) for y in (0, 4.5) for x in (0, 4.5)] + [(x, y, 3, 3) for y in (0, 3, 6) for x in (0, 3, 6)]
def cell_light(img8):
    s = cv2.resize(img8, (90, 54), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; y = (s ** 2.2) @ np.float32([.0722, .7152, .2126])
    return np.array([y[int(b * 6):int((b + h) * 6), int(a * 10):int((a + w) * 10)].mean() for a, b, w, h in CELLS])

class Guard:
    """step(img8, now) counts; allowed(...) says whether a frame may be shown. A rise needs room for the fall that must follow it."""
    def __init__(self, limit=3.0): self.cap = int(limit * 2); self.lo = self.hi = None; self.dir = np.zeros(len(CELLS), int); self.log = [deque() for _ in CELLS]; self.held = 0
    def ceiling(self, now):
        """Highest light each part may show right now."""
        c = np.full(len(CELLS), 9.0)
        if self.lo is None: return c
        for i, q in enumerate(self.log):
            while q and q[0] <= now - 1.02: q.popleft()
            if len(q) > self.cap - 2 and self.dir[i] <= 0: c[i] = self.lo[i] + .094
        return c
    def step(self, img8, now):
        y = cell_light(img8)
        if self.lo is None: self.lo, self.hi = y.copy(), y.copy(); return
        for i, v in enumerate(y):
            if self.dir[i] >= 0:
                self.hi[i] = max(self.hi[i], v)
                if self.dir[i] == 0: self.lo[i] = min(self.lo[i], v)
                if self.hi[i] - v >= .1 and v < .8: self.log[i].append(now); self.dir[i] = -1; self.lo[i] = v; continue
            if self.dir[i] <= 0:
                self.lo[i] = min(self.lo[i], v)
                if v - self.lo[i] >= .1 and self.lo[i] < .8: self.log[i].append(now); self.dir[i] = 1; self.hi[i] = v
    def fits(self, img8, now): return bool((cell_light(img8) <= self.ceiling(now)).all())
    def tame(self, img, now):
        """Last resort: turn the light down, only where needed, until the frame fits."""
        out = img
        for _ in range(5):
            y = cell_light((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)); c = self.ceiling(now)
            if (y <= c + 1e-4).all(): break
            k = np.minimum(1, (c * .97 / np.maximum(y, 1e-4))) ** (1 / 2.2); g = np.minimum.reduce([np.full((3, 3), k[0]), np.kron(k[1:5].reshape(2, 2), np.ones((2, 2)))[np.ix_([0, 1, 3], [0, 1, 3])], k[5:].reshape(3, 3)])
            g[1, :] = np.minimum(g[1, :], np.minimum(k[1:5].reshape(2, 2).min(0)[[0, 0, 1]], 1)); g[:, 1] = np.minimum(g[:, 1], k[1:5].reshape(2, 2).min(1)[[0, 0, 1]])
            g = cv2.GaussianBlur(cv2.resize(np.float32(np.pad(g, 1, mode="edge")), (img.shape[1], img.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), img.shape[0] / 30) if out is img else np.full(img.shape[:2], float(k.min()), np.float32)
            out = out * np.minimum(g, 1)[..., None]; self.held += 1
        return out

def report(path, fps=None):
    """Counts changes in a finished file. Returns (worst changes in any second, time, cell)."""
    cap = cv2.VideoCapture(path); fps = fps or cap.get(cv2.CAP_PROP_FPS); g = Guard(); n = 0; worst = (0, 0., 0); logs = [[] for _ in CELLS]; red = []
    while True:
        ok, f = cap.read()
        if not ok: break
        before = [len(q) for q in g.log]; g.step(f, n / fps)
        for i, q in enumerate(g.log):
            if len(q) > before[i]: logs[i].append(n / fps)
        s = cv2.resize(f, (90, 54), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; red.append(float((s[..., 2] / (s.sum(2) + 1e-3) >= .8).mean() * (s[..., 2] > .35).mean())); n += 1
    for i, l in enumerate(logs):
        for a in l: k = sum(1 for b in l if a <= b < a + 1); worst = max(worst, (k, a, i))
    r = np.array(red) > .12; flips = [i / fps for i in range(1, n) if r[i] != r[i - 1]]; rw = max([sum(1 for b in flips if a <= b < a + 1) for a in flips] or [0])
    return dict(frames=n, fps=fps, flashes=worst[0] / 2, at=round(worst[1], 2), part="whole picture" if worst[2] == 0 else "quarter" if worst[2] < 5 else "ninth", red_flashes=rw / 2)
