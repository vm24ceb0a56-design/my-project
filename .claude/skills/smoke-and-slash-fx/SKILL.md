---
name: smoke-and-slash-fx
description: Real-looking 3D smoke and seven-layer sword slashes in WebGL, as two small kits that work together. Smoke - dense, folded, lit from two sides in any two colours, in eight shapes or in the shape of a word or logo, pushed by the pointer, cut open by a blade, or parting to reveal a title. Slash - fire, gold, ice or brand-coloured crescents with a wind trail, sparks and an impact flash, pointed at both ends. Works in films and live pages, and inside three.js scenes. Use whenever a promo, title, logo reveal, hero section or game-style edit needs smoke, fog, steam, ink in water, coloured clouds, a slash, a swoosh, a blade of light, an energy arc, sparks or embers, or when the user says a shot needs more power, atmosphere or impact, even if they only say "that smoke effect" or "make the fire better".
---

# Smoke and slash

Film: `demo/smoke-and-slash.mp4`. Its source, `demo/film.js`, is the best example to copy from.
Live page: `demo/live.html` (serve this folder over http; move to push the smoke, click to slash).

## Quick start

```js
import { context } from './gl.js'; import { Stage } from './stage.js';
import { Smoke, camera, maskFrom, blend, PALETTES } from './smoke.js';
import { Slashes, slash, cutOf, glowsOf } from './slash.js';
const gl = context(canvas), stage = new Stage(gl, 1920, 1080), smoke = new Smoke(gl, { width: 864, height: 486, seed: 1 }), blades = new Slashes(gl);
const cut = slash({ colors: 'fire', radius: .43, tilt: -.86, roll: .3, sweep: 4.9 }), BORN = 1.2;

window.render = (t) => {                      // the same t always gives the same picture
  const cam = camera({ yaw: .1 }), age = t - BORN;
  const out = smoke.render(t, { shape: 'cloud', palette: 'ash', light: -50 + t * 40, camera: cam, cuts: [cutOf(cut, age)].filter(Boolean), glows: glowsOf(cut, age, 1.2, 3) });
  stage.begin(); stage.smoke(out); stage.onto(); blades.draw(cut, age, { camera: cam, smoke: out });
  stage.embers(t, cam, { amount: .6 }); stage.end({ frame: Math.round(t * 60) });
};
```

World: x right, y up, z towards the eye; the frame is 1 high at z = 0, centre 0, 0.

## Smoke: `smoke.render(t, options)`

| Option | What it does | Good values |
|---|---|---|
| `shape` | `cloud column wave rings burst fountain layers ring mask` | `fade: .12` softens top and bottom of the tall ones |
| `size`, `density` | How large, how solid | .3 to 1.4; 60 airy, 95 solid |
| `palette` | A name or `{ key, rim, shade }` in linear light (`hex('#ff7a30')` converts) | `blend(PALETTES.ash, PALETTES.ember, k)` slides the colour |
| `light`, `front` | Angle of the main light in degrees, 0 = above, clockwise. The rim light stands opposite | `front` .35 for relief, .8 for flat |
| `swirl` | How far the smoke is folded | .3 round billows, .6 long folds |
| `scale`, `rough`, `detail` | Size of the lobes, how deep they are, the fine ones | .72, .45, .3 (the defaults) |
| `plump` | Thickens a shape; raise it when thin parts break up | set per shape; `mask` .022 |
| `rise`, `wind`, `speed` | Drift | .06 calm, .15 busy |
| `push: [{ x, y, radius, force, dx, dy, clear }]` | Up to 4 places where something moves through. `dx, dy` drags | keep `dx, dy` under .14 |
| `cuts`, `glows` | From the slash kit: the gap, and the blade's light on the smoke | up to 4 and 6 |
| `reveal`, `revealWidth` | 0 to 1: clears the space round the mask | .09 |

Word or logo: `smoke.mask(maskFrom((x, w, h) => x.drawImage(logo, ...), 960, 192), [0, 0, 1.5, .3])`. The box is centre and size in the
world; keep its proportions equal to the picture's. Then either
- `shape: 'mask', swirl: .1, rough: .13, scale: 1.3`: the logo is **made of** smoke (thick shapes and short words only), or
- `reveal: k` with any other shape: the smoke **opens round** the logo. Pass the logo itself as `stage.begin({ pic, picBox })`.

## Slash: `slash({...})`, seven layers

Worked out from the cover and caption of the reference; the video itself was not available.

