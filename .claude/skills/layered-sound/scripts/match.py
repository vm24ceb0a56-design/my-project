#!/usr/bin/env python3
"""Pick free samples that hit like a reference: same moments, same weight in every pitch range.

python3 match.py reference.wav samples.txt cues.json [--start 8.2] [--seconds 6.1] [--fps 30] [--layers 60]

samples.txt lists sound files, one path a line (choose the kind of sounds you want in there first).
--keep story.json: cues you chose yourself, in the cues.json format (a punch where the punch is). They stay in, only their
gains are set; the search then fills what is still missing. It only measures how loud each pitch range is over time. No audio of the reference goes into the result.
"""
import argparse
import json
import os
import sys
from pathlib import Path

import numpy as np
from scipy.optimize import lsq_linear

from score import load, shape
from voices import SR

EDGES = (30, 60, 120, 250, 500, 1000, 2000, 4000, 8000, 16000)
RATE = 60  # measurements a second
WINDOW = 2048
SPEEDS = (0.5, 0.75, 1.0, 1.35)
FLOOR = 1e-3  # quieter than this counts as silence
WEIGHT = 0.88  # 1 = quiet moments matter as much as loud ones
STORY = 0.4  # a chosen sound keeps at least this share of its own best level, so the fill cannot bury it


