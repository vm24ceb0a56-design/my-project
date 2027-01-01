"""Assembles a finished edit from a cut list: beat-timed shots, joins, fixed captions, grain, flash limit, optional music.

JSON: {"bpm": 120, "fps": 30, "size": [1920, 1080], "captions": {"tl": "NAME|DEC 2026", "tr": "TITLE", "bc": "small line"},
       "shots": [{"src": "a.jpg", "fx": "xray", "len": "1b", "then": ["smear"], "out": "smear", "tint": "#e00812"}, ...]}
Text: one shot a line:  a.jpg  xray+thermal  12f  out=smear tint=#e00812     (# at the start of a line is a comment; @bpm 120 and @tl NAME set the rest)
len: 12f = frames of 1/30 s, 1b = beats, 0.4 = seconds. Extra keys go to the effect."""
import json, os, re, subprocess
import cv2
import numpy as np
from core import EFFECTS, Media, Shot, Captions, Writer, grain, to8, seg, smooth, mix, REF_FPS
import looks, popups, space, drawing  # noqa: F401  (each registers its effects)
from cutout import Cutter
from flashguard import Guard
from space import stretch, leak

OWN = {"src", "fx", "then", "len", "in", "out", "more", "start", "speed", "seed", "flip", "note", "invert", "snap", "line", "direction"}
def value(s):
    if s.lower() in ("yes", "true", "no", "false"): return s.lower() in ("yes", "true")
    try: return int(s) if re.fullmatch(r"-?\d+", s) else float(s)
    except ValueError: return s
def parse(path):
    if not os.path.isfile(path): raise SystemExit(f"no such cut list: {path}")
    with open(path, encoding="utf-8") as f: raw = f.read()
    if raw.lstrip().startswith("{"):
        try: return json.loads(raw)
        except json.JSONDecodeError as e: raise SystemExit(f"{path}: line {e.lineno}: {e.msg}")
    d = {"captions": {}, "shots": []}
    for no, line in enumerate(raw.splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#"): continue
        if line.startswith("@"):
            k, _, v = line[1:].partition(" "); (d["captions"] if k in ("tl", "tr", "bc", "note") else d)[k] = v if k in ("tl", "tr", "bc", "note") else value(v); continue
        w = re.findall(r'(?:[^\s"]|"[^"]*")+', line)
        if len(w) < 3: raise SystemExit(f"{path}: line {no}: want  file  effect  length")
        fx = w[1].split("+"); s = {"src": w[0].strip('"'), "fx": fx[0], "then": fx[1:], "len": w[2]}
        for o in w[3:]: k, _, v = o.partition("="); v = v.replace('"', ""); s[k] = v.split(",") if k == "more" else value(v)
        d["shots"].append(s)
    return d
def seconds(v, bpm):
    s = str(v); 
    try: return float(s[:-1]) / REF_FPS if s.endswith("f") else float(s[:-1]) * 60 / bpm if s.endswith("b") else float(s)
    except ValueError: raise SystemExit(f"length {v!r}? Use 12f, 1b or 0.4")

def hits(path):
    """Times of the hits in a sound file: where the spectrum suddenly rises."""
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "22050", "-f", "s16le", "-"], capture_output=True)
    if p.returncode: raise SystemExit(f"can't read the music: {p.stderr.decode().strip()}")
    x = np.frombuffer(p.stdout, np.int16) / 32768; h = 220; n = len(x) // h - 3; w = np.lib.stride_tricks.sliding_window_view(x, h * 4)[::h][:n] * np.hanning(h * 4); f = np.log1p(20 * np.abs(np.fft.rfft(w, axis=1))); e = np.maximum(np.diff(f, axis=0), 0).sum(1); e = (e - e.mean()) / (e.std() + 1e-9)
    return np.array([(i + 2) * h / 22050 for i in range(4, len(e) - 4) if e[i] > 1.2 and e[i] == e[i - 4:i + 5].max()])

class Item:
    def __init__(self, s, i, ctx):
        self.s, self.i, (root, W, H, fps, bpm, cut, seed) = s, i, ctx; where = f"shot {i + 1}"
        self.names = [s.get("fx", "plain")] + ([s["then"]] if isinstance(s.get("then"), str) else list(s.get("then", [])))
        for n in self.names:
            if n not in EFFECTS: raise SystemExit(f"{where}: no effect called {n!r}")
        known = set().union(*(EFFECTS[n]["opts"] for n in self.names)); odd = set(s) - OWN - known
        if odd: raise SystemExit(f"{where} ({self.names[0]}): unknown setting {sorted(odd)}. It knows {sorted(known)}")
        if "src" not in s: raise SystemExit(f"{where}: no src")
        load = lambda p: Media(os.path.join(root, p), s.get("start", 0), s.get("speed", 1)); self.dur = seconds(s.get("len", "1b"), bpm); self.media = load(s["src"]); more = s.get("more", []); more = [more] if isinstance(more, str) else more
        self.shots = [Shot(self.media, W, H, self.dur, fps, cut, [load(m) for m in more], s.get("seed", seed)) for _ in self.names]; self.flip = bool(s.get("invert", False)); self.can = s.get("flip", all(EFFECTS[n]["flips"] for n in self.names)); self.opts = [{k: v for k, v in s.items() if k in EFFECTS[n]["opts"] and not (j and k in EFFECTS[self.names[0]]["opts"])} for j, n in enumerate(self.names)]
    def frame(self, t):
        img = None
        for sh, n, o in zip(self.shots, self.names, self.opts): sh.dur = self.dur; sh.img = img; img = np.float32(np.clip(EFFECTS[n]["fn"](sh, t, **o), 0, 1))
        return 1 - img if self.flip else img
    def free(self):
        for sh in self.shots: sh.memo.clear(); sh.img = None

