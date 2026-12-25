# 06 · Type scale and rhythm

Choosing sizes, line spacing and letter spacing so type in a frame looks set, not typed. Code:
`motion-kit.mjs` (`RATIOS`, `typeScale`, `snapLeading`, `readTime`).

Further reading: *The Elements of Typographic Style* (Robert Bringhurst), *Thinking with Type* (Ellen Lupton).
Open reference: Richard Rutter's *The Elements of Typographic Style Applied to the Web* (webtypography.net),
which works through Bringhurst's principles for screens.

## 1. A modular scale

Pick a base size and a ratio, and take every size from `base × ratio^n`. The sizes then relate to each other
like intervals in music, and the frame feels consistent.

| Ratio | Value | Use |
|---|---|---|
| Major second | 1.125 | Dense UI mock-ups, many levels close together |
| Minor third | 1.2 | Calm, editorial |
| Major third | 1.25 | General purpose |
| Perfect fourth | 1.333 | Good default for video: clear contrast between levels |
| Perfect fifth | 1.5 | Bold, few levels |
| Golden | 1.618 | Dramatic, posters, title cards |

Starting points for video frames (rounded, from `typeScale`):

```
1920×1080, base 40, perfect fourth (1.333):  30 · 40 · 53 · 71 · 95 · 126 · 168 · 224
1080×1920, base 48, major third (1.25):      38 · 48 · 60 · 75 · 94 · 117 · 146 · 183
```

Use three or four steps per clip at most: a caption or label size, a body size, a headline, and maybe one
hero size. More levels look indecisive.

Minimum sizes (rules of thumb for viewing on a phone):

- 16:9 at 1080p seen on a phone is shrunk to about a third, so nothing important under about 36 px; body text
  48 px and up.
- 9:16 at 1080 × 1920 fills the phone, so captions can go down to about 40 px; headlines 90 to 180 px.
- Scale everything ×2 at 4K, ×0.67 at 720p.

## 2. Leading (line height)

Line height = font size × ratio, snapped to the baseline unit so lines sit on a shared rhythm.

| Text | Line height |
|---|---|
| Hero and display (2 lines or fewer) | 0.95 to 1.1 |
| Headlines | 1.1 to 1.2 |
| Body and captions on screen | 1.3 to 1.45 |
| All caps labels | 1.2 to 1.3 |

```js
snapLeading(48, 1.35, 12)   // 64.8 → 60 (nearest multiple of the 12 px baseline)
```

All-caps and very large type need *less* leading than body text, because caps have no descenders to fill
the gap.

## 3. Tracking (letter spacing)

Tracking is a percentage of the font size (CSS `letter-spacing` in `em`; in Canvas,
`ctx.letterSpacing = '0.02em'` or add the space when you place letters yourself).

| Text | Tracking |
|---|---|
| Hero display, 120 px and up | −2 % to −4 % (tighten) |
| Headlines | −1 % to −2 % |
| Body | 0 |
| Small captions, under 32 px | +1 % to +2 % |
| All caps and small caps | +5 % to +12 % |
| Numbers that change (counters, odometers) | Use tabular figures, 0 % |

Big type looks loose at its default spacing because the font was spaced for reading sizes; small type looks
cramped for the same reason. Kerning (pair adjustments) is separate from tracking; keep it on.

## 4. Measure (line length)

For text that must be read, keep lines to about 45 to 75 characters, with 60 to 66 a common ideal for
paragraphs. Video frames hold much less: aim for 20 to 40 characters per line on screen and two lines at
most per beat. Break lines by sense, not by width: "Turn your inbox / into three tasks" beats
"Turn your inbox into / three tasks".

## 5. Hierarchy without more sizes

Contrast through one change at a time: size, weight, colour or case. Two serious contrasts on one element
(huge *and* red *and* italic) shout. Pair one serif or display face with one sans at most, and use weight
for the rest.

## 6. Reading time

```js
readTime('Turn your inbox into three tasks')   // 32 chars → 2.13 s at 15 chars/s
```

15 characters per second is a calm pace for short lines; subtitle practice often allows up to about 17 to
20 for adults. Add time for the first line after a cut (the eye has to find it) and for anything with
numbers.
