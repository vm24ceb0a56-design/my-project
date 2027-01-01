#!/usr/bin/env python3
"""Last step of matching a reference: make the mix swell and fall like it in every pitch range.

python3 follow.py mix.wav reference.wav out.wav [--start 8.2] [--seconds 6.1] [--fill 0.8] [--strength 0.8]

1. Fill: where the mix is thinner than the reference, new flanged air and a buzzing field are added, made here from nothing.
2. Level: each pitch range is turned up or down over time (at most 9 dB up, 15 dB down) toward the reference's loudness.
Only loudness numbers are taken from the reference. None of its audio goes into the result.
"""
import argparse
import sys

import numpy as np
from scipy.signal import istft, stft

from match import EDGES, WINDOW
from score import CEILING, db, limit, load, loudness, true_peak, write
from voices import SR, energy, noise

HOP = WINDOW // 4
UP, DOWN = 9, 15  # dB
QUIET = 1e-9


def spectrum(x):
    return stft(x, SR, nperseg=WINDOW, noverlap=WINDOW - HOP)[2]


def smooth(rows, width=5):
    return np.apply_along_axis(np.convolve, 1, rows, np.ones(width) / width, "same")


def power(spec):
    hz = np.fft.rfftfreq(WINDOW, 1 / SR)
    return smooth(np.stack([(np.abs(spec[(hz >= lo) & (hz < hi)]) ** 2).sum(0) for lo, hi in zip(EDGES, EDGES[1:])]))


def spread(gains):
    """Band gains (dB) to a gain for every frequency, without steps between the bands."""
    hz = np.maximum(np.fft.rfftfreq(WINDOW, 1 / SR), 20)
    middles = np.log2([(lo * hi) ** 0.5 for lo, hi in zip(EDGES, EDGES[1:])])
    return np.stack([np.interp(np.log2(hz), middles, g) for g in gains.T], 1)


def flanged(n, seed):
    t = np.arange(n) / SR
    x = noise(n, seed)
    late = np.interp(np.arange(n) - (0.0035 + 0.003 * np.sin(2 * np.pi * 0.45 * t + seed)) * SR, np.arange(n), x, left=0)
    return x + 0.85 * late


def texture(n, seed):
    """Something to shape: air for the high ranges, a moving field of low notes for the middle."""
    seconds = n / SR + 0.05
    field = sum(energy(seconds, root, seed + i)[:n] for i, root in enumerate((52, 78, 117)))
    return flanged(n, seed) / 3 + field


def fit(spec, wanted, strength, up):
    gain = 10 * np.log10((wanted + QUIET) / (power(spec) + QUIET))
    return spec * 10 ** (spread(np.clip(gain * strength, -DOWN, up)) / 20)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mix"), ap.add_argument("reference"), ap.add_argument("out")
    ap.add_argument("--start", type=float, default=0), ap.add_argument("--seconds", type=float)
    ap.add_argument("--fill", type=float, default=0.8), ap.add_argument("--strength", type=float, default=0.8)
    a = ap.parse_args()
    mix = load(a.mix, stereo=True)
    ref = load(a.reference)[round(a.start * SR) :][: round((a.seconds or len(mix) / SR) * SR)]
    n, target = len(mix), loudness(mix)
    if len(ref) < n - 0.05 * SR:
        raise SystemExit(f"the reference has only {len(ref) / SR:.2f} s from --start, the mix is {n / SR:.2f} s")
    ref = np.pad(ref[:n], (0, n - len(ref[:n])))
    ref = ref * np.sqrt((mix.mean(1) ** 2).mean() / (ref**2).mean())
    wanted, middle = power(spectrum(ref)), power(spectrum(mix.mean(1)))
    missing = np.maximum(wanted - middle, 0) * a.fill
    sides = []
    for side in (0, 1):
        base = spectrum(texture(n, 21 + side))
        extra = base * 10 ** (spread(np.clip(10 * np.log10((missing + QUIET) / (power(base) + QUIET)), -90, 30)) / 20)
        sides.append(spectrum(mix[:, side]) + extra)
    both = power((sides[0] + sides[1]) / 2)
    gain = 10 ** (spread(np.clip(10 * np.log10((wanted + QUIET) / (both + QUIET)) * a.strength, -DOWN, UP)) / 20)
    out = np.stack([istft(s * gain, SR, nperseg=WINDOW, noverlap=WINDOW - HOP)[1][:n] for s in sides], 1)
    for _ in range(4):
        out = limit(out * db(np.clip(target - loudness(out), -12, 9)), db(CEILING - 0.8))
    out = out * db(min(0, CEILING - true_peak(out)))
    write(a.out, out)
    print(f"{a.out}: {loudness(out):.1f} LUFS, true peak {true_peak(out):.1f} dB")


if __name__ == "__main__":
    sys.exit(main())
