# Sound design reference for the showcase clip

Everything here is written in our own words. The five books Meghana named (Farnell, Roads, Viers, Somberg, Case and Day) are copyrighted, so none of their text or code is copied; `RESOURCES.md` lists the open material used instead, with licences and gaps.

## The three tables (`tables/`)

Every number carries a `source` or `note`. Anything not tied to a source I read is a **starting value**: a sensible first setting to tune by ear, not a fact.

### 1. `material-dsp.json`: what the thing on screen is made of decides how it sounds

| Material | Generator | Recipe in one line |
|---|---|---|
| `matte_card` | click | 1.5 ms noise burst, band-pass 2.2 kHz (Q 1.2), three short modes, 35 ms decay. Dry, no ring |
| `glass_panel` | click | 0.5 ms burst, band-pass 5.5 kHz (Q 4), inharmonic modes ringing to 110 ms |
| `wood_tap` | click | 1 ms burst, 1.5 kHz band, warm modes, 50 ms |
| `metal_chip` | click | free-bar mode ratios 1 : 2.756 : 5.404; the "cheap beep", alerts only; capped at 150 ms |
| `thin_type` | click | 0.4 ms tick at 3.2 kHz, 15 ms; for letter-by-letter text |
| `liquid_blob` | pop | sine chirping up by a factor of e over 60 ms, 10 ms attack, 70 ms decay, high-pass 500 Hz (from the Wikibook's bubble port) |
| `ui_dot` | pop | faster, smaller chirp; the signature pop for a recurring dot or square |
| `bold_type` | impact | sub 70 to 42 Hz drop + 320 Hz body + 4.2 kHz click |
| `glowing_grid` | shimmer | five detuned partials from C7 up, 11 Hz tremolo, 40 ms swell, 420 ms tail |
| `air` | whoosh | band-passed noise swept 400 Hz to 4.5 kHz, high-passed at 250 Hz |
| `grain_counter` | riser | 18 ms Gaussian grains, 4 to 60 per second, pentatonic steps that turn into a glide |

How the click works: a short noise burst (the "hit") goes through a band-pass filter (the material's brightness) and a few decaying sine modes (the material's body). Short impulse plus low Q plus fast decay reads as soft and matte; very short impulse plus high Q plus long ring reads as glassy or metallic.

### 2. `motion-audio.json`: the animation curve drives the sound

- A whoosh's loudness follows the speed of the eased move, frame by frame, and its filter opens as the move speeds up. So an ease-out move gets a whoosh that hits early and trails off; an ease-in move builds like a riser and wants an impact on its landing frame.
- Start whooshes 2 frames before the move so the swell meets the fastest frame. Heavy impacts may start 1 frame early (from the pasted list, unchecked).
- Counters step up a major pentatonic scale per tick and switch to a smooth glide once ticks pass about 20 per second, because past that rate separate clicks blur into a tone. Success is a rising major triad, error a falling semitone.

### 3. `mix-guardrails.json`: rules every stem must pass

- Clicks: attack under 10 ms, never longer than 150 ms (the tests enforce this).
- Whooshes: high-pass at 250 Hz or higher so they never fight a sub drop.
- Every stem fades in over 0.5 ms and out over 2 ms (raised cosine) and ends on a zero crossing, so no cut ever pops.
- Impacts are three layers: sub (30 to 90 Hz, low-passed at 120 Hz), body (150 Hz to 1 kHz), click (2 to 8 kHz). Phone speakers barely play the sub, so the body layer has to carry the weight.
- Peaks at -1 dBFS per stem. For rapid repeats: at least 30 ms apart, small random pitch and gain changes, and each overlap 2 dB quieter.
- Names follow `CATEGORY_Material_Variant_NN`, for example `UI_Click_Matte_01`.

## The synth (`audio/sfx/`)

- `synth.mjs`: zero-dependency Node module that reads the tables and returns audio at 48 kHz: `click`, `pop`, `whoosh`, `impact`, `shimmer`, `riser`, plus `writeWav`. Seeded, so the same call gives the same sound.
- `render-pack.mjs`: `node audio/sfx/render-pack.mjs` renders the 16-sound pack into `audio/sfx/pack/`, plus `_preview_all.wav` and `_preview_all.m4a` (all sounds in a row with 0.4 s gaps).
- `synth.test.mjs`: `node --test audio/sfx/synth.test.mjs` checks the WAV header, the click decay cap, silent starts and ends with no clipping, seed determinism, low end kept out of whooshes, and that ease-out and ease-in whooshes peak where they should.

To tune a sound, change its numbers in the JSON and re-render; no code change needed.
