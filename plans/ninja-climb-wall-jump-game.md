# Blueprint: Ninja Climb — wall-jump endless climber (web)

Objective: a clean, easy, original mobile-first web game. A ninja clings to the left or right
wall and slides down slowly. Tapping a screen half sends the ninja to that wall: the opposite
wall means a leap across, the same wall means a short hop up. The run is an endless climb past
wall spikes and flying enemies. It has sound and vibration, and the best score is saved.
It ships as one private claude.ai artifact link the user opens on their phone.

User decisions (2026-12-11): web page · tap left/right halves · endless climb · wall spikes +
flying enemies + sound/vibration. No coins.

Originality: genre mechanics only (wall-jump climbing). Own name ("Ninja Climb"), own
shapes-and-colour art drawn in code, own synthesized sounds. No assets, names or level layouts
from any existing game.

## Conventions (apply to every step)

- Repo: `vm24ceb0a56-design/my-project`, default branch `master`. Code lives in `ninja-climb/`.
- Workflow per step: `git checkout -B <step-branch> origin/master` → work → verify → commit
  (conventional message) → push → open PR → merge before dependent steps start. If git/gh is
  unavailable, edit in place (direct mode); verification is unchanged.
- No build step, no npm dependencies. Plain ES modules. Node 22.
- File layout (final):
  ```
  ninja-climb/
    index.html          # canvas, viewport meta, <title>, claude:search meta, loads src/game.js
    src/config.js       # every tunable number (named constants), no logic
    src/logic.js        # pure, DOM-free: physics, collisions, generation, difficulty, seeded RNG
    src/game.js         # loop, input, camera, rendering, audio, vibration, storage
    test/logic.test.js  # node:test unit tests for logic.js
    test/smoke.mjs      # Playwright: Pixel 7 viewport, load, taps, screenshots, console errors
    test/out/           # screenshots (gitignored)
  ```
- **Coordinates:** logical world is `WORLD_W = 360` wide. Walls are `WALL_W = 36` each side, so
  the inner wall edges are at x = 36 and x = 324. The view is `VIEW_H = 640` logical units tall.
  World **y points down**, and `height = startY − y`. The canvas scales the 360×640 view to fit
  the screen (height-first, letterboxed side bars on wide screens) with devicePixelRatio.
- **Purity:** `logic.js` is pure. `step(state, dt, input) → newState` never mutates its arguments.
  `input` is an edge event, `'left' | 'right' | null`, delivered to exactly one `step` call. All
  randomness comes from a seeded RNG (mulberry32) whose state lives inside `state`. `game.js`
  owns the only mutable variable (the current state) plus DOM/audio handles.
- **Commands (the invariants, run after every step):**
  - Unit: `node --test 'ninja-climb/test/*.test.js'`
  - Smoke: `node ninja-climb/test/smoke.mjs` must exit 0 with zero console errors and page errors.
- **Smoke harness (written in S1, extended per step):**
  - Import Playwright from ESM with `import { createRequire } from 'node:module';
    const require = createRequire(import.meta.url); const { chromium, devices } = require('playwright');`.
    Use the pre-installed browser and never run `playwright install`.
  - Spawn `python3 -m http.server <free port> -d ninja-climb --bind 127.0.0.1`. Poll the URL until it
    answers (max 5 s), and kill the server in `finally`.
  - Open `http://127.0.0.1:<port>/?debug` with `devices['Pixel 7']`. Collect `console` errors and
    `pageerror`s. Save screenshots to `ninja-climb/test/out/`.
  - **Debug hook:** only when `location.search` includes `debug`, `game.js` sets
    `window.__ninja = () => Object.freeze({ state, score, best })` (a snapshot function). It is
    absent in normal play.
  - Wait on conditions with `page.waitForFunction(...)`, never on fixed sleeps, except a short
    settle before screenshots.
- Sizes: files < 400 lines, functions < 50 lines. Storage access is always wrapped in try/catch,
  including reading `window.localStorage` itself, because the property access can throw in a sandbox.

