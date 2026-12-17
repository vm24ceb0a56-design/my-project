---
name: product-posters
description: Product posters and social content from ONE product photo or cutout. A 3x3 feed of nine different posts in a two-colour system (headline, macro crop + UI dialog, callouts with leader lines, scattered pattern, ingredient collage, repeated-word stack, price badge, table scene, tray), the "pixel stretch" effect (one 1-px row of the product stretched into streaks, then warped, swirled or waved), and the "colour room" poster (a studio set built from five flat polygons with a gradient floor, a light beam and wide type). Use when someone says "I only have one photo but need posts", wants an Instagram grid, café/restaurant/product posts, a launch poster, a product hero poster, pixel stretch, streak background, swirl background, or a poster "like that reel", even if they don't name a style.
---

# Product posters

Three styles learned frame by frame from design reels. Each has a working page in `assets/`. All of them start from **one cutout** (PNG with alpha); every page has a "use my photo / cutout" button and a procedural default product so it works offline.

| Asset | What | Reel lesson |
|---|---|---|
| `assets/nine-posts.html` | One photo → nine posts, 3×3 feed, palette from the photo, editable product word, shuffle, tap to enlarge, reveal animation (single photo, then the grid assembles in reading order). | "I only have one photo but I need 9 posts." |
| `assets/pixel-stretch.html` | Pixel stretch in four steps: marquee a 1-px row → stretch it up → warp (flare + bend) → full-frame polar swirl or wave behind the product. | "POV: trying pixel stretch" |
| `assets/colour-room.html` | Colour-room poster built wall by wall (`render(t)`, `?t=7` = finished poster), hero drop, light beam, wide extended wordmark, spec row, pull-back with motion blur. | Poster-design speed-run with a set made of flat shapes |

## One photo, nine posts

The feed works because **every post is a different layout and they all share two colours and one typeface**. Pick a deep shade and a pale tint of the product's own colour (average the opaque pixels, then 26 % and 86 % lightness at the same hue), a heavy condensed sans (Anton / Bebas) and one small body face.

| # | Layout | What makes it work |
|---|---|---|
| 1 | Name the moment ("COOKIE O'CLOCK") | Two partial crops bleeding off opposite corners, crumbs between them, small offer copy top left, hours bottom right. |
| 2 | Macro + UI dialog | Product scaled ×4 as the texture; a phone-style dialog card ("Treat yourself this weekend", Decline / Accept) is the headline. |
| 3 | Signature + callouts | Headline top, product cropped right, 3 short facts with leader lines and dot ends pointing at it, product word at the bottom. |
| 4 | Pattern | 3-line headline over the product scattered and rotated, some copies **in front of** the type, some behind. |
| 5 | Ingredient collage | 2×2 texture tiles (ingredients), product floating over the seams with a deep shadow. |
| 6 | Repeated word | The product word stacked 5×, the product bleeding off the top over it. |
| 7 | Price | Headline + a starburst badge (`clip-path` polygon of 28 points) + a pile of products at the bottom. |
| 8 | Scene | Plate on a table texture, offer text on a curved path (`textPath`), line-art cutlery. |
| 9 | Process | "NOW BAKING" + the product on a tray cropped by the bottom edge. |

Rules: alternate light and dark tiles so the 3×3 reads as a checkerboard; never two headline-only tiles next to each other; crop the product hard at least three times; keep copy short (offer, hours, three facts).

## Pixel stretch

1. Select a **1-px tall row** through the most colourful part of the product (the marquee and the "W: 559 px / H: 1 px" badge are part of the look in a reel).
2. Stretch it up to the top of the frame: every pixel above takes the colour of that row at the same x.
3. Warp: spread the row wider toward the top (`src = cx + (x − cx)·hw/half(y)`) and bend it sideways with `sin(s·π)`; this is the flare in the reel.
4. Full version: for every background pixel, take the angle from the product centre and map it **along the same row and back** (a triangle wave keeps the circle seamless), add a twist proportional to distance (swirl) or sine offsets (wave), and multiply by a fine `cos` streak texture. Draw the product sharp on top with a deep shadow.

Compute the effect at ⅓ resolution and draw it scaled with smoothing: streaks are smooth anyway, and it keeps ~20 fps on a laptop.
Don't sample the product's outer edge for the colours (it is usually packaging, one colour); sample the row through the contents.

## Colour room

- The set is five polygons: ceiling (darkest), left wall (dark gradient), back wall (mid red), right wall (light red), floor. Build them in that order, each scaling out from its shared corner.
- The floor is two layers: a flat yellow that fills up from the bottom, then a vertical gradient (red at the back edge → orange → yellow at the front) fading in over it, so the floor "catches" the wall colour.
- The hero drops in with expo-out while its soft shadow tightens under it; a white beam (screen blend, blur 26) sweeps in from the top right.
- Type: three small italic labels across the top (poster number, product, studio), a **wide extended** wordmark (Michroma) that tracks in from +0.5 em with blur, one centred paragraph, a spec row with hairline separators.
- Finish with a pull-back from 1.12× to 1× with vertical blur only mid-move, plus a light SVG grain.

Use fictional brands and products in examples (the defaults are "Crumb"-style cookies, a poke bowl and a made-up "Vanto 73"). Never put a real car maker's or café's name and logo on a poster unless the user owns it.
