# Shadows: bad vs good

From a UI/UX post comparing two white tiles on a lavender ground (`#f4f2fb`), using pixels sampled from the image.

| | Bad shadow | Good shadow |
|---|---|---|
| Colour just under the edge | `#b6b6bd`, neutral grey, very dark against the ground | `#dfddf2`, the ground's own hue, slightly darker |
| Hue | black/grey (cold, dirty on a tinted ground) | tinted with the background (lavender on lavender) |
| Offset | pushed down (~8px): the tile looks stuck to the page with a dark lip | near zero / small y; reads as ambient light around the object |
| Spread | tight falloff (~30px), hard bottom edge | large, soft (~40px), fades evenly on all sides |
| Effect | heavy, dated, "Material 2014" | light, premium, floating |

## Recipe

Shadow colour = the background hue, more saturated and darker, at low alpha. Layer one broad ambient shadow with one small contact shadow.

```css
:root {
  --ground: #f4f2fb;
  --shadow-hue: 250 45% 35%;                         /* hue of the ground, darker */
  --shadow-sm: 0 1px 2px hsl(var(--shadow-hue) / .06), 0 4px 12px -2px hsl(var(--shadow-hue) / .08);
  --shadow-md: 0 2px 6px hsl(var(--shadow-hue) / .06), 0 14px 36px -8px hsl(var(--shadow-hue) / .16);
  --shadow-lg: 0 4px 10px hsl(var(--shadow-hue) / .05), 0 30px 70px -18px hsl(var(--shadow-hue) / .22);
}
/* bad, for reference: grey, tight, dropped */
.bad  { box-shadow: 0 8px 16px rgba(0,0,0,.28); }
.good { box-shadow: var(--shadow-md); }
```

Rules:
1. **Never pure black/grey on a tinted ground.** Pick the shadow hue from the surface it falls on (blue ground → navy shadow, warm ground → brown shadow).
2. **Big blur, low opacity** beats small blur, high opacity. If you can see the shadow's edge, it's too strong.
3. **Negative spread** (`-8px`) keeps a large blur from making a grey halo around the sides.
4. **Two layers**: a tight contact shadow (1–2px, very faint) plus a wide ambient one.
5. **Elevation = blur and offset grow together; opacity barely changes.** Hover lift: `--shadow-md → --shadow-lg` plus `translateY(-2px)`.
6. On dark UIs, shadows barely show; use a lighter surface or a 1px top highlight (`inset 0 1px 0 rgba(255,255,255,.06)`) for elevation instead.

## Typographic shadows: 16 treatments (post DgpPW1ECcCq)

Specimen with live CSS for each: `assets/effects/type-shadows.html` (change the letter and both colours, tap a card for its recipe).
Every one is either a **text-shadow list** on the face or **copies of the glyph behind it** (`::before` with `content: attr(data-text)`, or extra spans).

| Type | Recipe | Mood |
|---|---|---|
| Close | `text-shadow: -.06em .06em 0 var(--sh)` | poster, crisp |
| Cast | copy with `skewX(28deg)`, origin on the baseline | lit from one side, drama |
| Relief | outline-only copy (`-webkit-text-stroke`, transparent fill), offset | light, technical |
| Split | copy filled with `repeating-linear-gradient(135deg…)` via `background-clip: text` | print, riso |
| Multi | 3 stepped solid shadows at 85/50/25 % | echo, motion |
| Extruded | 14 one-step shadows (.006em each), darkening with depth | 3D, sturdy |
| Soft | `0 .03em .08em` + `0 .07em .22em` coloured blur | warm, friendly |
| Long | one **solid** 60-step trail on a copy, faded with `mask-image: linear-gradient(135deg, #000 30%, transparent 72%)` | flat design |
| Outline | face `-webkit-text-stroke: .03em #fff; paint-order: stroke fill` + offset solid copy | sticker |
| Inner | `background: radial-gradient(closest-side, accent 25%, face)` clipped to text | glow from within |
| Glow | white hairline rim + `0 0 .05em` and `0 0 .13em` accent | neon, night |
| Stacked | 3 outline copies at .035em steps | retro, kinetic |
| Reflection | copy `scaleY(-1)` around the baseline, `mask-image: linear-gradient(transparent 62%, #000)`, 55 % | glossy |
| Base | solid ellipse under the baseline | grounded, stamp |
| Floating | blurred ellipse with a gap below the baseline | hovering, light |
| Texture | offset copy through an SVG filter (blur masked by thresholded `feTurbulence`) | sprayed, street |

Rules:
1. **One shadow style per design.** Mixing two types (e.g. long + glow) reads as clip-art.
2. **Size the offset in `em`**, so the shadow scales with the type.
3. **Translucent stacked shadows compound.** For a fade (long shadow), draw the trail solid and fade it with a mask.
4. A coloured shadow on a white ground works as a second colour. Keep the face dark and the shadow one saturated accent.
5. Heavy weights (800–900) only: on thin strokes the shadow overpowers the letter.
