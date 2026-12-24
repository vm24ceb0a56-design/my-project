"""Looks: one picture or clip in, one strong graphic treatment out."""
import cv2
import numpy as np
from core import fx, seg, smooth, out_expo, lerp, rng, blur, soft, gray, rgb3, color, mix, levels, fractal, zoom_about, Media, REF_FPS

PALETTES = {  # loops: the last colour runs back into the first, so the heat can scroll for ever
    "iron": ["#3a1c22", "#c8101e", "#ef2f1c", "#ff8a10", "#ffd400", "#fff34a", "#fffef0", "#c9ced6", "#6a727d", "#34383f"],
    "fire": ["#050203", "#3a0604", "#a81c04", "#f06010", "#ffb838", "#fff0a8", "#ffb838", "#f06010", "#a81c04", "#3a0604"],
    "ice": ["#02023a", "#0a14d8", "#1484ff", "#22f0ee", "#f2ffff", "#8a98a8", "#101418", "#02021c"],
    "acid": ["#1414e0", "#22c8f0", "#6cf060", "#f0f040", "#f08020", "#f02818", "#c01488", "#5a14c8"],
}
def palette_lut(name):
    cs = np.array([color(x) for x in (PALETTES[name] if name in PALETTES else name.split(","))]); n = len(cs); x = np.arange(1024) / 1024 * n; i = x.astype(int); f = (x - i)[:, None]
    return (cs[i % n] * (1 - f) + cs[(i + 1) % n] * f).astype(np.float32)
def paint(v, lut): return lut[(np.floor(v * 1024).astype(np.int32)) % 1024]

def head_circle(m):
    """Middle and radius of the biggest round part near the top of the subject: a person's head, or simply its body."""
    ys, xs = np.where(m > .5)
    if len(ys) < 50: h, w = m.shape; return w / 2, h / 2, h / 4
    y0, y1 = ys.min(), ys.max(); top = (m > .5).astype(np.uint8); top[int(y0 + .5 * (y1 - y0)):] = 0; d = cv2.distanceTransform(cv2.copyMakeBorder(top, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5)[1:-1, 1:-1]; _, r, _, p = cv2.minMaxLoc(d); return p[0], p[1], r

def folds(n, seed):
    """Brain-like folds: noise pushed apart at one scale until it forms a maze."""
    x = rng(seed, 9).standard_normal((n, n)).astype(np.float32); s = n / 46
    for _ in range(26): x = blur(x, s) - blur(x, s * 1.7); x = np.tanh(x / (x.std() + 1e-6) * 1.6)
    return x
def anatomy(c, m, seed):
    """Brain, spine and nerves, generated to fit the silhouette. Returns light 0..1 in the frame."""
    H, W = m.shape; cx, cy, r = head_circle(m); n = 420; f = folds(n, seed); yy, xx = np.mgrid[-1:1:n * 1j, -1:1:n * 1j].astype(np.float32)
    lobe = np.maximum(1 - (xx / .92) ** 2 - ((yy + .1) / .74) ** 2, 1.1 * (1 - ((xx - .42) / .34) ** 2 - ((yy - .58) / .24) ** 2)); inside = np.clip(lobe * 9, 0, 1); dome = np.sqrt(np.clip(lobe, 0, 1))
    line = np.exp(-(f / .5) ** 2); rim = np.exp(-(lobe / .11) ** 2); b = inside * (.16 + .75 * line * (1.25 - .75 * dome) + .5 * rim); k = r * 1.86 / n; out = np.zeros((H, W), np.float32)
    out = np.maximum(out, cv2.warpAffine(b, np.float32([[k, 0, cx - k * n / 2 + r * .02], [0, k, cy - k * n / 2 - r * .16]]), (W, H)))
    d = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5); bones = np.zeros((H, W), np.uint8); r0 = rng(seed, 21); y = cy + r * .6; x = cx + r * .1; end = np.where(m > .5)[0].max(); step = max(3., r * .115); i = 0
    while y < min(end, cy + r * 4):  # vertebrae follow the middle of the body
        row = np.where(m[int(min(y, H - 1))] > .5)[0]
        if len(row) < 4: break
        x = lerp(x, row.mean(), .1); w = r * (.13 + .006 * i); cv2.ellipse(bones, (int(x * 16), int(y * 16)), (int(w * 16), int(step * 5)), 8, 0, 360, 255, max(1, int(r / 70)), cv2.LINE_AA, 4); y += step; i += 1
        for s in (-1, 1):  # nerves leave between them and wander, staying inside
            p = np.array([x + s * w, y]); a = (0 if s > 0 else np.pi) + r0.normal(0, .3) + s * .5; pts = [p.copy()]
            for _ in range(int(20 + 26 * r0.random())):
                a += r0.normal(0, .16); p = p + np.array([np.cos(a), np.sin(a)]) * r * .055; q = p.astype(int)
                if not (0 <= q[0] < W and 0 <= q[1] < H) or d[q[1], q[0]] < r * .04: break
                pts.append(p.copy())
            cv2.polylines(bones, [np.int32(np.array(pts) * 16)], False, int(90 + 90 * r0.random()), max(1, int(r / 150)), cv2.LINE_AA, 4)
    return np.clip(out + bones.astype(np.float32) / 255 * .85, 0, 1) * blur(m, 1)