def bands(x):
    hop = SR // RATE
    x = np.pad(x, (WINDOW // 2, WINDOW))
    frames = np.lib.stride_tricks.sliding_window_view(x, WINDOW)[: len(x) - WINDOW : hop]
    power = np.abs(np.fft.rfft(frames * np.hanning(WINDOW), axis=1)) ** 2
    hz = np.fft.rfftfreq(WINDOW, 1 / SR)
    return np.stack([power[:, (hz >= lo) & (hz < hi)].sum(1) for lo, hi in zip(EDGES, EDGES[1:])], 1)


def calm(power):
    """Average over 5 measurements: the ear hears the swell, not the flicker."""
    return np.apply_along_axis(np.convolve, 0, power, np.ones(5) / 5, "same")


def hits(power, least=2.4):
    """Moments where many pitch ranges jump up together."""
    rise = np.maximum(np.diff(10 * np.log10(power + 1e-6), axis=0), 0).mean(1)
    return [i + 1 for i in range(1, len(rise) - 1) if rise[i] >= least and rise[i] == rise[max(0, i - 2) : i + 3].max()]


def library(paths, longest):
    """Every sample at several speeds, forwards, plus backwards for swells that end on a hit."""
    out = []
    for path in paths:
        raw = load(path)
        if not np.abs(raw).max() > 1e-3:
            continue
        for speed in SPEEDS:
            for back in (False, True) if len(raw) / SR > 0.6 and speed in (0.75, 1.0) else (False,):
                sound = shape(raw / np.abs(raw).max(), speed, longest, back)
                out.append({"file": str(path), "speed": speed, "reverse": back, "seconds": np.ceil(len(sound) / SR * 1000) / 1000, "power": calm(bands(sound))})
    return out


def lay(power, at, length):
    out = np.zeros((length, len(EDGES) - 1))
    first, start = max(0, -at), max(0, at)
    part = power[first : first + length - start]
    out[start : start + len(part)] = part
    return out


def slide(spectra, picture, size):
    """How well every sound lines up with the picture when it starts at any moment (row = sound, column = start)."""
    wanted = np.fft.rfft(picture, size, axis=0).T.astype(np.complex64)
    return np.fft.irfft(np.einsum("sbf,bf->sf", spectra.conj(), wanted, optimize=True), size, axis=1)


def solve(columns, goal, least):
    return np.maximum(lsq_linear(np.stack(columns, 1), goal, (least, np.inf), max_iter=60).x, 0)


def pick(target, sounds, moments, layers, story=(), repeat=3):
    """Set the chosen sounds, then add the sound that closes the gap most and set all gains again; repeat."""
    length, weight = len(target), 1 / (target + FLOOR) ** WEIGHT
    size = length + max(len(s["power"]) for s in sounds) + 1
    padded = np.zeros((len(sounds), len(EDGES) - 1, size), np.float32)
    for i, sound in enumerate(sounds):
        padded[i, :, : len(sound["power"])] = sound["power"].T
    spots = np.array([[m - (len(s["power"]) if s["reverse"] else 0) for m in moments] for s in sounds])
    row = np.arange(len(sounds))[:, None]
    strength = np.sqrt(np.maximum(slide(np.fft.rfft(padded**2, axis=2).astype(np.complex64), weight**2, size)[row, spots % size], 1e-12))
    spectra = np.fft.rfft(padded, axis=2).astype(np.complex64)
    del padded
    names = np.array([s["file"] for s in sounds])
    goal, chosen, free = (target * weight).ravel(), [], np.ones(spots.shape, bool)
    columns = [(lay(s["power"], s["spot"], length) * weight).ravel() for s in story]
    gains = solve(columns, goal, np.zeros(len(story))) if story else np.zeros(0)
    least = [max(g, 0.05 * goal @ c / (c @ c + 1e-12)) * STORY for g, c in zip(gains, columns)]
    rest = goal - (np.stack(columns, 1) @ gains if story else 0)
    for _ in range(layers):
        score = slide(spectra, rest.reshape(length, -1) * weight, size)[row, spots % size] / strength * free
        i, k = np.unravel_index(int(score.argmax()), score.shape)
        if score[i, k] <= 1e-6:
            break
        at = int(spots[i, k])
        chosen.append({**{n: v for n, v in sounds[i].items() if n != "power"}, "spot": at})
        same = (names == names[i])[:, None]
        free &= ~(same & (np.abs(spots - at) < 6))  # the same recording twice at once adds nothing
        if sum(c["file"] == names[i] for c in chosen) >= repeat:
            free &= ~same
        columns.append((lay(sounds[i]["power"], at, length) * weight).ravel()), least.append(0)
        gains = solve(columns, goal, np.array(least))
        rest = goal - np.stack(columns, 1) @ gains
    return chosen, gains, 1 - np.linalg.norm(rest) / np.linalg.norm(goal)


def layer_of(sound, power):
    share = power.sum(0) / power.sum()
    if share[:2].sum() > 0.7:
        return "sub"
    return "transient" if sound["seconds"] < 0.35 else "physical"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("reference", type=Path), ap.add_argument("samples", type=Path), ap.add_argument("cues", type=Path)
    ap.add_argument("--start", type=float, default=0), ap.add_argument("--seconds", type=float)
    ap.add_argument("--keep", type=Path), ap.add_argument("--repeat", type=int, default=3, help="uses of one recording")
    ap.add_argument("--fps", type=float, default=30), ap.add_argument("--layers", type=int, default=60), ap.add_argument("--longest", type=float, default=2.6)
    a = ap.parse_args()
    ref = load(a.reference)[round(a.start * SR) :]
    ref = ref[: round(a.seconds * SR)] if a.seconds else ref
    if not len(ref):
        ap.error("nothing of the reference is left after --start")
    exact = bands(ref)
    target = calm(exact)
    grid = sorted(set(hits(exact)) | set(range(0, len(target), 12)))  # hits, and a loose grid for held sounds
    sounds = library([Path(p) for p in a.samples.read_text().split("\n") if p.strip()], a.longest)
    print(f"{len(sounds)} variants, {len(grid)} moments", flush=True)
    sheet = json.loads(a.keep.read_text()) if a.keep else {}
    beat = a.fps / sheet.get("fps", 30)  # the story may count in other frames
    home, story = a.cues.resolve().parent, []
    for cue in sheet.get("cues", []):
        if "file" not in cue:
            raise SystemExit(f"--keep takes cues with a file only; the one at {cue['at']} has none. Add built-in voices to {a.cues} afterwards")
        path = a.keep.parent / cue["file"]
        sound = shape(load(path), cue.get("speed", 1.0), cue.get("seconds"), cue.get("reverse", False))
        at = cue["at"] * beat
        story.append({**cue, "at": round(at, 2), "file": os.path.relpath(path, home), "spot": round(at / a.fps * RATE), "power": calm(bands(sound))})
    chosen, gains, fit = pick(target, sounds, grid, a.layers, story, a.repeat)
    power = {(s["file"], s["speed"], s["reverse"]): s["power"] for s in sounds}
    cues = [{**{k: v for k, v in c.items() if k not in ("spot", "power")}, "gain": round(float(10 * np.log10(g + 1e-9)), 1)} for c, g in zip(story, gains)]
    for c, g in zip(chosen, gains[len(story) :]):
        if g <= 1e-7:
            continue
        cues.append({"at": round(c["spot"] / RATE * a.fps, 2), "layer": layer_of(c, power[(c["file"], c["speed"], c["reverse"])]), "file": os.path.relpath(c["file"], home), "speed": c["speed"],
                     **({"reverse": True} if c["reverse"] else {}), "seconds": c["seconds"], "gain": round(float(10 * np.log10(g) - 20 * np.log10(np.abs(load(c["file"])).max())), 1), "pan": 0})
    cues.sort(key=lambda c: c["at"])
    kept = {"loudness": sheet["loudness"]} if "loudness" in sheet else {}
    if "gaps" in sheet:
        kept["gaps"] = [[start * beat, end * beat, stays] for start, end, stays in sheet["gaps"]]
    a.cues.write_text(json.dumps({"seconds": round(len(ref) / SR, 3), "fps": a.fps, **kept, "cues": cues}, indent=1))
    print(f"{len(cues)} cues in {a.cues}; loudness picture explained: {fit:.0%}")


if __name__ == "__main__":
    sys.exit(main())
