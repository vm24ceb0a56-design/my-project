# 07 · Grids and safe zones for 16:9 and 9:16

A grid gives every frame the same underlying structure, so elements line up across scenes and motion
has places to travel to. Code: `motion-kit.mjs` (`grid`, `safeArea`).

Further reading: *Grid Systems in Graphic Design* (Josef Müller-Brockmann), *Making and Breaking the Grid*
(Timothy Samara), *Grid Systems* (Kimberly Elam). Safe areas: EBU Recommendation R 95 (free PDF).

## 1. Parts of a grid

- **Margins:** the empty border. In video, start from the safe area (section 3).
- **Columns:** vertical divisions for widths and x positions.
- **Rows:** horizontal divisions; columns × rows make **fields** (modules).
- **Gutters:** the gaps between columns and rows.
- **Baseline:** a small vertical unit (for example 12 px at 1080 lines) that leading snaps to (see 06).
- **Keylines:** a few strong lines (thirds, centre, a headline line) where important things align.

Elements can span any number of fields. The grid is a set of allowed positions, not boxes to fill.

## 2. Ready-made grids

All numbers from `grid()`; margins are the EBU graphics-safe 5 % unless noted.

**16:9, 1920 × 1080: 12 columns × 6 rows, gutter 24**

```
margins 96 (x) · 54 (y)    column 122    row 142    baseline 12
```

12 columns divide into halves, thirds, quarters and sixths, so the same grid serves a centred title, a
split screen and a three-up layout. 6 rows give a top band, middle and lower third.

**16:9, 3840 × 2160: same grid ×2** (margins 192 · 108, column 244, row 284, gutter 48).

**9:16, 1080 × 1920: 4 columns × 8 rows, gutter 24, side margins 80 (7.4 %), top and bottom 96**

```
column 212    row 195
```

or **6 columns × 10 rows, gutter 20** (column about 137, row about 155) for denser layouts. Narrow vertical
frames rarely need more than 4 columns for type; use 6 when placing UI mock-ups.

```js
import { grid } from './motion-kit.mjs';
const G = grid({ width: 1920, height: 1080, cols: 12, rows: 6, gutter: 24 });
const title = G.field(1, 1, 10, 2);   // columns 2 to 11, rows 2 to 3 → {x, y, w, h}
ctx.fillText('Headline', title.x, title.y + 126);
```

Debug overlay: draw the columns and rows at 10 % opacity while building, behind a flag, and turn it off for
the final render.

## 3. Safe areas

**Broadcast (EBU R 95, for 16:9):** action safe = 3.5 % in from every edge; graphics safe = 5 %.

| Frame | Action safe margins | Graphics safe margins |
|---|---|---|
| 1920 × 1080 | 67 · 38 px | 96 · 54 px |
| 3840 × 2160 | 134 · 76 px | 192 · 108 px |

Online video is not cropped by TVs, but the 5 % margin still makes frames look composed and survives being
shown inside players, thumbnails and slight crops.

**Vertical social video (9:16, 1080 × 1920).** Platforms overlay their own interface: captions and account
name at the bottom, action buttons down the right side, a header at the top. The exact sizes change with app
versions and differ by platform, so check the platform's current overlay before a final export. A
conservative house rule that clears all the common ones:

| Edge | Keep text and faces out of | Why |
|---|---|---|
| Top | 220 px | Status bar and header |
| Bottom | 420 px | Caption, account name, music line |
| Right | 140 px | Like, comment, share buttons |
| Left | 60 px | Breathing room |

That leaves a "safe stage" of about 880 × 1280 px, slightly above the frame centre. Put the hook and the call
to action inside it. Backgrounds and motion can still use the full frame.

## 4. Composition inside the grid

- **Thirds:** the lines at 1/3 and 2/3 of width and height (640 and 1280 px across; 360 and 720 px down at
  1080p) are strong places for a subject or a horizon. 12 columns contain the thirds exactly (every 4 columns).
- **Optical centre:** a single centred element looks better slightly above the true centre, by about 3 to 5 %
  of the height.
- **Asymmetry:** a narrow column of text against a wide image field (for example 4 + 8 columns) feels more
  designed than two equal halves.
- **Breaking the grid on purpose:** one element that bleeds off the edge or crosses columns draws the eye.
  Break it once per frame, for the thing that matters.

## 5. Grids in motion

- Animate between grid positions: elements travel from field to field, so every resting pose is aligned.
- Keep the grid constant across scenes in a clip; changing it reads as a jump even when the cut is smooth.
- When the camera moves, move the whole grid with it (one transform for the layer), not each element.
- For 16:9 to 9:16 versions, keep the same baseline and type scale ratio, change the column count (12 → 4),
  and re-stack side-by-side groups vertically.
