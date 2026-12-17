# Editorial effects kit + countdown explainer style

Two reels, each read at 1 fps across its full length.

## A. 11 editorial effects (reel Dg9_scYKQRb, "Lilium / In Bloom" edit)

Palette: red `#e8231e`, off-white `#f1efee`, black. Grotesk caps (wide, e.g. Unbounded / Archivo Expanded).
Each effect holds ~1–2 s and is cut on the beat.

| # | Effect | What you see | Code recipe |
|---|---|---|---|
| 1 | **Cut-out subject** | Flower cut-out (alpha PNG) on off-white, small and centred | `<img>` with transparent background, soft `drop-shadow` |
| 2 | **Guidelines & crosshairs** | Thin red lines across the frame through the subject, tiny red squares at the intersections, a small red label tag | absolutely positioned 1px lines; 8px squares at crossings; draw lines with `scaleX 0→1` from the subject outward, 40 ms stagger |
| 3 | **Macro push-in** | Hard cut to an extreme close-up of the same subject on black that keeps scaling slowly | `scale 1.0→1.12` over the shot, ease-out; no blur |
| 4 | **Pixel-block dissolve** | The next image (grey/desaturated variant) eats in as rectangular blocks of different sizes | grid of N×M cells with random delays; each cell `clip-path` reveals the next image; or a canvas `drawImage` per block |
| 5 | **Hard smash** | Instant cut to a full red frame | colour layer, no transition, on a downbeat |
| 6 | **Detailed crops in a row** | 4–6 tight crops of the subject in a horizontal strip, each with corner handles and micro labels | flex row of `object-fit: cover` crops with different `object-position`; corner markers as 6px squares |
| 7 | **Curved path** | The crop strip slides along an arc (a thin curve is drawn behind it) | `offset-path: path('M…Q…')` + `offset-distance 0→100%`, or compute points on a quadratic Bézier per frame |
| 8 | **Letters popping** | Title letters (B, L, O…) pop in between and over the crops, out of order | per-letter `scale 0→1` spring with random order; crops fade as letters land |
| 9 | **Black ↔ white flip on the word** | "IN BLOOM" red on black → same layout red on white, then the word scales up past the frame | swap background and keep the type fixed, so only the ground changes; then `scale 1→1.6` |
| 10 | **Glyph mosaic** | A symbol built from red pixel squares on a dot grid, squares filling in | 2D boolean map of the glyph → cells reveal in a ring/diagonal order |
| 11 | **Image in a box replacing a letter** | "STU▢IES": the D is a square holding the flower photo, with selection handles | inline-block box sized to cap height, `object-fit: cover`, handles as corner squares |

Sequencing lesson: **subject → system lines → macro → texture → colour → crops → type → mosaic → logo-word**.
Each step zooms or abstracts one level from the previous one, so a single photo carries 20 s.

## B. Countdown explainer style (reel DhDIQz4hOkW, "Top trending GitHub repos")

A light, airy explainer. It is a good default for listicles and "top N" videos.

- **Ground**: off-white `#f1efea` with faint grid and blurred warm/blue blobs. It alternates with **dark navy scenes** (`#0b1020` + violet glow) for "how it works" beats.
- **Kinetic captions**: the spoken phrase appears top-centre word by word; the key noun gets a **light-blue highlight box with italic serif** ("*repos*", "*Anyone3D.*").
- **Hero numeral**: a huge italic serif number (10, 9, 8…) inside a selection rectangle with a corner handle, like a design-tool selection. Title in heavy grotesk below, `owner/repo` in mono below that.
- **Pager**: a row of small dots/numbers (10 9 8 7 6) with the current one filled blue, at the bottom of every scene.
- **Transitions**: (a) a **black circle** grows from the centre to cover the frame (into the dark scene) and a **white circle** does the reverse; (b) cards blur out while the next card sharpens in; (c) the calendar strip of date chips slides with the active day as a dark chip.
- **Diagrams**: node graphs where a centre node (blue, glowing) sprouts labelled satellites one per spoken word ("Cuts", "Pacing", "Camera", "Look"); terminals type the command; progress bars fill to the spoken seconds; strikethrough numbers ("~~19°~~ → 0°") for corrections.
- **Outro**: "THAT'S *10* TO 6" in heavy caps + a gradient underline, then a profile card whose Follow button presses itself.

Rules carried over: one idea per spoken phrase; the caption is the timeline; every scene keeps the pager so the viewer always knows where they are.
