# One tool film

The film on the laptop screen of https://www.instagram.com/reel/Df0Sn6AA-KX/, rebuilt full screen in code.
1920x1080, 60 fps, 30.6 s, no sound. Everything is drawn; no picture files are used.

- Play: serve this folder and open `index.html?play`.
- Stills: `NODE_PATH=$(npm root -g) node render.mjs <out> ref 224,725` (reference frame numbers).
- All frames: `node render.mjs <out> all 2 55` (2 workers, stops after 55 s; run again to go on).

## Time

The reel is 30 fps, 978 frames. Film second `t` is reference frame `60 + 30 t`, so frame 60 is the first beat.
Every key in the code is a reference frame number. Positions are in a 960x540 space, read from the
reference after its screen was straightened frame by frame; a smooth monotone curve joins them.

## Scenes

| Frames | What happens | Hands over by |
|---|---|---|
| 60-77 | Soft light drifts | text rises |
| 78-121 | "Create" (82-100) and "Your" (86-107) rise with a long ease-out; a sheen passes 90-109 | shrinks from 104 and fades |
| 119.5-166 | "Workflow" arrives 458 wide, 268 by 148 | shrinks to 82 wide |
| 165.5-216 | "all In" 179 to 116 wide, "One" fades in 187-193, line slides left | "Place" whips in from the right 203-213 |
| 217.6-277 | Folder tile pops up with a turn (-1.9 rad to 0), 280 peak, rests at 183; pointer presses 268-274 | tile dips |
| 277-296 | Words fall, white panel drops from above and leans back | tile melts into the panel at 294 |
| 293-386 | Rings, header 325-336, pointer, columns fill 350-371, a column is dragged 371-387 on an arc (36 px down at 379, the other column 41 px at 381) | panel flies up 386-393 |
| 393-444 | "One" rises 394-400 and "tool" 400-406 from 34 px below, blurred; phones fly in from 408 (right) and 413 (left), ring rolls -50 to 0 degrees | words whip left 436-444 |
| 444.6-554 | "For everything", then "Tasks," 484, "Teams," 510, "Projects" 535; phone pages scroll | three phones leave 545-555 |
| 551-584 | Last phone swings to the left edge and stands at 90 degrees | a narrow bright streak near x 414, 549-574; pushes out a grey bar 570.4 |
| 582-676 | Black runs right to left through the bar, 346 to 111 high; counter 70 to 99; tail closes 640-676 | bar is a dot |
| 676.3-678 | Light flips to dark | dot becomes the emblem |
| 676-717 | "Ready to Build" and emblem | white tile opens over them 712 |
| 712-760 | Glowing tile (glow reaches 21 px past the edge before it fades), row slides three steps of 309, 733-756; tiles fade in at 733.4-736, 735.8-738 and 738-740.2 | light flips back 759.8-761.5 |
| 760-835 | Small tiles and app page; content winds back 767-781, side list 780-790, sheet turns 789-822 | page lifts, dark 831.7-834.3 |
| 833-881 | "Think it. Make it" typed with a caret; shrinks from 872 | hard cut to white 880.7 |
| 881-915 | Cube rises, light sweep, name; turns edge-on 903-915.3 | swaps while edge-on |
| 915-977 | Emblem opens to 930, caption word by word 921-933 | holds to the end, light still drifting |

Fast moves use an open shutter: 5 to 84 moments per frame, added as whole numbers and then averaged, so nothing is
lost to rounding (`FAST` in `main.js`; use more moments when something moves further).

## Encode

    ffmpeg -framerate 60 -i <out>/f_%05d.jpg -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p" -c:v libx264 -crf 16 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart -an one-tool-film.mp4

## Files

`main.js` time line and shutter, `light.js` room light, `gl.js` flat sheets in space, `type.js` words and counter,
`marks.js` cube, emblem, icons, `board.js`, `folder.js`, `phones.js` + `screens.js`, `bar.js`, `cards.js`, `page.js`, `end.js`.

## Replaced

The app name and cube logo (now Hexlo, with an "h"), the studio name and emblem (now Lowmoon), and all interface
text, pages and icons are invented. Hands, room, caption, player triangle and the camera's yellow cast are left out.
Font: Inter (OFL, licence in `fonts/`).
