# Handmade brand film

A 41.8 second brand reveal for an invented architecture studio, "Eavory", drawn entirely in code (Canvas 2D). 1920 x 1080, 60 fps, silent, 2508 frames.

Motion, layout and rhythm follow this reel: https://www.instagram.com/reel/DgzcVI6xwL7/
Nothing from the reel's pictures is used. No image, video or traced artwork is in this folder: every surface is painted by the modules in `plates/`. The reel was used for measuring positions, timings and colours.

## Start

The reel's frames 0 to 56 are a dark lead-in and are skipped. The film starts at reel frame **57**, the first frame with the bright mark, and ends with frame 1310.
All times in `timing.js` are reel frame numbers at 30 fps: `t = (frame - 57) / 30`.

## Scene map (reel frames)

| Frames | Scene | How it hands over |
|---|---|---|
| 0-56 | dark lead-in, skipped | |
| 57-88 | mark zooms out from close up, halves slide together | |
| 89-128 | first light beam strips the mark to its construction drawing, second beam fills it again | |
| 129-154 | camera pulls out, letters rise one by one | house fades up behind (155-200) |
| 155-206 | house with lock-up, slow zoom out | page blurs and dims, mark leaves the lock-up |
| 207-232 | mark grows into an app icon, phone fades in, icon tips onto the screen | |
| 233-269 | phone, slow drift | |
| 270-283 | dive into the icon until its black fills the frame | black |
| 284-335 | slogan rises word by word | |
| 336-350 | slogan shrinks and tilts onto a tablet, picture fades in from below | |
| 351-392 | tablet, slow push in | |
| 393-401 | door-shaped window closes, picture fades to plaster | |
| 402-450 | four colour cards, slanted wipes: up to black (404-412), down to grey (415-424), up to light (427-434) | |
| 451-474 | last card shrinks into the palette page, other swatches slide in | |
| 475-488 | camera moves to the black swatch and dives into it | black |
| 489-528 | four weights of the typeface, lines drift against each other | |
| 529-553 | "Aa" gets heavier in three steps, three rows of characters drift | |
| 554-582 | type sizes | |
| 583-594 | three rows of marks rush in from alternate sides; the shutter opens a little longer here (587-593) to keep flicker down | |
| 595-610 | middle mark swallows the frame, its door opens on the hall | |
| 611-649 | screen in the hall | |
| 650-660 | slanted light beam swaps the page | |
| 661-691 | corner billboard | |
| 692-707 | three tall panels rise in turn | |
| 708-739 | badge, bag, tablet | |
| 740-748 | page swings away like a door | |
| 749-774 | stone front with banner | |
| 775-788 | whip to the left | |
| 789-815 | card box on yellow beam | |
| 816-827 | light beam | |
| 828-852 | business cards | |
| 853-865 | door-shaped window closes and opens on the next page | |
| 866-898 | light box and felt slab | |
| 899-914 | three panels rise | |
| 915-941 | house, card box, stone front | |
| 942-954 | whip to the left | |
| 955-986 | clear badge and metal cards | |
| 987-995 | page swings away | |
| 996-1020 | framed pass | |
| 1021-1032 | light beam | |
| 1033-1058 | canvas bag | |
| 1059-1070 | door-shaped window | |
| 1071-1101 | grid of three; the whole page pans left together | |
| 1102-1117 | three panels rise | |
| 1118-1144 | icon drawing and address pill, billboard, hall | |
| 1145-1157 | whip to the left | |
| 1158-1196 | social templates, camera pulls back to the full page | |
| 1197-1248 | page becomes one tile in a wall of pages | |
| 1249-1266 | door-shaped window closes on the wall, wall goes black | |
| 1267-1290 | the mark shrinks to its place | |
| 1291-1310 | letters, slogan and address rise | end |

## What was replaced

- Brand name, mark, slogans, address, person, app names, colour names and all copy are invented. The mark is a house split around an arched door: a low roof on the left, a steep gable falling to an overhanging eave on the right, and a threshold under the door. The window transitions are therefore arched instead of S-shaped. The name has not been checked against trademark registers.
- Hands holding the badge: a black two-armed clamp stand of similar size and darkness.
- Portrait on the pass: the same kind of overshirt and tee on a turned wooden post.
- Photographs: painted scenes with the same framing, light and colours.
- App icons, small house pictures and picture tiles: original drawings.
- The type sample calls the face "Eavory Grotesk"; the font is really Inter Tight.
- The address uses the reserved `.example` ending, so it cannot belong to anyone.

## Files

- `timing.js` every time and camera key; `film.js` which scene is on screen
- `scenes/` moving parts; `plates/` painted mock-ups; `fx.js` transitions; `grade.js` screen light and dither
- `kit.js`, `tex.js`, `brand.js` helpers, textures, mark and lock-up
- `fonts/` Inter Tight, SIL Open Font License 1.1, licence included

## Run

From the repository root:

```bash
# watch it: serve the folder, then open http://localhost:8000/?play
python3 -m http.server 8000 --directory handmade-brand-film

# render all frames into a folder of your choice (FRAMES), then encode
export NODE_PATH=$(npm root -g)
node .claude/skills/reel-replicate/scripts/render.mjs "$PWD/handmade-brand-film" FRAMES 60 2
ffmpeg -framerate 60 -i FRAMES/f_%05d.jpg \
  -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p" \
  -c:v libx264 -preset slow -crf 14 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -movflags +faststart -an handmade-brand-film/handmade-brand-film.mp4
```

The renderer skips frames that already exist, so delete the ones that changed.
