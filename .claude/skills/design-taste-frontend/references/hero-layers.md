# Hero layers: make the page feel like a real object

Source: a short reel (Instagram, Dec 2026) rebuilding three hero sections live. Each starts with a
ground plus one effect, is named for what is still wrong, and is fixed with one more layer. The
lesson is the diagnosis, not the three effects.

## The three rebuilds

| Hero | Start | Reads as | Layer added | Now |
|---|---|---|---|---|
| Fashion label "HARMATTAN" (model in green cloth, ochre ground) | grainy gradient + prism (glass-fluted strip) | flat | 3D parallax: subject, ground and strip on separate depths, moving against each other with the pointer | pops off the screen |
| Calligraphy brand "One stroke. No undo." (scroll, Japanese characters, brush) | background text + 3D bend (the scroll paper curves) | empty | a brush stroke painted across the scroll | handmade |
| Expedition brand "Nine tenths unseen." (iceberg above and below the waterline) | clouds + 3D parallax | dark | god rays falling into the water | you see the whole iceberg |

The closing line: **make your page feel like a real object.**

## Seen at 1 fps (all 19 frames)

- **"Pops off the screen" is literal**: with the parallax on, the subject's head rises *above the hero's top edge* and overlaps the frame. Cut the subject out on its own layer and let it overflow the clipped ground (`overflow: visible` on the subject layer only).
- **The brush stroke is painted live**: an ensō circle drawn around the characters, with the brush tip visible as it moves, not a static PNG. Animate a stroke path (`stroke-dashoffset` on a textured mask) once on load.
- **The god rays move**: soft diagonal shafts drift slowly through the water and light up the underwater ice. The light is the motion.
- **Presentation**: each added layer appears as a labelled thumbnail chip stacked at the top right (*Grainy gradient → Prism → 3D parallax*), so the viewer sees the stack grow. The ending shows the three finished heroes side by side. Worth copying for any before/after design reel.

## What to take from it

1. **Build the hero as a stack, then name what is missing.** Ground, subject, one depth cue, one
   light or hand cue. Look at it and say the one word it reads as (flat, empty, dark, cold). That
   word picks the next layer; do not add layers without one.
2. **Each word has a fix.**
   - *Flat:* give it depth. The subject on its own layer, in front of the ground, moving a little
     against it.
   - *Empty:* add a mark of a hand: a stroke, a stamp, a torn edge, ink, a signature.
   - *Dark:* add light that has a source: rays, a shaft through a window, a caustic, a glow at the
     horizon. Light should reveal the subject, not wash over it.
3. **The added layer tells the brand's own story.** The brush stroke is the calligraphy studio's
   product; the god rays show the nine tenths that the headline promises. An effect that could sit on
   any page is decoration; pick the one only this brand could have.
4. **One more layer, not three.** Each hero ends at three or four layers. Stop as soon as the word
   is gone.
5. **The headline stays still and readable.** Depth and light move around the type, never the type
   itself.

## How this fits the house rules

These rules come first; this note never overrides them.

- No parallax on text (section 6). Parallax here means picture and ground layers only.
- Moments, effects and grounds are dealt by page kind (sections 3 and `moments.md`). Use the
  diagnosis to judge and finish the hero you were dealt, not to pick a new effect by taste.
- Product, service and place pages get no shader, grain or gradient. On those pages the same fix
  is carried by the photograph: shoot or choose one with depth (a near subject, a far ground), a
  hand in it, or a real light source.
- Software, gaming and tech pages may carry "the one effect" (`effects-usage.md`). Choose it, or
  tune it, by this diagnosis: the effect should fix the word the hero reads as.
- Keep it light: a pointer parallax uses transforms on two or three layers, respects
  `prefers-reduced-motion` (it then stands still), and is checked with `scripts/perf.mjs`.
