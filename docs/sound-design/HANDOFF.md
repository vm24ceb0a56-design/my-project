# Handoff: sound design reference (branch claude/sound-design-ref)

Goal: sound effects for the 16:9 motion-graphics showcase clip, built from scratch from open knowledge in place of five copyrighted books (Farnell, Roads, Viers, Somberg, Case and Day). Never copy or link pirated copies of those books.

## Done
- `docs/sound-design/RESOURCES.md`: open resources per book topic, with licences and gaps.

## Next (in order)
1. `docs/sound-design/tables/`: three JSON tables in our own words, each number tagged `"source"` or `"starting value"`:
   - `material-dsp.json`: matte card, glass, liquid blob, bold type, thin type, glowing grid, metal, wood mapped to impulse width (ms), band-pass centre and Q, modal partials (Hz, gain, decay ms), overall decay, high-pass.
   - `motion-audio.json`: easing curve (linear, ease-out, ease-in, ease-in-out, overshoot, exponential scale) mapped to whoosh amplitude (follows curve velocity), filter sweep, pitch steps for counters, pre-transient lead in frames.
   - `mix-guardrails.json`: click decay cap, whoosh high-pass, 2 ms zero-crossing fades, 3-layer impact (sub, body, click) bands and offsets, peak ceiling, repeat variation.
   - `docs/sound-design/README.md` explains them.
2. `audio/sfx/synth.mjs`: zero-dependency Node module (the repo's render pipeline is Node plus ffmpeg) that reads the tables and writes 48 kHz 16-bit mono WAVs: click, pop, whoosh, impact, granular riser.
3. `audio/sfx/synth.test.mjs` with `node --test`: WAV header, click decay cap, fades start and end near zero, deterministic seed, whoosh energy low below the high-pass, no clipping.
4. `audio/sfx/render-pack.mjs` renders `audio/sfx/pack/*.wav` plus a combined preview.
5. Commit and push to this branch (never master, no PR). Meghana may send her own sound sources later.
