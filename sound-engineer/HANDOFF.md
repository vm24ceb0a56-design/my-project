# Sound engineer pass: handoff

Goal (Meghana, Dec 25): a dedicated sound-design pass on the 16:9 showcase clip. Her taste: more bass, more reverb, sharp drop sound effects. She may send her own sound sources; use them if they come.

## Done
- `synth_palette.py` builds a 29-sound palette from scratch (no samples, nothing downloaded): `python3 synth_palette.py palette`
  - 808 booms (E1, G1, A1), layered sub impacts (sub + knock + mid + crack), cinematic hits with 4.5 to 6 s reverb tails
  - sharp drops: downlifters (short, long), bass-drop hits (450 Hz to sub glide into an 808 body), tape stop
  - reverse-reverb swells (1 s, 2 s; place with align end), risers (2 s, 4 s; hard stop), whooshes high-passed at 250 Hz
  - UI clicks (hi, mid, lo), whip snap, glitch stutter, loopable sub drone and air beds, wet-only reverb tails
  - every sound: low end below 120 Hz kept mono, DC blocked, silence trimmed, click-free fade
- `analyze.py palette` prints length, RMS, share of energy below 120 Hz, centroid, DC and end level per sound.
- `palette/` holds the rendered 24-bit 48 kHz FLACs.
- Needs: python3, numpy, scipy, soundfile (pip), ffmpeg.

## Feedback (Dec 25)
- Meghana loves boom_808_E1 and the other booms/beats; the first whooshes/riser/swell sounded awful (rebuilt since). Make the 808 family the signature; keep whooshes sparing.

## Reference analysis (Dec 25)
- The 1,500+ counter reel = IMG_49084 (her original, with audio). `ref_analyze.py ref.wav out.json` splits it into tones, clicks, subs and noise bursts.
- Its sound: 120 BPM; near-pure sine blips (2nd harmonic -20 to -30 dB, 0.2 to 0.7 s, some glide down about 2 semitones, tiny onset click); hats every eighth (about 16 ms to -20 dB); a rounded half-time swish on beat 3 (about 50 ms rise, centred 2.4 to 3.2 kHz); 808 bassline; beep + tick roll intro; bass drops out under the counter and slams back. Mostly mono, -14 LUFS.
- Rebuilt as blip_*, hat_ref, swish_snare, knock_low, beep_tick_roll (own tune in E minor, not the reel's melody). `demo_loop.py` = 16 s style demo.
- `mixlib.py` = shared engine (Mixer.cue / mute / render). `score.py` = IN BETWEEN spotting; re-time its cue lines when the rebuilt picture's SFX-TIMING.md lands.

## Delivered (Dec 25, 05:50 UTC)
- `final/in-between-with-sound.mp4` (picture commit 727bc966 on claude/project-thread-22nryo + soundtrack), `final/in-between-soundtrack.wav` (24-bit 48 kHz), `final/in-between-soundtrack-cues.md`.
- Measured: -14.0 LUFS, true peak -1.8 dBTP (-1.6 after AAC), mono loss 0.1 LU, "still." section silent. Rebuild: `python3 score.py palette final/in-between-soundtrack.wav`, then the ffmpeg mux below.

## Feedback round 2 (Dec 25, 05:55 UTC)
- She found the first full mix rushed: no tune, everything stacked at once. The picture is being rebuilt again with more elements.
- `compose.py` = a composed theme: 120 BPM, E minor, Em | C | G | D, lead melody (sine-blip timbre), pad, 808 bassline; intro 4 bars, build 4 (one beat of silence before the drop), drop 8 (second half an octave up), break 1 (counter ticks climb), outro 1. 36 s. Music-only preview sent for her reaction.
- v2 (06:01 UTC, her ask "faster beat, sharp notes, long drops"): 140 BPM, staccato lead, 16th hats, clap on 2 and 4, 16th arp, long downlifters falling into two drops, 808 glide in the break. v1 kept as compose_v1_120bpm.py.
- v3 (06:05 UTC, her ask "bass only when planning for drops, no ascending tunes"): bass only inside the two drops, every melody phrase falls, arp falls, no riser, break ticks fall, no octave lift. v2 kept as compose_v2_140bpm.py.
- v4 gravity (06:10 UTC, her ask "whoosh at the end, remove it; plan frames around the drops; gravity-related music"): no noise sweeps or swishes at all; 138.46 BPM = 26 frames a beat so every beat is a whole frame; falling tone (pitch falls with t squared), one beat of silence, landing (808 + sub + sinking 808); sagging bass notes; drooping melody notes; bouncing-ball break. Drop map draft: drafts/theme-v4-dropmap.json. v3 kept as compose_v3.py.
- LOCKED (06:10 UTC, she said "That's it" to v4 gravity). Approved audio: final/theme/in-between-theme-v4-gravity.wav; drop map: final/theme/drop-map.md (copied to project showcase/drop-map.md). Do not change the music now; the picture is cut to the drop map.
- Next: when the new picture and timing sheet land, fit the sections to the picture (bars can be added or dropped per section) and place only a few sound effects, inside the beat.

## Next
1. Wait for the silent showcase MP4 and its SFX timing sheet from the thread "Showcase clip with all transitions" (it pushes to a claude/ branch in this repo).
2. Spot: extract frames around each transition; drops/cinematic hits on big reveals, 808 or sub impact on scene changes, reverse swell or riser ending on each reveal, whoosh only on movement, clicks on small UI motion. Write `cues.json` (time, frame, sound, reason).
3. Mix: `.claude/skills/motion-design/scripts/mix.py cues.json out.wav --lib sound-engineer/palette` places cues and checks sync. Add ducking of beds under impacts, master to about -14 LUFS, true peak below -1 dBTP, mono-check.
4. Mux: `ffmpeg -i clip.mp4 -i sfx.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest clip_sound.mp4`; preview copy under 30 MB.
5. Push to branch claude/project-thread-r8ny9x (no PR).
