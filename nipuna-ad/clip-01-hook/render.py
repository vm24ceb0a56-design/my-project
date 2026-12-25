"""Clip 1 of the Nipuna ad: hook and attention.
The red dot (the dot of the i in "nipuna") appears, pops loose, falls and
bounces three times. Each impact lands one phrase of "Your team writes the code."
Then the dot rolls off to the right, into clip 2.
Renders 1920x1080 @ 60 fps, 2x supersampled, 3 motion-blur subframes."""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS, DUR = 1920, 1080, 60, 4.0
SS = 2                      # supersample factor
SUB = 3                     # motion blur subframes
OUT = sys.argv[1] if len(sys.argv) > 1 else "frames"
os.makedirs(OUT, exist_ok=True)

CREAM = (247, 244, 238)
GRID = (233, 229, 221)
INK = (30, 35, 40)
RED = (226, 38, 41)
FLOOR = 760                 # floor line y (in 1x px)
R = 30                      # dot radius
CX = W / 2
FONT = ImageFont.truetype("/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf", 96 * SS)

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease_out_back(t, s=1.9):
    t -= 1; return t * t * ((s + 1) * t + s) + 1
def ease_out_cubic(t): return 1 - (1 - t) ** 3
def ease_in_cubic(t): return t ** 3

# ---- physics: dot pops up at T_POP from rest on a pad, then bounces -------
T_APPEAR, T_POP = 0.15, 0.75
G = 5200.0                  # px/s^2
REST = 0.52                 # restitution
START_Y = 470.0             # where the dot sits before it pops (centre of frame-ish)
def simulate():
    """Return list of (t, y, vy) at 1 ms, plus impact times."""
    dt = 0.001; t = T_POP; y = START_Y; vy = -900.0
    pts, impacts = [], []
    while t < DUR + 0.1:
        vy += G * dt; y += vy * dt
        if y >= FLOOR - R and vy > 0:
            y = FLOOR - R; impacts.append((t, abs(vy)))
            vy = -vy * REST
            if len(impacts) >= 4:
                vy = 0.0
                while t < DUR + 0.1:
                    pts.append((t, y, 0.0)); t += dt
                break
        pts.append((t, y, vy)); t += dt
    return pts, impacts
PTS, IMPACTS = simulate()
IMPACT_T = [i[0] for i in IMPACTS]
REST_T = IMPACT_T[3] if len(IMPACT_T) > 3 else IMPACT_T[-1]
T_ROLL = REST_T + 0.35       # starts rolling right
T_EXIT = 3.35                # phrases fall away
print("impacts", [round(t, 3) for t in IMPACT_T])

def dot_state(t):
    """x, y, sx, sy (squash), alpha-scale"""
    if t < T_APPEAR: return None
    if t < T_POP:
        k = clamp((t - T_APPEAR) / 0.35)
        s = ease_out_back(k) if k < 1 else 1.0
        # anticipation squash just before the pop
        a = clamp((t - (T_POP - 0.14)) / 0.14)
        return CX, START_Y + 10 * a, s * (1 + 0.18 * a), s * (1 - 0.22 * a)
    i = min(int((t - T_POP) / 0.001), len(PTS) - 1)
    _, y, vy = PTS[i]
    x = CX
    if t > T_ROLL:
        k = (t - T_ROLL)
        x = CX + 0.5 * 3600 * k * k      # accelerates off to the right
    # stretch with speed, squash near impact
    sp = clamp(abs(vy) / 2600)
    sx, sy = 1 - 0.16 * sp, 1 + 0.22 * sp
    for ti, v in IMPACTS:
        d = t - ti
        if -0.004 < d < 0.09:
            k = clamp(d / 0.09); amt = (1 - k) * clamp(v / 2600) * 0.45
            sx, sy = 1 + amt, 1 - amt * 0.8
            y = FLOOR - R * sy
    if t > T_ROLL:
        sx, sy = 1 + 0.12 * clamp((t - T_ROLL) * 3), 1 - 0.06 * clamp((t - T_ROLL) * 3)
    return x, y, sx, sy

