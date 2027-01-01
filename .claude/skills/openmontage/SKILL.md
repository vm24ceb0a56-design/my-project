---
name: openmontage
description: Set up and use OpenMontage, a free open-source video studio with ready pipelines (animated explainer, cinematic, clip factory, documentary montage, podcast cuts, screen demo, talking head) and Remotion templates. Use when the user names OpenMontage, wants a showreel or collage made from existing clips, or wants one of its pipelines. For matching a reference reel frame by frame use reel-replicate; for a product ad built from scratch use motion-design.
license: AGPL-3.0 (OpenMontage itself, downloaded by the script, not included here)
---

# OpenMontage

A whole app, so it is downloaded when needed and not stored in this repo.

```bash
bash .claude/skills/openmontage/scripts/setup.sh /path/outside/the/repo/OpenMontage
```

It takes a minute or two and about 900 MB. Then work from that folder and read its `AGENT_GUIDE.md` first: it routes a
full production through one of the files in `pipeline_defs/`.

## Free or paid

Works with no account: Remotion and ffmpeg editing, animation, charts, captions, screen recording.
Needs a paid key: AI video, AI voices, most AI pictures. Do not use those without asking the user.
List what works on this machine:

```bash
.venv/bin/python -c "
from tools.tool_registry import registry; import json
registry.discover(); print(json.dumps(registry.provider_menu_summary(), indent=1, default=str))"
```

## Showreel from existing clips (tried and working)

Composition `CollageBurst`, 1080x1920, 30 fps: a curtain opens, cards of your clips fly in, one large card ends it.

1. Cut each clip to 1280x720, 30 fps, no sound, into `remotion-composer/public/reel/`.
2. The two opening lines are fixed in the code: change `lineOne` and `lineTwo` near the end of `src/CollageBurst.tsx`.
3. Write the props file: `backgroundSrc`, `curtainStartSeconds`, `curtainEndSeconds`, and `clips`, each with `src`, `kind`,
   `inSeconds`, `outSeconds`, `x`, `y` (centre, 0 to 1), `widthPct`, `aspect`, `rotation`, `transition`, `seed`, `hero`.
   Three 16:9 cards fit at `y` 0.2, 0.5 and 0.8 with `widthPct` 0.93. Keep card entries at least 0.8 s apart: each one flashes.
4. Check stills first, then render. The last frame is the length you want in seconds x 30, minus 1 (554 = 18.5 s):

```bash
cd remotion-composer
npx remotion still src/index.tsx CollageBurst still.jpg --props=reel.json --frame=170 --scale=0.4
npx remotion render src/index.tsx CollageBurst reel.mp4 --props=reel.json --frames=0-554 --crf=14
```

If a long render stops with a loading error, render pieces (`--frames=0-138`, ...) with `--timeout=180000` and join them.
In the cloud container add `--browser-executable=/opt/pw-browsers/chromium`. The template has no sound: add music with ffmpeg.