## Dependency graph

```
S1 scaffold ─▶ S2 ninja + controls + difficulty ─┬─▶ S3 wall spikes ─┐
                                                 └─▶ S4 enemies ─────┴─▶ S5 game flow + audio ─▶ S6 polish + publish
```
S3 and S4 may run in parallel. Each adds its own functions to `logic.js`, its own config block
and one draw function, and calls them from `step()`. The second to merge rebases and resolves
the small `step()`/draw hook conflict.

---

## S1 — Scaffold: canvas, loop, scaling, states  ·  model: default  ·  branch `ninja/s1-scaffold`

Context brief: the folder is empty. Build the runnable shell the rest plugs into.

Tasks
1. `index.html`: `<!DOCTYPE html>`, `<meta name="viewport" content="width=device-width,initial-scale=1">`,
   `<title>Ninja Climb</title>`, then `<meta name="claude:search" content="...">` (2–4 plain
   sentences: an endless wall-jump climbing game; tap left or right to leap between walls,
   dodging spikes and flying enemies; dark night-sky look). Add a dark background, a full-screen
   `<canvas>`, `touch-action:none`, no page scroll, and `<script type="module" src="src/game.js">`
   last in body.
2. `src/config.js`: `WORLD_W, WALL_W, VIEW_H`, colours, plus the S2 physics constants (values in S2).
3. `src/game.js`: fixed-timestep loop (step 1/120 s, accumulator, clamp frame dt to 0.1 s), resize
   handler (letterboxing as in Conventions), and a state machine `title | playing | dead`. The title
   screen shows "Ninja Climb" and "Tap to start". Pause on `visibilitychange` hidden. Add the debug hook.
4. `src/logic.js`: `createRng(seed)` (mulberry32, returning `[value, nextRngState]` so it stays pure)
   and `initialState(seed)`.
5. Root `.gitignore`: add `ninja-climb/test/out/`.
6. Tests. Unit: RNG is deterministic per seed. Smoke: harness as in Conventions; load, wait for
   `__ninja().state === 'title'`, screenshot `s1.png`.

Exit: both commands pass, and `s1.png` shows a crisp title on the Pixel 7 viewport.
Rollback: revert the PR.

## S2 — Ninja physics, controls, camera, score, difficulty  ·  model: strongest  ·  branch `ninja/s2-ninja`

Context brief: the S1 shell exists. This step defines the game feel and the shared `difficulty(h)`.

Rules (in `logic.js`, `step(state, dt, input)`):
- Ninja box `NINJA_W = 22`, `NINJA_H = 28`. Clinging means its outer side touches the inner wall edge
  (left: x = 36; right: x + 22 = 324). Leap gap = 360 − 72 − 22 = **266**.
- States: `cling(side)`, `air`, `hop(side)`. The run starts clinging to the left wall. The camera
  places the ninja centre at 40% of VIEW_H from the bottom of the view.
- `cling`: slides down at `SLIDE_SPEED = 40` u/s (constant, only while `playing`).
- Input while clinging (tap screen half; keyboard ←/→ and A/D):
  - opposite side → `air`: vx = ±`LEAP_VX = 800`, vy = −`LEAP_VY = 820`, gravity `GRAVITY = 2000`.
    The crossing takes 266/800 ≈ 0.333 s, landing ≈ 162 u higher while still rising (apex 0.41 s).
  - same side → `hop(side)`: vy = −`HOP_VY = 520`, x fixed, no slide. Return to `cling(side)` when
    vy ≥ 0 (apex, ≈ +68 u after 0.26 s).
- Input during `air`/`hop` is buffered for `INPUT_BUFFER = 0.12` s. It applies on the next cling,
  else it is dropped.
- Landing: in `air`, when the box reaches the target wall's inner edge → clamp x, `cling(side)`,
  vx = vy = 0.
- Camera: `cameraY` moves only up (y decreasing), keeping the ninja centre at or above 40% from the
  bottom. It never moves down.
