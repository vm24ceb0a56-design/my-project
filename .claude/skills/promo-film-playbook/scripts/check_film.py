#!/usr/bin/env python3
"""Technical check of a finished film: odd single frames, black or frozen stretches, flashes, format, colour tags, sound.

python3 check_film.py film.mp4        exit code 1 when something must be fixed
"""
import json
import subprocess
import sys

import numpy as np

W, H = 96, 54
SIZES = {"whole picture": (96, 54), "a quarter": (48, 27), "a ninth": (32, 18)}
MOST_FLASHES = 3  # full flashes in any one second (WCAG 2.3.1)


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path], capture_output=True, text=True)
    if out.returncode:
        raise SystemExit(out.stderr.strip() or f"cannot read {path}")
    return json.loads(out.stdout)


def frames(path):
    out = subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", "-i", path, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
    if out.stderr:
        print("decoder says:", out.stderr.decode()[:300])
    return np.frombuffer(out.stdout, np.uint8).reshape(-1, H, W, 3).astype(np.float32), bool(out.stderr)


def swings(light):
    """Frames where the light has swung by 10% or more, one way and then the other."""
    found, way, low, high = [], 0, light[0], light[0]
    for i, v in enumerate(light):
        if way >= 0:
            high = max(high, v)
            low = min(low, v) if way == 0 else low
            if high - v >= 0.1 and v < 0.8:
                found.append(i)
                way, low = -1, v
                continue
        if way <= 0:
            low = min(low, v)
            if v - low >= 0.1 and low < 0.8:
                found.append(i)
                way, high = 1, v
    return found


def worst_second(luma, fps, w, h):
    best = (0, 0)
    for y in range(0, H - h + 1, max(1, h // 3)):
        for x in range(0, W - w + 1, max(1, w // 3)):
            hits = swings(luma[:, y : y + h, x : x + w].mean((1, 2)))
            for q in hits:
                best = max(best, (sum(q <= z < q + fps for z in hits) // 2, q))
    return best


def runs(flags, least):
    out, start = [], None
    for i, on in enumerate([*flags, False]):
        if on and start is None:
            start = i
        elif not on and start is not None:
            if i - start >= least:
                out.append((start, i - 1))
            start = None
    return out


def main(path):
    info = probe(path)
    video = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    if video is None:
        raise SystemExit("no picture in this file")
    sound = [s for s in info["streams"] if s["codec_type"] == "audio"]
    top, bottom = map(int, video["r_frame_rate"].split("/"))
    fps, bad = top / bottom, []
    a, broken = frames(path)
    n = len(a)
    print(f"{video['width']}x{video['height']} {video['codec_name']} {fps:g} fps, {n} frames, {n / fps:.2f} s, {int(info['format']['size']) / 1e6:.1f} MB, sound: {'yes' if sound else 'none'}")
    if not sound:
        bad.append("no sound: fine for a silent demo, not for a promo")
    if broken:
        bad.append("the file does not decode cleanly")
    if video.get("pix_fmt") != "yuv420p":
        bad.append(f"pixel format {video.get('pix_fmt')}: many players need yuv420p")
    if video.get("color_space") != "bt709":
        bad.append("not tagged bt709: colours shift between players")
    step, over = np.abs(np.diff(a, axis=0)).mean((1, 2, 3)), np.abs(a[2:] - a[:-2]).mean((1, 2, 3))
    odd = [i + 1 for i in range(n - 2) if min(step[i], step[i + 1]) > 4 and over[i] < 0.45 * min(step[i], step[i + 1])]
    print("single frames that jump out and back:", odd or "none")
    print("hard cuts at frames:", [i + 1 for i in range(n - 1) if step[i] > 25] or "none")
    for name, spans in (("black for 0.25 s or more", runs(a.max((1, 2, 3)) < 16, fps / 4)), ("no change at all for 0.5 s or more", runs(step < 0.02, fps / 2))):
        print(f"{name}:", spans or "none")
        if spans:
            bad.append(f"{name} at frames {spans}: a wanted hold, or a gap?")
    luma = ((a / 255) ** 2.2 * [0.2126, 0.7152, 0.0722]).sum(-1)
    for name, (w, h) in SIZES.items():
        count, at = worst_second(luma, fps, w, h)
        print(f"flashes in the worst second, {name}: {count}" + (f" (from frame {at})" if count else ""))
        if count > MOST_FLASHES and name != "a ninth":
            bad.append(f"{count} flashes a second over {name}: at most {MOST_FLASHES} is safe to watch")
    if odd:
        bad.append("look at the jumping frames: wanted (impact frame) or a fault?")
    print("\nFIX OR EXPLAIN:\n- " + "\n- ".join(bad) if bad else "\nCLEAN")
    return 1 if bad else 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    sys.exit(main(sys.argv[1]))
