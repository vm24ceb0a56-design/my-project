# Red brand film

A code rebuild of a filmed brand reveal, 1920 x 1080, 60 fps, silent. Two films from the same code:

- `red-brand-film.mp4`: the rebuild plus our own layer of heat and two extra seconds of ending. 724 frames, 12.07 s.
- `red-brand-film-faithful.mp4`: only what the reference shows. 604 frames, 10.07 s.

The switch is `EXTRAS` in `switch.js`; opening the page with `?plain` turns it off.
Layout, rhythm and motion follow the reference. Name, mark, wording, people and artwork are invented.

Reference and credit: https://www.instagram.com/reel/DgxBnauI4oC/

## Files

| File | What it holds |
|---|---|
| `times.js` | every timing, camera move and measured position |
| `cut.js` | which scene draws which frames, the shutter, and the motion blur samples per range |
| `main.js` | page set-up; averages several moments per frame for motion blur |
| `kit.js`, `warp.js`, `solids.js` | drawing helpers for the 34 degree diagonal; pictures placed in perspective; solid objects shaded in WebGL |
| `brand.js` | the mark, the wordmark, the lockup and the app icon |
| `switch.js`, `heat.js` | the switch; sparks, embers, running light and long curves of the creative layer |
| `art_portrait.js`, `art_back.js` | the lit portrait; the head from behind with visor and headphones |
| `art_gear.js`, `art_figure.js`, `art_things.js`, `art_laptop.js` | stand; seated person; watch, phone and hand; the laptop picture |
| `s_open.js`, `s_split.js`, `s_words.js`, `s_tiles.js`, `s_hall.js`, `s_end.js` | the scenes |
| `fonts/` | Outfit, Inter Tight and Archivo with their OFL licence files |

## Scene map (reference frames at 30 fps; ours is twice the number after 62)

| Frames | Scene | What moves | Hands over by |
|---|---|---|---|
| 62 | black | nothing | first streak at 63 |
| 63-80 | mark forms | orange and red streaks run up the diagonal 63-71; two halves slide together along it 65-75, then a slow shrink | mark starts to shrink left |
| 81-103 | name | mark shrinks and moves left 81-95; five letters rise from a hidden line 86-95, then hold | mark turns red 104-106 |
| 104-119 | zoom through the mark | the mark becomes a window; it grows from 1 to 200 times until its edges leave the frame | window fills the frame, 113-119 |
| 120-140 | split picture | slow pull-back; orange shapes turn red 117-135 | red bands enter at the upper left, 141 |
| 141-151 | red sweep | two red bands cross to the lower right with a dark page behind them; the giant mark slides in, words rise 146-155 | bands leave, 151 |
| 152-185 | headline | mark eases to rest until 163, then creeps; last words rise, small lines fade in 157-160 | red band enters, 186 |
| 186-194 | bands in | red from the left, yellow from the right, black from the left, cream from the right, one after another | page covered, 194 |
| 195-222 | four colours | names and values fade and rise 199-207, then hold | labels start to slide, 223 |
| 223-235 | bands out | labels slide along their bands, then each band leaves the way it points | tiles stand behind them, 228-235 |
| 236-268 | tiles | grid shrinks to rest; mark halves join in the red tile 235-245; type card fades in 237-242 | other tiles fade, 269 |
| 269-281 | laptop grows | mark, watch, phone and type tiles fade in turn; the laptop tile fills the frame and its picture moves to the centre | edges leave the frame, 281 |
| 282-293 | laptop | slow push | red band enters lower right, 294 |
| 294-302 | wipe to the hall | red band crosses to the upper left | band leaves, 302 |
| 303-308 | hall and poster | slow pull-back | red band enters upper left, 309 |
| 309-320 | wipe to the head from behind | red band crosses to the lower right | band leaves, 320 |
| 321-332 | head from behind and guide lines | slow pull-back | red front enters lower right, 333 |
| 333-338 | red fills | front crosses to the upper left; mark halves fade in from 337 | solid red |
| 339-363 | end card | halves join until 348; letters rise 340-350; five words rise 347-356; corner lines fade in 353-357; slight growth | end |

## Substitutions

- Brand: "Tylga". The mark is two halves that lock along the 34 degree diagonal: a fork open to the upper right and a tongue with a slanted head that slides into it. It is never squeezed.
- Wording: "Lock the Halves. Let the Heat Do the Rest.", "Every good plan starts as one small spark.", "Tools that lock together and keep work moving.", "One line from idea to done.", "Work that keeps its pace.", "Tylga Brand Handbook", "Edition 01", `tylga.example`.
- Colour names: Flare #FD0203, Noon Custard #FFDA0E, Soot #030202, Oatmilk #FFF8E4. "Tylga Rounded" is Outfit.
- People are invented and painted in code, mostly in shadow: a portrait crossed by one strip of light, a seated person under a raised hood, turned half away, the face lost in shadow, a hand with a phone, a head from behind with visor and headphones.
- Laptop, watch and phone are generic; the watch case has eight sides and a side pusher.
- The passer-by at the edge of the hall is left out.
- Filming artefacts (progress bar, grey tick, screen glow, doubled frames, purple tints, blotches) are not copied; colours are the clean values.

## Creative layer (reference frames; it adds, it never covers wording)

| Frames | What is added |
|---|---|
| 73-115 | the halves lock: the seam glows, one ring opens, sparks fly along the diagonal, a few embers cool |
| 105-119 | embers rush past the camera at different depths; light catches the edge of the window |
| 118-143 | the strip of light travels from eye to nose to ear; the cloth ripples; a glint crosses the card 124-135 |
| 156-184 | a soft sheen crosses the giant mark, light runs along its upper edge |
| 193-214 | light runs along the three lines between the bands; the colour values count up |
| 236-275 | watch hand of light, phone picture scrolls into place, letters swell in a wave, the seated person breathes, single keys light from the centre outwards |
| 268-294 | cables swing after the camera move, light slides over the metal, a second wave of keys |
| 297-312 | tubes, lit from the start, swell with extra glow one after another; haze |
| 313-334 | a point of light runs along each guide and leaves measuring ticks; a reflection runs round the visor |
| 345-407 | long curves of light leave the mark and pass above and below the lettering; fifteen embers rise, flicker and die |
| 409-423 | nothing moves |

The lines and embers of the end card follow the approach of `fire-hurricane/ribbons.js` and `fire-hurricane/ash.js`, rewritten for Canvas 2D.

## Run

From the repository root. `FRAMES` is any empty folder.

```bash
NODE_PATH=$(npm root -g) node .claude/skills/reel-replicate/scripts/render.mjs red-brand-film FRAMES 60 2

ffmpeg -framerate 60 -i FRAMES/f_%05d.jpg \
  -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p" \
  -c:v libx264 -preset slow -crf 14 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -movflags +faststart -an red-brand-film/red-brand-film.mp4
```

For the faithful film set `EXTRAS` to `false` in `switch.js`, render to another empty folder and encode it as `red-brand-film-faithful.mp4`.

Live preview: serve the repository root and open `red-brand-film/index.html#play`, or `index.html?plain#play` for the faithful film.
