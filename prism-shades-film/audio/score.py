#!/usr/bin/env python3
"""Original soundtrack for the prism shades film, made from nothing but maths. python3 score.py out.wav
All times are film frames (25 fps), so the music sits on the cuts. 150 bpm feel: a sixteenth note is 0.1 s, and the pattern
starts again at every cut. Key: F sharp minor."""
import sys
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR, FPS, SECONDS = 48000, 25, 31.04
N = int(SR * SECONDS)
rng = np.random.default_rng(44)
sec = lambda frame: frame / FPS
hz = lambda midi: 440 * 2 ** ((midi - 69) / 12)
span = lambda s: np.arange(int(s * SR)) / SR


def cut(x, freq, kind):
    return sosfilt(butter(2, np.array(freq) / (SR / 2), kind, output='sos'), x, axis=0)


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2))

    def add(self, sound, at, gain=1.0, pan=0.0):
        i = int(at * SR)
        start = max(0, -i)
        s = sound[start:start + max(0, N - max(i, 0))]
        if s.ndim == 1:
            s = np.stack([s * np.sqrt((1 - pan) / 2), s * np.sqrt((1 + pan) / 2)], 1) * 1.414
        i = max(i, 0)
        self.x[i:i + len(s)] += s * gain


def pad(notes, seconds, bright, attack=.08, release=.5):
    """Wide glassy chord: soft detuned saws under quiet, slowly beating high partials."""
    t = span(seconds + release)
    out = np.zeros((len(t), 2))
    for n in notes:
        for side in (0, 1):
            for cents in (-9, 2, 8):
                f = hz(n + (cents + side * 3) / 100)
                ph = rng.random()
                out[:, side] += 2 * ((t * f + ph) % 1) - 1
    out = cut(cut(out, 170, 'high'), bright, 'low') * .055
    for n in notes:
        for k in (4, 6, 8, 11):
            f = hz(n) * k * 1.0007
            for side in (0, 1):
                out[:, side] += .010 / (k / 4) * np.sin(6.283 * f * t + rng.random() * 6) * (.55 + .45 * np.sin(6.283 * (.6 + .23 * k + side * .3) * t + k))
    env = np.minimum(1, t / attack) * np.minimum(1, np.maximum(0, (seconds + release - t) / release))
    return out * env[:, None]


def wobble_sub(note, seconds, rate0, rate1, depth=.8, tail=.012):
    """Deep tone that throbs, from rate0 to rate1 beats a second, then stops dead on the cut."""
    t = span(seconds)
    k = t / seconds
    rate = rate0 * (rate1 / rate0) ** k
    lfo = .5 + .5 * np.cos(6.283 * np.cumsum(rate) / SR)
    amp = 1 - depth + depth * lfo ** 1.4
    f = hz(note)
    body = np.sin(6.283 * f * t) + .28 * np.sin(6.283 * 2 * f * t + .4)
    growl = cut(np.tanh(6 * np.sin(6.283 * f * t) * lfo) + .5 * np.tanh(5 * np.sin(6.283 * f * 2.003 * t)), (140, 900), 'band')
    out = np.tanh(1.5 * body * amp) * .62 + growl * lfo * .16
    return out * np.minimum(1, t / .004) * np.minimum(1, (seconds - t) / tail)


def hit(seconds=1.1, top=150, end=46.2, dirt=.5):
    t = span(seconds)
    f = end + (top - end) * np.exp(-t * 26)
    low = np.tanh(2.2 * np.sin(6.283 * np.cumsum(f) / SR)) * np.exp(-t * 3.4)
    snap = cut(rng.standard_normal(len(t)), (900, 9000), 'band') * np.exp(-t * 60)
    air = cut(rng.standard_normal(len(t)), (200, 2600), 'band') * np.exp(-t * 7)
    return low * .8 + snap * dirt * .5 + air * dirt * .16


def swell(seconds, low=300, high=7000):
    """Backwards breath of air that ends on the cut."""
    t = span(seconds)
    k = t / seconds
    noise = rng.standard_normal((len(t), 2))
    out = cut(noise, (low, high / 3), 'band') * (1 - k)[:, None] + cut(noise, (low * 3, high), 'band') * k[:, None]
    return out * (k ** 3.2 * np.minimum(1, (seconds - t) / .006))[:, None] * .5


def pluck(note, seconds=.5, bright=1.0):
    t = span(seconds)
    f = hz(note)
    mod = np.sin(6.283 * f * 3.01 * t) * 2.6 * bright * np.exp(-t * 22)
    return (np.sin(6.283 * f * t + mod) + .3 * np.sin(6.283 * f * 2 * t)) * np.exp(-t * 9) * np.minimum(1, t / .002)


