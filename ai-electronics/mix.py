"""Score + foley for the AI × Electronics film. Reads events.json (exported from the page) -> out/mix.wav."""
import json
import os
import sys

import numpy as np
import soundfile as sf

LIB = os.environ["LIB"]
sys.path.insert(0, os.path.join(LIB, "core/audio"))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, whoosh, thump, ding, pop, click, compress, limit, add  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(HERE, "events.json")))
DUR, EV = data["dur"], data["ev"]
START = {e["scene"]: e["t"] for e in EV if e["type"] == "section"}
SLAM_S, FINAL_S, END_S = 9, 20, 21   # word slam, PRETTY SMART., end card
SLAM = START[SLAM_S] + .3              # the violet dot has filled the frame
SILENCE = (SLAM - .12, SLAM)          # digital zero before the slam
PAPER = {14, 18}                      # paper forms: lighter music, no pulse
BREATH = {15}                         # one breath: pad only
BEAT = .5                             # 120 bpm
rng = np.random.default_rng(42)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

N = int(DUR * SR) + SR
mus, fx = np.zeros((N, 2)), np.zeros((N, 2))


def scene_at(t):
    return max(s for s, st in START.items() if st <= t + 1e-6)


# ---- instruments (synthesised) ----
def mallet(m, d=.55, v=1.0):
    tt = t_(d); f = hz(m)
    x = np.sin(2 * np.pi * f * tt) + .22 * np.sin(2 * np.pi * 4 * f * tt) * env_exp(d, .04) + .08 * np.sin(2 * np.pi * 10 * f * tt) * env_exp(d, .01)
    x *= env_exp(d, .2); x[:96] *= np.linspace(0, 1, 96)
    return x * v


def pad(ms, d, v=1.0, att=.6):
    tt = t_(d)
    x = sum(np.sin(2 * np.pi * hz(m) * tt * (1 + det)) for m in ms for det in (-.0025, .0025))
    e = np.minimum(1, tt / att) * np.minimum(1, np.maximum(0, d - tt) / .5)
    return lp(x, 2000) * e * v / len(ms)


def pulse(v=1.0):
    d = .2; tt = t_(d)
    return (np.sin(2 * np.pi * 55 * tt) + .3 * np.sin(2 * np.pi * 110 * tt)) * env_exp(d, .07) * v


def hat(v=1.0):
    d = .05
    return hp(noise(d), 7500) * env_exp(d, .008) * v


def saw_chord(ms, d, v=1.0):
    tt = t_(d)
    x = sum(2 * ((tt * hz(m) * (1 + det)) % 1) - 1 for m in ms for det in (-.004, 0, .004))
    return lp(x, 1600) * env_exp(d, 1.0) * v / len(ms)


# ---- score: Am  F  C  G, one chord per scene ----
CHORDS = [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]]
ARPS = [[69, 72, 76, 79, 76, 72, 74, 76], [65, 69, 72, 76, 72, 69, 72, 74], [67, 72, 76, 79, 76, 72, 74, 79], [67, 71, 74, 79, 74, 71, 74, 76]]
for s, st in START.items():
    d = (START.get(s + 1, DUR)) - st
    c = CHORDS[(s - 1) % 4]
    add(mus, pad([c[0] - 12] + c, d + .6, .3 if s not in PAPER else .22, .4), st)

for i in range(int(DUR / (BEAT / 2))):
    t = i * BEAT / 2; s = scene_at(t)
    if SILENCE[0] <= t < SILENCE[1] or s in BREATH or t >= START[END_S]: continue
    arp = ARPS[(s - 1) % 4]
    if s not in PAPER:
        if t >= START[2] and i % 2 == 0: add(mus, pulse(.75 if s >= SLAM_S else .55), t)
        if t >= START[6] and i % 2 == 1: add(mus, hat(.3), t, pan=.3)
        if s >= SLAM_S and i % 4 == 2: add(mus, hat(.18), t + BEAT / 4, pan=-.3)
    add(mus, mallet(arp[i % 8], .5, .26 if s in PAPER else .32), t, pan=(-.35 if i % 2 else .35))

add(mus, saw_chord([33, 45, 52, 57, 60, 64], 2.2, .9), SLAM)
add(mus, saw_chord([36, 48, 55, 60, 64, 67], 2.6, .7), START[FINAL_S])
add(mus, pad([45, 57, 64, 69], 3.2, .3, .2), START[END_S])


# ---- foley ----
def scratch(d=.35, v=1.0):
    tt = t_(d); n = bp(noise(d), 1500, 6000)
    return norm(n * (.6 + .4 * np.abs(np.sin(2 * np.pi * 38 * tt))) * np.sin(np.pi * tt / d) ** .5) * v


def paper(v=1.0):
    d = .45; tt = t_(d)
    return norm(bp(noise(d), 700, 5000) * env_exp(d, .1) * (1 + .5 * np.sin(2 * np.pi * 55 * tt))) * v


def shimmer(v=1.0, d=1.2):
    tt = t_(d)
    return sum(np.sin(2 * np.pi * f * tt + k) for k, f in enumerate([2637, 3136, 3951, 5274])) * np.sin(np.pi * tt / d) ** 2 * v * .25


