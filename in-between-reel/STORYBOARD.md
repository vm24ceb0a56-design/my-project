# IN BETWEEN — storyboard

A 33.5 s motion-design reel about the frames between frames. 1920x1080, 60 fps, no audio (sound effects
come later, see SFX-TIMING.md once rendered). Code-rendered on Canvas 2D, rendered with headless Chromium
(Playwright) and ffmpeg.

- Palette (rebuild, Dec 25): the tone of Meghana's reels, sampled from their frames: near-black #0b0b0d, white,
  and the electric blue of the blue square film #2748F5, supported by Royal Sapphire from the glow-palettes
  house colours (#0D2C8E, #7DB2FF, #E6F0FF).
- Footage (rebuild): only her Claude-made clips. Hook montage: song-finder and ninja-card films; carousel
  cards: song-finder and ninja-card; card flip side B: the blue square film (1,500+ counter); wall tiles:
  stills from the blue square, carry, song-finder, ninja-card, one-tool, living-ui and eclipse-orb films.
  Frames are in footage/ (60 fps JPG) and thumbs/.
- Type: Archivo Black (display), Instrument Serif Italic (accent), JetBrains Mono (labels). OFL fonts.
- Easing: one family (quint: out / in / in-out). Settles use closed-form springs from motion-kit.mjs:
  snap {320, 24} 5.8 % overshoot, land {300, 26} 2.8 %, card {140, 15} 7.6 %.
- Light: one key light from the top-left; card shadows always fall to the bottom-right.
- Safe zones: EBU graphics-safe 96 / 54 px; bottom 160 px kept clear of key type for subtitles.
- Motion blur: real 180-degree shutter (sub-frame samples averaged) only during fast moves.
- Small mono label top-right names each transition as it happens.

| # | Time (s) | Scene | Transitions used |
|---|---|---|---|
| 1 | 0.00–1.00 | Hook: "CUT" on blue, song-finder footage, giant blue "U" on white, ninja-card footage, one every 0.25 s | rhythmic montage hard cuts, jump cut, punch-in, colour swap |
| 2 | 1.00–3.25 | Red accent square lands (spring); "Every frame" rises from a mask; underline draws | element pop, masked rise, headline-to-header hand-off with motion blur |
| 3 | 3.25–4.75 | Carousel of clip stills whips in and steps twice | whip slide + motion blur, carousel step |
| 4 | 4.75–7.00 | Full-frame whip pan to white; "wants to" then "become" | whip pan with spring landing, 2-frame cross-dissolve + punch-in settle |
| 5 | 7.00–9.00 | Four diagonal colour bands sweep in, straighten into the palette columns, then slide off | diagonal multi-band wipe, slice/shutter settle, diagonal slide-off wipe |
| 6 | 8.50–11.15 | "the next / one." on black; camera dives into the red "o" | masked rise, zoom-through + colour fill |
| 7 | 11.15–14.65 | Red field implodes into the accent square; counter 2 → 4 → 16 → 64 → 256 → 514 with a splitting grid | scale-down implode into accent, counter cross-dissolve, grid split / densify |
| 8 | 14.65–18.60 | Ripple from the square turns the grid into a mosaic that resolves into a tilted wall of clip stills; wall steps diagonally; caption types on; tiles scatter | halftone ripple + mosaic reveal, stepped wall scroll, type-on, scatter dissolve |
| 9 | 18.35–21.20 | Square grows into a card while white blooms out behind it; card flips twice in 3D, then fills the frame | shape-to-card hand-off, radial colour fill, 3D card flip, card-to-field |
| 10 | 21.20–22.55 | A dot drops into yellow, rings spread, a black hole opens onto "Nothing" | liquid ripple + circle mask reveal |
| 11 | 22.55–23.48 | "Nothing" breaks into slices and becomes "stays"; two-frame invert | glitch slice smear (no RGB split), invert flash cut |
| 12 | 23.48–24.80 | "still." holds dead still on white, then defocuses and dissolves to black | hard cut, defocus blur, fast light-to-dark dissolve |
| 13 | 24.80–27.75 | A red square opens and rows of "IN BETWEEN" slide in from opposite sides at three depths, then the whole pattern pulls back into the accent square | square mask reveal, parallax opposing rows, pull-back hand-off |
| 14 | 27.75–31.85 | End title "IN · between" with subline, then exits upward | masked rise, masked exit |
| 15 | 31.85–33.50 | Square fills the frame in blue; camera pulls out of the "U" of "CUT" so the end matches the first frame | scale-in colour fill, reverse zoom-through, loop match cut |