def run(a):
    d = parse(a.list); W, H = d.get("size", [1920, 1080]); W, H = a.w or W, a.h or H; W, H = int(W * a.scale) // 2 * 2, int(H * a.scale) // 2 * 2; fps = a.fps or d.get("fps", 30); bpm = d.get("bpm", 120); seed = a.seed or d.get("seed", 1); gr = d.get("grain", .028) if a.grain is None else a.grain; limit = min(a.flash_limit, d.get("flash_limit", 3))
    if limit > 3 or a.flash_limit > 3: print("WARNING: more than three flashes a second can trigger seizures. Do not publish this.")
    cut = Cutter(a.cutout, a.keep_shadow); items = [Item(s, i, (a.media, W, H, fps, bpm, cut, seed)) for i, s in enumerate(d["shots"])]
    if not items: raise SystemExit("the cut list has no shots")
    ends = np.cumsum([it.dur for it in items])
    if a.music:  # every cut moves to the nearest hit within 2 frames
        on = hits(a.music); moved = 0
        for i in range(len(ends) - 1):
            if len(on) and items[i].s.get("snap", True): q = on[np.argmin(np.abs(on - ends[i]))]; ok = abs(q - ends[i]) <= 2 / REF_FPS and q > (ends[i - 1] if i else 0) + 1 / REF_FPS; moved += ok; ends[i] = q if ok else ends[i]
        print(f"music: {len(on)} hits, {moved} of {len(ends) - 1} cuts sit on one")
    marks = [0] + [round(e * fps) for e in ends]; total = marks[-1]
    for i, it in enumerate(items): it.a, it.b = marks[i], marks[i + 1]; it.dur = max(1, it.b - it.a) / fps
    cap = d.get("captions", {}); base = {k: cap.get(k, "") for k in ("tl", "tr", "bc")}; caps = {n: Captions(W, H, **base, note=n) for n in {it.s.get("note", "") for it in items}}; guard = Guard(limit); turned = []
    if a.stills:
        os.makedirs(a.stills, exist_ok=True)
        for i, it in enumerate(items): t = it.dur * .55; cv2.imwrite(os.path.join(a.stills, f"{i + 1:02d}_{it.names[0]}.jpg"), to8(caps[it.s.get("note", "")].draw(grain(it.frame(t), i, gr)))); it.free()
        return print(f"{len(items)} stills in {a.stills}")
    lo, hi = (0, total) if not a.only else [round(float(v) * fps) for v in a.only.split(",")]; hi = min(hi, total); w = Writer(a.out, W, H, fps, a.music if not a.only else None, total / fps); tail = None; i = 0
    J = lambda frames: max(1, round(frames * fps / REF_FPS))
    for n in range(total):
        while n >= items[i].b: items[i].free(); i += 1
        it = items[i]; nx = items[i + 1] if i + 1 < len(items) else None; f = n - it.a; t = f / fps; left = it.b - 1 - n; now = n / fps
        join_in = items[i - 1].s.get("out") if i else None; join_in = it.s.get("in", "smear" if join_in == "smear" else None)
        need_tail = nx is not None and nx.s.get("in") == "leak" and left == 0
        if not lo <= n < hi and not need_tail:
            continue
        img = it.frame(t)
        if f == 0 and it.can and not guard.fits(to8(img), now) and guard.fits(to8(1 - img), now): it.flip = not it.flip; img = 1 - img; turned.append(i + 1)
        if join_in == "smear" and f < J(4): img = stretch(img, (1 - f / J(4)) ** 1.4, it.s.get("line", .53), it.s.get("direction", "right") == "right", seed + i)
        if it.s.get("out") == "smear" and left < J(4): img = stretch(img, (1 - left / J(4)) ** 1.4, it.s.get("line", .53), it.s.get("direction", "right") == "right", seed + i + 1)
        if join_in == "leak" and tail is not None and f < J(7): img = leak(tail, img, (f + 1) / J(7), seed + i, W, H)
        if left == 0: tail = img.copy()
        if not lo <= n < hi: continue
        img = grain(guard.tame(img, now), int(now * 24), gr); guard.step(to8(img), now); w.add(caps[it.s.get("note", "")].draw(img))
        if n % fps == 0: print(f"  {now:4.1f} s  shot {i + 1}/{len(items)} {it.names[0]}", flush=True)
    w.close(); print(f"{a.out}: {len(items)} shots, {(hi - lo) / fps:.2f} s at {fps} fps, {W}x{H}")
    if turned: print(f"turned to their negative to stay under {limit:g} flashes a second: shots {turned}")
    if guard.held: print(f"light held back on {guard.held} frame(s) for the same reason")
