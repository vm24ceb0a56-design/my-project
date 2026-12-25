# Ferrowick brand film

Rebuilt in code from a reference reel: https://www.instagram.com/reel/DhDl0jNIB77/ (1280x720, 30 fps, 411 frames, 13.7 s). Credit for the edit, pacing and layout goes to its makers. The brand, words, pictures and drawings here are original.

## Scene map (reference frame numbers, 30 fps, counted from 0)

| Frames | Scene | What moves | Hand-over |
|---|---|---|---|
| 0-6 | Tail of an unrelated clip | - | Hard cut at 7. Left out: our hero starts at 0 |
| 7-48 | Hero: blue-lit closed visor in a hood, slogan, lockup | Mark leaves the lockup from 33, arcs over the word, then zooms | Mark fills the frame white by 48-49 |
| 49-94 | Primary logo on white | Thin neutral-grey outline draws 57-77, fills letter by letter 77-88, slow drift smaller | From 95 pushed left |
| 95-108 | Push left | White edge 1273 to 3, fastest 100-102; dark strip before the blue panel | Lands on the split |
| 109-128 | Blue and navy split, two marks | Marks shrink slowly (276 to 253 wide) | From 129 pushed up |
| 129-141 | Push up | Panels staggered: middle, left, right; old scene dims | Lands on three panels |
| 142-182 | Phone, watch, card | Slow zoom out 1.155 to 1 | From 183 covered by bars |
| 183-203 | Four colour bars | Sweep in from the right one after another; names fade up | Bars meet |
| 204-242 | Palette hold | Thin lines draw across | Wipe begins |
| 243-252 | Wipe | Left to right, soft edge, fastest 248-250 | Uncovers the stage |
| 253-285 | Keynote stage | Slow pull back | From 286 pushed left |
| 286-303 | Push left to the specimen | Name letters rise, "Aa" slides in | Lands on paper |
| 304-321 | Type specimen | Alphabet types at 3 characters a frame, wraps at 314.5 (a jump in the reference too) | Shrinks back from 322 |
| 322-335 | Sheet rises | Paper shrinks to .88 and is lit cyan to blue from its edges, "Aa" turns blue; four cards rise staggered | Cyan fills the frame |
| 336-358 | Four cards | Settle, then drift closer | From 359 pushed left |
| 359-373 | Push left to the grid | Fastest 365-366 | Lands on the grid |
| 374-387 | 3x3 grid | Hold | Zoom starts at 388 |
| 388-410 | End logo | Zoom through the middle tile; small texts fade on the last frame | End |

All timings are in `timing.js`, in reference frames and reference pixels.

## Substitutions

- Brand: Ferrowick. Mark is a solid disc beside a quarter-round sail; wordmark is wide lowercase Archivo.
- Slogans, names, merchants (Pinemoor, Dottery, Barfilm, Quillon), their icons, prices, the card network (yulvra) and colour names are invented. None was checked against trademark registers.
- Face: one smooth closed helmet visor, ray-marched, with a single rim light. No features. A soft pool of light sits right of centre.
- Hands and wrist: a plain dark phone stand, a cylinder cushion with dark end collars, and a slim clip on an arm.
- The facet pattern on cards, the stage screen and its grid tile became large discs and a quarter-round sail. The specimen shows Albert Sans.
- Presenter and audience are plain silhouettes. Grid photos of people became objects and empty rooms. The bottle stands between plain pale ice blocks.

## Colour

The reference is tagged bt709, limited range. Decode it as such before sampling, for example with `scale=in_color_matrix=bt709:in_range=tv,format=rgb24` to PNG. A JPEG made straight from the video is read back as bt601 and shifts blues and cyans.

## Last polish

- Stage: rims of the seats at the far right are faint (`rim` in `stage.js`), because the pull-back drags them across the corner clock. A lower seat would only cross it later.
- First tall card: corner glow measured along its diagonal at frame 350, near white at the centre.
- Bottle tile: ice and background cooled by a multiply tone; white highlights drawn after it.
- Card panel: small tight card shadow. The wide one hid the blue-to-cyan change of the backdrop.

## Run

    # from the repository root
    export NODE_PATH=$(npm root -g)
    node .claude/skills/reel-replicate/scripts/render.mjs ninja-card-film FRAMES_DIR 60 2
    ffmpeg -framerate 60 -i FRAMES_DIR/f_%05d.jpg -c:v libx264 -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -crf 14 -preset slow -pix_fmt yuv420p -movflags +faststart ninja-card-film/ninja-card-film.mp4

The delivered file used a copy of the script that saves JPEGs at quality 1 instead of .96.

Open `index.html?play` from a local web server for a live preview.

## Fonts (SIL Open Font License, licence files in `fonts/`)

Albert Sans, JetBrains Mono, Archivo Expanded SemiBold.
