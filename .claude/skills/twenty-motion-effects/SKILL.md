---
name: twenty-motion-effects
description: The 20 named motion design effects as one ready-made code kit - zoom through, pop-in, liquid transition, count-up, particles, mask transition, kinetic typography, shape morph, parallax, glitch, burst, shape transition, typewriter, motion trail, flip, liquid motion, line draw, overshoot, light sweep and impact shake - each with timing and curve taken frame by frame from a reference reel, working on any picture, clip frame, logo or text. Canvas 2D plus one WebGL tunnel, no dependencies. Use whenever a promo, launch film, app video, logo reveal or website animation needs one of these, when the user names one ("make it pop in", "stamp it", "flip the card", "let the number count up", "liquid wipe"), or when a scene feels flat or cuts hard and needs a way into the next one, even if they do not know the effect's name.
---

# Twenty motion effects

Learned from https://www.instagram.com/reel/DgYO7KYRrdQ/ ("20 motion design effects you should know"), every frame viewed, at 30 fps.
Code: `scripts/`. Film with all 20 in a row, one turning into the next: `demo/twenty-motion-effects.mp4` (source `demo/main.js`, times in `demo/beats.js`).

## Quick start

```js
import { liquid, popIn, lightSweep, layer } from './scripts/index.js'; // copy scripts/ into the project
liquid(ctx, pageA, pageB, (t - 2) / .85, { colors: ['#f4532f', '#ffb648', '#2f4f7c'] }); // pages: canvas, image or video frame
lightSweep(ctx, cardPicture, (t - 4) / .62, { x: 300, y: 200 });                          // light only where the picture is solid
```

- Every function draws one moment from the numbers it gets. No state, no random: any frame can be drawn by itself.
- `t` = seconds since the effect began, `p` = 0 to 1. Before the start it draws the old state, after the end the new one.
- A page that moves by itself: draw its current moment with `layer('name', w, h, paint)` and pass that, so nothing freezes.
- Clip: step it frame by frame and pass the video element or a decoded frame. Logo: a transparent PNG or a path drawn in `paint(g)`.
- Render: `node scripts/render.mjs <folder> <page.html> <out> at 1.2,3.5` for stills, `... <out> 60 1` for every frame.

## The 20

| # | Effect | Use it for | Call |
|---|---|---|---|
| 1 | Zoom through | Intros, going into a world | `fly = tunnel(pictures)`, then `fly(g, t, nextPage)` |
| 2 | Pop-in | New messages, icons, words | `pop(g, t, x, y, size, paint)` or the numbers from `popIn(t)` |
| 3 | Liquid transition | Switching products or moods | `liquid(g, a, b, p, { colors })` |
| 4 | Count-up | One big number | `steady(g, thousands(countUp(t, { to: 1284 })), '1,284', x, y)` |
| 5 | Particles | Text or logo a pointer can scatter | `dots = makeDots(paint, w, h)`, `drawDots(g, dots, t, { pointer })`; `gather` flies them to a new shape |
| 6 | Mask transition | Opening a project or a picture | `maskOpen(g, a, b, t, { x, y, shape })` |
| 7 | Kinetic typography | Headlines, swapping words | `rollText(g, 'layover', 'sleepover', t, { x, y, font, size, how })` |
| 8 | Shape morph | Icon to icon, dot to logo | `fill(morph(field(a), field(b), p))`; lettering out of hairlines: `swell(field, p)` |
| 9 | Parallax | Depth from flat art | `parallax(g, layers, camera)` with a `depth` per layer |
| 10 | Glitch | Edgy brands, "something broke" | `glitch(g, picture, t, { power })` |
| 11 | Burst | Rewarding a tap | `tapped(t)` scales the button, `burst(g, x, y, t)`, `ring(...)` |
| 12 | Shape transition | Hiding a page change | `bands(g, a, b, t, { colors })`, swap the page at `BANDS.covered` |
| 13 | Typewriter | Search, prompts, chat | `typewriter(text, t)` gives `text`, `caret`, `done` |
| 14 | Motion trail | Making a flight feel fast | `trail(g, (g, time) => draw, t)`; `launch(k)` for the flight itself |
| 15 | Flip | Two sides in one space | `flip(g, front, back, turn(t), { x, y, w, h })` |
| 16 | Liquid motion | Hover reveals, blobs that join | `reveal(g, under, goo(tail(path, t), w, h))` |
| 17 | Line draw | Routes, charts, underlines | `drawLine(g, smoothLine(points), p)` returns the tip |
| 18 | Overshoot | Switches, menus, sliders | `lerp(from, to, overshoot(t))` |
| 19 | Light sweep | Cards, logos, "premium" | `lightSweep(g, picture, p, { x, y })` |
| 20 | Impact shake | Stamps, prices, landing a claim | `stampIn(t)`, `shake(t - HIT)`, `dust(...)`, `worn(picture)` for uneven ink |

