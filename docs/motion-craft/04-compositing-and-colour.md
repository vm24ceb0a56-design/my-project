# 04 · Compositing and colour

Layering elements so they sit in one believable picture: alpha, blend modes, light, blur and grain. Code:
`motion-kit.mjs` (`premultiply`, `over`, `toLinear`, `toSRGB`, `mixLinear`, `shutterSamples`).

Further reading: *The Art and Science of Digital Compositing* (Ron Brinkmann). Free and openly readable
references: the W3C *Compositing and Blending* spec, Alvy Ray Smith's memo on alpha, Porter and Duff's
1984 paper (links in `resources.md`).

## 1. Alpha and premultiplication

Alpha is coverage: how much of a pixel the element covers. Two ways to store colour with it:

- **Straight (unpremultiplied):** colour at full strength, alpha separate.
- **Premultiplied:** colour already multiplied by alpha. A fully transparent pixel is always black.

Premultiplied is the safer working form: filtering, blurring and scaling premultiplied pixels does not drag
hidden colour out of transparent areas (the dark or bright fringes you get around blurred cut-outs). Canvas
2D already composites premultiplied internally; this matters when you process pixels yourself with
`getImageData` or write shaders.

The "over" operation in premultiplied form is one line:

```
out = src + dst · (1 − src.alpha)
```

## 2. Porter-Duff operators and Canvas 2D

The general form is `out = src·Fa + dst·Fb` (premultiplied). The operators, and their Canvas 2D names
(`ctx.globalCompositeOperation`):

| Operator | Fa | Fb | Use in a clip |
|---|---|---|---|
| `source-over` | 1 | 1 − αs | Normal layering |
| `source-in` | αb | 0 | Fill a shape with a texture or video (draw shape, then texture) |
| `source-atop` | αb | 1 − αs | Paint inside a shape, keep the shape |
| `destination-in` | 0 | αs | Use a shape as a mask on what is already drawn |
| `destination-out` | 0 | 1 − αs | Punch a hole (text knock-outs, keyhole reveals) |
| `source-out` | 1 − αb | 0 | Draw only where nothing is yet |
| `xor` | 1 − αb | 1 − αs | Interlocking shapes, graphic effects |

Draw masks into an offscreen canvas, composite there, then draw the result onto the main canvas. That keeps
each mask local to one element.

## 3. Blend modes

Separable blend modes combine the colours where layers overlap (`Cb` backdrop, `Cs` source, 0..1):

| Mode | Formula | Use |
|---|---|---|
| multiply | Cb·Cs | Shadows, ink, darken without killing texture |
| screen | Cb + Cs − Cb·Cs | Glows, light leaks, flares |
| overlay | hard-light with layers swapped | Contrast and texture on mid-tones |
| soft-light | gentle overlay | Subtle grading, grain |
| add (`lighter` in Canvas) | Cb + Cs, clipped | Energy, lasers, particles |
| color-dodge | brightens strongly | Hot highlights, use small |

## 4. Linear light: why mixes and glows go muddy

Image values are stored *gamma-encoded* (sRGB), not in proportion to light. Mixing encoded values darkens
the middle: red and green blended 50/50 in sRGB gives `rgb(128,128,0)`, an olive; blended in linear light it
gives `rgb(188,188,0)`, the yellow you would see if you mixed real light.

```
toLinear(c) = c ≤ 0.04045 ? c/12.92 : ((c + 0.055)/1.055)^2.4
toSRGB(l)   = l ≤ 0.0031308 ? 12.92·l : 1.055·l^(1/2.4) − 0.055
```

Canvas 2D blends and draws gradients in encoded sRGB and has no linear mode. Work around it where it shows:

- **Gradients between saturated colours:** add 3 to 5 intermediate stops computed with `mixLinear`.
- **Glows, light and additive effects:** these are about light, so compute intensities in linear, then
  encode once at the end. A glow made by stacking `lighter` layers in sRGB blows out too fast.
- **Motion blur and defocus:** averaging frames or pixels should happen in linear light too, otherwise
  bright edges shrink and look dim.
- **Text antialiasing:** leave it; the browser handles it.

## 5. Making layers sit together

Most "this looks pasted on" problems come from mismatched properties between layers:

1. **Black and white points:** the darkest dark and brightest bright of an inserted element should match
   the scene's. A pure `#000` shadow in a scene whose darkest value is `#12101c` looks cut out.
2. **Light direction and colour:** shadows fall the same way for every layer; shadow colour is a darker,
   slightly more saturated version of the ground, not grey.
3. **Contact shadows:** a tight, dark shadow right where an object touches a surface, plus a soft wider one.
4. **Edge quality:** match softness. Feather masks by about 0.5 to 1.5 px at 1080p; perfectly crisp
   edges on a soft scene look stuck on.
5. **Light wrap:** let a little of the background's colour bleed 2 to 6 px into the edge of the foreground
   (blur the background, mask it to the foreground's edge, screen it on at 20 to 40 %).
6. **Defocus by depth:** elements "further away" get more blur and slightly less contrast.
7. **Motion blur:** anything moving fast needs it (below).
8. **Grain over everything:** the last layer, the same grain for every element, so they share a surface.

## 6. Motion blur by shutter angle

A film camera's shutter is open for part of each frame: 180 degrees means half the frame interval. To fake
it in code, render the scene at several sub-frame times and average them (in linear light).

```js
import { shutterSamples } from './motion-kit.mjs';
const times = shutterSamples(t, { fps: 60, angle: 180, samples: 8 });
// draw the scene at each time into an offscreen canvas, accumulate, divide by samples
```

- 180 degrees: natural. 90 degrees: crisper, action feel. 270 to 360 degrees: dreamy, smeared.
- Samples: 8 is usually enough for UI-speed motion at 60 fps; 16 to 32 for fast spins or big moves.
- Cheaper fake for a single element: directional blur along its velocity, length = speed · shutter time.

## 7. Grain and texture

- Use monochrome noise, slightly larger than one pixel (generate at half resolution and scale up), changing
  every frame. Amplitude about 2 to 4 % of full range for a subtle film feel, 6 to 10 % for a stylised look.
- Apply it with `overlay` or `soft-light` so it shows most in mid-tones, like film.
- Seed it from the frame number (see `rng` in the kit) so renders repeat exactly.
- Dark gradients band in 8-bit video. A grain or 1-LSB dither layer hides the banding before H.264 encoding.