# ---- text: one phrase lands per impact --------------------------------------
PHRASES = ["Your team", "writes", "the code."]
def phrase_layout():
    d = ImageDraw.Draw(Image.new("L", (10, 10)))
    gap = 30 * SS
    widths = [d.textlength(p, font=FONT) for p in PHRASES]
    total = sum(widths) + gap * (len(PHRASES) - 1)
    x = (W * SS - total) / 2; out = []
    for p, w in zip(PHRASES, widths):
        out.append((p, x)); x += w + gap
    return out
LAYOUT = phrase_layout()
TEXT_Y = 300 * SS

def ripples(t):
    """expanding rings at each impact"""
    rs = []
    for ti, v in IMPACTS[:3]:
        d = t - ti
        if 0 <= d < 0.7:
            k = ease_out_cubic(d / 0.7)
            rs.append((40 + 260 * k * clamp(v / 2600 + 0.3), (1 - k)))
    return rs

def draw_static():
    img = Image.new("RGB", (W * SS, H * SS), CREAM)
    d = ImageDraw.Draw(img)
    step = 120 * SS
    for x in range(0, W * SS, step): d.line([(x, 0), (x, H * SS)], fill=GRID, width=SS)
    for y in range(0, H * SS, step): d.line([(0, y), (W * SS, y)], fill=GRID, width=SS)
    return img
BASE = draw_static()

def floor_line(d, t):
    k = ease_out_cubic(clamp((t - 0.55) / 0.5))
    if k <= 0: return
    half = 360 * SS * k
    if t > T_ROLL:
        half = 360 * SS + (t - T_ROLL) * 1600 * SS
    d.line([(CX * SS - half, FLOOR * SS), (CX * SS + half, FLOOR * SS)], fill=(205, 199, 190), width=2 * SS)

def text_layer(t):
    lay = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for idx, (p, x) in enumerate(LAYOUT):
        if idx >= len(IMPACT_T): break
        d0 = t - IMPACT_T[idx] + 0.02
        if d0 <= 0: continue
        k = clamp(d0 / 0.28)
        e = ease_out_back(k, 2.4) if k < 1 else 1
        dy = (1 - e) * 70 * SS
        te = t - (T_EXIT + 0.07 * idx)
        if te > 0:
            dy += 0.5 * 7000 * te * te * SS
        a = int(255 * clamp(d0 / 0.12))
        col = RED if p == "the code." else INK
        d.text((x, TEXT_Y + dy), p, font=FONT, fill=col + (a,))
    return lay

def render_sub(t):
    img = BASE.copy()
    d = ImageDraw.Draw(img, "RGBA")
    floor_line(d, t)
    for rad, a in ripples(t):
        r = rad * SS
        d.ellipse([CX * SS - r, FLOOR * SS - r * 0.28, CX * SS + r, FLOOR * SS + r * 0.28],
                  outline=RED + (int(220 * a),), width=4 * SS)
    st = dot_state(t)
    if st:
        x, y, sx, sy = st
        # soft contact shadow
        h = clamp(1 - (FLOOR - R - y) / 400)
        sw = R * SS * (0.6 + 0.8 * h)
        d.ellipse([x * SS - sw, FLOOR * SS - 6 * SS, x * SS + sw, FLOOR * SS + 6 * SS],
                  fill=(0, 0, 0, int(40 * h)))
        rx, ry = R * sx * SS, R * sy * SS
        d.ellipse([x * SS - rx, y * SS - ry, x * SS + rx, y * SS + ry], fill=RED)
    tl = text_layer(t)
    img = Image.alpha_composite(img.convert("RGBA"), tl).convert("RGB")
    return np.asarray(img.resize((W, H), Image.LANCZOS), dtype=np.float32)

N = int(DUR * FPS)
start = int(sys.argv[2]) if len(sys.argv) > 2 else 0
end = int(sys.argv[3]) if len(sys.argv) > 3 else N
for f in range(start, end):
    acc = None
    for s in range(SUB):
        t = (f + s / SUB) / FPS
        fr = render_sub(t)
        acc = fr if acc is None else acc + fr
    Image.fromarray((acc / SUB).clip(0, 255).astype(np.uint8)).save(f"{OUT}/f_{f+1:05d}.png")
print("done", start, end)
