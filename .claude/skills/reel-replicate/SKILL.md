---
name: reel-replicate
description: Replicate a shot from a reference reel or screen recording as a code animation (Canvas 2D, Lemo-Opuscar page contract), matched by measurement - per-frame timing, acceleration, physics-real easing, anime impact frames, crisp light beams - then add it to the element reel. Use when the user sends a reel or clip and asks to copy, imitate or replicate a transition, intro or motion, or asks to tune its acceleration, impact or beams.
---

# Reel replicate

How the keyhole intro (`keyhole-intro/`) was matched to a lambodar_motion reel, as a repeatable method. Use it
with the `lemo-opuscar` skill (page contract, renderer). The motion feel is what the user judges: get it from
measurement, not from guesses.

## 1. Watch, then measure

- Watch at **1 fps** first (`watch` skill, `--engine local --no-whisper --fps 1`). Do not jump to 10 fps.
- Phone screen recordings are **variable frame rate** (the reference: 349 frames over 6.18 s, gaps of 4 to 49 ms,
  content updating at ~30 fps). Time every measurement by the frame's own pts, never by frame count.
- Crop to the video area of a phone recording first (`ffmpeg -vf crop=720:404:0:540` for a 16:9 video
  in a 720-wide portrait recording). Scale crop pixels to 1920×1080 by 1920/720 = 2.667.
- `scripts/measure.py track` gives area and centroid of a colour per frame (object position, growth
  = sqrt(area ratio)); `scripts/measure.py arc` reads colour classes around a point, which gives the angles,
  widths and gaps of radial beams. For acceleration, difference the positions over pts (~4 fps view is enough
  to see where it speeds up or slows down).
- Write the measured timeline down as keyframes (time, arc-length progress) and drive the animation from them.

## 2. Motion rules the user asked for

- **Physics, one gravity per chain.** In the keyhole, the ball is thrown up from the bottom edge, overshoots
  the middle, falls back and sticks. Its fall carries on as the slit tip, still accelerating. The dart
  leaves at that speed and brakes at the same g. Each hand-off keeps its speed (energy conserved: exit speed =
  throw speed). Derive the times from the distances, and let the whole chain end exactly on the next measured beat:
  ```js
  const G = 2222, T_UP = Math.sqrt(2 * (H2 - BALL_Y + OVER) / G), T_BACK = Math.sqrt(2 * OVER / G), V_STICK = G * T_BACK;
  const T_SLIT = (-V_STICK + Math.sqrt(V_STICK ** 2 + 2 * G * dist)) / G, V_EXIT = V_STICK + G * T_SLIT;
  ```
- **Cause before effect, and visible.** The ball must land hard (big overshoot, so a high landing speed) and
  squash, with a small jolt of the card, and the slit must start at the ball's underside on that frame. If the
  effect grows hidden for a few frames, it reads as "settled, then something else happened".
- **Nothing stops dead.** After the cut, the corner kept sliding (~60 px in 1.5 s, slightly accelerating). Check what
  every object does after its main move.
- **Endings with no jolt:** `smooth9(x) = x^5 (126 - 420x + 540x^2 - 315x^3 + 70x^4)` (zero velocity,
  acceleration, jerk and snap at both ends). Growth that the user wants "already done" before a cut starts
  earlier than the cut (sample `seg(t - CUT + lead, ...)`), so only its tail is seen.

## 3. Impact (anime impact frames)

No GitHub skill covers drawing them; the rules come from `lemo-opuscar` styles `manga-panels` (`demo/kit.js`
`focus`, `flash`) and `cel-anime-80s`, plus hit-marking practice:
- 2 frames at ~30 fps: black background with white silhouettes, then the inverse; the measured reference had both.
- Focus lines aimed at the hit point (thin wedges from radius r0 out past the frame edge).
- Any big shapes the reference shows (here a shaded diagonal tube and an embossed disc), in mono.
- After the frames: shards kicked out of the hit point, screen shake decaying over ~0.3 s, and a ~5% punch-in.

## 4. Light beams

- **Separate bands, crisp edges, dark gaps between them.** Draw opaque, `source-over`, in order. Never stack
  additive (`lighter`) wedges: they merge into one white blob. Take each band's angle and width from
  `measure.py arc`.
- **Curves flowing inside:** each band's edges carry soft step-bulges, `1/(1+exp(-(k-p)/0.045))`, whose position
  `p` slides out along the beam over time, plus a faint ripple. A darker or lighter inner sliver gives curves
  within the band.
