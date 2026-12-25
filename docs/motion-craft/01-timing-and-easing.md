# 01 · Timing and easing

How long things take and how they speed up and slow down. This is most of what makes motion feel
deliberate rather than mechanical. Code: `motion-kit.mjs` (frames, easing, `cubicBezier`, `CURVES`, `stagger`).

Further reading: *Timing for Animation* (Harold Whitaker and John Halas), *The Animator's Survival Kit*
(Richard Williams), *Designing Interface Animation* (Val Head).

## 1. Think in frames, then write in seconds

Our renderer runs at a fixed frame rate (60 fps in `fx-elements/build.sh`). Every duration lands on whole
frames, so pick durations that read well as frame counts.

| Seconds | 24 fps | 30 fps | 60 fps | Typical use in a motion clip |
|---|---|---|---|---|
| 0.05 | 1 | 2 | 3 | One-frame flash, glitch, cut accent |
| 0.10 | 2 | 3 | 6 | Stagger step between letters |
| 0.20 | 5 | 6 | 12 | Small UI pop, icon tick |
| 0.33 | 8 | 10 | 20 | Element entrance at phone size |
| 0.50 | 12 | 15 | 30 | Headline entrance, card slide |
| 0.80 | 19 | 24 | 48 | Large move across the frame |
| 1.20 | 29 | 36 | 72 | Camera push, scene transform |
| 2.00 | 48 | 60 | 120 | Hold long enough to read one short line |

Rules of thumb:

- **Video is slower than UI.** Design systems tune for a cursor and a hand (70 to 700 ms). A viewer
  watching a clip has no hand on the controls and is further from the screen, so entrances of
  0.4 to 0.8 s and moves of 0.6 to 1.2 s read better. Keep the UI numbers for UI mock-ups inside a clip.
- **Distance sets duration.** A move across the whole 1920 px frame needs roughly twice the time of a move
  across a quarter of it. A simple rule: `dur = 0.35 + 0.45 * (distance / frameWidth)` seconds.
- **Size sets duration.** Big shapes feel heavy; give them more frames than small ones moving the same
  distance.
- **Holds are part of timing.** After an entrance lands, hold it. A clip where nothing ever rests feels
  frantic. Hold a text beat at least `readTime(text)` (see 06) and never less than about 1 s.
- **Moving holds.** A dead-still hold looks frozen in a code render. Keep a tiny drift (1 to 2 % scale or a
  few px over the hold) so the frame stays alive.

## 2. Spacing: easing is just where the frames fall

Drawn animation thinks about *spacing*: the distance an object travels between consecutive frames. Close
spacing reads as slow, wide spacing as fast. An easing curve is a spacing chart written as a function.

- **Ease out (slow in to the end)** for anything arriving or landing. This is the default for entrances.
- **Ease in (slow start)** for anything leaving the frame or falling. Exits are usually quicker than
  entrances, about 70 to 80 % of the entrance duration.
- **Ease in-out** for moves from one rest position to another inside the frame (a card sliding between two
  slots, a camera move between two framings).
- **Linear** only for things driven by something constant: a ticker, a rotating loader, a scroll, a
  progress bar tied to time. Linear on a start or stop looks robotic.

To see the spacing of any curve, print its value at even steps:

```js
import { outCubic } from './motion-kit.mjs';
console.log([...Array(11)].map((_, i) => outCubic(i / 10).toFixed(2)).join(' '));
// 0.00 0.27 0.49 0.66 0.78 0.88 0.94 0.97 0.99 1.00 1.00  (wide early, tight late = lands softly)
```

## 3. A curve library you can trust

Polynomial family (`inQuad`, `outCubic`, `outQuint`, ...): higher power = more dramatic. `outCubic` is a
good default landing; `outQuint` and `outExpo` for snappy "arrive and stop" type; `inOutSine` for gentle
loops and breathing.

Curves published by open design systems (values copied as numbers, sources in `resources.md`):

