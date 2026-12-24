---
name: layered-sound
description: Design and mix sound for a finished film with no samples, no paid tools and no licences - big hits, slow-motion drops, risers, whooshes, sparks, cracking stone, explosions, cloth and wind, built in five layers, placed frame by frame from a cue sheet, then mastered to social-media loudness and joined to the video. Use whenever a film, reel, logo reveal, promo or animation needs sound effects or sound design, when the user says it needs more punch, impact or SFX, or when a hit feels weak. Also mixes the user's own recordings.
---

# Layered sound

A big sound is never one sound. Every important moment gets up to five layers, each with one job:

| Layer | Job | Voices here |
|---|---|---|
| `transient` | the punch, first 10 ms | `snap`, `thump` |
| `tonal` | excitement, what is coming | `riser`, `energy`, `glint`, `bell_low`, `suck` |
| `physical` | what the eye sees | `whoosh`, `cloth`, `crack`, `debris`, `zap`, `boom` |
| `sub` | weight, felt more than heard | `sub` |
| `ambient` | the place | `air` |

## Do it

1. Lock the picture first. Every changed frame moves the sound.
2. List the beats by frame number: what is seen, how big it is from 1 to 5. Only one 5 in the film.
3. Write `cues.json` (format at the top of `scripts/score.py`; full example: `wall-punch-film/cues.json`).
4. Mix, and join it to the film:

```bash
python3 scripts/score.py cues.json out.wav --film silent.mp4 --into film.mp4 --stems stems/
```

It saturates each layer (dense, not just loud), adds a room, compresses, limits, and aims for -14 LUFS with true peaks
under -1.2 dB. Every voice takes a `seed`: change it so that two hits are never identical. Needs numpy, scipy and ffmpeg.

5. **Listen, on headphones and on a phone.** Claude can measure level, timing and tone but cannot hear, so a person has to
   judge the feeling. Say this when handing the film over.

## What makes it hit

- **Silence before the biggest hit.** 40 to 60 ms of near-nothing (`gaps`) makes it feel twice as loud. Cheapest trick there is.
- **Pull, then push.** `suck` or `riser` ends exactly where the hit starts.
- Lead by nothing: the transient sits on the frame of contact. Whooshes peak just before it.
- Slow motion: take away the top, keep the sub and one low bell. Bring the top back when time returns.
- One sub at a time. Two overlapping subs turn to mud, and phones cannot play them, so each hit also needs `thump` or `boom`.
- Follow the picture left and right with `pan`, but keep sub and big transients near the middle.
- Quiet parts must really be quiet. The wind-up in the example sits about 30 dB under the hit.
- For a calm brand film use the same layers at a third of the level: `glint`, soft `whoosh`, `bell_low`, `air`. No `boom`. Add `"loudness": -20`
  to the cue sheet: without it everything is brought up to -14, however quiet the cues are.

## Better than any synth: a phone and the kitchen

Real recordings mixed in as `"file": "name.wav"` add life. From the reels we studied: rubbing a balloon close to the microphone
(groaning energy), tearing sticky tape (cracks and lightning), crumpling foil (sparks, electricity), a purring cat slowed down
(monster, engine), breathing into a glass (cosmic space), saying "pshhh" and pitching it (riser). Record close, in a room with
curtains, then stretch, reverse or pitch it down.

Never take sound from someone else's reel, film or song. Music for a client needs a licence that covers advertising.

Studied: reel [Dfu3PKLqwLd](https://www.instagram.com/reel/Dfu3PKLqwLd/) (the layers, explained), [DhDfuAMIJNH](https://www.instagram.com/reel/DhDfuAMIJNH/)
(kitchen sounds), [Dgum-NfJg6s](https://www.instagram.com/reel/Dgum-NfJg6s/) (trailer), [DhGPYiUvn7E](https://www.instagram.com/reel/DhGPYiUvn7E/)
(synth hits), [DdyoLjxMGIn](https://www.instagram.com/reel/DdyoLjxMGIn/) (lightning), [Df7xZclKaxI](https://www.instagram.com/reel/Df7xZclKaxI/) (the wall punch).
