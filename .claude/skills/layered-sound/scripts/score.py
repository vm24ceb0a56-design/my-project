#!/usr/bin/env python3
"""Turn a cue sheet into finished sound and put it on the film.

python3 score.py cues.json out.wav [--film silent.mp4 --into film.mp4] [--stems folder]

cues.json: {"seconds": 6.7, "fps": 30, "gaps": [[108.6, 110.4, 0.04]], "cues": [
  {"at": 57, "layer": "sub", "voice": "sub", "gain": -4, "pan": 0, "args": {"seconds": 1.2}, "note": "fist lands"}]}
"at" counts frames of "fps". gain is in dB. gaps: from, to, how loud it stays (near-silence before a big hit).
A cue may use "file": "kick.wav" (your own recording or a free sample) in place of "voice", with optional
"speed" (0.5 = an octave lower and twice as long), "seconds" (cut to length with a fade) and "reverse": true.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import fftconvolve, resample_poly

from voices import SR, VOICES, cut, noise, span

LAYERS = ("transient", "tonal", "physical", "sub", "ambient")
DRIVE = {"transient": 1.5, "tonal": 1.3, "physical": 1.4, "sub": 1.2, "ambient": 1.0}  # saturation: density without peaks
ROOM = {"transient": 0.10, "tonal": 0.30, "physical": 0.20, "sub": 0.0, "ambient": 0.15}
LOUDNESS, CEILING = -14.0, -1.2  # LUFS for social video; dB below full scale


def db(value):
    return 10 ** (value / 20)


def load(path, stereo=False):
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "2" if stereo else "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    if out.returncode or not out.stdout:
        raise SystemExit(f"cannot read sound {path}: {out.stderr.decode().strip()}")
    sound = np.frombuffer(out.stdout, np.float32).astype(float)
    return sound.reshape(-1, 2) if stereo else sound


def room(seconds=1.9):
    t = span(seconds)
    tail = np.stack([cut(noise(len(t), 100 + side), [160, 6500], "band") * np.exp(-t / (seconds * 0.2)) for side in (0, 1)], 1)
    return tail / np.sqrt((tail**2).sum(0))


def compress(x, threshold=-17, ratio=3.2, attack=0.006, release=0.13):
    """One gain for both sides, so the picture does not wander. Fast to push down, slow to let go."""
    step = 48
    peaks = np.abs(x[: len(x) // step * step]).max(1).reshape(-1, step).max(1)
    over = np.maximum(20 * np.log10(peaks + 1e-9) - threshold, 0) * (1 - 1 / ratio)
    smooth, held = np.zeros(len(over)), 0.0
    for i, want in enumerate(over):
        held += (want - held) * (1 - np.exp(-step / SR / (attack if want > held else release)))
        smooth[i] = held
    return x * db(-np.interp(np.arange(len(x)), np.arange(len(smooth)) * step, smooth))[:, None]


def limit(x, ceiling):
    """Look 3 ms ahead and turn down before a peak arrives."""
    hold = int(0.003 * SR)
    need = np.minimum(1, ceiling / (np.abs(x).max(1) + 1e-9))
    blocks = np.pad(need, (hold, hold), constant_values=1)
    low = np.lib.stride_tricks.sliding_window_view(blocks, 2 * hold + 1).min(1)
    return x * np.convolve(np.pad(low, hold, mode="edge"), np.hanning(2 * hold + 1) / np.hanning(2 * hold + 1).sum(), "valid")[:, None]


def true_peak(x):
    return 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max() + 1e-9)


def write(path, x):
    raw = x.astype(np.float32).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(path)], input=raw, check=True)


def loudness(x):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128", "-f", "null", "-"], input=x.astype(np.float32).tobytes(), capture_output=True)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out.stderr.decode())[-1])


def shape(sound, speed=1.0, seconds=None, reverse=False):
    """Pitch and length together like tape, then trim. match.py uses this too, so its guesses sound as measured."""
    if not 0.2 <= speed <= 5:
        raise SystemExit(f"speed {speed} is outside 0.2 to 5")
    if speed != 1:
        sound = resample_poly(sound, 100, round(100 * speed))
    if reverse:
        sound = sound[::-1]
    if seconds and seconds * SR < len(sound):
        sound = sound[: round(seconds * SR)]
        fall = min(len(sound), round(min(0.12, seconds * 0.4) * SR))
        sound = np.r_[sound[: len(sound) - fall], sound[len(sound) - fall :] * np.linspace(1, 0, fall) ** 1.5]
    return sound


def place(cue, bed, fps, folder):
    if "file" in cue:
        sound = shape(load(folder / cue["file"]), cue.get("speed", 1.0), cue.get("seconds"), cue.get("reverse", False))
    elif cue.get("voice") in VOICES:
        sound = VOICES[cue["voice"]](**cue.get("args", {}))
    else:
        raise SystemExit(f"unknown voice {cue.get('voice')!r}; choose from {', '.join(VOICES)}")
    if cue.get("layer") not in LAYERS:
        raise SystemExit(f"cue at {cue['at']}: layer must be one of {', '.join(LAYERS)}")
    start, skip = round(cue["at"] / fps * SR), 0
    if start < 0:
        start, skip = 0, -start
    sound = sound[skip : skip + max(0, len(bed) - start)] * db(cue.get("gain", 0))
    angle = (np.clip(cue.get("pan", 0), -1, 1) + 1) * np.pi / 4
    bed[start : start + len(sound)] += np.stack([sound * np.cos(angle), sound * np.sin(angle)], 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cues", type=Path), ap.add_argument("out")
    ap.add_argument("--film"), ap.add_argument("--into"), ap.add_argument("--stems", type=Path)
    a = ap.parse_args()
    if bool(a.film) != bool(a.into):
        ap.error("--film and --into go together")
    sheet = json.loads(a.cues.read_text())
    fps, total = sheet.get("fps", 30), round(sheet["seconds"] * SR)
    beds = {name: np.zeros((total, 2)) for name in LAYERS}
    for cue in sheet["cues"]:
        place(cue, beds[cue.get("layer")] if cue.get("layer") in LAYERS else np.zeros((1, 2)), fps, a.cues.parent)
    gate = np.ones(total)
    for start, end, stays in sheet.get("gaps", []):
        i, j = round(start / fps * SR), round(end / fps * SR)
        gate[i:j] = stays
    ramp = np.hanning(int(0.008 * SR))
    gate = np.convolve(np.pad(gate, len(ramp) // 2, mode="edge"), ramp / ramp.sum(), "same")[len(ramp) // 2 :][:total]
    tail, mix = room(), np.zeros((total, 2))
    for name, bed in beds.items():
        wet = np.stack([fftconvolve(bed[:, s], tail[:, s])[:total] for s in (0, 1)], 1) * ROOM[name]
        bed = np.tanh(bed * DRIVE[name]) / np.tanh(DRIVE[name]) if name != "ambient" else bed
        if name != "sub":  # leave the lowest octave to the sub layer
            bed = np.stack([cut(bed[:, s], 38, "high") for s in (0, 1)], 1)
        beds[name] = (bed + wet) * gate[:, None]
        mix += beds[name]
    mix = compress(mix * 0.7)
    fade = np.minimum(np.arange(total)[::-1] / (0.12 * SR), 1)[:, None]
    mix = np.tanh(mix * 1.1) * fade
    for _ in range(4):  # louder pushes the limiter harder, so approach the target
        mix = limit(mix * db(np.clip(sheet.get("loudness", LOUDNESS) - loudness(mix), -12, 9)), db(CEILING - 0.8))
    mix *= db(min(0, CEILING - true_peak(mix)))  # peaks between the samples count too
    write(a.out, mix)
    if a.stems:
        a.stems.mkdir(parents=True, exist_ok=True)
        for name, bed in beds.items():
            write(a.stems / f"{name}.wav", limit(bed, db(CEILING)))
    peak = true_peak(mix)
    print(f"{a.out}: {len(sheet['cues'])} cues, {loudness(mix):.1f} LUFS, true peak {peak:.1f} dB")
    if a.film:
        length = float(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=duration", "-of", "csv=p=0", a.film], capture_output=True, text=True, check=True).stdout.strip().strip(",") or 0)
        if length and abs(length - sheet["seconds"]) > 0.1:
            print(f"WARNING: the film is {length:.2f} s, the cue sheet {sheet['seconds']} s")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.film, "-i", a.out, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", a.into], check=True)
        print("film with sound:", a.into)
    return 1 if peak > CEILING + 0.1 else 0


if __name__ == "__main__":
    sys.exit(main())