@fx("xray", "a person or object, best from the side", "The brain or insides of an idea; the hero look of the reel")
def xray(c, t, tint="#e00812", inside="brain", back="disc", size=.86, cx=.5, disc=.40, show=.16):
    """inside: brain | detail (the picture's own edges) | none | a picture file with transparency. back: disc | halo."""
    W, H, u = c.W, c.H, c.u; big = size > .8; M = c.place(size, .62, cx, .5 + (.06 + (size - .74) / 2 if big else 0)); M = zoom_about(M, 1 + .02 * t, W * cx, H * .5)
    m = c.matte(t, M); col = color(tint); y, x = np.mgrid[0:H, 0:W].astype(np.float32); flick = 1 + .05 * np.sin(t * 23) * np.sin(t * 7.1)
    if back == "disc":
        d = np.hypot(x - W * cx, y - H * .5) / (H * disc); light = 1 / (1 + np.exp((d - 1) * 26)) * (.86 - .2 * d ** 3) + .16 * np.exp(-np.clip(d - .9, 0, 9) * 3.4); out = col * (light * flick)[..., None]
    else:
        near, far = soft(m, 34 * u), soft(m, 120 * u); light = np.clip(near * 1.5 + far * .75, 0, 2) * (.55 + .45 * np.clip(1.4 - np.abs(x / W - cx + .12) * 2.2, 0, 1)); out = (1 - np.exp(-np.float32(col)[None, None] * (light ** 1.5 * 2.1 * flick)[..., None])); out = out + (light ** 5 * .28)[..., None]
    src = c.warp(c.media.read(t)[0], M, 1); g = levels(gray(src)); edge = np.clip(np.abs(blur(g, 1.2 * u) - blur(g, 5 * u)) * 7, 0, 1) * m
    if inside == "brain": lit = c.once("anatomy", lambda: anatomy(c, c.matte(0, c.place(size, .62, cx, .5 + (.06 + (size - .74) / 2 if big else 0))), c.seed)) if not c.media.clip else anatomy_follow(c, m, t)
    elif inside == "detail": lit = np.clip(edge * 1.2 + (1 - np.clip(cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5) / (26 * u), 0, 1)) * m * .4, 0, 1)
    elif inside == "none": lit = np.zeros_like(m)
    else: im, a = c.once("inside", lambda: Media(inside)).read(0); hx, hy, r = head_circle(m); k = 2.1 * r / max(im.shape[:2]); lit = c.warp(gray(im) * (1 if a is None else a), np.float32([[k, 0, hx - k * im.shape[1] / 2], [0, k, hy - k * im.shape[0] / 2]])) * m
    body = (g * show + edge * show * 1.6) * m; warm = np.clip(col * .75 + .42, 0, 1); glow = soft(lit, 7 * u) * .7 + soft(lit, 28 * u) * .55
    out = out * (1 - m * .985)[..., None] + body[..., None] * np.clip(col + .12, 0, 1); pulse = .9 + .16 * np.sin(t * 9 - y / H * 9)
    return np.clip(out + (lit * pulse)[..., None] * warm + glow[..., None] * col, 0, 1)
