# Lime brand film

A code rebuild of a filmed brand reveal: 1920 x 1080, 60 fps, 1842 frames, silent.
Layout, rhythm and motion follow the reference. Name, mark, wording and artwork are invented.

Reference and credit: https://www.instagram.com/reel/DhBXkaiR1pQ/

## Files

| File | What it holds |
|---|---|
| `times.js` | every timing, camera move and measured position |
| `cut.js` | which scene draws which frames, and the motion blur samples per range |
| `main.js` | page set-up; averages several moments per frame for motion blur |
| `kit.js`, `warp.js` | drawing helpers; pictures placed in perspective (WebGL) |
| `brand.js`, `still.js`, `tiles.js` | the mark and wordmark; vases, plants, bowls; the 25 wall tiles |
| `s_*.js` | the scenes |
| `fonts/` | Inter and Archivo with their OFL licence files |

## Scene map (reference frames at 30 fps; ours is twice the number)

| Frames | Scene | What moves | Hands over by |
|---|---|---|---|
| 0-38 | black | nothing | hard cut at 39 |
| 39-128 | outline trace | close camera follows a glowing line, then pulls out to the whole mark | glow dims, guide lines appear |
| 128-188 | mark fills | six columns fill in turn, up and down | dark circle opens inside the mark, 188-196 |
| 188-256 | app icon | circle grows into a rounded square; icon turns and shrinks 236-252 | light opens from the icon, 256-263 |
| 256-307 | phone on lime | slow push | picture drops out of frame, 288-307 |
| 303-345 | browser bar | falls in from above and settles; bar becomes a card 330-340 | lime wipe, 330-340 |
| 345-399 | profile card | black banner drops, mark fills, text rises line by line | black wipe, 391-400 |
| 399-453 | slogan | two lines rise; lime band sweeps across 420-437 | text fades as panels slide in, 445-455 |
| 447-528 | three colour panels | panels slide in and drift; names and values type in | white pushes left, 518-529 |
| 528-592 | type specimen, headline | four weights rise, leave upward 573-581; headline rises 581-588 | black wipe, 592-600 |
| 592-665 | headline to phone page | headline shrinks and tilts to 607; page light 610-617; page scrolls 617-656 | lime wipe, 656-665 |
| 665-731 | card box | lime leaves 668-676; slow push; top card lifts and faces camera 714-727 | table fades, 721-731 |
| 730-784 | watch | card becomes the watch screen 730-741; tagline 742-746 | dark wipe, 777-785 |
| 784-846 | cinema | light opens left to right 788-796; slow push; dive into the lime bars 832-846 | frame fills with lime |
| 846-886 | pattern | two chains slide in from opposite sides, 851-876 | camera pulls back |
| 886-920 | wall | pull-back to 25 tiles, turning from 899, then a slow drift | end |

## Substitutions

- Brand: "Voldra". The mark is a stepped V with a notched crown: right angles only, symmetrical, three teeth on top, two steps down each side. It keeps the size, the three flat tops and the two valleys the tracing camera needs, fills in six columns at the reference's times, and links into a strip by sharing its shoulders. The wordmark is set in Archivo Condensed Black; the mark beside it keeps its 1.95 to 1 proportions everywhere. The lime bars on the cinema screen are the crown of the same mark.
- Wording: "Every spark counts. We carry them.", "Tuned For Crowds", "Many Rooms. One Open Signal.", "Tune In", "The current under every story.", "Many Rooms. Dozens Of Open Signals.", "Voltage Finds Its Voice.".
- Colour names and values: Voldra Current Lime, Coal, Paper. Type name "Voldra Grotesk" is Inter.
- Phone apps: Tempo, Hues, Rota, Pass, a dial and a radar, all invented. Time 8:24. The watch has a side pusher, not a round crown.
- Portraits are vases, plants and bowls. The passer-by is a pale column standing in a gap between the posters; the cap sits on a dark stand.
- A hand at the right edge of the filmed screen in frames 0-6 is left out.
- Filming artefacts (tilted screen edge, colour fringes, doubled frames) are not copied.
- The shutter opens wider than the usual 0.6 of a 1/30 s frame where bars cross the picture and would flicker: 1.7 in the dive (easing in 833-838) and 1.1 for the chains (from 848, easing out 862-868).
- Lime on screen is #F9FF42.

## Run

From the repository root. `FRAMES` is any empty folder.

```bash
NODE_PATH=$(npm root -g) node .claude/skills/reel-replicate/scripts/render.mjs lime-brand-film FRAMES 60 2

ffmpeg -framerate 60 -i FRAMES/f_%05d.jpg \
  -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p" \
  -c:v libx264 -preset slow -crf 14 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -movflags +faststart -an lime-brand-film/lime-brand-film.mp4
```

Live preview: serve the repository root and open `lime-brand-film/index.html#play`.
