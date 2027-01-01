# Living UI film

Four working interface pieces and a 6.53 s film of the same pieces. `index.html` is the live page; `living-ui-film.mp4` is the film (1920x1080, 60 fps, 392 frames, no sound).

One code base: each piece is a state object, `step(state, seconds)` and `draw(ctx, state)`. The live page feeds the state with a pointer, a finger or keys. The film feeds it with a script and a fixed 240 Hz step, starting again from the same state, so the same time always gives the same picture.

## Timeline (reference frames, 30 fps; film time = (frame - 72) / 30)

Frames 1-71 of the reference are not used.

| Frames | Piece | What moves |
|---|---|---|
| 72-85 | Wallet | The "open" pill trails the pointer; the cards rise 45 and 92 units |
| 86-95 | Wallet | Press, the flap folds from 15 to 68 degrees, white card slides left, black card right, both overshoot a little; arrow turns 180 degrees, "open" becomes "close" letter by letter |
| 96-103 | Wallet | Rest |
| 104-119 | Wallet | Pointer moves to the white card, which lifts and grows 3.85 %; pill turns milky, word becomes "edit" |
| 120-143 | Player | Drag on the time line; the disc turns with it, with radial blur; the time bubble tilts and trails |
| 144-150 | Player | Hard cut, 1.152 times closer |
| 151-160 | Player | "Next": disc spins up, blurs, leaves up and left; title leaves letter by letter |
| 160-172 | Player | New disc rolls in from the right; its turn has its own slower stop (42 degrees left at 165, still at 172); new title arrives |
| 173-186 | Ink | Hard cut. About 25 strands stretch; the left ones snap and whip back |
| 187-199 | Ink | New strands catch as the hand moves right; a slack loop from the lower edge, then one from the right end |
| 200-212 | Ink | The bundle moves to the right end; the pill bulges and its lip lights up |
| 213-222 | Shop | Hard cut. The finger moves to the shoe |
| 223-230 | Shop | The card shrinks to .925 and returns; the first neighbour starts to leave |
| 231-245 | Shop | Neighbours slide out and blur, the card grows, the shoe turns 360 degrees, the camera pulls back |
| 240-258 | Shop | Buttons, header, dots and thumbnails arrive through blur |
| 259-267 | Shop | Rest |

## Constants (w = natural frequency in rad/s, z = damping)

- Wallet: flap 14 / .735; cards 14.4 / .735, delayed .038 s and .092 s; lift 14.4 / .49; pill 34 / 1.
- Player: bar 13.4 / .78; bubble 11 / .76; disc 2.03 degrees per unit of drag; blur = the turn made while the shutter is open; new disc 13.4 / .94, its turn `coast()` with power 2.5, separate from the spring of the time line.
- Ink: ropes of 18 points, Verlet, 9 length passes per step. The picture shows a held rope's three longest waves only, and a broken piece as one shallow arc that always points away from where it sticks, so nothing can fold. When a rope breaks, the strands webbed onto it let go too. At most 2 broken ends hang from the pill, besides those the script asks for. `REELS` takes in the two low loops. Drawn as a cubic B-spline, which has no corners. Break length, width, slack and root size are seeded per strand. `CATCH`, `CUTS` and `WEBS` in `ink.js` are the film's script.
- Shop: camera scale 1.4564 to .695, 7.31 / 1.095; card right edge 16.8 / 1.17, top 14.7 / 1.31, bottom 7.0 / .94, turn 11.3 / .82; each of these four follows a second, faster spring, which softens the start. Delays are in `PARTS` in `shop.js`. Blur of a neighbour = .045 times its distance beyond the first 26 points.

## Files

`film-poster.jpg` still for the video · `kit.js` springs and drawing helpers · `wallet.js`, `leather.js` · `player.js`, `discs.js` · `ink.js`, `ropes.js` · `shop.js`, `icons.js`, `shoe.js`, `last.js` (the shoe is a three.js model) · `film.js` shots · `stage.js`, `live.js` the live page · `vendor/` three.js with its licence · `fonts/` Inter and DM Sans with theirs.

## Rebuild

Serve the folder over HTTP (modules do not load from a file path). The page sets `window.DUR`, `window.render(t)` and `window.READY`. From the repo root, with Playwright installed:

    node .claude/skills/reel-replicate/scripts/render.mjs living-ui-film <frames folder> 60 2
    ffmpeg -framerate 60 -i <frames folder>/f_%05d.jpg -vf "scale=in_range=pc:in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p" -c:v libx264 -preset slow -crf 14 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart -an living-ui-film/living-ui-film.mp4

## Made up for this piece

The brand "sundry" and its split-disc mark, the card networks "orro" and "Tallow Circle", card numbers (dots and four digits), songs, artist, lyrics, disc art, and all shoes.
