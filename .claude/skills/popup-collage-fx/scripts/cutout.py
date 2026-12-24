"""Finds the subject. Order: the file's own transparency, then a small local model (U2-Netp, 4.6 MB, Apache-2.0, on onnxruntime),
then OpenCV GrabCut. Why this order: GrabCut needs no download but only separates by colour, so it fails when subject and backdrop
share a tone; U2-Netp knows what an object looks like, runs on the CPU in about 0.1 s and never sends the picture anywhere."""
import hashlib, os, urllib.request
from collections import OrderedDict
import cv2
import numpy as np
from core import blur, gray

MODELS = {  # name: (address, sha256, input size, mean, std)
    "u2netp": ("https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx", "309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8", 320, (.485, .456, .406), (.229, .224, .225)),
    "isnet": ("https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx", "60920e99c45464f2ba57bee2ad08c919a52bbf852739e96947fbb4358c0d964a", 1024, (.5, .5, .5), (1., 1., 1.)),
}
CACHE = os.path.expanduser(os.environ.get("POPFX_MODELS", "~/.cache/popfx"))

def model_file(name):
    url, sha, *_ = MODELS[name]; path = os.path.join(CACHE, name + ".onnx")
    if not os.path.isfile(path):
        os.makedirs(CACHE, exist_ok=True); print(f"cut-out: fetching the {name} model once, to {path}")
        with urllib.request.urlopen(url, timeout=60) as r: data = r.read()
        if hashlib.sha256(data).hexdigest() != sha: raise RuntimeError("the model file is not the expected one")
        with open(path + ".part", "wb") as f: f.write(data)
        os.replace(path + ".part", path)
    return path

