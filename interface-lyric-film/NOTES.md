# Interface lyric film

Reference: https://www.instagram.com/reel/DfXekYuJMFd/ (960x720, 20 fps, 374 frames, 18.7 s; every frame carries new content).
Ours: 1440x1080, 60 fps, 18.7 s, silent on purpose: the reel's song is someone else's. All code works in the reference's 960x720 space; `f` = reference frame = t x 20.

## Scene map (reference frames)

| Frames | Scene | What moves | Hands over by |
|---|---|---|---|
| 0-3 | Italic letter grows out of a curl | scale, 95 degree turn, straightens; the dot lands on 3; sits right of centre until 3, snaps left at 4 | handles open beside it |
| 4-9 | Selection handles stretch | right handle 497 to 595 px, word fades in letter by letter, all drifts left | cursor appears |
| 9-20 | Mistyped word | one letter every ~1.5 f, red dots run ahead under it, line slides left | word blurs |
| 20-24 | Page flips dark | 236 to 12 in 3 f; line scales 1 to .63; word corrects in blur; round sign spins in | sign lands |
| 24-29 | Dark hold | slow drift, sign settles 26 | everything swells (fattened, blurred) |
| 29-34 | Swell into the disc | white disc r 46 to 155 out of the text's centre, green fades up behind; words and sign melt into blobs, green on both sides of the disc at 32, gone at 33; the selection fill does not swell | overshoot settles |
| 33-53 | Finding screen | corner UI shrinks in from outside, distance 0.5 to 0.1, pale ring breathes 248 to 137 | ring closes on the disc |
| 54-71 | Tracker | glow, disc flips edge-on (59), shows its metal face, reflection sweeps, last word glows | circle match |
| 72-83 | Four close-ups, 3 f each | first frame over-exposed, then dims; on the first a white ring draws round the lens, on the third round the watch face; the icon labels stay lit | circle match |
| 84-95 | Thin line | circle arc r 136 to 256 to 171, rounded square draws and turns to a diamond | rings of words |
| 94-108 | Words in rings | three rings at three sizes and weights, letters fade in one by one, slow turn, square un-draws | panel edge appears |
| 105-114 | Panel closes | full frame to 4:3 card with cut corners to circle to disc | disc is the shutter |
| 114-126 | Camera | shutter falls to the bottom, viewfinder drops in as a circle and squares up | hand brings device |
| 122-157 | Viewfinder | device and hand swing in with one shared directional blur (strongest 122-124, gone 128), 137 press and unfold (top edge breaks at the hinge, light band left of it, screen dark grey by 139), 146 press, each press zooms out ~7% | zoom blur into distance |
| 158-166 | Board, tilted picture window | flies in from very close, drags smaller by the cursor | 167 slams close |
| 167-178 | Second window | info window rises from below, tilts; 178 flies past the camera | everything small |
| 179-186 | Pieces | parts fly out from the centre one by one with rotation rings and handles; the two big ring sets are nearly full size from 179 | light slider rises |
| 186-211 | Dimming | the slider's level falls, the page dims with it, the slider passes the camera (its edge crosses the page slanted at 209), pieces follow | black |
| 211-221 | Huge tilted word | letters grow heavier left to right, perspective, 221 snaps small and flat | cut to white, same word |
| 222-261 | Line with a symbol | falls in from 2.3x, last letter runs down the alphabet, symbol shrinks and swaps, arrow turns | shrinks |
| 261-268 | Into a bubble | blue pill opens behind the shrinking line, tail pops | bubble slides right |
| 268-293 | Chat | reply bubble, words rise one by one, scroll up, typing | camera pushes in |
| 293-320 | Close on the typed line | zoom 1 to 2.45, selection, menu, wrong spacing corrected, menu fades | glitch |
| 321-325 | Tear | block noise, colour split, black with white slices | black |
| 325-373 | Loading wheel | turns fast, then settles to about 12 degrees a reference frame, bright head and long tail, fades out 360-369 | end |

## Words

Original text, no lyric is used: "i still dream of (sign) what we build / next. bit by bit. near + far. alone (x) build. we grow. one more draft.. closer when apart".
All of it is in `story.js`.

## Substitutions

- Lyrics: new line of thought with the same number of beats.
- Brand tracker: own tag with a two-leaf mark and own ring text. Phone, icon grid, watch, stickers, keyboard: own drawings.
- Truck picture: own night picture of a relay station on a ridge, same light and composition.
- Hands: simple drawn outlines that change shape between poses (`hands.js`). Handwriting: own strokes ("near + far").
- Emoji: own small pencil and two linked rings.
- Now-playing card, info window, toolbar, menus: own drawings and words.
