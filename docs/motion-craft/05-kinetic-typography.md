# 05 · Kinetic typography

Type that moves: how to split it, stagger it, transform it and keep it readable. Code: `motion-kit.mjs`
(`stagger`, easing, `readTime`); our renderers already measure kerning-correct letter offsets with
opentype.js (`offsets()` in `fx-elements/lib.js`).

Further reading: *Transforming Type: New Directions in Kinetic Typography* (Barbara Brownie), *Thinking with
Type* (Ellen Lupton). Open references: web.dev's "Building split text animations" (CC-BY 4.0 text, Apache-2.0
code), Splitting.js (MIT), MDN's variable fonts guide.

## 1. Three ways type can move

It helps to decide which one a moment uses, because each has different readability rules.

1. **The block moves** (slides, scales, rotates as one unit). Easiest to read. Fine for long lines.
2. **The parts move** (letters, words or lines enter, exit or react one by one, then rest in a normal
   layout). The workhorse of kinetic type. Readable as long as the text comes to rest.
3. **The letterforms change** (weight, width or slant animate; letters morph, stretch or break apart).
   Most expressive, least readable. Keep it to one or two words at display size.

## 2. Splitting text

Split at the level the motion needs: letters for short display words, words for sentences, lines for
paragraphs. Splitting a long sentence into letters makes the stagger take forever.

In our Canvas pipeline, measure once and draw each piece at its kerned offset:

```js
// offsets(s, font) in fx-elements/lib.js gives the x position of every prefix, kerning included.
const xs = offsets(word, font);
for (let i = 0; i < word.length; i++) {
  const k = outCubic(progress(t, t0 + offs[i], 0.45));
  drawGlyph(word[i], x + xs[i], y + (1 - k) * 40, { alpha: k });
}
```

Measure the whole string, not glyph by glyph: summing single-letter widths ignores kerning and the word
comes out loose. For words, split on spaces but keep punctuation attached to its word.

For HTML-based renders, Splitting.js (MIT) wraps characters and words in spans and sets `--char-index`,
`--word-index` and totals as CSS variables, so a stagger is one line of CSS:
`animation-delay: calc(var(--char-index) * 30ms)`. Keep the original string in an `aria-label` on the
parent if the page will ever be read by people.

## 3. Entrance recipes

Durations assume 1080p, display sizes (72 px and up), 60 fps. Each piece uses `outCubic` or `outQuint`
unless noted.

| Recipe | Per piece | Stagger | Notes |
|---|---|---|---|
| Rise and fade | y +30 to 60 px → 0, alpha 0 → 1, 0.45 s | 0.03 s letters / 0.08 s words | The default |
| Mask reveal | Letter slides up from behind a clip line, 0.5 s | 0.025 s | Clip each line with a rect; very clean |
| Scale pop | Scale 0.6 → 1 with a spring ζ ≈ 0.55, alpha over the first 0.15 s | 0.04 s | Playful; keep overshoot under 15 % |
| Blur in | Blur 12 → 0 px, alpha 0 → 1, slight scale 1.08 → 1, 0.6 s | 0.05 s words | Cinematic; blur is costly, cache |
| Tracking settle | Letter spacing +40 % → 0, alpha 0 → 1, 0.8 s, `outExpo` | none | Elegant titles |
| Typewriter | Characters appear on whole frames, 12 to 20 per second | n/a | Add a caret blinking at about 1 Hz |
| Scramble | Random glyphs settle left to right into the word, 0.6 to 1 s | 0.03 s | Seed the randomness |
| Weight swell | Variable `wght` 100 → 800, 0.6 s, `inOutCubic` | 0.04 s, from center | Needs a variable font (section 5) |

Exits: same recipes reversed, about 70 % of the entrance time, with an ease-in curve. A common pairing is a
staggered entrance and a single-block exit, so the line leaves as one unit.

## 4. Reading speed is the hard limit

- A line must rest, fully formed, long enough to read: at least `readTime(text)` from the kit
  (about 15 characters per second, never under 1.2 s). Count from when the last piece lands, not from when
  the first starts.
- Animate in, *hold*, then animate out. Text that is still moving when it should be read gets skipped.
- One kinetic line at a time. Two lines entering with different motion compete for the eye.
- Emphasise one word per line with a different motion, colour or weight; emphasising everything
  emphasises nothing.
- Sync key words to beats or voice-over syllables rather than letters; at 120 BPM a word every 0.5 s.

## 5. Variable fonts

A variable font holds a continuous range along named axes. Registered axes: weight `wght` (1 to 1000),
width `wdth` (percent, typically 75 to 125), italic `ital` (0 or 1), slant `slnt` (degrees) and optical size
`opsz`. Fonts can add custom axes.

In this repo (checked from the font files):

| Font file | Axes |
|---|---|
| `Inter.ttf` | `wght` 100 to 900, `opsz` 14 to 32 |
| `JetBrainsMono.ttf` | `wght` 100 to 800 |
| `PlayfairDisplay.ttf` | `wght` 400 to 900 |
| `ArchivoBlack.ttf`, `InstrumentSerif.ttf` | static |

Animating weight in Canvas 2D: register the font with its full weight range, then set a numeric weight in
`ctx.font` each frame.

```js
const face = new FontFace('InterVar', 'url(fonts/Inter.ttf)', { weight: '100 900' });
await face.load(); document.fonts.add(face);
const w = Math.round(lerp(200, 800, inOutCubic(progress(t, t0, 0.6))));
ctx.font = `${w} 120px InterVar`;
```

Check one rendered frame at an in-between weight (for example 550) to confirm the browser interpolates
rather than snapping to the nearest named weight. Weight changes letter widths, so re-measure offsets each
frame or anchor text at its centre to stop it shuffling sideways.

## 6. Bigger transforms

- **Per-letter paths:** opentype.js returns glyph outlines (`font.getPath(...)`). With paths you can draw
  stroke-on reveals (animate `setLineDash` offset from path length to 0), fill after the stroke lands, or
  morph between letters by resampling both outlines to the same point count.
- **Parallax type:** put words on 2 to 4 depth layers; move each by `cameraShift × (1 / depth)`. Nearer
  layers also get bigger and slightly blurrier.
- **Type on a path or in 3D:** project each glyph's position with the `proj()` helper already in
  `fx-elements/lib.js`, then rotate the glyph to the path tangent.
- **Masks and knock-outs:** draw the text, then fill the frame with `destination-out` or `source-in`
  (see 04) to cut video or texture through the letters.
