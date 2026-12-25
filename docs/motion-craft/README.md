# Motion craft reference

Our own working guide to the craft behind code-rendered motion graphics: timing, physics, story, editing,
compositing, kinetic type, type scale and grids. It is written for this repo's pipeline (Canvas 2D scenes
rendered at a fixed frame rate with Chrome and ffmpeg) and gives numbers and code you can use directly.

It is organised by topic, not by book. The fourteen books below are listed as further reading; none of
their text is copied here. Openly licensed material that covers the same ground is listed in
[`resources.md`](resources.md), with each licence.

## Guides

| File | Covers |
|---|---|
| [01-timing-and-easing.md](01-timing-and-easing.md) | Frame counts, durations, spacing, easing curves and design-system tokens, the twelve principles as code, staggers |
| [02-springs-and-physics.md](02-springs-and-physics.md) | Damping ratio, presets with overshoot and settle times, tuning by numbers, gravity, drag, drift |
| [03-storytelling-and-editing.md](03-storytelling-and-editing.md) | One-sentence clips, beat budgets, boards to animatic, transitions, Murch's rule of six as a cut checklist |
| [04-compositing-and-colour.md](04-compositing-and-colour.md) | Premultiplied alpha, Porter-Duff and Canvas composite modes, blend modes, linear light, integration, motion blur, grain |
| [05-kinetic-typography.md](05-kinetic-typography.md) | Splitting, entrance recipes with timings, reading limits, variable-font animation (with this repo's fonts), glyph paths |
| [06-type-scale-and-rhythm.md](06-type-scale-and-rhythm.md) | Modular scales for 16:9 and 9:16, leading, tracking, measure, reading time |
| [07-grids-and-safe-zones.md](07-grids-and-safe-zones.md) | 12-column 16:9 and 4 or 6-column 9:16 grids, EBU safe areas, vertical social safe stage, composition |
| [resources.md](resources.md) | Open resources with licences, and which books have no open equivalent |
| [inspiration.md](inspiration.md) | Design and motion inspiration galleries |

## Code

[`motion-kit.mjs`](motion-kit.mjs) is a small dependency-free ES module of pure functions, so any frame can be
rendered on its own by any worker:

- time: `frames`, `seconds`, `progress`, `lerp`, `remap`
- easing: `outCubic` and friends, `outBack`, `inBack`, `cubicBezier(x1, y1, x2, y2)`, `CURVES`
- springs: `spring` (exact closed form), `dampingRatio`, `overshoot`, `settleTime`, `SPRINGS`
- staggers: `stagger(n, step, { from })`, `staggerTotal`, seeded `rng`
- type: `RATIOS`, `typeScale`, `snapLeading`, `readTime`
- layout: `grid`, `safeArea`
- colour: `toLinear`, `toSRGB`, `mixLinear`, `premultiply`, `over`, `unpremultiply`, `shutterSamples`

```js
import { CURVES, progress, lerp, grid } from '../docs/motion-craft/motion-kit.mjs';
```

Tests: `node --test docs/motion-craft/motion-kit.test.mjs`

## Books, and where their topics live here

| Book | Guide |
|---|---|
| *Timing for Animation*, Harold Whitaker and John Halas | 01, 02 |
| *The Animator's Survival Kit*, Richard Williams | 01, 02 |
| *Designing Interface Animation*, Val Head | 01, 02 |
| *Animated Storytelling*, Liz Blazer | 03 |
| *In the Blink of an Eye*, Walter Murch | 03 |
| *Design for Motion*, Austin Shaw | 03, 04 |
| *Motion Graphic Design*, Jon Krasner | 01, 03, 05 |
| *The Art and Science of Digital Compositing*, Ron Brinkmann | 04 |
| *Transforming Type: New Directions in Kinetic Typography*, Barbara Brownie | 05 |
| *Thinking with Type*, Ellen Lupton | 05, 06 |
| *The Elements of Typographic Style*, Robert Bringhurst | 06 |
| *Grid Systems in Graphic Design*, Josef Müller-Brockmann | 07 |
| *Making and Breaking the Grid*, Timothy Samara | 07 |
| *Grid Systems*, Kimberly Elam | 07 |

The books go far deeper than this guide; get them from a library or a bookshop for the full picture.