def metal(base, seconds=.5, soft=0.0):
    """Struck steel: a few unrelated ringing tones and a click."""
    t = span(seconds)
    out = sum(a * np.sin(6.283 * base * r * t + r) * np.exp(-t * d) for r, a, d in
              ((1, .5, 13), (1.59, .4, 18), (2.76, .5, 22), (4.13, .35, 30), (5.4, .3, 42), (7.9, .2, 60)))
    click = cut(rng.standard_normal(len(t)), (2500, 12000), 'band') * np.exp(-t * 240)
    return out * .4 + click * (1 - soft)


def grain(kind):
    """One digital speck, 4 to 26 ms."""
    t = span(rng.uniform(.004, .026))
    if kind == 0:
        s = np.sign(np.sin(6.283 * rng.choice([740, 1480, 2217, 2960, 4435, 5920]) * t))
    elif kind == 1:
        s = np.repeat(rng.standard_normal(len(t) // 12 + 1), 12)[:len(t)]
    else:
        s = np.sin(6.283 * np.linspace(rng.uniform(3000, 9000), rng.uniform(400, 2000), len(t)) * t)
    return s * np.minimum(1, (len(t) - np.arange(len(t))) / 60)


def glitch(bus, a, b, count, gain):
    """Specks locked to a 25 ms grid, from frame a to b, thick at the start and thinning out."""
    for _ in range(count):
        at = sec(a) + sec(b - a) * rng.random() ** 1.5
        bus.add(grain(rng.integers(3)), round(at / .025) * .025, gain * rng.uniform(.3, 1), rng.uniform(-.85, .85))


def reverb(x, seconds=2.6):
    t = span(seconds)
    ir = cut(rng.standard_normal((len(t), 2)), (220, 7500), 'band') * np.exp(-t * 2.5)[:, None]
    ir /= np.sqrt((ir ** 2).sum(0))
    return np.stack([fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)


# section: first frame, last frame, chord, brightness, sub (note, start rate, end rate) or None, plucks
SECTIONS = [
    (0, 36, (54, 61, 69), 700, None, 0), (36, 92, (54, 61, 64, 69), 1500, None, .35), (92, 124, (50, 57, 66, 73), 2600, None, 0),
    (124, 162, (54, 61, 64, 68, 73), 1500, (30, 3, 14), .5), (162, 199, (62, 66, 69, 73), 3200, None, .8),
    (199, 240, (50, 57, 61, 66), 1500, (26, 3.4, 5), .5), (240, 286, (57, 64, 68, 73), 3000, None, .6),
    (286, 326, (54, 61, 64, 69), 1700, (30, 2.6, 18), .7), (326, 353, (52, 59, 68, 71), 2600, (28, 5, 5), .8),
    (353, 379, (50, 57, 61, 66), 1400, (26, 5, 5), .9), (379, 410, (57, 61, 64, 68), 1900, (33, 5, 10), .9),
    (410, 439, (52, 59, 64, 68), 2100, (28, 5, 5), 1), (439, 478, (54, 61, 64, 69), 2400, (30, 5, 5), 1),
    (478, 520, (50, 57, 66, 69), 2300, (26, 5, 10), 1), (520, 550, (52, 59, 64, 71), 2700, (28, 10, 20), 1),
    (550, 579, (57, 64, 71, 73), 3400, None, .5), (579, 599, (62, 66, 73, 76), 3600, None, .4), (599, 629, (61, 64, 68, 73), 3000, None, .25),
    (638, 687, (54, 61, 64, 69, 73), 1500, None, 0), (687, 775, (54, 61, 68, 69, 73), 1900, None, 0)]
STEPS = (0, 2, 3, 1, 2, 4, 1, 3)  # which chord note each sixteenth plays; rests come from REST
REST = (0, 0, 1, 0, 0, 1, 0, 1)


def compose():
    pads, subs, drums, bits, bells = Bus(), Bus(), Bus(), Bus(), Bus()
    for a, b, chord, bright, sub, plucks in SECTIONS:
        length = sec(b - a)
        first, last = a == 0, a == 687
        pads.add(pad(chord, length, bright, attack=1.2 if first else .3 if last else .03, release=1.2 if last else .35), sec(a), .5 if first else .8)
        if sub:
            subs.add(wobble_sub(sub[0], length - .02, sub[1], sub[2]), sec(a), .8)
        for i in range(int(length / .1)) if plucks else ():
            if not REST[i % 8]:
                note = chord[STEPS[i % 8] % len(chord)] + 12 + 12 * (i % 5 == 3)
                bells.add(pluck(note, bright=.6 + plucks * .5), sec(a) + i * .1, plucks * (.17 if i % 4 else .25), .6 * np.sin(i * 1.9))
    # the bar grows: a tone that climbs, then the burst of cubes
    t = span(sec(34))
    climb = np.sin(6.283 * np.cumsum(92.5 * 2 ** (np.floor(t / .1) / 6)) / SR) * (t / t[-1]) ** 1.6
    bits.add(np.tanh(3 * climb) * np.where((t / .05).astype(int) % 2, .5, 1), sec(2), .09)
    drums.add(hit(.9, 110, 46, .3), sec(35), .45)
    for f, size in ((124, 1), (199, .9), (286, 1), (353, .95), (410, .7), (439, .95), (478, .8), (520, .9), (638, 1.05), (644, 1)):
        drums.add(hit(dirt=.4 + .3 * size), sec(f), size)
    for f, length, gain in ((124, 1.5, 1), (199, .5, .5), (286, .9, .8), (353, .5, .6), (439, .35, .5), (478, .3, .35), (520, .4, .5), (638, .75, .9), (687, .5, .4)):
        drums.add(swell(length), sec(f) - length, gain * .7)
    for a, b, count, gain in ((3, 34, 22, .05), (34, 46, 46, .1), (76, 96, 40, .08), (123, 134, 26, .08), (158, 165, 26, .1), (200, 213, 36, .09), (241, 249, 20, .08),
                              (339, 351, 26, .07), (433, 440, 34, .11), (439, 470, 26, .05), (518, 550, 110, .1), (551, 556, 10, .06), (637, 652, 80, .12), (683, 703, 50, .07)):
        glitch(bits, a, b, count, gain)
    # hands and machinery: disc ticks, tool docking, arm sliding off, dial and arm snapping in
    for i, f in enumerate(range(168, 199, 5)):
        bits.add(metal(2100 + 60 * i, .12), sec(f), .10, -.2)
    for f, base, gain in ((343, 640, .5), (345, 980, .28), (374, 420, .3), (424, 860, .32), (429, 1240, .2), (495, 560, .5), (497, 900, .25), (508, 700, .45), (510, 1330, .25)):
        bits.add(metal(base), sec(f), gain, .15)
    for f, note in ((550, 85), (565, 80), (579, 88), (592, 81), (599, 85), (614, 78), (644, 73), (687, 85), (697, 81), (703, 78), (712, 73)):
        bells.add(pluck(note, 1.6, .5), sec(f), .16, .3 * np.sin(f))
    return pads.x, subs.x, drums.x, bits.x, bells.x


def duck(x, frames, depth=.55, seconds=.3):
    """Pads step back for a moment on every hit."""
    t = np.arange(N) / SR
    gain = np.ones(N)
    for f in frames:
        d = t - sec(f)
        gain *= 1 - depth * np.where(d >= 0, np.exp(-np.maximum(d, 0) / seconds), 0)
    return x * gain[:, None]


def main(out):
    pads, subs, drums, bits, bells = compose()
    pads = duck(pads, (124, 199, 286, 353, 439, 478, 520, 638, 644))
    dry = pads * .85 + subs * .52 + drums * .75 + bits * 1.0 + bells * 1.0
    mix = dry + reverb(pads * .5 + bells * .9 + bits * .28 + cut(drums, 300, 'high') * .3) * .75
    t = np.arange(N) / SR
    gap = np.ones(N)  # near silence just before the two last hits
    for f in (638, 644):
        gap *= 1 - .93 * ((t > sec(f) - .07) & (t < sec(f)))
    gap = np.convolve(gap, np.ones(96) / 96, 'same')
    mix += cut(mix, 6500, 'high') * 1.1  # open the top
    ride = np.interp(t, [0, 1.6, 4.6, 5, 25.4, 26.5, 27.6, 30.2, SECONDS], [.12, .6, .75, 1, 1, .8, .6, .35, 0])  # quiet start, calm logo
    mix *= ride[:, None]
    mix = cut(mix, 24, 'high') * gap[:, None]
    mix = np.tanh(mix / np.percentile(np.abs(mix), 99.7) * .8)
    mix *= .86 / np.abs(mix).max()
    with wave.open(out, 'wb') as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes((mix * 32767).astype('<i2').tobytes())


if __name__ == '__main__':
    main(sys.argv[1])