def anatomy_follow(c, m, t):
    """In a clip the insides are generated once, then ride on the head."""
    a, h0 = c.once("anatomy", lambda: (anatomy(c, m, c.seed), head_circle(m))); h = head_circle(m); last = c.memo.get("head", h); h = tuple(lerp(p, q, .5) for p, q in zip(last, h)); c.memo["head"] = h; k = h[2] / h0[2]
    return cv2.warpAffine(a, np.float32([[k, 0, h[0] - k * h0[0]], [0, k, h[1] - k * h0[1]]]), (c.W, c.H)) * m

def heat(c, t):
    """Fake depth: thick parts and parts low in the frame read as hot and near."""
    m = c.matte(t); d = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5); d = soft(np.sqrt(d / (np.percentile(d, 99.7) + 1e-3)).clip(0, 1), 10 * c.u); y = np.linspace(0, 1, c.H, dtype=np.float32)[:, None]; g = blur(levels(gray(c.picture(t))), 5 * c.u)
    return m, .34 * d + .34 * y + .22 * g, .55 + .16 * y + .05 * blur(g, 30 * c.u)
@fx("thermal", "any clear subject; chained after another look it colours that", "Heat, hands, energy; colours scroll while the shape stays put")
def thermal(c, t, palette="iron", speed=.75, phase=.52, contrast=1.0, mode="auto"):
    """speed = trips through the palette per second (reel: one every 24 frames, 1.25; kept lower so the picture does not strobe)."""
    lut = c.once(("lut", palette), lambda: palette_lut(palette))
    if c.img is not None or mode == "picture": return paint(.95 * contrast * levels(blur(gray(c.picture(t)), 1.2 * c.u), 1, 99.6) + phase + speed * t, lut)
    m, body, bg = heat(c, t); out = mix(paint(bg + phase + speed * t * .5, lut), paint(body * contrast + phase + speed * t, lut), m); rim = np.clip(blur(m, 5 * c.u) - m, 0, 1); return np.clip(out + (rim * .7)[..., None], 0, 1)

def marks(c, m, seed, u):
    """Stitches, tape, eye rings and construction lines, placed on the head and body the cut-out found."""
    H, W = m.shape; cv = np.zeros((H, W), np.uint8); wh = np.zeros((H, W), np.uint8); cx, cy, r = head_circle(m); q = rng(seed, 31); P = lambda x, y: (int((cx + x * r) * 16), int((cy + y * r) * 16)); th = lambda k: max(1, int(k * u))
    x = -.18 + .1 * q.random(); y = -.75
    while y < 1.9: cv2.line(cv, P(x - .06, y), P(x + .06, y + .015), 255, th(5), cv2.LINE_AA, 4); y += .115
    cv2.line(cv, P(x, -.95), P(x + .03, 1.95), 255, th(2), cv2.LINE_AA, 4)
    for sx in (-.02, .58):
        for j in range(3): cv2.ellipse(cv, P(sx + q.normal(0, .015), .24 + q.normal(0, .015)), (int(r * (.25 + .02 * j) * 16), int(r * (.125 + .015 * j) * 16)), q.normal(-4, 5), 0, 360, 255, th(3 if j else 5), cv2.LINE_AA, 4)
    for j in range(8): a = j / 7; X, Y = lerp(.0, .8, a), .92 + .07 * np.sin(a * 3); cv2.line(cv, P(X - .035, Y), P(X + .035, Y + .01), 255, th(15), cv2.LINE_AA, 4); cv2.line(cv, P(X - .03, Y + .2), P(X + .03, Y + .2), 255, th(11), cv2.LINE_AA, 4)
    cv2.line(cv, P(-.05, -.72), P(.32, -.7), 255, th(17), cv2.LINE_AA, 4); cv2.line(cv, P(.55, -.72), P(.62, -.32), 255, th(12), cv2.LINE_AA, 4)
    for _ in range(7): a = q.uniform(-1.4, 1.4, 4); a = (a[0], a[1], a[0], a[3]) if q.random() < .5 else (a[0], a[1], a[2], a[1]); cv2.line(wh, P(*a[:2]), P(*a[2:]), 255, th(1.4), cv2.LINE_AA, 4)
    for _ in range(3): cv2.ellipse(wh, P(*q.uniform(-.7, .7, 2)), (int(r * q.uniform(.2, .7) * 16), int(r * q.uniform(.2, .6) * 16)), 360 * q.random(), 0, q.uniform(150, 330), 255, th(1.2), cv2.LINE_AA, 4)
    return cv.astype(np.float32) / 255, wh.astype(np.float32) / 255