## Measured timing and curve (f = 1/30 s)

From pixels: 2, 4, 12, 14, 15, 18, 19, the jolt in 20. Read by eye from the frame sheets: 1, 3, 5 to 11, 13, 16, 17 and the stamp's size in 20.

| # | In the reference |
|---|---|
| 1 | 26 f of a longer dive. Mouth starts squashed and tilted, turns round as the camera drops; rings speed up all the way |
| 2 | 56% size on f0, 95% on f2, peak 107% at f4-5, rest at f10. Rises from 0.6 of its own height, passes its place by 0.17. Next item 1 f later |
| 3 | About 25 f. Stripes lean 37% of the height; foot leads the top by about 5 f, so straight edges bend and straighten again |
| 4 | 17% of what is left goes by each frame (43, 163, 263 ... 795M): exponential ease-out, 1.28 s |
| 5 | Dots clear a circle about 18% of the panel width round the pointer, pile up on its rim, drift back; a pale ghost of the word stays |
| 6 | Window 16% of full size, almost still for 7 f, half open at f16, full at f28-32. Pictures inside grow with it |
| 7 | Letter rolls through its slot in 14 f; one letter turns on its own axis in 5 f; the last swings in from a quarter turn and passes upright |
| 8 | Lettering swells from hairlines, thick strokes first, about 16 f each, next letter about 6 f later |
| 9 | Slow and small: sky and far hills nearly still, near trees and cliff clearly faster |
| 10 | 5 f clean, then each broken state is HELD 4-5 f. Warm copy left, cold copy right, three loose bars |
| 11 | Pressed 5 f; on the first burst frame pieces are already about 80% out; they drift, then fade from f8 to f20 |
| 12 | 4 bars, 2 f apart, each crosses in 6 f, covered 6 f, leave the same way. 26 f in all. Slant 0.75 of the bar height |
| 13 | About 23 letters a second, uneven: 1 or 2 f each |
| 14 | 4 f of rest and a small pull back, then an accelerating arc of 18 f while it shrinks; soft tail about 6 f long |
| 15 | 14 f. Angles 0, 8, 15, 24, 35, 50, 68, 90, 112 ... : slow, fastest edge-on, slow |
| 16 | Mask follows the pointer with lag, stays wide, thins at its tail and lets go in one drop |
| 17 | Even speed all the way, about 40 f, a dot leads. Not an ease-in-out |
| 18 | Passes the target by 35% at f6, back at rest at f11 |
| 19 | 13 px a frame on a 208 px card (0.6 s), even speed. Lean 13.8 degrees, half-width 11% of the card |
| 20 | Stamp appears faint and more than twice its size, lands on f4. Page jolts 9 px on a 235 px page, then left, right, smaller each time, over in 8 f |

Longer than the reference on purpose: 1 (needs the exit), 6 and 17 sit well at 1 to 1.1 s in a 1920 px film.

## Making them follow each other

One object survives each change. In the demo: tunnel exit = the page; flood = the night sky; dots = the rim of the window; full stop = train = moon;
picture = card in the app; send button = ticket; ticket turns over; liquid turns the map to night; switch pill = the night pass; stamp closes it.
Start the next effect 0.05 to 0.15 s before the last one rests. Never use all 20 in a real promo: three or four, one of them loud.

## Mistakes to avoid

- New glitch state every frame: that is flicker, and it can hurt people. Hold each state 4 f or more; keep `rate` at 7 or below.
- Zoom through with bright tiles close to the camera: the first version flashed 5 times a second over a quarter of the picture. Keep near walls dark, blur with speed.
- A running number in proportional digits shakes sideways. Draw it with `steady`.
- Full 35% overshoot on large objects or text. Use `amount: 1.7` (10%) there; keep 3.7 for small switches.
- Jolting only the stamp. The whole card or page must answer, on the frame of the hit, not after it.
- Easing a count-up in: it must be fastest on its first frame.
- Trail copies as strong as the object. They are a blur, not a row of objects.
- Parallax layers with see-through gaps, or too narrow for the camera's trip: width needed = screen + trip x depth.
- `field` is slow (a one-off). Build fields, dots and lines once, not inside `render`.
- Same canvas name in two nested `layer` calls: the inner one wipes the outer one.

## Check

1. Stills on 6 to 8 consecutive frames of every hand-over: no uncovered edge, no jump in place, size or brightness.
2. Render the same time twice in a different order; the files must be identical.
3. Count flashes in the finished file with `promo-film-playbook/scripts/check_film.py`: at most 3 in any second. Its "no sound" note is about the mix.
