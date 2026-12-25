# Drop map: IN BETWEEN theme v4 (gravity), approved by Meghana Dec 25

Tempo 138.46 BPM = exactly 26 frames a beat, 104 frames a bar, at 60 fps. Bar N starts on frame (N-1) x 104. Every beat is a whole frame. Track length 36.40 s (2184 frames), then the last tail fades.

Timecode is seconds:frames at 60 fps. Cut picture to land on these frames.

## Sections

| Section | Bars | Start (s) | Frame | Timecode | What the music does |
|---|---|---|---|---|---|
| intro | 1-2 | 0.000 | 0 | 00:00 | sharp falling melody alone, tick roll on frame 0, no bass |
| build | 3-6 | 3.467 | 208 | 03:28 | hats come in, melody, no bass; last bar is the fall + silence |
| drop1 | 7-14 | 10.400 | 624 | 10:24 | LANDING, then sagging 808 bassline, clap on beats 2 and 4, 16th hats, melody, falling arpeggio (bars 11-14) |
| break | 15-16 | 24.267 | 1456 | 24:16 | bass out, bouncing ball settles; last bar is the fall + silence |
| drop2 | 17-20 | 27.733 | 1664 | 27:44 | LANDING, everything back with falling arpeggio |
| outro | 21 | 34.667 | 2080 | 34:40 | water drop bouncing to a stop, last note falls, pad |

## The gravity moments (most important cuts)

| Event | Time (s) | Frame | Timecode | Sound | Picture idea |
|---|---|---|---|---|---|
| drop 1: fall start | 8.667 | 520 | 08:40 | a clean tone starts falling, speeding up like a dropped object (pitch falls with t squared) | something starts to fall or drop |
| drop 1: silence start | 9.967 | 598 | 09:58 | dead silence for one beat (26 frames): weightless | hang time / freeze / hold |
| drop 1: impact | 10.400 | 624 | 10:24 | LANDING: 808 + sub impact + water drop, sub keeps sinking for about 2 s | the big reveal or slam lands on this frame |
| drop 2: fall start | 26.000 | 1560 | 26:00 | a clean tone starts falling, speeding up like a dropped object (pitch falls with t squared) | something starts to fall or drop |
| drop 2: silence start | 27.300 | 1638 | 27:18 | dead silence for one beat (26 frames): weightless | hang time / freeze / hold |
| drop 2: impact | 27.733 | 1664 | 27:44 | LANDING: 808 + sub impact + water drop, sub keeps sinking for about 2 s | the big reveal or slam lands on this frame |

## Other hits worth cutting to

- Claps on beats 2 and 4 of every drop bar: frame (bar start) + 26 and + 78.
- 808 bass notes in drop bars at beat offsets 0, 0.75, 1.5, 2, 2.75, 3.25 (frames +0, +19.5, +39, +52, +71.5, +84.5).
- Melody phrases start on every bar line (each phrase starts high and falls).
- Bouncing ball in the break, hits at: 24.27 s (f1456), 25.13 s (f1508), 25.76 s (f1545), 26.21 s (f1572), 26.53 s (f1592), 26.76 s (f1606), 26.93 s (f1616), 27.05 s (f1623), 27.14 s (f1628).
- Water drop bouncing in the outro: 34.97 s (f2098), 35.62 s (f2137), 36.06 s (f2164), 36.36 s (f2182), 36.56 s (f2194), 36.70 s (f2202), 36.80 s (f2208), 36.86 s (f2212).

Source: sound-engineer/compose.py on branch claude/project-thread-r8ny9x; machine-readable copy in sound-engineer/final/theme/dropmap.json.
