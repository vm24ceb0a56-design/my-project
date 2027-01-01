#!/usr/bin/env python3
"""Pop-up collage effects for your own pictures and clips.

  python3 popfx.py list                                   every effect and what it needs
  python3 popfx.py <effect> in.jpg|in.mp4 out.mp4 [...]   one effect (out.png or out.jpg = a single still)
  python3 popfx.py <effect> --help                        its options and defaults
  python3 popfx.py cut list.json --media folder out.mp4   a whole edit from a cut list
  python3 popfx.py cutout in.jpg out.png                  the subject on transparency
  python3 popfx.py check out.mp4                          counts flashes in a finished file

Needs: numpy, opencv-python, pillow, scikit-image, ffmpeg; onnxruntime for the better cut-out.
Full-frame light/dark flips stay at three a second or fewer, by default. This style flickers; that limit protects photosensitive viewers."""
import argparse, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2
import numpy as np
from core import EFFECTS, Media, Shot, Captions, Writer, grain, to8
from cutout import Cutter
from flashguard import Guard, report
import looks, popups, space, drawing  # noqa: F401  (each registers its effects)

def add_options(p, name):
    for k, v in EFFECTS[name]["opts"].items():
        flag = "--" + k.replace("_", "-")
        if isinstance(v, bool): p.add_argument(flag, type=lambda s: s.lower() in ("1", "yes", "true", "on"), default=v, metavar="yes|no", help=f"default {'yes' if v else 'no'}")
        else: p.add_argument(flag, type=type(v), default=v, metavar=type(v).__name__, help=f"default {v!r}")

def common(p, dur=1.5):
    p.add_argument("--w", type=int, default=1920); p.add_argument("--h", type=int, default=1080); p.add_argument("--fps", type=int, default=30); p.add_argument("--seed", type=int, default=1); p.add_argument("--grain", type=float, default=.028)
    p.add_argument("--cutout", default="auto", choices=["auto", "u2netp", "isnet", "grabcut", "none"], help="how the subject is found (default auto: transparency, then a small local model, then GrabCut)")
    p.add_argument("--keep-shadow", action="store_true", help="do not take the cast shadow off the cut-out (use if it nibbles a grey subject)")
    p.add_argument("--flash-limit", type=float, default=3, help="light/dark flips allowed in any second (default 3; keep it there)")

def one(name, argv):
    e = EFFECTS[name]; p = argparse.ArgumentParser(prog=f"popfx.py {name}", description=f"{e['when']}. Needs {e['needs']}. {e['fn'].__doc__ or ''}"); p.add_argument("src"); p.add_argument("out"); p.add_argument("--len", type=float, default=1.5, help="seconds"); p.add_argument("--start", type=float, default=0, help="where to start in a clip"); p.add_argument("--more", nargs="*", default=[], help="extra pictures or clips"); p.add_argument("--then", default="", help="looks to add on top, e.g. smear,invert"); p.add_argument("--at", type=float, default=.6, help="for a still: the moment, as a share of the length"); common(p)
    add_options(p, name); a = p.parse_args(argv); W, H = a.w // 2 * 2, a.h // 2 * 2; opts = {k: getattr(a, k) for k in e["opts"]}; cut = Cutter(a.cutout, a.keep_shadow); sh = Shot(Media(a.src, a.start), W, H, a.len, a.fps, cut, [Media(m) for m in a.more], a.seed); chain = [s for s in a.then.split(",") if s]
    for s in chain:
        if s not in EFFECTS: p.error(f"--then: no effect called {s}")
    subs = {s: Shot(sh.media, W, H, a.len, a.fps, cut, sh.more, a.seed) for s in chain}
    def frame(t):
        img = e["fn"](sh, t, **opts)
        for s in chain: subs[s].img = img; img = EFFECTS[s]["fn"](subs[s], t)
        return np.float32(np.clip(img, 0, 1))
    if os.path.splitext(a.out)[1].lower() in (".png", ".jpg", ".jpeg"): t = a.len * a.at; cv2.imwrite(a.out, to8(grain(frame(t), int(t * 24), a.grain))); return print(a.out)
    g = Guard(a.flash_limit); w = Writer(a.out, W, H, a.fps); n = max(1, round(a.len * a.fps))
    for i in range(n): t = i / a.fps; img = grain(g.tame(frame(t), t), int(t * 24), a.grain); g.step(to8(img), t); w.add(img)
    w.close(); print(f"{a.out}: {n} frames, {a.len:g} s" + (f"; light held back on {g.held} frame(s) to stay under the flash limit" if g.held else ""))

def main():
    argv = sys.argv[1:]
    if not argv or argv[0] in ("-h", "--help"): return print(__doc__)
    cmd, rest = argv[0], argv[1:]
    if cmd == "list": return print("\n".join(f"{k:10} {v['when']}\n{'':10} source: {v['needs']}" for k, v in EFFECTS.items()))
    if cmd == "cut":
        import cutlist
        p = argparse.ArgumentParser(prog="popfx.py cut"); p.add_argument("list"); p.add_argument("out"); p.add_argument("--media", default="."); p.add_argument("--music", help="a sound file: it is added, and cuts move to its nearest hit"); p.add_argument("--scale", type=float, default=1, help="0.5 = quick half-size preview"); p.add_argument("--only", help="FROM,TO in seconds"); p.add_argument("--stills", help="save the middle of every shot here instead of a film"); common(p)
        p.set_defaults(w=None, h=None, fps=None, seed=None, grain=None); return cutlist.run(p.parse_args(rest))
    if cmd == "cutout":
        p = argparse.ArgumentParser(prog="popfx.py cutout"); p.add_argument("src"); p.add_argument("out"); p.add_argument("--start", type=float, default=0); p.add_argument("--cutout", default="auto"); p.add_argument("--keep-shadow", action="store_true"); a = p.parse_args(rest); m = Media(a.src, a.start); cv2.imwrite(a.out, to8(np.dstack([m.read(0)[0], Cutter(a.cutout, a.keep_shadow).matte(m, 0)]))); return print(a.out)
    if cmd == "check":
        if not rest: raise SystemExit("popfx.py check out.mp4")
        r = report(rest[0]); print(r); ok = r["flashes"] <= 3 and r["red_flashes"] <= 3; print("OK: three flashes a second or fewer" if ok else "TOO MANY FLASHES"); return sys.exit(0 if ok else 1)
    if cmd not in EFFECTS: raise SystemExit(f"no effect called {cmd!r}. Try: popfx.py list")
    one(cmd, rest)
if __name__ == "__main__": main()