| Layer | Where | How |
|---|---|---|
| 1 Arc mesh, square UVs | `ARC_V` | One strip on a circle; along-the-arc UV is counted in blade widths, so streaks never stretch |
| 2 Sliding texture | `ARC_F` | Three streak noises at different speeds (`slide`) |
| 3 Erosion | `ARC_F` | Noise eats from the tail and the inner side and tears grooves open |
| 4 Bright edge | `ARC_F` | Hot line on the outer edge, warm fringe where it is being eaten |
| 5 Wind trail | same mesh | 17% larger, twice as wide, a moment later, pale |
| 6 Sparks | `SPARK_V` | Leave as the head passes, keep circling, swing wide, fall; near ones go soft |
| 7 Impact flash | `FLASH_V` | A needle on the ring's tangent at `impact` (0 to 1 along the sweep) |

Shape: `at`, `radius`, `oval` (1 = circle), `spiral` (radius grows along the way), `start` and `sweep` (radians, negative = the other way),
`width`, `tilt` (leans back), `turn`, `roll`. Time: `swing` (.22 s) and `linger` (.6 s). Colour: `fire`, `gold`, `ice`, or
`presetFrom(hex('#2bd96b'))`. Layers can be switched off: `draw(s, age, { layers: { body: 1, sparks: 1 } })`.

## Put the slash into `fire-hurricane/`

Tested on a copy: `demo/fire-hurricane-test.jpg`. Copy `gl.js`, `slash.js`, `slash-glsl.js` and `three-slash.js` into `fire-hurricane/slash/`,
then change only `fire-hurricane/main.js`:

```js
import { threeSlashes } from './slash/three-slash.js'; import { slash } from './slash/slash.js';
// that film paints in screen colours with flat tones, so use its own palette, redder than the column so the blades stand out
const TOON = { core: [1, 1, .86], hot: [1, .66, .04], mid: [1, .36, .04], deep: [.93, .2, .1], wind: [.6, .3, .27] };
const SLASHES = [ // [born, slash]
  [X.BOOM + .05, slash({ colors: TOON, at: [0, .34, 0], radius: .42, width: .16, tilt: -.78, roll: .3, start: -2.7, sweep: 4.9, seed: 3 })],      // the blast, right after the impact frames
  [4.55, slash({ colors: TOON, at: [0, .5, 0], radius: .36, width: .14, tilt: -.7, roll: -.5, start: 5.8, sweep: -4.6, seed: 8 })],              // while the first hoops fade
  [X.COLLAPSE - .1, slash({ colors: TOON, at: [0, .43, 0], radius: .46, width: .15, tilt: -.85, roll: .22, start: -2.9, sweep: 5, seed: 5 })]];  // the last cut makes the column fall
// in init(), after the other meshes join the world:
const blades = threeSlashes(T); world.add(blades.group);
// in world3d(t), just before go(room, scene):
blades.show(SLASHES.map(([b, s]) => [s, t - b]).filter(([, a]) => a > 0), cam);
```

If it gets crowded, take out the two thick yellow hoops in `ribbons.js` (`HOOPS`, born 3.46 and 3.48): the first slash fills that place.
The camera sits on the floor, so a tilt beyond -1 shows the blade edge-on. Re-check flashes: that film already has four impact frames.

## Why it works

- **The skin is found exactly, then lit.** Each ray stops at the surface of the smoke. Normal, short shadow and long shadow are three separate things: crisp curls and deep folds together.
- **Folds come from flow.** The noise is `|noise|` (round lobes, narrow creases) carried through a field without sources. Plain noise stays a blur.
- **A small box is worked out for each frame** (144 x 84 x 44): where the smoke came from, how deep each point is, how much light arrives. Push, cut and reveal happen there, so they cost next to nothing.
- **Light through smoke is more saturated**, so ember folds go brown and red, not grey.
- **The cut is seen from the eye.** Opening the smoke along the blade's real plane only leaves two small holes.

## Mistakes to avoid

- Do not hold the light between steps inside the smoke to save time: it draws hairline cracks.
- Do not enlarge the jump between steps (.028) or thin walls break up into pixels.
- Too many loud things: dim the smoke (`stage.smoke(out, { power: .4 })`) when a word has to be read.
- One slash at a time, over a second apart, each from another side. Three flashes a second is the limit.
- Two saturated colours of the same brightness flatten the smoke. Keep `rim` darker than `key`.

## Speed and checking

Smoke at 864 x 486 is enlarged with a smooth curve. The demo took 3 to 3.4 s a frame in software rendering on a shared 4-core machine; no graphics card was tested. `quality: 'fast'` is for live pages; `live.html` steps down by itself when it is slow, and
holds still under reduced motion. Measure before a full render, use one worker, and let the renderer resume.
Check stills for cracks in the folds and pixels along cuts, then consecutive frames for shimmer, then scan for flashes.

References: smoke, https://www.instagram.com/reel/DhUzFQpSXUn/; slash breakdown, https://www.instagram.com/reel/DhQB_T5R8gs/
(desalichaostudio, who credits onetupthree). Studied by eye; no code taken. Font: Syne (OFL). Metal letters: `metal-light-trace`.
