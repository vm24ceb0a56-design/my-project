---
name: metal-light-trace
description: Light that runs along an edge and makes any shape look like polished metal - logo outlines, lettering, phone and card borders, long lines of light that meet in a mark - with gold, silver, rose, ember and steel finishes, corner glints, light spilling onto the front, and a "forge" move that builds a logo out of its own outline. Canvas 2D, one small file, no dependencies. Use for a premium or cinematic logo reveal, product outline, title or end card, and whenever the user asks for "that metallic shine", "line tracing", "the red film effect", a glint, a glare round the edge, or a more elegant or expensive look, even if they only say "make it shine".
---

# Metal light trace

Grown out of the running light in `red-brand-film/heat.js`, which the user singled out ("that metallic shiny feel, it's awesome and so elegant, we need that a lot").
Code: `scripts/light-trace.js`. Film: `demo/metal-light-trace.mp4`; its source `demo/main.js` is the best example to copy from.

## Quick start

```js
import { outlines, forge, dither } from './light-trace.js';
const LOGO = outlines((q) => { q.font = '600 300px Outfit'; q.fillText('name', 200, 600); }, 1920, 1080, { round: 4 }); // once
forge(ctx, LOGO, q, { metal: 'gold', width: 4, light: -2.5 + t * .4 }); // every frame, q runs 0 to 1
dither(ctx, 1920, 1080, frameNumber);                                   // last
```

`outlines` traces anything that can be drawn, including `drawImage` of the client's transparent logo. `fromSvg(d)` takes one closed SVG path,
`prepare(points, { closed: false })` takes a free line. All three round the corners a little and slow the light down in bends.

## The parts

| Function | Draws | Notes |
|---|---|---|
| `rim` | The polished edge at rest | Brightness follows the way the edge faces, so turning `light` slowly makes it glide |
| `trace` | The running stroke of light | `u` = where its head is. `len` .16 to .3 of the outline. On closed shapes `u` may pass 1; set `end: 2` |
| `spill` | Glow on the front beside the stroke | This is what makes it read as light and not as a white line |
| `face` | Dark brushed metal | `depth` .2 quiet, .5 normal, .95 bright |
| `star` | One glint | `trace` already places them at sharp corners |
| `forge` | All of it in order | The logo reveal. 2 to 2.6 s for a mark, letters staggered left to right |
| `dither` | Fine moving grain | Without it, dark glows show rings after compression |

Metals: `silver`, `gold`, `rose`, `ember`, `steel`, or pass your own `{ lo, mid, hi, glow }` built from the brand colour.

## What makes it elegant

- **Dark room, one light.** The effect lives on contrast. Keep the ground near black with a faint glow behind the shape. On a light page, put it inside a dark card.
- **One stroke is one tapered shape.** Never build it from overlapping short pieces: they add up into a string of beads.
- **No corners in the path of the light.** The user notices any sudden change of direction. Use `round`, and for free lines let the bend change slowly.
- **The edge appears only where light has been.** A finished outline with a light running over it looks like a loading ring.
- **Keep the light turning after the reveal**, by .3 to .5 radians a second. When it stops, the metal turns into a gradient.
- **Rest.** One pass, one hold. Two or three strokes at the same moment is plenty; everything else stays dim.
- **Grow in and get used up.** A stroke that appears at full length looks like a loose dash.

## Mixing

Put gold beside silver to set the mark apart from the name. For heat and embers on top, take `ember` and `sheen` from `red-brand-film/heat.js`.
Between shots, a tall line of light can wipe one picture into the next (`window.render` in the demo).

## Check

Render stills of the first third (does the light lead?), the middle (are strokes smooth when zoomed in?) and the hold (does it still look like metal?).
Then scan for flashes. Encode dark films at `-crf 17`: stronger grain than the default made a 15 s file 185 MB instead of 11.
