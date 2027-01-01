"""Things that pop up: one object dead centre, rows of cut-outs, close-up patches, tiles, ghosts, and the closing shot."""
import cv2
import numpy as np
from looks import head_circle
from core import fx, seg, smooth, out_expo, lerp, rng, blur, soft, gray, rgb3, color, mix, levels, fractal, text_layer, zoom_about, REF_FPS

def settle(f, over=.07):
    """Arrives whole on its first frame, a little too big, and is home about five frames later without a hard stop."""
    return 1 + over * np.exp(-f / 1.7) * np.cos(f * .55)
def backdrop(c, kind, seed):
    W, H, u = c.W, c.H, c.u; y, x = np.mgrid[0:H, 0:W].astype(np.float32); lit = 1.12 - .75 * np.hypot((x / W - .42) * 1.1, (y / H - .4))
    base, tex = {"cloth": ("#94102a", .16), "paper": ("#cfd3cb", .05), "white": ("#f1f0ec", .03), "dark": ("#15171c", .10)}.get(kind, (kind, .08)); n = fractal(H, W, seed, 4, 2, .5); wob = (n - .5) * 260 * u; fold = (np.sin((x + wob) / (150 * u)) ** 3 * .8 + (fractal(H, W, seed + 1, 7, 3, .3) - .5)) if kind == "cloth" else (n - .5) * .5
    weave = (rng(seed, 2).random((H, W), np.float32) - .5) * .06; return np.clip(color(base) * (lit * (1 + np.clip(fold, -1, 1) * tex + weave))[..., None], 0, 1)

