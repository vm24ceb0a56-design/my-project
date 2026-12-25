# Handoff: sound design reference (branch claude/sound-design-ref)

Goal: sound effects for the 16:9 motion-graphics showcase clip, built from scratch from open knowledge in place of five copyrighted books (Farnell, Roads, Viers, Somberg, Case and Day). Never copy or link pirated copies of those books.

## Done
- `RESOURCES.md`: open resources per book topic, with licences and gaps.
- `tables/*.json` + `README.md`: material-to-DSP, motion-curve-to-audio, mixing guardrails.
- `audio/sfx/synth.mjs` (zero-dep Node), `render-pack.mjs`, `synth.test.mjs` (6 tests, all pass).
- `audio/sfx/pack/`: 16 WAVs plus `_preview_all.wav` / `.m4a`.

## Next
- Listen to the pack on a phone and tune numbers in the JSON (all starting values are marked).
- Spot the showcase clip's key frames and lay these sounds against them (whoosh starts 2 frames early, impacts on contact frames).
- Fold in any sound sources Meghana sends.
