"""Technical drawing traced from the user's own picture, with the user's labels."""
import cv2
import numpy as np
from core import fx, seg, smooth, out_expo, text_layer, color, mix, font
from trace import picture_lines, cum, part, ink

SS = 2  # drawn at twice the size, then averaged down
def parse_labels(labels):
    """'Lens; Shutter@0.7,0.3' to [(text, (x, y) or None)]; x and y are shares of the subject's box."""
    out = []
    for s in (labels if isinstance(labels, list) else labels.split(";")):
        s = s.strip()
        if not s: continue
        name, _, at = s.partition("@"); out.append((name.strip(), tuple(float(v) for v in at.split(",")) if at else None))
    return out

def plan(c, M, t, detail, labels, width, height, title, u):
    img, _ = c.media.read(t); m = c.cut.matte(c.media, t); outer, inner = picture_lines(img, m, detail); go = lambda p: p @ M[:, :2].T + M[:, 2]
    lines = [(go(p), 2.6 * u, 0) for p in outer]; allp = np.concatenate([l[0] for l in lines]) if lines else np.float32([[c.W * .3, c.H * .3], [c.W * .7, c.H * .7]])
    x0, y0 = allp.min(0); x1, y1 = allp.max(0); cx = (x0 + x1) / 2
    inn = sorted(((go(p), 1.25 * u, 1) for p in inner), key=lambda l: l[0][:, 0].min() + .4 * l[0][:, 1].min()); lines += inn
    pens = []; ni = max(1, len(inn)); j = 0
    for p, w, kind in lines:  # outline first, then the inside sweeps across with many pens at once
        a, b = (0, .5) if kind == 0 else (.18 + .5 * j / ni, .42 + .52 * j / ni); j += kind; pens.append((p, cum(p), w, a, b))
    # labels: two columns, each sorted by height so no two leaders cross
    pts = parse_labels(labels); box = np.float32([x1 - x0, y1 - y0]); g = (np.clip(img, 0, 1) * 255).astype(np.uint8); g = cv2.cvtColor(g, cv2.COLOR_BGR2GRAY)
    mk = cv2.erode((m > .6).astype(np.uint8), np.ones((9, 9), np.uint8)); f = cv2.goodFeaturesToTrack(g, 60, .02, max(g.shape) * .05, mask=mk) if any(a is None for _, a in pts) else None
    free = [tuple(q) for q in go(f[:, 0])] if f is not None else []; left, right = [], []
    for i, (s, at) in enumerate(pts):
        if at is not None: q = (x0 + at[0] * box[0], y0 + at[1] * box[1]); side = left if at[0] < .5 else right
        else:
            side = left if len(left) <= len(right) else right; want = (cx + (-1 if side is left else 1) * box[0] * .3, y0 + box[1] * ((len(side) + .5) / max(1, (len(pts) + 1) // 2)))
            if free: q = min(free, key=lambda z: np.hypot(z[0] - want[0], z[1] - want[1])); free.remove(q)
            else: q = want
        side.append((s, q))
    tags = []; fs = 24 * u
    for side, sg in ((left, -1), (right, 1)):
        side.sort(key=lambda z: z[1][1]); n = len(side)
        if not n: continue
        lx = (x0 - 150 * u) if sg < 0 else (x1 + 150 * u); lx = max(lx, 330 * u) if sg < 0 else min(lx, c.W - 330 * u); gap = max(44 * u, min(96 * u, box[1] / n)); mid = np.mean([z[1][1] for z in side]); mid = np.clip(mid, 130 * u + gap * n / 2, c.H - 130 * u - gap * n / 2)
        for i, (s, q) in enumerate(side):
            y = mid + (i - (n - 1) / 2) * gap; tags.append((np.float32([q, [lx - sg * 46 * u, y], [lx, y]]), (lx + sg * 10 * u, y + fs * .34), s, "rs" if sg < 0 else "ls"))
    dims = []
    if width: y = y0 - 46 * u; dims.append((np.float32([[x0, y], [x1, y]]), [np.float32([[x, y - 14 * u], [x, y0 - 10 * u]]) for x in (x0, x1)], ((x0 + x1) / 2, y - 12 * u, width, "ms", 0)))
    if height:  # its number keeps clear of the leaders that cross it
        x = x0 - 46 * u; cross = [np.interp(x, [p[1][0], p[0][0]], [p[1][1], p[0][1]]) if p[1][0] < x else p[1][1] for p, *_ in tags if p[2][0] < x]; ty = max((y0 + (y1 - y0) * k for k in (.5, .35, .65, .2, .8)), key=lambda v: min([abs(v - q) for q in cross] + [70 * u]))
        dims.append((np.float32([[x, y1], [x, y0]]), [np.float32([[x - 14 * u, y], [x0 - 10 * u, y]]) for y in (y0, y1)], (x - 12 * u, ty, height, "ms", 90)))
    return dict(pens=pens, tags=tags, dims=dims, fs=fs, title=title)

def arrow(cv, tip, frm, u, k):
    d = np.subtract(tip, frm); d = d / max(1e-6, np.hypot(*d)); n = np.float32([-d[1], d[0]]); tip = np.float32(tip)
    cv2.fillPoly(cv, [np.round(np.float32([tip, tip - d * 13 * u + n * 3.6 * u, tip - d * 13 * u - n * 3.6 * u]) * k * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)

def paper(c, ink_hex, paper_hex, grid):
    H, W, u = c.H, c.W, c.u; base = np.ones((H, W, 3), np.float32) * color(paper_hex); y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    if grid:
        step = 36 * u; lin = lambda v, s: np.clip(1 - np.abs((v + s / 2) % s - s / 2) / max(.6, .7 * u), 0, 1); g = np.maximum(lin(x - W / 2, step), lin(y - H / 2, step)) * .055 + np.maximum(lin(x - W / 2, step * 5), lin(y - H / 2, step * 5)) * .06; base = mix(base, color(ink_hex), g)
    return base * (1 - .05 * np.clip(((x / W - .5) ** 2 + (y / H - .5) ** 2) * 2, 0, 1))[..., None]

@fx("drawing", "a picture of one object on a plain backdrop; labels are yours", "Explaining a product; cuts hard into `pop` of the same object", flips=True)
def drawing(c, t, labels="", width="", height="", title="", scale="", draw=.5, detail=.5, size=.56, ink_color="#141416", paper_color="#f6f5f1", grid=True):
    """draw = seconds the lines take to draw themselves; 0 shows it finished at once, as the reel does."""
    W, H, u = c.W, c.H, c.u; M = c.place(size, size * .62); pl = c.once("plan", lambda: plan(c, M, 0, detail, labels, width, height, title, u)); base = c.once("paper", lambda: paper(c, ink_color, paper_color, grid))
    k = 9.0 if draw <= 0 else t / draw; done = k >= 1.6
    if done and "done" in c.memo: return c.memo["done"].copy()
    cv = np.zeros((H * SS, W * SS), np.uint8)
    for p, L, w, a, b in pl["pens"]: ink(cv, part(p, L, smooth(seg(k, a, b))), w, SS)
    words = []; n = max(1, len(pl["tags"]))
    for i, (path, at, s, anc) in enumerate(pl["tags"]):
        q = out_expo(seg(k, .55 + .45 * i / n, 1.05 + .45 * i / n))
        if q <= 0: continue
        ink(cv, part(path, cum(path), q), 1.3 * u, SS); arrow(cv, path[0], path[1], u, SS); shown = s[:int(np.ceil(len(s) * seg(q, .55, 1)))]
        if shown: words.append((at[0], at[1], shown, pl["fs"], anc) if anc == "ls" else (at[0] - font(pl["fs"]).getlength(s), at[1], shown, pl["fs"], "ls"))
    turned = np.zeros((H, W), np.float32)
    for line, ticks, (x, y, s, anc, rot) in pl["dims"]:
        q = out_expo(seg(k, .4, .95))
        if q <= 0: continue
        mid = line.mean(0); l2 = mid + (line - mid) * q; ink(cv, l2, 1.2 * u, SS); [ink(cv, z, 1.0 * u, SS) for z in ticks]; arrow(cv, l2[0], l2[1], u, SS); arrow(cv, l2[1], l2[0], u, SS)
        if q > .6: tl = text_layer(W, H, [(x, y, s, pl["fs"], anc)]); turned = np.maximum(turned, cv2.warpAffine(tl, cv2.getRotationMatrix2D((x, y), rot, 1), (W, H)) if rot else tl)
    if title: words.append((W / 2, 78 * u, title[:int(np.ceil(len(title) * seg(k, 0, .7)))], 30 * u, "ms", 520, 74))
    if scale and k > .5: words.append((W - 60 * u, H - 84 * u, scale, 24 * u, "rs", 560, 76)); [cv2.rectangle(cv, tuple(int(v * SS) for v in (W - (60 + 34 * i) * u, H - 70 * u)), tuple(int(v * SS) for v in (W - (60 + 34 * (i - 1)) * u if i else W - 60 * u, H - 62 * u)), 255, -1 if i % 2 else 1) for i in range(1, 6)]
    m = cv2.resize(cv, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    if words: m = np.maximum(m, text_layer(W, H, words))
    out = mix(base, color(ink_color), np.maximum(m, turned))
    if done: c.memo["done"] = out.copy()
    return out
