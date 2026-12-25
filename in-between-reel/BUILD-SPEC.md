# IN BETWEEN v3: build spec for scene modules

Meghana's review of v2: too packed, missing elements. v3 is 66 s at 120 BPM (1 bar = 2 s), every section a whole
number of bars, built around the elements of HER clips. New element scenes are written as separate modules by
parallel builders; the main timeline (main.js) stitches them with the existing scenes.

## Rules every module follows
- Canvas 2D, 1920x1080, 60 fps, deterministic: a scene is `export function name(ctx, lt)` where `lt` is local
  seconds from 0 to the scene's length. Same lt, same pixels. No Math.random (use `rng(seed)` from lib.js), no time.
- Import helpers from `./lib.js`: W, H, CX, CY, C, RGB, E (o/i/io quint), P(t,t0,dur), sp(name, dt) springs
  (snap 5.8 %, land 2.8 %, card 7.6 %, pop 4.3 % overshoot), buf(name,w,h), bg, zoomAt, rrect, text, rise,
  typeOn, measure, cover, lerp, clamp, rng, mixLinear, rgbStr. Footage: `clip(name, lt)` from `./scenes_a.js`
  returns the frame image of footage/<name>/ at local time lt (60 fps), or null.
- Palette, one tone only (sampled from her reels + Royal Sapphire from glow-palettes):
  C.K #0b0b0d ground, C.W #ffffff, C.R #2748F5 clip blue (accent), C.Y #7DB2FF (Sapphire 5), C.S #0D2C8E
  (Sapphire 2), C.P #E6F0FF (Sapphire 6), plus her clips' cream C.CR #EFE9DC for paper/editorial grounds.
  Glows/gradients only within these. No other hues; footage you add
  must already be in this tone or be graded into it (ffmpeg, e.g. `hue=h=200:s=1` or `colorchannelmixer`).
- Fonts: 'display' Archivo Black, 'serif' Instrument Serif Italic, 'mono' JetBrains Mono (via lib font names).
- Motion: one easing family (E.o / E.i / E.io), springs with real overshoot and settle for landings, real
  physics for falling/tossed things (gravity ~ 2600 px/s^2, bounces losing energy). One key light from the
  top-left: shadows fall bottom-right, highlights on top-left edges. No flicker or per-frame jitter (seed any
  randomness by a 2-frame or slower step). No chromatic aberration, no lens flares.
- Safe area: text 96 px from the sides, 54 px from the top, key text above y = 920.
- Buffers: name every buf() with your module prefix (e.g. 'smk_1'); never use 'A', 'B', 'acc', 'tmp', 'mos', 'probe'.
- Motion blur: export `BLUR = [[t0, t1, samples], ...]` in local time for fast moves (180-degree shutter).
- Labels: export `LABELS = [[lt, 'NAME OF THE ELEMENT OR TRANSITION'], ...]` for the small top-right label.
- Breathe: each element gets time to be seen. Hold a finished pose at least 0.5 s before the exit.
- Only use Meghana's own Claude-made clips as footage: files in /tmp/assets/ (list there). Put extracted
  frames in footage/<prefix>_<name>/ as f_0001.jpg... (60 fps, `ffmpeg -ss S -t D -i SRC -vf ... -r 60 -q:v 3`),
  sized to how big they are drawn. Keep each module's footage under 25 MB.
- Test: `NAPI_CANVAS_DIR=/tmp/ibtools node tools/scene-test.mjs <yourfile.js> <export> 0,0.5,1,... /tmp/<you>/ blur`
  and look at the stills (build a contact sheet with python3 -I + PIL). Check every 0.1 s around fast moves
  for pops. Write only your own module file and your own footage folders.

## Hand-off contract (first and last frames must match the neighbours exactly)
| Global | Bars | Scene (module: export) | Starts on | Ends on |
|---|---|---|---|---|
| 0–4 | 2 | hook, Every frame, carousel (existing) | | hard cut |
| 4–10 | 3 | SMOLDER smoke (scenes_smolder.js: smolder, 6 s) | black | black (dip) |
| 10–14 | 2 | 3D-SHIFTED WORDS on SILK (scenes_words.js: words, 4 s) | black | accent square 72 px #2748F5 centred on black |
| 14–18 | 2 | ICON ANIMATION + CHROME MARK (scenes_smolder.js: icon, 4 s) | that square | full frame #2748F5 |
| 18–24 | 3 | PHONE SHOWCASE on BLUE RIPPLE (scenes_devices.js: phone, 6 s) | full frame #2748F5 | full frame black |
| 24–28 | 2 | palette bands + zoom-through (existing) | black | full frame #2748F5 |
| 28–36 | 4 | counter 1,500+, mosaic, wall, scatter (existing) | | square 72 px centred on black |
| 36–40 | 2 | FLOATING DESKTOP on SILK + cursor + window cuts (scenes_devices.js: desktop, 4 s) | that square | one coin, radius 70, centred on black (face #2748F5, white mark) |
| 40–44 | 2 | COIN FLIPS + CIRCULAR ROTATING TEXT (scenes_words.js: coins, 4 s) | that coin | full frame #7DB2FF |
| 44–48 | 2 | ripple, glitch, still (existing) | full frame #7DB2FF | black |
| 48–56 | 4 | COGITO editorial on CREAM + ENGRAVED / METAL LINE ARCHITECTURE (main thread) | black | |
| 56–60 | 2 | parallax rows (existing) | | |
| 60–64 | 2 | end title (existing) | | |
| 64–66 | 1 | loop to frame 0 (existing) | | |

## Element inventory (from her clips; every one gets a moment)
smolder smoke + light arcs + chrome word (smoke-and-slash demo) · silk background (ninja-card opening, one-tool)
· blue ripple background (song-finder) · floating desktop / laptop (signal, one-tool board) · phone showcase with
gradient bloom and gloss (glow-and-gloss, carry, ninja) · watch + card devices (metal-light-trace, ninja) ·
icon animation, logo to app icon (lime film, song-finder ear) · chrome mark with metal light trace
(metal-light-trace) · circular rotating text (song-finder button) · coin flips · 3D-shifted words (one-tool,
interface lyric) · cursor effects and click ripples (cursor-effects) · window cuts (window-cuts) · vinyl record
spin + waveform (song-finder) · Cogito editorial: giant cropped scrolling type, exploded technical diagram with
callout lines, crop marks, scattered letters (maker film) · cream paper ground (maker film, interface lyric) ·
engraved line field and line-drawn architecture (engraved-lines demo) · counter + splitting grid 1,500+, tilted
wall, accent square hand-offs, masked rise, type-on, glitch, invert flash, liquid ripple reveal (already built)
