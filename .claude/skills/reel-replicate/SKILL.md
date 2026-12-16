---
name: reel-replicate
description: Replicate a shot from a reference reel or screen recording as a code animation (Canvas 2D, Lemo-Opuscar page contract), matched by measurement - per-frame timing, acceleration, physics-real easing, anime impact frames, crisp light beams, shockwaves - then add it to the element reel. Use when the user sends a reel or clip and asks to copy, imitate or replicate a transition, intro or motion, asks to tune its acceleration, impact, beams or shockwave, or asks to reuse an effect from elements.mp4 in another piece (e.g. a logo reveal).
---

# Reel replicate

How the keyhole intro (`keyhole-intro/`) was matched to a lambodar_motion reel, and how its effects were reused in
the Orbit logo reveal (`orbit/`, element 02 of the reel), as a repeatable method. Use it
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
- The approved code is `fx-elements/keyhole.js` (`focusLines`, the diagonal tube in `impactFrame`, `sparks`); Orbit
  ports it in `orbit/index.html` (`focusLines`, `tube`). When the user says "take the reference from elements.mp4",
  copy that, not a new invention: they rejected fire bands and wavy rings as substitutes.
- Over busy lines, give the silhouette a halo: stroke/fill the shapes in the background colour a little wider first.
- **One full impact per piece.** Two impact frames close together read as "impact two times". A secondary hit (a ring
  closing) gets a shockwave instead (section 4b); the full impact is kept for the main hit.
- Quantize each impact to the output frame grid (`Math.ceil(at * FPS - 1e-6) / FPS`) so its two frames are whole frames.

## 4. Light beams

- **Separate bands, crisp edges, dark gaps between them.** Draw opaque, `source-over`, in order. Never stack
  additive (`lighter`) wedges: they merge into one white blob. Take each band's angle and width from
  `measure.py arc`.
- **Curves flowing inside:** each band's edges carry soft step-bulges, `1/(1+exp(-(k-p)/0.045))`, whose position
  `p` slides out along the beam over time, plus a faint ripple. A darker or lighter inner sliver gives curves
  within the band.
- Vivid colours (crimson `#e8264f`, hot pink, white cores). A large faint glare ring behind, bokeh, and a
  star flare at the origin, with `lighter` used for glow only.
- **As a burst at a hit (Orbit):** `beams(ox, oy, centre, u, life)` in `orbit/index.html`, the same bands in black
  and white (paper core to grey tail, dark inner slivers, hairlines, white flare). Length shoots out with
  `smooth9(u / 0.22)`, width opens over 0.35 s, then the whole fan narrows and fades so the frame is clean black
  again within ~1 s. Two opposite fans from behind a planet read as light bursting past it.

## 4b. Shockwave

For a hit that should feel lighter than impact frames (the Orbit ring closing on itself):
- Rings race out of the shape **in its own plane** (ellipse with the ring's tilt and rotation), radius
  `R + 1000 * outCubic(k)` over ~1.2 s, a lead ring and a fainter lagging one, line width thinning, alpha `(1-k)^1.4`.
- A soft band of light trails each front (radial gradient over the last ~160 px, rising to the front). Thin fast
  rings alone vanish under motion blur: the band and a bright 5 px lead are what make it read.
- A brief white flare (~0.35 s) where the two ends met, a small camera nudge (amp ~5, punch ~1%), and a soft sound
  (sub hit + whoosh), not the impact crack.

## 4c. A shape drawn by one dot (logo reveals)

The Orbit ring is traced by a single glowing dot, not assembled from parts:
- Fraction drawn = normalized integral of a speed curve, precomputed once:
  `v(u) = 0.9 sin²(1.5πu) + 2.2u⁶` starts at rest, speeds up, eases near two thirds, then rushes into the start point.
- The trail is `arc(cx, 0, R, ENTRY, ENTRY + TAU * f)`; the dot is a paper core, a soft radial glow and a faint
  four-point glare. Start it on the side nearest the light.
- The hit lands exactly when `f` reaches 1, on a whole frame; drawing switches to the closed shape on that frame.
- Anything that arrives afterwards (pieces falling into a planet) starts only after the close, so each action reads alone.

## 4d. What this user wants from a piece (Orbit notes, 2026-12-16)

- Pitch-black (`#000`) background, clean and sleek: no background waves, specks, light wedges, grain bands or
  ambient effects. "More work only at impact": effects live in the ~1 s around a hit and clear to black.
- Flat 2D black and white. No screentone dots, no shading on spheres, no katakana lettering ("too anime").
- Thin lines (the ring went from 18 to 6 px).
- `smooth9` on every ease that comes to rest (camera, tilt, slide, growth, text fades).

## 5. Check, render, ship

- Before each render: stills at the reference's timestamps, put on one contact sheet with the reference
  frames (`core/render/still.mjs`, `core/render/sheet.py`). Compare, then render
  (`core/render/video.mjs <proj> --fps 60 --workers 4`).
- If the Lemo-Opuscar library (`core/render`) is not on the machine, copy `eclipse-orb/render.mjs`: it serves the
  clip folder, calls `window.render(t)` in the installed Playwright and writes PNGs (`node render.mjs 60 <dir>`
  for every frame, or `node render.mjs 60 <dir> 2.4,3.2,7.1` for stills). Run it with `NODE_PATH=$(npm root -g)`,
  then encode with `ffmpeg -framerate 60 -i <dir>/f_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 16`. Tile stills
  next to a reference frame with `ffmpeg ... -filter_complex hstack=N`.
- The user sends notes mid-render: stop only your own render, apply the note, render again.
- Keep `stills/` out of git. Commit the source and the mp4, push, then send the file with `SendUserFile`.

## 6. Add to the element reel ("the collection")

`fx-elements/` is the ~1 min reel, one shot per element (`scenes.js`, `shot(dur, trans, bg, draw, tag, light)`).
Its shared code is in `ai-electronics/`.
- Put the clip's code in an ES module exporting `draw(ctx, t)` (see `keyhole-intro/keyhole.js`), copy it
  into `fx-elements/`, and add a shot. For a page with its own canvases and motion blur (Orbit), the module renders
  into its own offscreen canvas sized `ctx.canvas.width / 1920` on the first call, then draws it with
  `drawImage(cv, 0, 0, 1920, 1080)` without resetting the transform, so the reel's slow push still applies
  (`fx-elements/orbit.js`). Map the page's font family to the reel's (`Brand` → `Inter`) and add the weights to
  the font list in `fx-elements/index.html`. The page stays the source; re-copy rather than edit the copy.
- The reel runs on a `SPEED` clock (currently 1.7). A clip timed by physics plays at real speed:
  `shot(DUR * SPEED, ..., (v) => draw(g, v / SPEED), ...)`.
- `light` can be a function of shot time, so the HUD ink can flip when the clip goes from light to dark.
- `sh fx-elements/build.sh` renders the reel (it splits the mp4 into two parts if it goes over 60 MB). In a fresh
  cloud container: `npm install` in the lemolab folder (`/root/.claude/plugins/marketplaces/lemolab`, it needs
  `playwright-core`), then run with `LIB=<that folder> PLAYWRIGHT_CHROME=/opt/pw-browsers/chromium-*/chrome-linux64/chrome`.
  The 66 s reel took ~5 min with 6 workers.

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

- `scripts/measure.py`: `track` (colour centroid and area per frame, by pts) and `arc` (band angles around a point).
  Run with `python3 -I`, outside the folder of any downloaded file.