@fx("collage", "a face or figure with light and shade; any size", "Attitude: black and white cut paper with tape, stitches and sliding strips", flips=True)
def collage(c, t, ground="#121114", paper="#f6f4f1", ink_color="#0c0b0d", mid="", marks_on=True, strips=.05, size=.98, cx=.5, step=2):
    """strips = how far slices slide (share of the width). step = frames per redraw. mid = a third colour between ink and paper."""
    W, H, u = c.W, c.H, c.u; pose = int(t * REF_FPS / step + 1e-4); M = c.place(size, .8, cx, .5 + max(0, size - .9) / 2 + .02); m = c.matte(t, M); g = levels(gray(c.warp(c.media.read(t)[0], M, 1)))
    inside = m > .5; ref = g[inside] if inside.sum() > 99 else g; loc = g - .55 * soft(g, 60 * u) + .1 * (fractal(H, W, c.seed, 60, 3) - .5); a, b = np.percentile(loc[inside], [24, 46]) if inside.sum() > 99 else (.2, .4)
    edge = m + (c.once("tear", lambda: fractal(H, W, c.seed + 1, 34, 4)) - .5) * .8 * (np.abs(blur(m, 7 * u) - .5) < .46); cutm = np.clip((blur(edge, 1.1 * u) - .42) * 6, 0, 1)
    tone = np.clip((loc - a) / .05, 0, 1); base = mix(np.ones((H, W, 3), np.float32) * color(ink_color), color(paper), tone)
    if mid: base = mix(base, color(mid), np.clip((loc - a) / .04, 0, 1) * np.clip((b - loc) / .05, 0, 1))
    if marks_on:
        k, w = c.once("marks", lambda: marks(c, c.matte(0, M), c.seed, u)); j = rng(c.seed, pose, 4).normal(0, 1.3 * u, 2); J = np.float32([[1, 0, j[0]], [0, 1, j[1]]]); k, w = cv2.warpAffine(k, J, (W, H)), cv2.warpAffine(w, J, (W, H)); base = mix(base, 1 - np.round(rgb3(blur(gray(base), 5 * u))), k * m); wire = np.clip(w, 0, 1)
    out = mix(np.ones((H, W, 3), np.float32) * color(ground), base, cutm)
    if marks_on: out = mix(out, 1 - np.round(rgb3(gray(out))), wire * .75)
    sp = c.once("spots", lambda: splatter(c, c.matte(0, M))); out = mix(out, color(paper), sp * (1 - cutm))
    if strips > 0:
        r = rng(c.seed, pose, 8); shown = out.copy()
        for _ in range(3): y0 = int(H * r.uniform(.12, .8)); h = int(H * r.uniform(.02, .1)); dx = int(W * strips * r.normal(0, 1)); shown[y0:y0 + h] = np.roll(out[y0:y0 + h], dx, 1)
        out = shown
    return out
def splatter(c, m):
    r = rng(c.seed, 41); cv = np.zeros(m.shape, np.uint8); ys, xs = np.where(np.abs(blur(m, 3) - .5) < .2)
    if len(xs): 
        for _ in range(70): i = r.integers(len(xs)); d = r.exponential(38, 2) * c.u * r.choice([-1, 1], 2); cv2.circle(cv, (int((xs[i] + d[0]) * 16), int((ys[i] + d[1]) * 16)), int(max(.6, r.exponential(2.0)) * c.u * 16), 255, -1, cv2.LINE_AA, 4)
    return cv.astype(np.float32) / 255

@fx("slats", "a simple bright shape: a head, a bottle, a logo", "A person behind reeded glass, drawn only with vertical spindles", flips=True)
def slats(c, t, pitch=26, ink_color="#f7f7f5", ground="#050506", size=.9, sway=.35):
    W, H, u = c.W, c.H, c.u; M = c.place(size, .7, .5, .5 + max(0, size - .84) / 2); m = c.matte(t, M); g = levels(gray(c.warp(c.media.read(t)[0], M, 1))); v = cv2.GaussianBlur(m * (.35 + .75 * g), (0, 0), sigmaX=6 * u, sigmaY=16 * u); P = pitch * u; x = np.arange(W, dtype=np.float32) - W / 2 + P * sway * t; col = np.floor(x / P); mid = (col + .5) * P - P * sway * t + W / 2
    s = v[:, np.clip(np.round(mid).astype(int), 0, W - 1)]; s = np.where((mid < 0) | (mid >= W), 0, s); off = np.abs((x / P) % 1 - .5) * 2; k = np.clip((s * 1.02 - off[None]) * P / 2.4, 0, 1) * (s > .02); return mix(np.ones((H, W, 3), np.float32) * color(ground), color(ink_color), np.float32(k))