| Name | cubic-bezier | Character |
|---|---|---|
| CSS `ease` | 0.25, 0.1, 0.25, 1 | Generic default |
| Material 3 standard | 0.2, 0, 0, 1 | Strong ease out, most UI moves |
| Material 3 emphasized decelerate | 0.05, 0.7, 0.1, 1 | Big expressive entrances |
| Material 3 emphasized accelerate | 0.3, 0, 0.8, 0.15 | Exits that get out of the way |
| Carbon productive standard | 0.2, 0, 0.38, 0.9 | Efficient, low drama |
| Carbon expressive standard | 0.4, 0.14, 0.3, 1 | Hero moments |
| Carbon expressive entrance | 0, 0, 0.3, 1 | Elements appearing |
| Carbon expressive exit | 0.4, 0.14, 1, 1 | Elements leaving |

Duration tokens from the same systems, useful as a ladder of values:

- Material 3: 50, 100, 150, 200 (short) · 250 to 400 (medium) · 450 to 600 (long) · 700 to 1000 ms (extra long).
- Carbon: fast-01 70 · fast-02 110 · moderate-01 150 · moderate-02 240 · slow-01 400 · slow-02 700 ms.

Use any CSS curve directly:

```js
import { cubicBezier, CURVES, progress } from './motion-kit.mjs';
const brand = cubicBezier(0.16, 1, 0.3, 1);      // your own house curve
const k = CURVES.m3Standard(progress(t, 1.2, 0.5)); // t = clip time in seconds
x = lerp(x0, x1, k);
```

## 4. The twelve principles, as code decisions

The classic list from Disney's animators (Frank Thomas and Ollie Johnston), translated into what each
means for a code-built clip:

1. **Squash and stretch.** Scale up along the direction of travel while fast, flatten on impact, keep area
   roughly constant (`sx = 1 + s`, `sy = 1 / (1 + s)`). 5 to 15 % is plenty for UI shapes.
2. **Anticipation.** A small move the other way before the main move: 10 to 20 % of the distance, about a
   third of the main move's duration. `inBack` does this in one curve.
3. **Staging.** One idea per moment. Dim, blur or hold everything that is not the subject.
4. **Straight ahead vs pose to pose.** Code is naturally pose to pose: define key states, interpolate.
   Use simulation (springs, noise, particles) for the straight-ahead feel.
5. **Follow-through and overlapping action.** Parts don't stop together. Offset secondary parts by 2 to 4
   frames at 24 fps (80 to 170 ms) and let them settle later (a spring or `outBack` on the trailing part).
6. **Slow in and slow out.** Easing (section 2).
7. **Arcs.** Natural motion curves. Move x and y with different easings (for example `x` with `outCubic`,
   `y` with `outQuad`) or along a quadratic Bezier path, instead of a straight line.
8. **Secondary action.** A small supporting motion (a glint, a shadow catching up, a particle burst) that
   adds to the main one without competing.
9. **Timing.** Section 1.
10. **Exaggeration.** Push the pose a little past real so it reads at speed on a phone.
11. **Solid drawing.** In our world: consistent perspective, light direction and shadow across layers
    (see 04).
12. **Appeal.** Clear silhouettes, simple shapes, nothing fussy.

## 5. Staggers and rhythm

A group of items entering one after another reads as a single designed gesture. Step sizes that work:

| Unit | Step | 60 fps frames |
|---|---|---|
| Letters | 0.02 to 0.04 s | 1 to 2 |
| Words | 0.06 to 0.12 s | 4 to 7 |
| Lines, list items, cards | 0.08 to 0.16 s | 5 to 10 |
| Scene-level groups | 0.2 to 0.3 s | 12 to 18 |

Keep the whole group under about 1 s, otherwise the last item feels late: shorten the step as the count
grows (`step = min(maxStep, budget / (n - 1))`).

```js
import { stagger, staggerTotal, outCubic, progress } from './motion-kit.mjs';
const offs = stagger(items.length, 0.08, { from: 'center' }); // 'start' | 'end' | 'center' | 'edges' | 'random'
items.forEach((it, i) => { const k = outCubic(progress(t, t0 + offs[i], 0.5)); draw(it, k); });
const groupEnds = t0 + staggerTotal(offs, 0.5);
```

Rhythm across the clip: alternate fast beats with holds. A pattern like *quick, quick, hold, big move,
hold* is easier to follow than evenly spaced events. If there is music, put key landings on beats:
at 120 BPM a beat is 0.5 s (30 frames at 60 fps).