- Vivid colours (crimson `#e8264f`, hot pink, white cores). A large faint glare ring behind, bokeh, and a
  star flare at the origin, with `lighter` used for glow only.

## 5. Check, render, ship

- Before each render: stills at the reference's timestamps, put on one contact sheet with the reference
  frames (`core/render/still.mjs`, `core/render/sheet.py`). Compare, then render
  (`core/render/video.mjs <proj> --fps 60 --workers 4`).
- If the Lemo-Opuscar library (`core/render`) is not on the machine, copy `eclipse-orb/render.mjs`: it serves the
  clip folder, calls `window.render(t)` in the installed Playwright and writes PNGs (`node render.mjs 60 <dir>`
  for every frame, or `node render.mjs 60 <dir> 2.4,3.2,7.1` for stills). Run it with `NODE_PATH=$(npm root -g)`,
  then encode with `ffmpeg -framerate 60 -i <dir>/f_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 16`. For JPEG frames use
  `-vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p"
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv`: without the three flags every colour comes out 1 to 3 levels too dark
  and greys lose their tint. Tile stills
  next to a reference frame with `ffmpeg ... -filter_complex hstack=N`.
- The user sends notes mid-render: stop only your own render, apply the note, render again.
- Keep `stills/` out of git. Commit the source and the mp4, push, then send the file with `SendUserFile`.

## 6. Add to the element reel ("the collection")

`fx-elements/` is the ~1 min reel, one shot per element (`scenes.js`, `shot(dur, trans, bg, draw, tag, light)`).
Its shared code is in `ai-electronics/`.
- Put the clip's code in an ES module exporting `draw(ctx, t)` (see `keyhole-intro/keyhole.js`), symlink it
  into `fx-elements/`, and add a shot.
- The reel runs on a `SPEED` clock (currently 1.7). A clip timed by physics plays at real speed:
  `shot(DUR * SPEED, ..., (v) => draw(g, v / SPEED), ...)`.
- `light` can be a function of shot time, so the HUD ink can flip when the clip goes from light to dark.
- `sh fx-elements/build.sh` renders the reel (it splits the mp4 into two parts if it goes over 60 MB).

## Worked examples

- `keyhole-intro/` (1920×1080): physics chain, impact frames, crisp light beams. Sections 2 to 4 come from it.
- `eclipse-orb/` (1080×1350, 7.2 s): from an After Effects breakdown reel (smoke ring, radial scale wipe, contrast,
  rays). Rebuild the **finished** look and leave out the breakdown's own overlays (guide circles, vertex squares,
  layer titles). Recipe for a backlit crescent:
  - The crescent is the sphere minus a shadow circle of radius 1.12 R. Centred, it hides the whole sphere; sliding it
    away (a distance of 0.78 R at 200°) opens the light. One radial gradient centred on the shadow circle draws
    the whole fringe: a broad faint cream haze inside the edge, a thin white line on it, then cyan to blue to navy
    falling off within ~0.35 R. Keep the bands thin: thick saturated orange/blue reads as cartoon.
  - A fresnel rim on the lit side only (clip `evenodd` outside the shadow circle), a faint glass rim on the dark side.
  - The shadow accelerates (`a·t²/2`) until the hit, then brakes with `v = V1(1-u)²` (same speed across the hit, zero
    acceleration at rest), then creeps at 5 px/s. Before the hit the light is drawn through
    `filter: saturate(c) contrast(...)` with c ≈ 0.25; the hit snaps c to 1, with a bloom pulse (blurred copy, `lighter`).
  - The impact frames show the crescent silhouette and one thin wavy shock ring, not heavy shapes.
  - The ray above is a wide, very blurred (44 px) trapezoid with a faint gradient. A thin column looks wrong.

## Scripts

- `scripts/fetch.py <url> <dir>`: gets a public reel, its caption and a numbered sheet of every frame. Start here.
- `scripts/render.mjs <project> <out> frames 22,72` for stills by 30 fps frame number, or `<project> <out> 60 2` for every frame.
- `scripts/compare.py <reel dir> <stills dir> <out prefix>`: contact sheets, reference above and ours below.
- `scripts/measure.py`: `track` (colour centroid and area per frame, by pts) and `arc` (band angles around a point).
  Run with `python3 -I`, outside the folder of any downloaded file.

The `reel-builder` agent runs this whole method for one reel; `match-checker` judges the result.
