"""Shared parts: reading any picture or clip, placing it, easing, grain, fixed captions, writing the mp4."""
import inspect, math, os, subprocess
from collections import OrderedDict
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
STILLS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}
CLIPS = {".mp4", ".mov", ".m4v", ".webm", ".mkv", ".avi", ".gif"}
REF_FPS = 30.0  # every "frame" in this skill is 1/30 s, the reel's own clock, whatever the output rate

clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
def smooth(x): x = clamp(x); return x * x * (3 - 2 * x)
def seg(t, a, b): return clamp((t - a) / max(1e-6, b - a))
def out_expo(x): return 1.0 if x >= 1 else 1 - 2 ** (-10 * max(0.0, x))
def lerp(a, b, k): return a + (b - a) * k
def rng(*key): return np.random.default_rng([abs(int(k)) for k in key])
def blur(img, s): return cv2.GaussianBlur(img, (0, 0), s) if s > .2 else img
def soft(img, s):
    """A wide blur, done small: same look, a fraction of the time."""
    k = max(1, int(s / 4)); h, w = img.shape[:2]
    if k == 1: return blur(img, s)
    small = cv2.resize(img, (max(2, w // k), max(2, h // k)), interpolation=cv2.INTER_AREA)
    return cv2.resize(blur(small, s / k), (w, h), interpolation=cv2.INTER_CUBIC)
def gray(img): return cv2.cvtColor(np.asarray(img, np.float32) if img.dtype == np.float64 else img, cv2.COLOR_BGR2GRAY) if img.ndim == 3 else img
def rgb3(m): return cv2.merge([m, m, m]) if m.ndim == 2 else m
def color(c):
    """'#rrggbb' to a BGR triple in 0..1."""
    c = c.lstrip("#"); return np.array([int(c[i:i + 2], 16) / 255 for i in (4, 2, 0)], np.float32)
def mix(a, b, m): m = m[..., None] if m.ndim == 2 else m; return a + (b - a) * m
def screen(a, b): return 1 - (1 - np.clip(a, 0, 1)) * (1 - np.clip(b, 0, 1))
def levels(g, lo=2, hi=98):
    a, b = np.percentile(g[::4, ::4], [lo, hi]); return np.clip((g - a) / max(1e-3, b - a), 0, 1)
def fractal(h, w, seed, cells=6, octaves=4, stretch=1.0):
    """Cloudy noise in 0..1. stretch > 1 makes it long along x."""
    r = rng(seed, 77); acc = np.zeros((h, w), np.float32); amp = 1; tot = 0
    for o in range(octaves):
        n = cells * 2 ** o; g = r.random((max(2, int(n * h / w) + 2), max(2, int(n / stretch) + 2)), np.float32)
        acc += amp * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC); tot += amp; amp *= .5
    return np.clip(acc / tot, 0, 1)

class Media:
    """A picture or a clip. read(t) gives (BGR 0..1, alpha or None) at its own size; clips run back and forth, so they never jump."""
    def __init__(self, path, start=0.0, speed=1.0):
        self.path, self.start, self.speed, self.cache = str(path), start, speed, OrderedDict()
        ext = os.path.splitext(self.path)[1].lower()
        if not os.path.isfile(self.path): raise SystemExit(f"no such file: {self.path}")
        if ext not in STILLS | CLIPS: raise SystemExit(f"not a picture or clip I know: {self.path}")
        self.clip = ext in CLIPS; self.cap = None; self.pos = -1
        if self.clip:
            self.cap = cv2.VideoCapture(self.path); self.fps = self.cap.get(cv2.CAP_PROP_FPS) or 30
            self.n = max(1, int(self.cap.get(cv2.CAP_PROP_FRAME_COUNT)))
    def index(self, t):
        if not self.clip: return 0
        i = int(round((self.start + t * self.speed) * self.fps)); p = max(1, 2 * self.n - 2); i %= p
        return i if i < self.n else p - i
    def read(self, t=0.0):
        i = self.index(t)
        if i in self.cache: self.cache.move_to_end(i); return self.cache[i]
        if self.clip:
            if i != self.pos + 1: self.cap.set(cv2.CAP_PROP_POS_FRAMES, i)
            ok, raw = self.cap.read(); self.pos = i
            if not ok:  # some files report a few frames too many
                if not self.cache: raise SystemExit(f"can't decode {self.path}")
                return next(reversed(self.cache.values()))
        else:
            raw = cv2.imread(self.path, cv2.IMREAD_UNCHANGED)
            if raw is None: raise SystemExit(f"can't read {self.path}")
            if raw.dtype == np.uint16: raw = (raw / 257).astype(np.uint8)
            if raw.ndim == 2: raw = cv2.cvtColor(raw, cv2.COLOR_GRAY2BGR)
        k = 2200 / max(raw.shape[:2])
        if k < 1: raw = cv2.resize(raw, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        a = raw[..., 3].astype(np.float32) / 255 if raw.shape[2] == 4 else None
        if a is not None and a.min() > .98: a = None
        self.cache[i] = (raw[..., :3].astype(np.float32) / 255, a)
        while len(self.cache) > 6: self.cache.popitem(last=False)
        return self.cache[i]

class Shot:
    """What an effect gets: the source, the frame size, the clock and a place to keep things between frames."""
    def __init__(self, media, W, H, dur, fps, cut=None, more=(), seed=1):
        self.media, self.W, self.H, self.dur, self.fps = media, W, H, dur, fps
        self.cut, self.more, self.seed, self.memo, self.img = cut, list(more), seed, {}, None
        self.u = H / 1080  # one design pixel
    def once(self, key, make):
        if key not in self.memo: self.memo[key] = make()
        return self.memo[key]
    def cover(self, zoom=1.0): 
        """Matrix that fills the frame with the source, centred."""
        h, w = self.media.read(0)[0].shape[:2]; s = max(self.W / w, self.H / h) * zoom
        return np.float32([[s, 0, self.W / 2 - s * w / 2], [0, s, self.H / 2 - s * h / 2]])
    def place(self, height=.62, width=.62, cx=.5, cy=.5, media=None):
        """Matrix that puts the SUBJECT in a fixed box: this is what makes a cut match on shape. Measured once, so it never jitters."""
        m = media or self.media
        def make():
            a = self.cut.matte(m, 0); ys, xs = np.where(a > .5)
            if len(xs) < 50: h, w = a.shape; x0, y0, x1, y1 = 0, 0, w, h
            else: x0, x1 = np.percentile(xs, [.2, 99.8]); y0, y1 = np.percentile(ys, [.2, 99.8])
            s = min(self.H * height / max(8, y1 - y0), self.W * width / max(8, x1 - x0))
            return np.float32([[s, 0, self.W * cx - s * (x0 + x1) / 2], [0, s, self.H * cy - s * (y0 + y1) / 2]])
        return self.once(("place", m.path, height, width, cx, cy), make)
    def warp(self, img, M, border=0, flags=None):
        shrink = M[0, 0] < .6
        if shrink:  # area-average first, or fine detail sparkles
            k = M[0, 0] * 1.4; h, w = img.shape[:2]; img = cv2.resize(img, (max(2, int(w * k)), max(2, int(h * k))), interpolation=cv2.INTER_AREA)
            M = M.copy(); M[:, :2] = M[:, :2] / k
        return cv2.warpAffine(img, M, (self.W, self.H), flags=flags or cv2.INTER_LINEAR, borderMode=[cv2.BORDER_CONSTANT, cv2.BORDER_REPLICATE, cv2.BORDER_REFLECT_101][border])
    def picture(self, t, M=None, border=1):
        """The source in the frame. A finished look from an earlier step in the chain wins."""
        if self.img is not None: return self.img
        return np.clip(self.warp(self.media.read(t)[0], self.cover() if M is None else M, border), 0, 1)
    def matte(self, t, M=None, media=None):
        return np.clip(self.warp(self.cut.matte(media or self.media, t), self.cover() if M is None else M, 0), 0, 1)

def zoom_about(M, k, cx, cy):
    Z = np.float32([[k, 0, cx * (1 - k)], [0, k, cy * (1 - k)]]); return Z[:, :2] @ M + np.hstack([np.zeros((2, 2), np.float32), Z[:, 2:]])

EFFECTS = OrderedDict()
def fx(name, needs, when, flips=False):
    """Registers an effect. Keyword arguments of the function become its command-line options."""
    def deco(fn):
        opts = {k: p.default for k, p in inspect.signature(fn).parameters.items() if p.default is not inspect._empty}
        EFFECTS[name] = dict(fn=fn, needs=needs, when=when, opts=opts, flips=flips); return fn
    return deco

_fonts = {}
def font(px, weight=500, width=78):
    key = (round(px), weight, width)
    if key not in _fonts:
        f = ImageFont.truetype(os.path.join(HERE, "fonts", "archivo-latin-wdth-normal.woff2"), max(6, round(px))); f.set_variation_by_axes([weight, width]); _fonts[key] = f
    return _fonts[key]
def text_layer(W, H, items):
    """items: (x, y, text, px, anchor[, weight, width]). Returns coverage 0..1."""
    im = Image.new("L", (W, H), 0); d = ImageDraw.Draw(im)
    for x, y, s, px, anc, *r in items: d.text((x, y), s, 255, font(px, *(r or (500, 78))), anchor=anc)
    return np.asarray(im, np.float32) / 255

class Captions:
    """Four tiny fixed texts that never move while everything behind them does. Each turns black or white against what is under it."""
    def __init__(self, W, H, tl="", tr="", bc="", note=""):
        u = H / 1080; px = 15 * u; self.parts = []; self.tone = []
        for x, y, s, anc, k in ((24 * u, 34 * u, tl, "ls", 1), (W - 24 * u, 34 * u, tr, "rs", 1), (W / 2, H - 44 * u, bc, "ms", .8), (W / 2, H - 74 * u, note, "ms", .95)):
            if not s: continue
            m = text_layer(W, H, [(x, y + i * px * 1.15, line, px * k, anc, 560, 92) for i, line in enumerate(s.split("|"))])
            ys, xs = np.where(m > .02); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            self.parts.append((slice(y0, y1), slice(x0, x1), m[y0:y1, x0:x1])); self.tone.append(None)
    def draw(self, img):
        for i, (ys, xs, m) in enumerate(self.parts):
            under = float(gray(img[ys, xs]).mean()); want = 0. if under > (.45 if self.tone[i] == 0 else .55) else .95
            self.tone[i] = want; img[ys, xs] = mix(img[ys, xs], np.full(3, want, np.float32), m * .92)
        return img

def grain(img, f, amount=.028, seed=3):
    """Film grain: slightly soft, strongest in the mid tones, new 24 times a second."""
    if amount <= 0: return img
    h, w = img.shape[:2]; r = rng(seed, f); base = _grain_sheet(h, w, seed); dy, dx = r.integers(0, 256, 2)
    g = base[dy:dy + h, dx:dx + w]; k = gray(img); return img + (g * amount * (.35 + 2.4 * k * (1 - k)))[..., None]
_sheets = {}
def _grain_sheet(h, w, seed):
    if (h, w, seed) not in _sheets:
        n = rng(seed, 5).standard_normal((h + 256, w + 256)).astype(np.float32); n = blur(n, .75 * h / 1080 + .1); _sheets[(h, w, seed)] = n / n.std()
    return _sheets[(h, w, seed)]

class Writer:
    def __init__(self, path, W, H, fps, audio=None, dur=None, crf=16):
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True); self.path = path
        cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-"]
        if audio: cmd += ["-i", audio, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-t", f"{dur:.3f}"]
        cmd += ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", str(crf), "-preset", "medium", "-threads", "2",
                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart", path]
        self.p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    def add(self, img): self.p.stdin.write(to8(img).tobytes())
    def close(self):
        self.p.stdin.close()
        if self.p.wait(): raise SystemExit(f"ffmpeg could not write {self.path}")
def to8(img): return (np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)
