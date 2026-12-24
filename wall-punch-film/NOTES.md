# Wall punch

6.7 s, 1920x1080, 60 fps, with sound. A study of the timing in https://www.instagram.com/reel/Df7xZclKaxI/ (sound by
mik_gameaudio on an animation by hexal). The fighter, drawings and every sound here are our own; nothing was copied from
the reel. The staging follows the original closely, so keep it as a practice piece: do not use it in a client film.

| Frames (30 a second) | What happens |
|---|---|
| 0-39 | stands, leans, coils |
| 39-57 | star in the fist, then black and white impact drawings |
| 57-83 | arm locks, light band, colour streams off the back, second wind-up |
| 83-91 | the fighter turns into light |
| 91-109 | time stops: burning disc, shock rings |
| 109-133 | silence, the wall dents, cracks, breaks |
| 133-149 | sparks in the dark, blast |
| 149-201 | dust, rubble, stands up |

`kit.js` brushes, glints, split-colour light. `figure.js` the fighter and its poses. `scenes.js` the shots.
`cues.json` the sound (see the `layered-sound` skill). The black and white frames are held long enough to stay at or under
three flashes a second.

Render: `node .claude/skills/reel-replicate/scripts/render.mjs <this folder> <out> 60 1`, encode, then `score.py` with `--film`.
