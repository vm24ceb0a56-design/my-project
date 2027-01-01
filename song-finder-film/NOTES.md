# Hark film: timeline
Times are frames of the 30 fps reference (429 frames, 14.3 s). Coordinates are 960 x 540 units; the canvas is 1920 x 1080.
Render: `window.render(t)`, t in seconds, deterministic. Preview: serve the folder and open `index.html?play`.

| Frames | File | What moves | Motion | Hand-over to the next |
|---|---|---|---|---|
| 0-24 | hook.js | Record and 12 letters fly in, each swapping material (glass, chrome, torn paper, brush, plain) | Measured keys per letter: x, y, height, turn; own landing time | Holds as the headline |
| 24-47 | hook.js | Headline holds, "?" and underline drawn, light beam turns | Slow drift | Letters start swapping again at 44 |
| 47-55 | hook.js | Letters burst apart, the record stays | Measured keys, averaged sub-frames | The page tears |
| 55-61 | tap.js | Torn edge runs corner to corner, flecks fly | Measured edge positions 56-59 | Record starts to flip |
| 58-73 | tap.js | Record flips edge-on and comes back as the white button; blue burst with a white-cyan rim | Radii and tilt measured per frame, edge-on at 64 | Blue fills the frame at 69 |
| 70-104 | tap.js | Mark drawn, "Tap to Hark" rises, ripples; blue glare: one streak down the right side (80-98), two finer ones on the left (89-104), a halo on top of the button; each is one smooth profile, no stacked strokes | Button 144 > 135.6 > 141.4 (frames 77, 82, 89); text spring w .52 z .56 | Button shrinks |
| 99-112 | tap.js | Button 142 > 64, wiped to blue, bright ring grows | Measured keys | "Listening..." and the wave start from 107; ring gone by 112, both scenes draw the same picture at the switch (112.5) |
| 107-146 | listen.js, wavedata.js | Wave with separate outlines above and below, pulse left to right, blade of light right to left, dotted echo of a moment ago | Outline, brightness and light position measured per frame | Disc squeezes |
| 144-158 | listen.js | Disc stretched into a bar, text leaves upwards, dots sink, wave opens up; sides out of focus | Measured half width, height and bar spacing | Wave blends into the bars over 151.5-154 |
| 152-167 | listen.js, tubes.js | Bars spread and become lit glass tubes | Spacing 14.75 > 146 | Tube shading eases in over 158.4-163; tubes fade over 167.2-168.2 |
| 167-200 | carousel.js | Covers light up one after another under blue glass, bands of cyan light sweep over them and tint the pale ones until 174, then they ride past and swing through the front | Corner tracks per cover to 179, then by distance from the front | The matched cover stops |
| 200-224 | carousel.js | Neighbours leave, beam of light, sheen over the cover, quiet rings | Corner tracks | White burst from behind the cover |
| 223-232 | carousel.js | White burst with a cyan-blue rim, record slides out | Radius 180 > 680 | Light page |
| 232-294 | match.js | Card slides left, title rises letter by letter, play is pressed, waveform fills | Title spring w .5 z .47, 1.12 frames apart; button 42 > 31.5 > 39 > 37 | Everything flies right |
| 294-304 | match.js | Title spreads and leaves right, cover leaves left | Measured keys, averaged sub-frames | Record alone |
| 302-314 | match.js, brand.js | Record swells to the camera, its label becomes the blue world | Measured centre and radii | Label fills the frame at 314 |
| 308-329 | brand.js | Two strokes of light sweep round and become the mark | Head and tail measured along a guide | Mark complete |
| 329-350 | brand.js | World closes to a disc inside white rings | Radius 620 > 153 | Disc moves left |
| 350-385 | brand.js | k, r, a, H leave the disc one after another, bobbing | Spring w .52 z .72, bob of 12 frames | Lockup |
| 379-428 | brand.js | Glint over the disc, slow settle, hold | Eased scale to .955 | End |

## Sampled from the reference
Background gradients are 16 x 9 colour meshes (`meshes.js`) the record body is a polar colour table (`record.js`), and the outline and brightness of the sound wave are a table (`wavedata.js`), all measured from the reference pixels. Everything else is drawn in code.

## Motion blur
Fast passages average 8 to 36 moments per output frame; the list is `BLUR` in `main.js`.

## Replaced
App name and logo (Hark, an ear made of two strokes), song and artist (Night Bus, Paper Tigers), all album covers (abstract drawings, no people).

## Fonts
Inter and Bevan, both under the SIL Open Font License; licence files are in `fonts/`.

## Credit
A study of the motion design in https://www.instagram.com/reel/DhNAEwFBMjN/, rebuilt from scratch in code with a made-up brand ("Hark"). Not affiliated with any real app.