- Death: ninja bottom below the camera's bottom edge.
- Score: `floor(maxHeight / 10)` metres.
- `difficulty(h)` = clamp((h − 300) / 5700, 0, 1). It starts at 30 m (300 u) and reaches 1 at 600 m.
  S3 and S4 use it.
- Rendering: night sky, dark stone walls with a subtle brick pattern scrolling with the camera,
  and the score top-centre. The ninja is a black rounded body, a red headband with two tails
  trailing opposite to velocity, and a white eye slit.

Tests (all numeric):
- A leap from the left lands on the right within 0.30–0.45 s, at least 140 u higher.
- A hop keeps the side, rises 60–75 u, and returns to cling within 0.3 s.
- An idle clinging ninja dies after 5–7 s of `playing` ((256 − 14)/40 ≈ 6 s).
- `cameraY` never increases over a random 30 s input sequence.
- `step` does not mutate its input (compare a deep copy).
- A tap during `air` is applied on landing within the 0.12 s buffer, and dropped if it is older.
- `difficulty(0) = 0`, `difficulty(6000) = 1`, monotonic.

Smoke: tap (start) → wait for `state === 'playing'` → tap the right half → `waitForFunction(() => __ninja().score > 0, {timeout: 3000})` → screenshot `s2.png`.
Exit: commands pass. Rollback: revert the PR.

## S3 — Wall spikes  ·  model: default  ·  branch `ninja/s3-spikes`  ·  depends S2  ·  parallel with S4

Context brief: the ninja climbs with no hazards. Add procedurally generated spike patches on walls.

Rules:
- Generate in 600-unit chunks: the first chunk at `initialState`, then new chunks whenever the
  generated top is less than one VIEW_H above the camera top. Drop patches fully below the camera.
  Generation state (last patch end per side) carries across chunk boundaries.
- Patches per chunk = round(1 + 3·d), where d = difficulty(height at chunk). No patches below 300 u
  (30 m). Patch length 40–120 u. Gap between patches on the same wall ≥ 140 u.
- Fairness: at any height at most one wall has a patch. Each patch also needs 90 u above and below
  it that are free on the other wall.
- Collision: death if the ninja is clinging (or lands) on side s and its box vertically overlaps a
  patch on side s. In `air`, spikes never kill. They are drawn as pale triangular teeth reaching
  10 u into the gap, with a red tint when the ninja is within 60 u.

Tests: generation is deterministic per seed. The geometry rules hold over 10,000 u for 20 seeds.
Landing on a patch → dead. A leap past a patch → alive. **Solvability bot:** a greedy bot drives
`step()` (each cling: leap if the opposite wall is safe at the predicted landing height, else hop
or wait) and must reach 300 m on each of the 20 seeds. If it fails, loosen the generation
constants in `config.js`, never the test.

Smoke: start, play 2 s of alternating taps, no errors, screenshot `s3.png`.
Exit: commands pass. Rollback: revert the PR.

## S4 — Flying enemies  ·  model: default  ·  branch `ninja/s4-enemies`  ·  depends S2  ·  parallel with S3

Context brief: the ninja climbs. Add crossers flying across the gap, dodged by timing the leap.

Rules:
- From 50 m (500 u) up, spawn one crosser above the camera top (y within 100–300 u above it) every
  lerp(3.0, 1.2, difficulty(h)) s. At most 3 alive.
- Kinds: **shuriken** (spinning star, straight line, 120–220 u/s) and **crow** (small dark bird,
  sine bob ±8 u, 90–150 u/s). Each emerges from one wall's inner edge and flies until it enters
  the other wall.
- Hitbox: a circle of radius 10 vs the ninja box. **Collision counts only while the ninja is in
  `air` or `hop`.** A clinging ninja is safe; that is the dodge.
- Despawn when x leaves [36, 324] or y is below the camera bottom.

Tests: spawning is deterministic per seed. Nothing spawns below 500 u. A collision in `air` kills.
An overlap while clinging does not. Despawn works. The alive count is never above 3.
Smoke: as S3, screenshot `s4.png`. Exit: commands pass. Rollback: revert the PR.

