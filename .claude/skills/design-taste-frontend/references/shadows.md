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
