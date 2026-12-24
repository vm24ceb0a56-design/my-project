"""Sounds built from nothing: every voice returns a mono array at 48 kHz, about full scale. No samples, so no licences."""
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000


def span(seconds):
    return np.arange(max(1, round(seconds * SR))) / SR


def noise(n, seed):
    return np.random.default_rng(seed).standard_normal(n)


def decay(t, attack, fall):
    return np.minimum(t / max(attack, 1e-5), 1) * np.exp(-np.maximum(t - attack, 0) / fall)


def cut(x, freq, kind, order=2):
    return sosfilt(butter(order, np.clip(np.asarray(freq) / (SR / 2), 1e-4, 0.99), kind, output="sos"), x)


def glide(freqs, phase=0.0):
    return np.sin(2 * np.pi * np.cumsum(freqs) / SR + phase)


def sweep_filter(x, centre, width=0.5):
    """Band-pass whose centre moves with time: a state-variable filter solved in short overlapping blocks."""
    size, hop, out = 2048, 512, np.zeros(len(x) + 4096)
    window, freqs = np.hanning(size), np.fft.rfftfreq(size, 1 / SR)
    padded = np.concatenate([x, np.zeros(size)])
    for i in range(0, len(x), hop):
        f0 = centre[min(i + size // 2, len(centre) - 1)]
        gain = np.exp(-((np.log2(np.maximum(freqs, 1) / f0) / width) ** 2))
        out[i : i + size] += np.fft.irfft(np.fft.rfft(padded[i : i + size] * window) * gain) * window
    return out[: len(x)] / 1.5


def level(x, peak=1.0):
    return x / (np.abs(x).max() + 1e-9) * peak


# 1. Punch: the first few thousandths of a second
def snap(seed=1, bright=1.0):
    t = span(0.09)
    return level(cut(noise(len(t), seed), 900 * bright, "high") * decay(t, 0.0004, 0.006) + 0.9 * glide(260 + 2400 * np.exp(-t / 0.006)) * decay(t, 0.0004, 0.022))


def thump(low=46, seed=2):
    t = span(0.9)
    body = glide(low + 190 * np.exp(-t / 0.028)) * decay(t, 0.001, 0.19)
    return level(np.tanh(2.2 * body) + 0.35 * cut(noise(len(t), seed), [90, 700], "band") * decay(t, 0.001, 0.07))


# 2. Tone: excitement and what is coming
def riser(seconds=1.5, low=90, high=900, seed=3):
    t = span(seconds)
    p = t / seconds
    wobble = 1 + 0.012 * np.sin(2 * np.pi * (5 + 14 * p) * t)
    f = low * (high / low) ** (p**1.6) * wobble
    chord = sum(glide(f * k, k) / (1 + i) for i, k in enumerate((1, 1.4983, 2.004, 3.01)))
    hiss = sweep_filter(noise(len(t), seed), 300 * 30**p, 0.6)
    sweep = chord * 0.5 + hiss
    comb = sweep + 0.6 * np.interp(np.arange(len(t)) - (0.004 - 0.0034 * p) * SR, np.arange(len(t)), sweep, left=0)  # flanger
    return level(comb * p**2.2 * np.minimum((seconds - t) / 0.012, 1))


def energy(seconds=2.0, root=110, seed=4):
    """A held, buzzing field: detuned saws opened and closed by a slow filter."""
    t = span(seconds)
    saw = sum(2 * ((root * d * t + s * seed / 4) % 1) - 1 for d, s in ((1, 0), (1.007, 0.3), (0.5, 0.1), (1.5, 0.7), (2.01, 0.5)))
    moved = sweep_filter(saw, 500 + 420 * np.sin(2 * np.pi * 0.9 * t) + 900 * t / seconds, 1.1)
    return level(moved * (0.72 + 0.28 * np.sin(2 * np.pi * 17 * t)) * np.minimum(t / 0.05, 1) * np.minimum((seconds - t) / 0.2, 1))


def glint(pitch=2600, seed=5):
    t = span(1.1)
    parts = ((1, 1, 0.34), (2.76, 0.5, 0.2), (5.4, 0.3, 0.12), (1.503, 0.35, 0.28), (8.93, 0.12, 0.06))
    return level(sum(a * glide(np.full(len(t), min(pitch * k, 20000)), seed * k) * decay(t, 0.0015, d) for k, a, d in parts))


def bell_low(pitch=98, seed=0):
    t = span(2.6)
    return level(sum(a * glide(np.full(len(t), pitch * k), seed * k) * decay(t, 0.004, d) for k, a, d in ((1, 1, 0.9), (2.01, 0.6, 0.55), (2.74, 0.4, 0.35), (4.07, 0.2, 0.2))))


# 3. Physics: what the eye sees
def whoosh(seconds=0.5, low=250, high=4200, peak=0.6, seed=6):
    t = span(seconds)
    p = t / seconds
    rise = np.where(p < peak, (p / peak) ** 2, ((1 - p) / (1 - peak)) ** 1.5)
    return level(sweep_filter(noise(len(t), seed), low + (high - low) * rise, 0.7) * rise)


def cloth(seconds=0.22, seed=7):
    t = span(seconds)
    flutter = np.interp(t, np.linspace(0, seconds, 9), np.random.default_rng(seed).uniform(0.15, 1, 9))
    return level(cut(noise(len(t), seed), [500, 5200], "band") * flutter * np.sin(np.pi * t / seconds) ** 1.3)


def crack(seconds=0.5, seed=8, grains=26):
    """Stone or ice giving way: many tiny breaks, close together at first."""
    rng, t = np.random.default_rng(seed), span(seconds)
    out = np.zeros(len(t))
    for _ in range(grains):
        at, size = int(rng.beta(1, 2.6) * len(t) * 0.92), rng.uniform(0.25, 1)
        g = span(rng.uniform(0.004, 0.035))
        piece = cut(noise(len(g), int(rng.integers(1e9))), [rng.uniform(250, 1500), rng.uniform(2500, 9000)], "band") * decay(g, 0.0003, 0.006) * size
        piece += 0.5 * size * glide(rng.uniform(180, 900) * np.exp(-g / 0.03)) * decay(g, 0.0004, 0.008)
        piece = piece[: len(out) - at]
        out[at : at + len(piece)] += piece
    return level(np.tanh(out * 1.6))


def debris(seconds=1.8, seed=9):
    t = span(seconds)
    small = crack(seconds, seed, 90) * np.exp(-t / (seconds * 0.4))
    dust = cut(noise(len(t), seed + 1), [180, 1800], "band") * decay(t, 0.02, seconds * 0.3)
    return level(small + 0.55 * level(dust))


def zap(seconds=0.45, seed=10):
    rng, t = np.random.default_rng(seed), span(seconds)
    jumps = np.repeat(rng.uniform(0.3, 1, len(t) // 300 + 1), 300)[: len(t)]
    arc = np.sign(np.sin(2 * np.pi * np.cumsum(90 + 900 * jumps) / SR)) * jumps
    return level(cut(arc * 0.5 + noise(len(t), seed) * (jumps > 0.72), [700, 9000], "band") * decay(t, 0.001, seconds * 0.35))


# 4. Weight and air
def sub(seconds=1.4, start=88, end=30, seed=0):
    t = span(seconds)
    return level(np.tanh(1.5 * glide(end + (start - end) * np.exp(-t / (seconds * 0.16)), seed)) * decay(t, 0.004, seconds * 0.33))


def boom(seconds=2.6, seed=11):
    t = span(seconds)
    roar = cut(noise(len(t), seed), 240, "low", 3) * decay(t, 0.004, seconds * 0.24)
    fire = sweep_filter(noise(len(t), seed + 1), 180 + 3800 * np.exp(-t / 0.14), 1.3) * decay(t, 0.002, seconds * 0.13)
    return level(np.tanh(1.8 * level(roar)) + 0.9 * level(fire) + 0.8 * sub(seconds, 110, 27))


def air(seconds=4.0, seed=12, low=70, high=900):
    t = span(seconds)
    drift = 1 + 0.35 * np.sin(2 * np.pi * 0.31 * t + seed) + 0.2 * np.sin(2 * np.pi * 0.83 * t)
    return level(cut(noise(len(t), seed), [low, high], "band") * drift * np.minimum(np.minimum(t, seconds - t) / 0.35, 1))


def suck(seconds=0.6, seed=13):
    """A hit played backwards: pulls into the next sound."""
    return level(boom(seconds, seed)[::-1] * np.minimum((seconds - span(seconds)) / 0.004, 1))


VOICES = {f.__name__: f for f in (snap, thump, riser, energy, glint, bell_low, whoosh, cloth, crack, debris, zap, sub, boom, air, suck)}
