---
name: engraved-lines
description: Redraw a picture as pen strokes that follow its shapes, like an ink engraving or woodcut, and draw it on stroke by stroke for a film. Use for pen and ink, engraving, etching, woodcut, hatching, line art from a photo, a hand-drawn reveal, or a premium printed look with one accent colour.
---

# Engraved lines

One line, then rows of lines, then a picture made of nothing but lines. `scripts/engrave.js` finds which way the shapes run,
lays tapered strokes along them, closer together where the picture is darker, and crosses them in the shadows.

```js
import { engrave, order, createPen } from './engrave.js';
const art = order(engrave(imageData));                       // imageData: 700 to 1200 px wide
const pen = createPen(art, { width: 1920, ink: '#16130f' });
ctx.fillStyle = '#f1ece1'; ctx.fillRect(0, 0, 1920, 1080);   // paper
pen.draw(ctx, progress);                                     // 0 to 1
```

| Option of `engrave` | Does |
|---|---|
| `rest` | angle of the lines in flat areas; level lines suit sky and water |
| `soft` | higher = calmer directions, lower = follows small detail |
| `contrast` | ink needs a wide range: 1.15 to 1.4 |
| `layers` | `[darker than, turn, tightest gap, widest gap]` for each pass of hatching |
| `colour(r, g, b, x, y)` | return a colour to ink that stroke differently: one accent, in one area |

`order(art, sweep)` decides when each stroke starts, so lines can run in from the left, or a face can come last.

## Prepare the picture

- Leave paper. Push the lightest parts to pure white before engraving; without bare paper it turns into grey noise.
- Big clear shapes work best. Busy texture (leaves, gravel) gets noisy: blur it or raise `soft`.
- One accent colour, in one place, on the thing that matters.
- Engraving takes a few seconds at 1200 px, so do it once at the start and never per frame.
- Playing forward is quick; jumping back redraws everything.

## Demo

`demo/engraved-lines.mp4` starts close on the first lines and pulls back to the finished print. It uses the lake from
`ascii-scenes`. Idea from https://www.instagram.com/reel/DeAIuHIxdOc/.
