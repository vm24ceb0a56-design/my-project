"""Turns a picture into pen lines: edges, joined into long strokes, smoothed so no curve has a sharp turn."""
import cv2
import numpy as np

STEPS = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
def walk(mask):
    """One-pixel-wide mask to a list of (x, y) strokes. Goes straight on at crossings."""
    todo = {(int(x), int(y)) for y, x in zip(*np.where(mask))}; near = lambda p, s: [(p[0] + dx, p[1] + dy) for dx, dy in STEPS if (p[0] + dx, p[1] + dy) in s]
    ends = [p for p in todo if len(near(p, todo)) == 1]; full = set(todo); out = []
    def run(p):
        path = [p]; todo.discard(p)
        while True:
            nx = near(path[-1], todo)
            if not nx: break
            if len(path) > 4: d = np.subtract(path[-1], path[-5]); nx.sort(key=lambda q: -(d[0] * (q[0] - path[-1][0]) + d[1] * (q[1] - path[-1][1])))
            for q in nx[1:]:
                if len(near(q, full)) <= 2 and max(abs(q[0] - nx[0][0]), abs(q[1] - nx[0][1])) <= 1: todo.discard(q)  # corner pixel beside the path
            path.append(nx[0]); todo.discard(nx[0])
        return path
    for p in sorted(ends):
        if p in todo: out.append(run(p))
    while todo:
        p = min(todo); a = run(p); b = run(near(p, todo)[0]) if near(p, todo) else []; out.append(b[::-1] + a)
    return [np.float32(s) for s in out]

def smooth_line(p, s=2.2):
    n = len(p)
    if n < 6: return p
    closed = np.hypot(*(p[0] - p[-1])) < 3 and n > 20; r = int(3 * s) + 1; k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    q = np.concatenate([p[-r:], p, p[:r]]) if closed else np.concatenate([2 * p[0] - p[min(r, n - 1):0:-1], p, 2 * p[-1] - p[-2:-min(r, n - 1) - 2:-1]])
    pad = r if closed else min(r, n - 1); v = np.stack([np.convolve(q[:, i], k, "same") for i in (0, 1)], 1)[pad:pad + n].astype(np.float32)
    return np.concatenate([v, v[:1]]) if closed else v

def picture_lines(img, matte, detail=.5, size=1000):
    """Returns (outline strokes, inner strokes) in the picture's own pixels."""
    h, w = img.shape[:2]; ys, xs = np.where(matte > .5)
    if len(xs) < 50: return [], []
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; k = size / max(x1 - x0, y1 - y0); pad = 6
    crop = cv2.copyMakeBorder((img[y0:y1, x0:x1] * 255).astype(np.uint8), pad, pad, pad, pad, cv2.BORDER_REPLICATE); m = cv2.copyMakeBorder(matte[y0:y1, x0:x1], pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=0)
    crop = cv2.resize(crop, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC); m = cv2.resize(m, crop.shape[1::-1], interpolation=cv2.INTER_LINEAR)
    back = lambda s: (s / k) + np.float32([x0 - pad, y0 - pad])
    solid = (cv2.GaussianBlur(m, (0, 0), 2) > .5).astype(np.uint8); cs, _ = cv2.findContours(solid, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    outline = [back(smooth_line(np.concatenate([c[:, 0], c[:1, 0]]).astype(np.float32), 3)) for c in cs if len(c) > 60]
    for _ in range(3): crop = cv2.bilateralFilter(crop, 7, 34, 5)  # flattens texture, keeps edges
    lab = cv2.cvtColor(crop, cv2.COLOR_BGR2LAB); clahe = cv2.createCLAHE(2.0, (6, 6)); g = clahe.apply(lab[..., 0]); hi = 190 - 150 * detail
    e = cv2.Canny(g, hi * .4, hi, L2gradient=True) | cv2.Canny(lab[..., 1], hi * .35, hi * .8) | cv2.Canny(lab[..., 2], hi * .35, hi * .8)
    e[cv2.erode(solid, np.ones((9, 9), np.uint8)) == 0] = 0
    from skimage.morphology import skeletonize
    e = skeletonize(cv2.dilate(e, np.ones((2, 2), np.uint8)) > 0)
    inner = [s for s in walk(e) if len(s) > 14 + 26 * (1 - detail)]
    return outline, [back(smooth_line(s)) for s in inner]

def text_strokes(text, font, tall=300):
    """A word as single pen strokes: the centre line of each letter. Returns [(strokes, x offset)], in units of the cap height."""
    from PIL import Image, ImageDraw
    from skimage.morphology import skeletonize
    out, x = [], 0.0; cap = font.getbbox("E")[3] - font.getbbox("E")[1]
    for ch in text:
        adv = font.getlength(ch)
        if ch != " ":
            im = Image.new("L", (int(adv + 80), int(cap * 2.2)), 0); ImageDraw.Draw(im).text((40, cap * 1.5), ch, 255, font=font, anchor="ls"); sk = skeletonize(np.asarray(im) > 127)
            for s in sorted([s for s in walk(sk) if len(s) > cap * .07], key=lambda s: (s[0][0] > cap * .3, s[0][1])):
                s = smooth_line(s, cap * .035); out.append((s - np.float32([40, cap * 1.5])) / cap + np.float32([x / cap, 0]))
        x += adv * 1.12
    return out, x / cap

def cum(p): return np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
def part(p, L, k):
    """The first share k of a stroke, cut at an exact point so growth is smooth."""
    if k >= 1: return p
    d = L[-1] * k; i = int(np.searchsorted(L, d)); 
    if i < 1: return p[:0]
    f = (d - L[i - 1]) / max(1e-6, L[i] - L[i - 1]); return np.concatenate([p[:i], (p[i - 1] + (p[i] - p[i - 1]) * f)[None]])
def ink(canvas, p, width, k=1):
    """Antialiased stroke on a grey uint8 canvas that is k times the frame size."""
    if len(p) > 1: cv2.polylines(canvas, [np.round((p * k + (k - 1) / 2) * 16).astype(np.int32)], False, 255, max(1, int(round(width * k))), cv2.LINE_AA, 4)