def glitch(v=1.0):
    d = .22; x = noise(d) * (rng.random(int(round(d * SR))) > .6)
    return norm(bp(x, 800, 7000) * np.sign(np.sin(2 * np.pi * 37 * t_(d)))) * v


def riser(v=1.0, d=.6):
    tt = t_(d); f = 200 + 1800 * (tt / d) ** 2
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + bp(noise(d), 1500, 6000) * .5) * (tt / d) ** 2 * v


def swell(v=1.0, d=.6):
    tt = t_(d)
    return lp(noise(d), 1200) * np.sin(np.pi * tt / d) ** 2 * v


def zap(v=1.0):
    d = .3; tt = t_(d); f = 1600 * np.exp(-tt * 9) + 80
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .12) * v


for e in EV:
    t, k = e["t"], e["type"]
    p = (rng.random() - .5) * .6
    if k == "sweep": add(fx, shimmer(.5), t)
    elif k in ("whoosh", "slide"): add(fx, whoosh(.38, .32 if k == "whoosh" else .22), t - .04, pan=p)
    elif k == "whip": add(fx, whoosh(.26, .45), t, pan=-.5); add(fx, whoosh(.26, .3), t + .12, pan=.5)
    elif k == "flare": add(fx, shimmer(.45, .9), t); add(fx, whoosh(.3, .2), t)
    elif k == "swell": add(fx, swell(.35), t)
    elif k == "glitch": add(fx, glitch(.35), t, pan=p)
    elif k == "paper": add(fx, paper(.45), t)
    elif k == "key": add(fx, click(1.6 + rng.random() * .3, .14), t, pan=p * .5)
    elif k == "tick": add(fx, click(2.2, .08), t, pan=p)
    elif k == "pop": add(fx, pop(.25), t, pan=p)
    elif k == "card": add(fx, pop(.22), t, pan=.4); add(fx, whoosh(.2, .12), t, pan=.4)
    elif k == "check": add(fx, click(2.6, .12), t); add(fx, mallet(84, .3, .12), t)
    elif k == "burst": add(fx, thump(.5, 90), t); add(fx, shimmer(.4, .8), t)
    elif k == "line": add(fx, whoosh(.5, .12), t)
    elif k == "land": add(fx, mallet(81, .9, .35), t); add(fx, mallet(88, .9, .15), t + .01)
    elif k == "wipe": add(fx, whoosh(.9, .1), t, pan=-.3)
    elif k == "drag": add(fx, scratch(1.4, .08), t)
    elif k == "riser": add(fx, riser(.35, .5), t)
    elif k == "slam": add(fx, thump(1.0, 46), t); add(fx, lp(noise(.5), 2500) * env_exp(.5, .08) * .5, t)
    elif k == "slam2": add(fx, thump(.8, 52), t)
    elif k == "x": add(fx, scratch(.18, .35), t)
    elif k == "strike": add(fx, scratch(.4, .45), t, pan=-.2)
    elif k == "laser": add(fx, zap(.16), t, pan=p); add(fx, whoosh(.3, .12), t, pan=p)
    elif k == "slab": add(fx, thump(.35, 70), t); add(fx, whoosh(.25, .14), t - .05)
    elif k == "heat": add(fx, shimmer(.25, .6), t)
    elif k == "streak": add(fx, shimmer(.18, .7), t, pan=p)
    elif k == "tunnel": add(fx, whoosh(.7, .45), t); add(fx, riser(.25, .5), t - .2)
    elif k == "glare": add(fx, swell(.4, .7), t); add(fx, shimmer(.35, 1.0), t)
    elif k == "word": add(fx, thump(.55, 58), t); add(fx, whoosh(.12, .2), t - .03)
    elif k == "stamp": add(fx, thump(.8, 64), t); add(fx, paper(.4), t)
    elif k == "fall": [add(fx, click(1.8 + rng.random(), .07), t + j * .045, pan=(rng.random() - .5)) for j in range(16)]
    elif k == "glint": add(fx, shimmer(.3, .7), t - .2, pan=p)
    elif k == "dotgrow": add(fx, shimmer(.35, .5), t); add(fx, riser(.4, .38), t + .25)
    elif k == "ding": add(fx, zap(.25), t - .25); add(fx, ding(.3), t + .1)

a, b = int(SILENCE[0] * SR), int(SILENCE[1] * SR)
for buf in (mus, fx):
    buf[a - 480:a] *= np.linspace(1, 0, 480)[:, None]; buf[a:b] = 0

mix = (mus * .75 + fx)[: int(DUR * SR)]
mix = np.stack([limit(compress(mix[:, c], .4, 2.5)) for c in (0, 1)], 1)
mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))[:, None]
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
sf.write(os.path.join(HERE, "out/mix.wav"), mix.astype(np.float32), SR)
assert abs(len(mix) / SR - DUR) < .01 and np.isfinite(mix).all()
print(f"mix {len(mix) / SR:.2f} s  peak {np.abs(mix).max():.2f}")