@fx("pop", "one object on a plain backdrop, or a cut-out PNG", "THE pop-up: object after object, dead centre, all in the same box", flips=True)
def pop(c, t, back="cloth", size=.42, width=.44, copies=1, every=2, axis="y", over=.07, turn=1.2, shadow=.6):
    """size and width are the box every subject is fitted into: keep them the same across shots and the cuts match on shape.
    copies > 1 stamps more of it along the axis, one every `every` frames."""
    W, H, u = c.W, c.H, c.u; f = t * REF_FPS; bg = c.once("bg", lambda: backdrop(c, back, 7)).copy(); M0 = c.place(size, width); n = 1 + min(copies - 1, int(f // max(1, every))) if copies > 1 else 1; box = subject_span(c, M0); gap = (box[1] if axis == "y" else box[0]) * 1.22
    src = c.media.read(t)[0]; order = sorted(range(copies), key=lambda i: abs(i - (copies - 1) / 2)); order = [i - (copies - 1) / 2 for i in order] if copies % 2 else [0] + [k for i in range(1, copies) for k in (-i, i)]
    for j, o in enumerate(order[:n]):
        born = f - j * every; k = settle(born, over) * (1 + .012 * t); off = np.float32([0, o * gap] if axis == "y" else [o * gap, 0]); M = zoom_about(M0, k, W / 2, H / 2); a = np.deg2rad(turn * (t + .02)); R = np.float32([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]]); C = np.float32([W / 2, H / 2]); M = np.hstack([R @ M[:, :2], (R @ (M[:, 2] - C) + C + off)[:, None]]).astype(np.float32)
        m = c.matte(t, M); drop = cv2.warpAffine(m, np.float32([[1, 0, 26 * u], [0, 1, 20 * u]]), (W, H)); bg = bg * (1 - shadow * np.clip(soft(drop, 22 * u) * .8 + blur(cv2.warpAffine(m, np.float32([[1, 0, 7 * u], [0, 1, 6 * u]]), (W, H)), 5 * u) * .4, 0, 1))[..., None]; bg = mix(bg, c.warp(src, M, 1), m)
    return bg
def subject_span(c, M):
    def make(): m = c.matte(0, M); ys, xs = np.where(m > .5); return (np.ptp(xs) + 1, np.ptp(ys) + 1) if len(xs) else (c.H * .4, c.H * .4)
    return c.once("span", make)

def treat(img, m, kind, seed):
    g = levels(gray(img)); 
    if kind == 0: return rgb3(np.float32(g > np.percentile(g[m > .5], 30) if (m > .5).any() else g))
    if kind == 1: return np.ones_like(img) * .97
    e = np.clip(np.abs(g - blur(g, 3)) * 9, 0, 1); return rgb3(np.clip(.12 + e + .45 * np.clip(blur(1 - m, 5) * 2, 0, 1), 0, 1))
@fx("parade", "several cut-outs (--more a.png b.jpg ...); the main source becomes the torn backdrop", "A crowd that fills the frame one pop at a time, heads down along the top")
def parade(c, t, every=1, count=9, height=.36, burn="#f0280f", burn_at=.62):
    """every = frames between pops (reel: 1). burn = colour the whites turn to for the last part."""
    W, H, u = c.W, c.H, c.u; f = int(t * REF_FPS + 1e-4); people = c.more or [c.media]
    def ground():
        g = levels(gray(c.picture(0))); tone = np.float32(g - .5 * soft(g, 50 * u) > .22) * (.55 + .45 * fractal(H, W, 4, 90, 2)); y, x = np.mgrid[0:H, 0:W]; n = fractal(H, W, 11, 9, 4); left = np.clip(((.25 + .1 * (n - .5)) - x / W) * 60, 0, 1) * np.clip((.66 + .2 * (n - .5) - y / H) * 40, 0, 1); right = np.clip((x / W - (.72 + .1 * (n - .5))) * 60, 0, 1) * np.clip((.68 + .3 * (n - .5) - y / H) * 40, 0, 1); return np.float32(tone * np.maximum(left, right * .8))
    out = rgb3(c.once("ground", ground)).copy()
    def sprite(i, kind):
        md = people[i % len(people)]; img, _ = md.read(0); m = c.cut.matte(md, 0); ys, xs = np.where(m > .5); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; h = int(H * height); k = min(h / (y1 - y0), W / count * 1.5 / (x1 - x0)); sz = (max(2, int((x1 - x0) * k)), max(2, int((y1 - y0) * k))); a, b = cv2.resize(img[y0:y1, x0:x1], sz, interpolation=cv2.INTER_AREA), cv2.resize(m[y0:y1, x0:x1], sz, interpolation=cv2.INTER_AREA); return treat(a, b, kind, i), b
    for j in range(count * 2):
        born = f - j * every / 1.0
        if born < 0: break
        row, i = j % 2, j // 2; s, a = c.once(("sprite", j % 6, j % 3), lambda: sprite(j % 6, j % 3))
        if row: s, a = s[::-1, ::-1], a[::-1, ::-1]
        k = settle(born, .10); hh, ww = s.shape[:2]; x = W * (i + .5) / count if not row else W * (1 - (i + .5) / count); y = H - hh / 2 + 12 * u if not row else hh / 2 - 12 * u; M = np.float32([[k, 0, x - k * ww / 2], [0, k, y - k * hh / 2]]); X0, X1 = max(0, int(x - ww * .6)), min(W, int(x + ww * .6) + 1); Y0, Y1 = (int(H - hh * 1.15), H) if not row else (0, int(hh * 1.15)); M[:, 2] -= (X0, Y0); sz = (X1 - X0, Y1 - Y0); out[Y0:Y1, X0:X1] = mix(out[Y0:Y1, X0:X1], cv2.warpAffine(s, M, sz), cv2.warpAffine(a, M, sz))
    if burn and t > c.dur * burn_at: g = gray(out)[..., None]; hot = color(burn); out = np.where(g < .5, hot * g * 2, hot + (color("#ffd23a") - hot) * (g * 2 - 1) * (gray(out) < .9)[..., None])
    return np.float32(out)

@fx("patches", "a person or scene with real detail", "Close-ups stuck onto the dark wide shot, one after another", flips=True)
def patches(c, t, count=5, every=2, zoom=2.4, dim=.3):
    """Each patch lands white for one frame, then the picture shows in it, exactly as in the reel."""
    W, H, u = c.W, c.H, c.u; f = t * REF_FPS; img = c.picture(t, zoom_about(c.cover(), 1 + .02 * t, W / 2, H / 2)); g = gray(img); y, x = np.mgrid[0:H, 0:W].astype(np.float32); out = rgb3(levels(g) * dim * np.clip(1.25 - 1.3 * np.hypot((x / W - .5) * 1.2, y / H - .5), .1, 1))
    def spots():
        m = c.matte(0); r = rng(c.seed, 61); hx, hy, hr = head_circle(m); g0 = gray(c.picture(0)); busy = soft(np.abs(g0 - soft(g0, 8 * u)), 16 * u) * (blur(m, 9 * u) > .8); q = []
        for ox, oy in [(-.38, .3), (.42, .34), (.05, .95), (.0, -.55), (.75, .75), (-.7, .8), (.1, 1.6)][:count]:  # eyes, mouth, crown, sides: each slides to the busiest spot nearby
            y, x = np.mgrid[0:H, 0:W]; d = np.hypot(x - hx - ox * hr, y - hy - oy * hr) / (hr * .3); i = int((busy * np.exp(-d * d) + 1e-9 * np.exp(-d)).argmax()); q.append((i % W, i // W))
        mid = np.mean(q, 0); return [(p, (np.float32(p) - mid) * 1.35 + np.float32([W * .5, H * .47]) * .5 + mid * .5, hr * r.uniform(1.0, 1.5), hr * r.uniform(.6, 1.0), r.normal(0, 5), r.normal(0, .12, 8)) for p in q]
    for i, (p, at, w, h, rot, bend) in enumerate(c.once("spots", spots)):
        born = f - i * every
        if born < 0: break
        k = settle(born, .12); R = cv2.getRotationMatrix2D((0, 0), rot, 1)[:, :2]; quad = (np.float32([[-1, -1], [1, -1], [1, 1], [-1, 1]]) * (1 + bend.reshape(4, 2)) * [w / 2, h / 2] * k) @ R.T + at; mk = np.zeros((H, W), np.uint8); cv2.fillConvexPoly(mk, np.round(quad * 16).astype(np.int32), 255, cv2.LINE_AA, 4); mk = mk.astype(np.float32) / 255
        z = zoom * (1 + .05 * t); close = c.warp(img, np.float32([[z, 0, at[0] - z * p[0]], [0, z, at[1] - z * p[1]]]), 2); cg = np.clip((gray(close) - .04) * 1.5, 0, 1); out = out * (1 - .5 * soft(mk, 14 * u))[..., None]; out = mix(out, rgb3(np.clip(cg + 1.2 * np.exp(-born * 1.1), 0, 1)), mk)
    return out

@fx("tiles", "a face or product filling the middle", "A picture that assembles from loose squares, or falls apart")
def tiles(c, t, cell=46, loose=.42, spread=.5, mode="build", mono=True, assemble=.5):
    """mode: build | break | drift. loose = share of the squares that leave. assemble = seconds the move takes."""
    W, H, u = c.W, c.H, c.u; M = c.place(1.0, .5, .5, .54); m = c.matte(t, M); img = c.warp(c.media.read(t)[0], M, 1); img = rgb3(levels(gray(img))) if mono else img; img = img * m[..., None]; q = max(8, int(cell * u)); r = rng(c.seed, 71); k = smooth(t / max(.05, assemble)); away = {"build": (1 - k) ** 2, "break": smooth((t - .15) / max(.05, c.dur - .15)) ** 2, "drift": .55 + .12 * t}[mode] + (.06 if mode == "build" else 0); out = img.copy(); fly = []
    for gy in range(H // q + 1):
        for gx in range(W // q + 1):
            a, b, z, s, tw = r.random(5); y0, x0 = gy * q, gx * q; p = m[y0:y0 + q, x0:x0 + q]
            if p.size == 0 or p.mean() < .35 or a > loose: continue
            hole = min(1, away * 4); out[y0:y0 + q, x0:x0 + q] *= 1 - .94 * hole; side = np.sign(x0 - W / 2 + (b - .5) * W * .1) or 1; dx = side * W * spread * (.1 + .9 * b) * away * (.4 + z); dy = (z - .5) * H * .75 * away * spread * 2; fly.append((x0, y0, dx, dy, .55 + 1.1 * s, (tw - .5) * 60 * away))
    for x0, y0, dx, dy, lum, rot in fly:
        tile = img[y0:y0 + q, x0:x0 + q]
        if tile.shape[0] < q or tile.shape[1] < q: continue
        tile = np.clip(tile * lerp(1, lum, min(1, away * 3)) + .05 * min(1, away * 3), 0, 1); cx, cy = x0 + dx + q / 2, y0 + dy + q / 2; X, Y = int(np.floor(cx - q)), int(np.floor(cy - q)); s = 2 * q + 2
        if X < 0 or Y < 0 or X + s > W or Y + s > H: continue
        R = cv2.getRotationMatrix2D((q / 2 - .5, q / 2 - .5), rot, 1); R[:, 2] += (cx - X - q / 2, cy - Y - q / 2); a = cv2.warpAffine(np.ones((q, q), np.float32), R, (s, s)); roi = out[Y:Y + s, X:X + s]; roi *= (1 - .45 * blur(a, 5 * u))[..., None]; out[Y:Y + s, X:X + s] = mix(roi, cv2.warpAffine(tile, R, (s, s), borderMode=cv2.BORDER_REPLICATE), a)
    return out

@fx("ghosts", "a face or figure", "Many exposures crowding the edges, the middle left dark for a line of text", flips=True)
def ghosts(c, t, count=7, size=.5, drift=.05, soften=2.0):
    W, H, u = c.W, c.H, c.u; out = np.zeros((H, W), np.float32); r = rng(c.seed, 81); g0 = levels(gray(c.media.read(t)[0])); a0 = c.cut.matte(c.media, t); hx, hy, hr = c.once("head", lambda: head_circle(a0)); yy = np.arange(len(g0), dtype=np.float32)[:, None]; g0 = g0 * a0 / (1 + np.exp((yy - hy - hr * 1.5) / (hr * .14))); s0 = H * size / (2.6 * hr); M0 = np.float32([[s0, 0, W / 2 - s0 * hx], [0, s0, H / 2 - s0 * (hy + .3 * hr)]])
    for i in range(count):
        a, b, z, s = r.random(4); top = i % 2; x = W * ((i + .5) / count + .06 * (a - .5)); y = H * (.06 if top else .92) + (z - .5) * H * .12; rot = (180 if top and b < .5 else 0) + (a - .5) * 30 + 6 * t * (1 if s > .5 else -1); k = (.75 + .6 * z) * (1 + drift * t); R = cv2.getRotationMatrix2D((W / 2, H / 2), rot, k); A = R[:, :2] @ M0[:, :2]; v = R[:, :2] @ M0[:, 2] + R[:, 2] + np.array([x - W / 2, y - H / 2]); e = c.warp(g0, np.hstack([A, v[:, None]]).astype(np.float32)); e = blur(e, soften * u); e = .5 * (e + np.roll(e, int(14 * u * (1 + z)), 1)); out = 1 - (1 - out) * (1 - e * (.45 + .35 * s))
    return rgb3(np.clip(out ** 1.15, 0, 1))

def middle(m): ys, xs = np.where(m > .5); return ((xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, max(np.ptp(xs), np.ptp(ys)) / 2) if len(xs) else (m.shape[1] / 2, m.shape[0] / 2, min(m.shape) / 2)
def peak(m): xs = np.where((m > .5).any(0))[0]; tops = (m > .5).argmax(0); i = xs[tops[xs].argmin()]; return float(np.mean(xs[tops[xs] <= tops[i] + 2])), float(tops[i])
@fx("stack", "a figure or object for below (--more a round object to hang above, then a tiny figure to stand on top)", "The closing shot: two dark shapes, one small line between them, a long fade")
def stack(c, t, text="", light="#cfcac6", warm="#9a7866", size=.50, top=.34, fade=.6):
    """fade = share of the shot spent going to black. The fixed captions stay on after the picture is gone."""
    W, H, u = c.W, c.H, c.u; k = 1 + .014 * t; y, x = np.mgrid[0:H, 0:W].astype(np.float32); d = np.hypot((x / W - .34) * 1.2, y / H - .62); bg = mix(np.ones((H, W, 3), np.float32) * color(light), color(warm) * .75, np.clip(d * 1.15 - .12, 0, 1))
    R = H * .98; cy = H * top - R * k + (t * 3) * u; q = np.hypot(x - W / 2, y - cy); disc = np.clip((R * k - q) / (1.6 * u) + .5, 0, 1)
    if c.more: im = c.more[0].read(t)[0]; a, b, r0 = c.once("round", lambda: middle(c.cut.matte(c.more[0], 0))); s = R * k / r0 * 1.01; tex = levels(gray(c.warp(im, np.float32([[s, 0, W / 2 - s * a], [0, s, cy - s * b]]), 2)))
    else: tex = c.once("moon", lambda: fractal(H, W, c.seed + 3, 7, 6)); tex = np.clip((tex - .3) * 1.7, 0, 1)
    rim = np.clip(1 - (R * k - q) / (H * .17), 0, 1) ** 2.2; bg = bg * (1 - .5 * np.exp(-np.clip(q - R * k, 0, None) / (50 * u)) * (1 - disc))[..., None]; bg = mix(bg, rgb3(.012 + tex * (.10 + .34 * rim)), disc)
    M = c.place(size, .5, .5, 1 - size / 2 + .02); M = zoom_about(M, k, W / 2, H); m = c.matte(t, M); body = levels(gray(c.warp(c.media.read(t)[0], M, 1))); bg = bg * (1 - .4 * soft(m, 30 * u) * (1 - m))[..., None]; bg = mix(bg, rgb3(.02 + .20 * body ** 1.3), m)
    if len(c.more) > 1:  # a tiny figure stands on top of it
        md = c.more[1]; pm = c.once("peak", lambda: peak(m)); M2 = zoom_about(c.place(.085, .3, pm[0] / W, pm[1] / H - .0415, md), 1, W / 2, H); bg = bg * (1 - c.matte(t, M2, md) * .97)[..., None]
    if text: ty = H * top + (H * (1 - size + .02) - (H * .09 if len(c.more) > 1 else 0) - H * top) / 2 + 6 * u; bg = mix(bg, np.zeros(3, np.float32), text_layer(W, H, [(W / 2, ty, text, 19 * u, "ms", 640, 100)]) * smooth(t / .3))
    return bg * (1 - smooth(seg(t, c.dur * (1 - fade), c.dur * .97)))
