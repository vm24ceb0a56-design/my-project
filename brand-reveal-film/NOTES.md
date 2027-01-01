# Timeline (reference frames, 30 fps; every frame 0-851 belongs to one row)

All positions in 1920x1080. "Out" easing = fast start, long settle, keyed per frame from the reference.

| Frames | What moves | Hands over by |
|---|---|---|
| 0-14 | White streak with a glowing orange head runs right, bends down; camera follows (measured per frame); gradient slides cream to navy | continues |
| 15-22 | Second streak enters lower left; first turns right at the lower corner | continues |
| 23-47 | Circuit lines settle as a frame; two white heads draw the mark's outline with node dots | outline complete |
| 48-57 | Light wipe fills the left arc (48-50), then the right arc (56-58) | fill |
| 58-63 | Filled mark holds | shrink |
| 64-78 | Mark shrinks and moves left (out); wordmark rises from a mask letter by letter | settle |
| 79-95 | Lockup and lines drift slowly larger | swallow |
| 96-103 | Mark grows over the word; disc 99-101 becomes a rounded icon with overshoot; gradient fades to slate | icon settled 105 |
| 104-110 | Icon holds; shine crosses 109-111 | soft circle opens from behind 111-112 |
| 111-121 | Icon shrinks into a dock strip; strip grows, other two icons slide in | camera |
| 122-142 | Camera pulls back and slides right to the tote bag (in-out) | wipe |
| 143-145 | Soft diagonal wipe, bottom left to top right | wipe |
| 146-187 | Words rise 146-149 and 162-166; askew letters 151-157; guide lines 173-178; letters snap 181-183 | burst |
| 188-190 | Dot at (1064,597) bursts, orange rim, yellow core | covers frame 191 |
| 191-207 | Card 1: title rises, two small lines type on | push |
| 208-219 | Push left (settles 214), card 2 | push |
| 220-231 | Push up (settles 226), card 3 | push |
| 232-245 | Push right (settles 238), chalk card; text sinks 243-245 | pull-back |
| 246-259 | Four cards shrink to a swatch row, one frame apart; captions rise 252-255 | fold |
| 260-266 | Row folds away to the left | white |
| 267-290 | Font name rises; weight wave bold 269-277, back 278-285; leaves upward 287-289 | mask |
| 291-309 | Type scale rises line by line, leaves upward from 305 | mask |
| 310-327 | Three alphabet rows run left, right, left at 33 px per frame | wipe |
| 328-330 | Diagonal wipe with a yellow-green edge | wipe |
| 331-344 | Outlined marks draw in along the diagonal | wave |
| 345-355 | Orange fill wave crosses; one mark turns orange-red at 353 | window |
| 356-363 | That mark grows into a window on the billboard | full |
| 364-389 | Hall billboard, slow pull-out | dissolve |
| 390-392 | Ghosted dissolve, incoming scale .917 to 1 | dissolve |
| 393-418 | White billboard, slow push-in | pan |
| 419-424 | Whip pan to the right | pan |
| 425-449 | Amber corridor, push-in | wipe |
| 450-454 | Diagonal wipe | wipe |
| 455-478 | Stage, push-in | turn |
| 479-484 | Page turns over dark grey: the old page's right edge swings toward the viewer and shrinks to x 203-1547 at 481; the new page lands left edge first (x 415-1750 at 482). Four edges keyed per frame | turn |
| 485-508 | Folding phone and handset, pull-out | push |
| 509-514 | Vertical push up; monitor corner at y 717, 400, 287 on 511-513; the old page is keyed on its own (52, 180, 400 px) | push |
| 515-539 | Monitor, push-in | dissolve |
| 540-542 | Dissolve, lights first | dissolve |
| 543-568 | Scooter display, push-in | pan |
| 569-574 | Whip pan, new page from the left | pan |
| 575-598 | Card in pocket, pull-out | iris |
| 599-604 | Soft circle opens at the centre | iris |
| 605-629 | Business cards; background cools blue to grey | wipe |
| 630-633 | Diagonal wipe | wipe |
| 634-659 | T-shirt, push-in | roll |
| 660-664 | Page tips back and up, next rolls in from below | roll |
| 665-689 | Tape rolls and poster, pull-out | dissolve |
| 690-692 | Ghosted dissolve with scale | dissolve |
| 693-718 | Social cards, push-in | push |
| 719-724 | White sheet pushes the page up | push |
| 725-754 | Photo cards scroll up (in-out, settles 754) | dissolve |
| 755-760 | Dissolve into the wall, dark parts first | dissolve |
| 761-798 | Tilted wall (-7.05 deg) pulls back; side columns slide against the centre | whip |
| 799-811 | Whip zoom into the logo tile, rotation to 0 | tile fills frame |
| 812-851 | End card grows slowly, gradient cools orange to cream | end |

Motion blur: sub-frame averages over the shutter lengths listed in `BLUR` (main.js) and `SHUTTER` (handover.js).

## Round 2

- **Mark** (logo.js): two equal arcs of constant width around a round hole, gaps at top and bottom, the left arc half a stroke lower. The window at 356-363 grows around a point inside the left arc (`PIN` in pattern.js) so the gap leaves the frame by 363.
- **Glow** (shapes.js `horizon`): one wide flat horizon, colours keyed by height from the reference and bent by a measured curvature. Used behind the dock (keyed per frame, fixed to the screen) and behind the monitor.
- **Hall** (mock-hall.js): painted in the pixels of frame 376; figures are plain merged silhouettes; the picture panel is folded orange cloth.
- **Drawings**: poster is a twist of black cloth with burning edges; scooter without hands; cap alone.

## Round 3

- **Motion blur** can fade: a `BLUR`/`SHUTTER` row takes keys instead of one shutter length. Used at 121-141 (small while the mesh first shows, .24 at 133-135, 0 at 141) and 755-770 (0 at 770).
- **Slogan**: "Bring us the daily chaos. We hand back rhythm." "chaos." jumbles, "rhythm." is highlighted.
- **Wordmark** is set in Syne (`WM` in kit.js, OFL). Body copy and the typeface scene stay in Manrope.
- **Colours**: Ember Red #FA5520, Mango Orange #FAAB40, Dark Walnut #2B2623, Soft Chalk #F3F4F4. The gradient grids move by the same amount as the labels (`shift` in cards.js).
- **Corridor**: one satin ribbon with two twists and a notched end carries the ball. No hands.
- **Phones**: only four fingertips remain; the seat stays dark. The lit panel is cool blue-grey.
- **Monitor**: the glow fills the true four-corner screen, also under the dashboard panel.
- **T-shirt**: three hard dark folds on the right sleeve, brighter light beam at the left.

## After the user's review

- **Scooter** (mock2.js): the display is drawn into its four measured corners, (723,316) (1071,243) (1226,575) (862,648), so it leans back like the reel's. Housing, neck and handlebar arms were redrawn to match.
- **Slogan**: the letters of "chaos." keep rocking while they are out of line, about 14 frames a swing, each letter at its own point (`ROCK` in slogan.js).
- The transitions are reusable on their own: `.claude/skills/brand-reel-transitions/`.
