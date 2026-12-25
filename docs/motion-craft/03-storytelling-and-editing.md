# 03 · Storytelling, structure and editing

What the clip is about, in what order things happen, and where the cuts go. Short motion pieces (8 to 60 s)
fail more often from unclear structure than from weak animation.

Further reading: *Animated Storytelling* (Liz Blazer) for planning short animated pieces, *In the Blink of
an Eye* (Walter Murch) for why cuts work, *Design for Motion* (Austin Shaw) for style frames and boards.

## 1. Start from one sentence

Before any code, write the clip as one sentence: *who or what, wants or does what, and what changes*.
"Our app turns a messy inbox into three clear tasks" is a clip. "Features of our app" is not.

Then list the beats. A beat is one idea the viewer must take away. Budget roughly one beat per 2 to 4 s.

| Clip length | Beats | Shape |
|---|---|---|
| 6 to 8 s (bumper, intro) | 2 to 3 | Hook → reveal → logo |
| 15 s (ad, reel) | 4 to 5 | Hook → problem → turn → proof → call to action |
| 30 s | 6 to 9 | Same shape with a middle that shows, not tells |
| 60 s explainer | 10 to 15 | Setup → three points → payoff |

The first 1 to 2 s carry the hook on vertical platforms. Show the most interesting image first, explain
after.

## 2. Plan before you animate

1. **Script or beat list** with rough timings (they should add up to the target length).
2. **Thumbnails:** tiny sketches, one per beat, to test composition fast.
3. **Style frames:** two to four finished stills that fix the look (palette, type, texture). In our pipeline a
   style frame can be a single rendered frame of the scene file; check it with the `frame-check` skill.
4. **Animatic:** the stills timed to the audio or beat list, with simple cuts. Fix pacing here, not after
   the animation is built.
5. **Build, then polish:** blocking (key poses and timing) → splines (easing) → polish (overlap, secondary
   action, texture).

Blender Studio publishes boards, animatics and production files from its open films under CC-BY (see
`resources.md`): a good way to see this pipeline on real projects.

## 3. Transitions between ideas

Each transition should say how the two beats relate.

| Transition | Says | Typical length |
|---|---|---|
| Hard cut | "Next point" | 0 frames |
| Match cut (shape, colour or motion carries over) | "This becomes that" | 0 to 6 frames |
| Morph / shape transform | "Same thing, new form" | 0.4 to 0.8 s |
| Push / slide (both move together) | "Continue along" | 0.3 to 0.6 s |
| Mask wipe or iris | "Reveal" | 0.3 to 0.7 s |
| Zoom through an element | "Go deeper" | 0.4 to 0.8 s |
| Cross-dissolve | "Time passes" or "softly related" | 0.3 to 1 s |
| Dip to black or colour | "Chapter ends" | 0.5 to 1 s |

Cut or transition *on motion*: start the transition while something is already moving and let the motion
carry the eye across. Matching direction (left-moving out, left-moving in) makes the join invisible.

## 4. Where to cut: Murch's rule of six

Walter Murch ranks what an ideal cut should serve, with rough weights: **emotion** (51 %), **story** (23 %),
**rhythm** (10 %), **eye-trace** (7 %), **two-dimensional plane of the screen** (5 %) and
**three-dimensional space** (4 %). When you must trade, give up the lower ones first.

For motion graphics this becomes a checklist for every cut or transition:

1. **Emotion:** does the new shot keep the feeling building (or deliberately change it)?
2. **Story:** does it move to the next beat, with nothing unexplained?
3. **Rhythm:** does it land on a beat of the music or the established pulse?
4. **Eye-trace:** is the new focal point where the eye already is? Put the incoming subject within about a
   third of the frame of the outgoing one, or lead the eye there with motion just before the cut.
5. **Screen plane:** directions and screen sides stay consistent (a product that exits right enters from
   the left).
6. **Space:** the implied camera and depth stay coherent.

Other practical numbers:

- Shot or scene length in fast promos: 1 to 2.5 s; explainers: 3 to 6 s per beat.
- A text card should stay up long enough to read it twice at a comfortable pace (see `readTime` in 06).
- Cut a frame or two *before* a motion completes rather than after it; lingering on a finished move feels slow.
- Audio leads picture: start the sound of the next scene 2 to 6 frames before the cut (an "L/J cut").

## 5. Point of view and continuity

- Keep one light direction and one implied camera per scene (see 04 for shadows).
- Introduce a visual motif (a shape, colour or line) early and reuse it for transitions; it ties the clip
  together the way a theme does in music.
- End on a held frame: logo or call to action for 1.5 to 3 s, still or with a tiny moving hold.
