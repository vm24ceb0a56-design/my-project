"""Score + foley for "Motion is f(t)". Reads events.json (exported from the page) → out/mix.wav."""
import json, os, sys
import numpy as np
import soundfile as sf

LIB = os.environ["LIB"]
sys.path.insert(0, os.path.join(LIB, "core/audio"))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, whoosh, thump, ding, pop, click, compress, limit, add  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ev = json.load(open(os.path.join(HERE, "events.json")))
DUR = ev["dur"]
BEAT = .5                                     # 120 bpm
SILENCE = (6.3, 6.6)                          # digital zero before the slam
rng = np.random.default_rng(15)

mus = np.zeros((int(DUR * SR) + SR, 2))
fx = np.zeros_like(mus)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def mallet(m, d=.6, v=1.0):
    tt = t_(d); f = hz(m)
    x = np.sin(2 * np.pi * f * tt) + .22 * np.sin(2 * np.pi * 4 * f * tt) * env_exp(d, .04) + .1 * np.sin(2 * np.pi * 10 * f * tt) * env_exp(d, .01)
    x *= env_exp(d, .22); x[:96] *= np.linspace(0, 1, 96)
    return x * v


def pad(ms, d, v=1.0, att=.8):
    tt = t_(d)
    x = sum(np.sin(2 * np.pi * hz(m) * tt * (1 + det)) for m in ms for det in (-.002, .002))
    e = np.minimum(1, tt / att) * np.minimum(1, (d - tt) / .6)
    return lp(x, 1800) * e * v / len(ms)


def pulse(v=1.0):
    d = .18; tt = t_(d)
    return np.sin(2 * np.pi * 55 * tt) * env_exp(d, .06) * v


def hat(v=1.0):
    d = .05
    return hp(noise(d), 7000) * env_exp(d, .008) * v


def saw_chord(ms, d, v=1.0):
    tt = t_(d)
    x = sum(2 * ((tt * hz(m) * (1 + det)) % 1) - 1 for m in ms for det in (-.004, 0, .004))
    return lp(x, 1400, 2) * env_exp(d, .9) * v / len(ms)


# ---- music ----
add(mus, pad([45, 52, 57], 3.4, .35, 1.0), 0)                       # opening drone A
ARP1 = [69, 72, 76, 79, 76, 72, 74, 76]                              # A minor pentatonic
ARP2 = [72, 76, 79, 84, 81, 79, 76, 74]                              # brighter, C-centred
ARP3 = [67, 72, 74, 79, 76, 74, 72, 79]
for i in range(int(DUR / (BEAT / 2))):
    t = i * BEAT / 2
    if SILENCE[0] <= t < SILENCE[1] or t >= 14.6: continue
    if t >= 3.2:
        if i % 2 == 0: add(mus, pulse(.9 if t > 6.6 else .6), t)
        if i % 2 == 1: add(mus, hat(.25 if t < 6.6 else .4), t, pan=.3)
        if t > 6.6 and i % 2 == 0: add(mus, hat(.15), t + BEAT / 4, pan=-.3)
        arp = ARP1 if t < 6.3 else ARP2 if t < 11.3 else ARP3
        add(mus, mallet(arp[i % 8], .5, .32 if t < 6.3 else .38), t, pan=(-.35 if i % 2 else .35))
add(mus, pad([48, 55, 60, 64], 3.3, .28), 3.2)
add(mus, saw_chord([33, 45, 52, 57, 60], 2.0, .9), 6.6)              # the slam chord
add(mus, pad([48, 55, 60, 67], 2.9, .3, .3), 8.5)
add(mus, pad([43, 50, 55, 62], 3.4, .3, .4), 11.3)
add(mus, pad([45, 52, 57, 64], .9, .25, .1), 14.6)                   # tail under the ending

# ---- foley from the page's events ----
def scratch(d=.3, v=1.0):
    tt = t_(d); n = bp(noise(d), 1500, 6000)
    return norm(n * (.6 + .4 * np.abs(np.sin(2 * np.pi * 38 * tt))) * np.sin(np.pi * tt / d) ** .5) * v

def paper(v=1.0):
    d = .4; tt = t_(d)
    return norm(bp(noise(d), 800, 5000) * env_exp(d, .09) * (1 + .5 * np.sin(2 * np.pi * 60 * tt))) * v

def zip_down(v=1.0):
    d = .3; tt = t_(d); f = 1800 * np.exp(-tt * 9) + 60
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .12) * v

def shimmer(v=1.0):
    d = 1.2; tt = t_(d)
    x = sum(np.sin(2 * np.pi * f * tt + k) for k, f in enumerate([2637, 3136, 3951, 5274]))
    return x * np.sin(np.pi * tt / d) ** 2 * v * .25

for e in ev["ev"]:
    t, k = e["t"], e["type"]
    if k == "sweep": add(fx, shimmer(.5), t)
    elif k == "whoosh": add(fx, whoosh(.4, .35), t - .05, pan=-.2)
    elif k == "land": add(fx, mallet(81, .9, .5), t); add(fx, mallet(88, .9, .2), t + .01)
    elif k == "retract": add(fx, whoosh(.2, .15), t)
    elif k == "key": add(fx, click(1.6 + rng.random() * .3, .16), t, pan=-.4 + e["i"] * .03)
    elif k == "enter": add(fx, thump(.45, 120), t); add(fx, click(1.0, .3), t)
    elif k == "riser": add(fx, whoosh(.18, .4), t - .02)
    elif k == "slam": add(fx, thump(1.0, 48), t); add(fx, lp(noise(.5), 2500) * env_exp(.5, .08) * .5, t)
    elif k == "slide": add(fx, whoosh(.3, .2), t, pan=-.6)
    elif k == "tick": add(fx, click(2.2, .07), t, pan=-.5)
    elif k == "paper": add(fx, paper(.4), t)
    elif k == "strike": add(fx, scratch(.32, .45), t, pan=-.2)
    elif k == "pop": add(fx, pop(.3), t, pan=-.4 + e["i"] * .4); add(fx, mallet([72, 76, 79][e["i"]], .5, .25), t)
    elif k == "stamp": add(fx, thump(.55, 90), t, pan=.4)
    elif k == "crt": add(fx, zip_down(.4), t)
    elif k == "ding": add(fx, ding(.35), t); add(fx, mallet(69, 1.0, .3), t)

# digital zero before the slam (both stems)
a, b = int(SILENCE[0] * SR), int(SILENCE[1] * SR)
for buf in (mus, fx):
    buf[a - 480:a] *= np.linspace(1, 0, 480)[:, None]; buf[a:b] = 0

mix = mus * .8 + fx
mix = np.stack([limit(compress(mix[:, c], .4, 2.5)) for c in (0, 1)], 1)[: int(DUR * SR)]
mix[-int(.25 * SR):] *= np.linspace(1, 0, int(.25 * SR))[:, None]
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
sf.write(os.path.join(HERE, "out/mix.wav"), mix.astype(np.float32), SR)
print("mix", mix.shape[0] / SR, "s  peak", float(np.abs(mix).max()))