@fx("duotone", "any picture, best a wide shot with empty space", "A calm breath: two colours, light slowly going down")
def duotone(c, t, dark="#01012e", light="#29d8ff", mid="#0a10c8", fade=.55):
    """fade = how much light is gone by the end of the shot (reel: 37 frames, all the way down)."""
    g = levels(gray(c.picture(t)), .5, 99.5)[..., None]; a, b, d = color(dark), color(mid), color(light); out = np.where(g < .5, a + (b - a) * g * 2, b + (d - b) * (g * 2 - 1)); return np.float32(out) * (1 - fade * smooth(t / c.dur))

@fx("filmframe", "any clip; water, sky, hands", "A quiet insert inside a rounded film window", flips=True)
def filmframe(c, t, tint="#1238ff", size=.84, weave=1.0, plain=False):
    W, H, u = c.W, c.H, c.u; img = c.picture(t)
    if not plain: g = levels(gray(img), .5, 99.7)[..., None]; k = color(tint); img = np.clip(k * g * 1.25 + np.clip(g - .72, 0, 1) * 2.0, 0, 1)
    f = int(t * 24); j = rng(c.seed, f).normal(0, 1.2 * u * weave, 2); h, w = H * size, min(W * .94, H * size * 1.52); x, y = np.abs(np.arange(W, dtype=np.float32) - W / 2 - j[0])[None], np.abs(np.arange(H, dtype=np.float32) - H / 2 - j[1])[:, None]; r = 34 * u
    d = np.hypot(np.maximum(x - w / 2 + r, 0), np.maximum(y - h / 2 + r, 0)) - r; win = np.clip(.5 - d / (3 * u), 0, 1); halo = np.exp(-np.maximum(d, 0) / (26 * u)) * .10
    return np.clip(img * win[..., None] * (1 + .03 * np.sin(f * 2.1)) + halo[..., None] * soft(img, 40 * u), 0, 1)

@fx("crt", "a dark picture with one clear subject", "Surveillance, radar, old screen")
def crt(c, t, tint="#46f08a", lines=4, curve=.09):
    W, H, u = c.W, c.H, c.u; mx, my, edge = c.once("crt", lambda: bulge(W, H, curve)); g = levels(gray(c.picture(t)), 1, 99.5); f = int(t * REF_FPS); g = cv2.remap(np.float32(g), mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    y = np.arange(H, dtype=np.float32)[:, None]; scan = .62 + .38 * np.cos(y / (lines * u) * np.pi * 2) ** 2; roll = 1 + .22 * np.exp(-(((y / H - t * .9) % 1.0) / .12) ** 2); open_ = smooth(t * REF_FPS / 4); v = (g * .9 + .05 + soft(g, 16 * u) * .35) * scan * roll * edge * (.55 + .45 * open_); v = v + rng(c.seed, f).normal(0, .025, (H, 1)).astype(np.float32) * edge; return np.clip(np.clip(v, 0, 1.4)[..., None] * color(tint) + (np.clip(v - .8, 0, 1) * .8)[..., None], 0, 1)
def bulge(W, H, k):
    y, x = np.mgrid[-1:1:H * 1j, -1:1:W * 1j].astype(np.float32); r2 = x * x + y * y; s = (1 + k * r2) / (1 + k * .6); mx, my = x * s, y * s; e = np.clip((1 - np.abs(mx)) * 30, 0, 1) * np.clip((1 - np.abs(my)) * 18, 0, 1); return np.float32((mx + 1) * W / 2), np.float32((my + 1) * H / 2), np.float32(e)

@fx("invert", "anything", "A one or two frame hit; add it after another look", flips=True)
def invert(c, t): return 1 - c.picture(t)
@fx("plain", "anything", "Your clip as it is, with a slow push so it never stands still")
def plain(c, t, push=.03, exposure=1.0): return np.clip(c.picture(t, zoom_about(c.cover(), 1 + push * t, c.W / 2, c.H / 2)) * exposure, 0, 1)