## S5 — Game flow, best score, sound, vibration  ·  model: default  ·  branch `ninja/s5-flow`  ·  depends S3, S4

Context brief: full gameplay exists. Wrap it in a complete loop with feedback.

Tasks
1. Death → `dead`: 0.4 s freeze while taps are ignored, the ninja flashes, then a card shows score,
   best and "Tap to retry". Retry starts a new seed immediately.
2. Best score: `localStorage` key `ninja-climb.best`, read and written in try/catch (see
   Conventions). The game works when storage is missing or throws. Show "New best" when beaten.
3. Sound: one `AudioContext`, created and `resume()`d inside the first pointerdown/keydown handler.
   Use synthesized blips: leap (short rising square), hop (tiny tick), land (soft click), death
   (falling saw plus a noise burst). A 44×44 mute button top-right toggles sound, and its setting
   is stored (try/catch). No audio files.
4. Vibration: `try { navigator.vibrate?.(ms) } catch {}`. Leap 8 ms, death 120 ms. It is a silent
   no-op where unsupported (iOS, sandboxed frames).
5. Smoke: start → no input → `waitForFunction(() => __ninja().state === 'dead', {timeout: 15000})`
   → wait 600 ms → screenshot `s5-dead.png` → tap → wait for `state === 'playing'`. No errors.

Exit: commands pass. `s5-dead.png` shows the death card. Rollback: revert the PR.

## S6 — Effects, layout check, publish  ·  model: default  ·  branch `ninja/s6-publish`  ·  depends S5

Tasks (each checked by a screenshot in smoke):
1. Leap trail: 3 fading afterimages behind the ninja in `air` (`s6-air.png` taken mid-leap).
2. Landing dust: 4–6 particles for 0.3 s.
3. Death shake: 0.25 s, 6 u amplitude, disabled when `matchMedia('(prefers-reduced-motion: reduce)')`
   matches.
4. Height markers: a faint line and label every 100 m.
5. Layouts: screenshots at 360×640, Pixel 7, and 1280×800 (centred playfield with side bars).
6. `ninja-climb/README.md`: how to play, run locally (`python3 -m http.server -d ninja-climb`), and test.
7. Publish a new artifact with `publish_files`: index.html + src/*.js (no tests), title "Ninja
   Climb", icon "game". Run the artifact-emulator skill once and confirm it starts with no errors.

Exit: commands pass, the emulator check is clean, and the user has a private link.
Rollback: republish the previous artifact version, then revert the PR.

---

## Risks

| Risk | Mitigation |
|---|---|
| Game feel too hard or too floaty | All tunables in `config.js`. S2 numbers derived and unit-tested. S2 on strongest model. |
| Unfair spike/enemy combos | Geometry rules plus a solvability bot over 20 seeds. Clinging is always safe from enemies. |
| Audio blocked on mobile | Context created and resumed only inside a user gesture. Mute toggle. |
| Vibration unavailable (iOS, sandbox) | Optional call in try/catch. Silent no-op. |
| Storage throws in sandboxed viewer | try/catch around every access. Fully playable without it. |
| Debug hook leaks | Only with `?debug`. It is a read-only frozen snapshot. |
| S3/S4 merge conflict | Separate functions and config blocks. The second PR rebases. |

## Plan mutation

Split a step if it exceeds ~400 changed lines. Insert a step for any fix that blocks an invariant.
Record every change (skip, reorder, abandon) under "Changelog" with date and reason.

## Changelog

- 2026-12-11: v1 drafted. Adversarial review found 4 critical, 8 high and 5 medium issues, all
  applied in v2: test glob, the `hop` state, enemies harmless to a clinging ninja, VIEW_H/camera
  rule, the 266-u gap math, axis conventions, smoke-test waits, ESM Playwright import, server
  spawn, spike collision geometry, solvability bot, debug-hook gating, density numbers, despawn
  rule, `difficulty` moved to S2, measurable exits, and try/catch on storage access.
