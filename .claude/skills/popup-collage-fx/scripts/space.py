"""Light and space: tunnel, light horizon, lightning, light writing, and the stretch that hands one shot to the next."""
import cv2
import numpy as np
from core import fx, seg, smooth, out_expo, lerp, rng, blur, soft, gray, rgb3, color, mix, levels, fractal, font, zoom_about, REF_FPS
from trace import text_strokes, cum, part, ink

def expose(light): return 1 - np.exp(-np.maximum(light, 0))  # film-like: bright colour burns to white instead of clipping
def glow(m, u, sizes=((3, 1.0), (12, .55), (40, .35), (120, .22))): return sum(k * soft(m, s * u) for s, k in sizes)
def figure(c, t, height, cx, base):
    """Subject's matte standing with its feet on `base`."""
    M = c.place(height, .5, cx, base - height / 2); return c.matte(t, M)

@fx("tunnel", "any picture with lights or colour in it; --more a figure for the centre", "Speed, falling, a jump into the next idea", flips=True)
def tunnel(c, t, speed=.5, figure_size=.15, tint="#38c8ff", fringe=.012, streak=.72, core=.75, cy=.52, swirl=.03, colour=.4):
    """speed = how fast it flies at you. fringe = red/blue split. colour = how much of the picture's colour stays. The figure is the --more media's subject."""
    W, H, u = c.W, c.H, c.u; Nr, Na = 768, 2048
    def sheet():  # the picture wrapped round the tunnel: angle down, depth along
        img = c.picture(0); s = cv2.resize(img, (Nr // 2, Na // 2), interpolation=cv2.INTER_AREA); s = np.concatenate([s, s[::-1]]); s = np.concatenate([s, s[:, ::-1]], 1); s = levels(s, 4, 99); y = gray(s)[..., None]; s = np.clip(y + (s - y) * colour * 1.6, 0, 1); big = cv2.resize(rng(c.seed, 52).random((9, 5), np.float32), (Nr // 2, Na), interpolation=cv2.INTER_CUBIC); big = np.concatenate([big, big[:, ::-1]], 1); big = soft(np.concatenate([big, big, big]), 60)[Na:2 * Na]
        n = rng(c.seed, 51); fine = n.random((Na, 9), np.float32) ** 3; thick = cv2.resize(n.random((Na // 9, 5), np.float32) ** 2, (9, Na), interpolation=cv2.INTER_CUBIC); fib = cv2.resize(np.float32(.75 * fine + .5 * thick), (Nr // 2, Na), interpolation=cv2.INTER_CUBIC); fib = np.concatenate([fib, fib[:, ::-1]], 1)
        lng = lambda a, q: cv2.sepFilter2D(np.concatenate([a, a, a], 1), -1, cv2.getGaussianKernel(q * 6 | 1, q), cv2.getGaussianKernel(5, .8))[:, Nr:2 * Nr]
        a, b = lng(s, 110), lng(s, 40); k = np.clip(fib * 1.9, 0, 2.2)[..., None]; an = np.arange(Na) / Na * 2 * np.pi; road_ = np.float32(.45 + 1.5 * np.exp(-(np.sin(an + .10) / .30) ** 2) + .5 * np.exp(-(np.cos(an) / .10) ** 2))[:, None, None]; return np.float32(np.clip((a * .7 + b * .6) * road_ * (1 - streak + streak * k * 1.5) * np.clip((big - .30) * 3.4, .10, 1.9)[..., None], 0, 3) ** 1.25)
    P = c.once("sheet", sheet)
    def maps(): y, x = np.mgrid[0:H, 0:W].astype(np.float32); dx, dy = x - W / 2, y - H * cy; r = np.hypot(dx, dy) + 1; return np.log(r / H) , (np.arctan2(dy, dx) / (2 * np.pi)) % 1, r / H
    lr, an, r = c.once("maps", maps); out = np.zeros((H, W, 3), np.float32); tw = swirl * lr
    for ch, f in ((0, fringe), (1, 0), (2, -fringe)): d = (-lr * .34 + f * (1 + 2 * r) + speed * t) % 1; out[..., ch] = cv2.remap(P[..., ch], np.float32(d * Nr), np.float32((an + tw) % 1 * Na), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    out = out * np.clip(r * 5.2, .0, 1)[..., None] + (core * np.exp(-(r / .085) ** 1.3))[..., None] * np.float32([1, .96, .92]); out = expose(out * 1.55)
    if c.more:
        md = c.more[0]; bob = .012 * np.sin(t * 2.3); M = c.place(figure_size, .3, .5, cy + bob, md); m = c.matte(t, M, md); hal = np.clip(soft(m, 9 * u) * 1.6 + soft(m, 26 * u) * .8, 0, 1); out = mix(out, color(tint) * np.clip(hal, 0, 1)[..., None] + out * .25, hal * .9); out = mix(out, color(tint) * .13, m)
    return out

def stretch(img, k, x0, right, seed):
    """Everything past the line x0 is pulled sideways until it is only stripes. k: 0 = picture, 1 = stripes."""
    if k <= 0: return img
    H, W = img.shape[:2]; img = img if right else img[:, ::-1]; x0 = x0 if right else 1 - x0; X = W * x0; n = cv2.resize(rng(seed, 91).random((26, 1), np.float32), (1, H), interpolation=cv2.INTER_CUBIC); fine = cv2.resize(rng(seed, 92).random((190, 1), np.float32), (1, H), interpolation=cv2.INTER_CUBIC)
    e = np.clip(k * 1.35 - .35 * (1 - k) * (.75 * n + .25 * fine), 0, 1); e = e if k < 1 else np.ones_like(e); keep = (1 - e) ** 2.2; x = np.arange(W, dtype=np.float32)[None]; d = np.maximum(x - X, 0); mx = np.where(x > X, X + d * keep, x); my = np.arange(H, dtype=np.float32)[:, None] + np.where(x > X, 5 * np.sin(d / W * 14 + n * 9) * (e * (1 - e) * 4) * H / 1080, 0)
    out = cv2.remap(np.ascontiguousarray(img), np.float32(mx), np.float32(np.broadcast_to(my, mx.shape)), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); return out if right else out[:, ::-1]
@fx("smear", "anything with a clear edge down the middle", "The hand-over: the picture is pulled into stripes, the next one unwinds from them")
def smear(c, t, mode="both", frames=5, line=.53, direction="right"):
    """mode: in (unwinds at the start) | out (pulled at the end) | both. line = where the pull begins, share of the width."""
    f = t * REF_FPS; left = (c.dur - t) * REF_FPS - 1; k = 0
    if mode in ("in", "both"): k = max(k, (1 - seg(f, 0, frames)) ** 1.5)
    if mode in ("out", "both"): k = max(k, seg(left, frames, 0) ** 1.5)
    return stretch(c.picture(t), k, line, direction == "right", c.seed)

def leak(a, b, k, seed, W, H):
    """Film join: the next picture is pushed in from the left behind a burning red edge and a sprocket hole."""
    k = smooth(k); X = int(round(W * k)); out = np.empty_like(a); out[:, X:] = a[:, :W - X]; out[:, :X] = b[:, W - X:] if X else b[:, :0]; x = np.arange(W, dtype=np.float32)[None]; fl = 1 + .1 * np.sin(k * 40); amt = np.sin(np.pi * min(1, k * 1.04)) ** .5 if 0 < k < 1 else 0
    band = np.exp(-np.abs(x - X) / (W * .018)) * 1.5 + np.exp(-np.abs(x - X) / (W * .07)) * .5; y = np.arange(H, dtype=np.float32)[:, None]; band = band * (.8 + .2 * np.sin(y / H * 5 + k * 7)); out = out + expose((band * amt * fl)[..., None] * np.float32([.05, .42, 2.4])) * (1 - .45 * out); hx = X - W * .055
    q = np.maximum(np.abs(x - hx) - W * .010, 0) ** 2 + np.maximum(np.abs(y - H * .5) - H * .13, 0) ** 2; h = np.clip(1.5 - np.sqrt(q) / (H * .012), 0, 1) * amt; return np.clip(mix(out, np.float32([.10, .09, .16]), h * .9), 0, 1)

@fx("horizon", "a figure or object that reads as a pure outline", "Arrival: a glowing figure, a line of light, then the floor floods")
def horizon(c, t, tint="#ff8c1c", height=.17, line_at=.5, orb=1.0, floor=0.0, grow=.42):
    """grow = seconds for the line to run out from the figure. orb = strength of the sun above. floor = when the ground floods, as a share of the shot (0 = never)."""
    W, H, u = c.W, c.H, c.u; m = figure(c, t, height, .5, line_at + height * .30 if not floor else line_at); col = np.float32(color(tint)) ** 1.6; y, x = np.mgrid[0:H, 0:W].astype(np.float32); Y = H * line_at; q = out_expo(t / max(.05, grow)) * .62; fl = 1 + .05 * np.sin(t * 31) * np.sin(t * 5.3); dy = np.abs(y - Y); reach = np.clip((W * q - np.abs(x - W / 2)) / (W * .10), 0, 1); reach = reach * reach * (3 - 2 * reach)
    near = .72 + .28 * np.exp(-(np.abs(x - W / 2) / (W * .2)) ** 2); line = (np.exp(-(dy / (3.4 * u)) ** 2) * 7 + 1.7 / (1 + (dy / (11 * u)) ** 2) + .42 * np.exp(-dy / (62 * u))) * reach * near; L = (line * fl)[..., None] * (col + .10); L = L + (glow(m, u) * 1.5)[..., None] * (col + .12) + (m * 7)[..., None]
    if orb: s = orb * smooth(seg(t, .05, .5)); bloom = 1.0 * smooth(seg(t, c.dur - .2, c.dur)); r = np.hypot(x - W / 2, y - (Y - H * (height * .86 + .035))); L = L + (s * (1 + bloom) * (6 * np.exp(-(r / (17 * u)) ** 2) + 1.5 / (1 + (r / (34 * u)) ** 2) + .55 * np.exp(-r / (230 * u)) + bloom * 2.4 * np.exp(-(r / (170 * u)) ** 2)))[..., None] * (col + .04)
    if floor:
        k = smooth(seg(t, c.dur * floor, c.dur * min(1, floor + .3))); g = c.once("ground", lambda: fractal(H, W, c.seed + 5, 6, 5, 4)); below = np.clip((y - Y) / (2 * u), 0, 1); haze = np.exp(-np.clip(Y - y, 0, None) / (70 * u)) * (1 - below); patch = np.clip(k * 2.2 - (1 - g) * 1.1 - .25 * np.abs(x / W - .5), 0, 1); L = L + (below * patch * (1.0 + 1.9 * g))[..., None] * (col * .55 + .55) + (haze * k * .9)[..., None] * col; L = L * (1 - .9 * (below * k)[..., None] * m[..., None])
    return expose(L) * (1 + .02 * (fractal(H, W, 2, 200, 1) - .5))[..., None]

def bolt(a, b, r, rough=.22, arch=0.0, depth=8):
    p = np.float32([a, b]); 
    if arch: mid = (p[0] + p[1]) / 2 + np.float32([0, -arch]); p = np.float32([p[0], mid * .5 + p[0] * .5 + np.float32([0, -arch * .28]), mid, mid * .5 + p[1] * .5 + np.float32([0, -arch * .28]), p[1]])
    for i in range(depth - (2 if arch else 0)): d = p[1:] - p[:-1]; n = np.stack([-d[:, 1], d[:, 0]], 1); m = (p[1:] + p[:-1]) / 2 + n * r.normal(0, rough, (len(n), 1)); q = np.empty((len(p) + len(m), 2), np.float32); q[::2] = p; q[1::2] = m; p = q
    return p
@fx("lightning", "any picture; dark ones work best", "Power, a sudden idea; draw it over the tunnel for the biggest shot")
def lightning(c, t, bolts=6, dim=.55, tint="#dfe6ff", strike=.16, mono=True, over=True):
    """One main bolt arches over the subject, thinner ones branch off and keep flickering. strike = seconds until it hits."""
    W, H, u = c.W, c.H, c.u; img = c.picture(t); base = (rgb3(gray(img)) if mono else img) * dim; k = seg(t, 0, strike); gone = max(0.0, t - strike); power = 1.0 * np.exp(-gone * 5.5) + .42; pose = int(t * 12)
    def lay():
        r = rng(c.seed, 111); main = bolt((-20 * u, H * r.uniform(.56, .68)), (W + 20 * u, H * r.uniform(.5, .62)), r, .13, H * .42 if over else 0); out = [(main, 5.0, 0)]
        for i in range(bolts): s = main[r.integers(len(main) // 8, len(main) * 7 // 8)]; a = r.uniform(-.5, 1.2) * r.choice([-1, 1]) + (np.pi / 2 if i % 2 else -np.pi / 3); L = H * r.uniform(.25, .6); out.append((bolt(s, s + np.float32([np.cos(a) * L * 1.5, np.sin(a) * L]), r, .2), 1.8, i + 1))
        return out
    cv, hot = np.zeros((H * 2, W * 2), np.uint8), np.zeros((H, W), np.uint8); r = rng(c.seed, pose, 7)
    for p, w, i in c.once("bolts", lay):
        if i and (k < .75 or r.random() < .35): continue
        q = p + cv2.GaussianBlur(np.float32(r.normal(0, 7 * u, p.shape)), (1, 0), sigmaX=.01, sigmaY=5) * 2.0; q = part(q, cum(q), k ** .7 if not i else out_expo((t - strike * .75) / .12)); ww = w * u * (.55 + .8 * power) * (1 if i else 1); ink(cv, q, max(.5, ww), 2); (ink(hot, q, max(1, ww * 1.6), 1) if not i else None)
    core = cv2.resize(cv, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; hot = hot.astype(np.float32) / 255; L = core * (1.2 + 2.6 * power) + (soft(hot, 9 * u) * 1.5 + soft(hot, 34 * u) * 1.5 + soft(hot, 130 * u) * 1.1) * power + soft(core, 5 * u) * .8
    return np.clip(screen_hdr(base * (1 + .5 * power * soft(hot, 150 * u))[..., None], L, tint), 0, 1)
def screen_hdr(base, L, tint): a = expose(L[..., None] * (np.float32(color(tint)) ** 1.4)); return base + (1 - base) * a

def field(H, W, u, t, seed, y0):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); s = np.clip(y / (H * y0), 0, 1)[..., None]; sky = color("#010a3c") * (1 - s) + color("#0a2ea0") * s ** 1.6; sky = sky + np.exp(-np.abs(y - H * y0) / (60 * u))[..., None] * np.float32([.42, .34, .05]) * .8; z = 1 / np.maximum((y - H * y0) / H, .004); n = np.float32(rng(seed, 13).random((512, 512), np.float32)); n = n + .6 * blur(n, 3) * 2 - .6
    g1 = cv2.remap(n, np.float32(((x - W / 2) / H * z * 46 + 60 * 512) % 511), np.float32((z * 34 + t * 5) % 511), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP); g2 = cv2.remap(n, np.float32(((x - W / 2) / H * z * 190 + 99 * 512) % 511), np.float32((z * 60 + t * 9) % 511), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP); far = np.clip(1.6 - z * .03, .12, 1); g = np.clip(.5 + (g1 - .5) * .9 * far + (g2 - .5) * .9 * far, 0, 1); grass = color("#02160a") + (color("#1f8a2c") - color("#02160a")) * (g ** 1.7 * np.clip(1.15 - (y / H - y0) * .9, 0, 1))[..., None]; return np.float32(np.where(y[..., None] < H * y0, sky, grass))
@fx("writing", "nothing but a word; a cut-out figure walks in it; place=picture writes on your own shot", "The emotional line: a word drawn in soft light, held long")
def writing(c, t, text="FREE", write=1.0, place="field", tint="#9fd0ff", size=.30, y=.50, people=True, walk=.35):
    """write = seconds to write the word. place: field | picture (your picture, turned to night). people = subject shown as a burnt-out white figure."""
    W, H, u = c.W, c.H, c.u; hy = .66
    if place == "field": base = c.once("field", lambda: field(H, W, u, 0, c.seed, hy)).copy()
    else: p = c.picture(t); g = gray(p)[..., None]; base = np.float32((p * .35 + g * .65) * np.float32([.62, .26, .10]) * 1.15)
    def lay():
        s, wide = text_strokes(text, font(300, 300, 100)); k = min(H * size, W * .72 / max(wide, .1)); r = rng(c.seed, 121); off = np.float32([W / 2 - wide * k / 2, H * y + k * .5]); out = []
        for p in s: q = p * k + off; a = cum(q); amp = 5 * u; q = q + np.stack([np.sin(a / (120 * u) + r.uniform(0, 6)), np.sin(a / (90 * u) + r.uniform(0, 6))], 1) * amp; out.append((np.float32(q), a))
        return out, k
    strokes, k = c.once("strokes", lay); total = sum(L[-1] for _, L in strokes); pen = total * (smooth(t / write) * .5 + .5 * min(1, t / write)) if write > 0 else 1e9; cv, dots = np.zeros((H, W), np.uint8), np.zeros((H, W), np.uint8)
    for p, L in strokes:
        if pen <= 0: break
        q = part(p, L, min(1, pen / L[-1])); ink(cv, q, 17 * u * k / (324 * u) + 3 * u); live = pen < L[-1]; pen -= L[-1]
        for e in ([q[0], q[-1]] if len(q) else []): cv2.circle(dots, (int(e[0] * 16), int(e[1] * 16)), int((15 if live and e is not q[0] else 9) * u * 16), 255, -1, cv2.LINE_AA, 4)
    ln, dt = cv.astype(np.float32) / 255, dots.astype(np.float32) / 255; dens = 1 + .16 * np.sin(np.arange(W, dtype=np.float32) / (70 * u) + t * 1.4)[None]; ln = ln * dens; fl = 1 + .04 * np.sin(t * 17) * np.sin(t * 6.1); L = (soft(ln, 5 * u) * 1.5 + soft(ln, 15 * u) * 1.1 + soft(ln, 60 * u) * .6 + soft(dt, 7 * u) * 1.8 + soft(dt, 26 * u) * 1.2) * fl; out = screen_hdr(base, L, tint); y0 = int(H * hy)
    if place == "field": refl = L[:y0][::-1]; h = min(H - y0, y0); out[y0:y0 + h] = np.clip(out[y0:y0 + h] * (1 + soft(refl[:h], 75 * u) * 1.5)[..., None], 0, 1)
    if people:
        folk = [(None, .30, .5, .93)] + [(c.more[i % len(c.more)] if c.more else None, h, x, b) for i, (h, x, b) in enumerate(((.13, .17, .73), (.10, .79, .705), (.20, .06, .84), (.07, .93, .69)))]; P = np.zeros((H, W), np.float32)
        for md, h, x, b in folk: x = x + (.5 - x) * .10 * walk * t * h; M = c.place(h, .3, x, b - h / 2 + .004 * abs(np.sin(t * 5 + x * 20)), md); P = np.maximum(P, c.matte(t, M, md))
        out = screen_hdr(out, blur(P, 3 * u) * 5 + soft(P, 12 * u) * 1.1 + soft(P, 46 * u) * .5, "#eaf6ff")
    return np.clip(out, 0, 1)