class Cutter:
    def __init__(self, method="auto", keep_shadow=False):
        self.method, self.keep_shadow, self.net, self.cache = method, keep_shadow, None, OrderedDict()
        if method in ("auto", *MODELS):
            name = "u2netp" if method == "auto" else method
            try:
                import onnxruntime as ort
                o = ort.SessionOptions(); o.intra_op_num_threads = 2; self.spec = MODELS[name]; self.net = ort.InferenceSession(model_file(name), o, providers=["CPUExecutionProvider"])
            except Exception as e:
                if method != "auto": raise SystemExit(f"cut-out: {name} is not usable here ({e}). Try: pip install onnxruntime, or --cutout grabcut")
                print(f"cut-out: no local model ({type(e).__name__}); using GrabCut, which needs a backdrop of a different colour")

    def matte(self, media, t=0.0):
        key = (media.path, media.index(t))
        if key in self.cache: self.cache.move_to_end(key); return self.cache[key]
        img, alpha = media.read(t)
        if alpha is not None: m = alpha
        elif self.method == "none": m = np.ones(img.shape[:2], np.float32)
        else:
            m = self.refine(img, self.ask(img) if self.net else self.grab(img)); m = self.tidy(m if self.keep_shadow else self.unshadow(img, m))
            last = self.cache.get((media.path, key[1] - 1))
            if media.clip and last is not None: m = .7 * m + .3 * last  # a little memory stops the edge from boiling
        self.cache[key] = m
        while len(self.cache) > 40: self.cache.popitem(last=False)
        return m

    def ask(self, img):
        _, _, n, mean, std = self.spec; h, w = img.shape[:2]; x = cv2.cvtColor(cv2.resize(img, (n, n), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)
        x = (x / max(1e-3, x.max()) - np.float32(mean)) / np.float32(std)
        y = self.net.run(None, {self.net.get_inputs()[0].name: x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]
        y = (y - y.min()) / max(1e-6, y.max() - y.min()); return cv2.resize(y, (w, h), interpolation=cv2.INTER_CUBIC)

    def grab(self, img):
        h, w = img.shape[:2]; k = 420 / max(h, w); small = (cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) * 255).astype(np.uint8); sh, sw = small.shape[:2]
        lab = cv2.cvtColor(small, cv2.COLOR_BGR2LAB).astype(np.float32); rim = np.concatenate([lab[:6].reshape(-1, 3), lab[:, :6].reshape(-1, 3), lab[:, -6:].reshape(-1, 3)])
        d = np.linalg.norm(lab - np.median(rim, 0), axis=2); far = d > max(14, np.percentile(np.linalg.norm(rim - np.median(rim, 0), axis=1), 92) * 1.3)
        g = np.full((sh, sw), cv2.GC_PR_BGD, np.uint8); g[far] = cv2.GC_PR_FGD; b = max(2, sw // 80); g[:b] = g[:, :b] = g[:, -b:] = cv2.GC_BGD
        try: cv2.grabCut(small, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
        except cv2.error: pass
        m = np.isin(g, (1, 3)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); n, lb, st, _ = cv2.connectedComponentsWithStats(m)
        if n > 1: keep = [i for i in range(1, n) if st[i, 4] > .15 * st[1:, 4].max()]; m = np.isin(lb, keep).astype(np.uint8)
        return cv2.resize(m.astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)

    @staticmethod
    def tidy(m):
        """Clears faint haze and crumbs that are not part of the subject."""
        m = np.clip((m - .32) / .5, 0, 1); n, lb, st, _ = cv2.connectedComponentsWithStats((m > .1).astype(np.uint8))
        if n > 2: small = [i for i in range(1, n) if st[i, 4] < .02 * st[1:, 4].max()]; m = np.where(np.isin(lb, small), 0, m).astype(np.float32)
        return m

    @staticmethod
    def unshadow(img, m):
        """Takes the subject's cast shadow off the matte. Works on plain backdrops: a shadow is the backdrop's own colour, only darker."""
        h, w = m.shape; k = min(1, 900 / max(h, w)); im = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); a = cv2.resize(m, im.shape[1::-1], interpolation=cv2.INTER_AREA); free = a < .05
        if free.mean() < .08: return m
        y, x = np.mgrid[-1:1:im.shape[0] * 1j, -1:1:im.shape[1] * 1j]; A = np.stack([np.ones_like(x), x, y, x * x, y * y], -1); g = gray(im); ok = free & (g >= np.percentile(g[free], 35)); P = np.linalg.lstsq(A[ok][::7], im[ok][::7], rcond=None)[0]; bg = np.clip(A @ P, .02, 1)
        if np.abs(im[ok] - bg[ok]).mean() > .02 or gray(np.float32(bg)).mean() < .2: return m  # a real scene, or too dark to tell
        r = blur(im, .8) / bg; v = r.mean(2); same = np.ptp(r, 2) < .05; cand = same & (v > .3) & (v < .96) & (cv2.dilate(free.astype(np.uint8), np.ones((25, 25))) > 0)
        if cand.sum() < 60: return m
        hist, e = np.histogram(v[cand & (a > .2)], 60, (.3, .96)); s = e[hist.argmax()] + .0055; flat = (same & (np.abs(v - s) < .028) & (a > .2)).astype(np.uint8); flat = cv2.morphologyEx(flat, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n, lb, st, _ = cv2.connectedComponentsWithStats(flat, connectivity=4)
        open_ = cv2.dilate((free | (same & (v > s + .02) & (v < .985) & (a < .6))).astype(np.uint8), np.ones((5, 5), np.uint8)); sh = np.zeros_like(flat); total = (a > .5).sum(); main = 0
        for i in range(1, n):  # a real shadow is one flat tone and lies open to the backdrop along a good part of its edge
            x0, y0, bw, bh, area = st[i]
            if area < .0004 * total: continue
            sl = np.s_[max(0, y0 - 3):y0 + bh + 3, max(0, x0 - 3):x0 + bw + 3]; one = (lb[sl] == i).astype(np.uint8); ring = cv2.dilate(one, np.ones((5, 5), np.uint8)) - one
            if (ring * open_[sl]).sum() > .20 * ring.sum() and v[sl][one > 0].std() < .014: sh[sl] |= one; main = max(main, area if v[sl][one > 0].std() < .010 else 0)
        if main < .016 * total: return m  # only scattered patches of one tone: that is shading on the subject, not a shadow
        near = cv2.dilate(sh, np.ones((15, 15), np.uint8)) > 0; sh = sh | (near & same & (v > s - .03) & (v < .965)).astype(np.uint8)
        if ((a > .5) & (sh == 0)).sum() < .35 * total: return m  # that would eat the subject itself
        keep = 1 - blur(sh.astype(np.float32), .7); keep = np.clip(cv2.resize(keep, (w, h), interpolation=cv2.INTER_LINEAR) * 1.6 - .3, 0, 1); return m * keep

    @staticmethod
    def refine(img, m):
        """Guided filter: pulls the coarse edge onto the real edge in the picture."""
        g = gray(img); r = max(4, max(g.shape) // 160); box = lambda x: cv2.blur(x, (2 * r + 1, 2 * r + 1)); m = np.clip(m, 0, 1).astype(np.float32)
        mg, mm = box(g), box(m); a = (box(g * m) - mg * mm) / (box(g * g) - mg * mg + 2e-3); b = mm - a * mg
        q = box(a) * g + box(b); band = np.clip(blur((np.abs(m - .5) < .45).astype(np.float32), r), 0, 1); q = m + (q - m) * band
        return np.clip((q - .25) / .5, 0, 1).astype(np.float32)
