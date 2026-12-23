---
name: frame-check
description: Score a frame out of 5 on thumbnail, light, colors, shadows and depth, then call it IN or OUT with one fix per failed check. Works on AI images, film stills, 3D renders, photos and frames from a video. Use whenever the user says "score this frame", "check/judge/rate this frame", "frame check", "is this frame good", "which version wins", "what's wrong with this shot", or shares an image or still and wants to know if it is good enough for a video, even if they don't name the checks. For cutting or grading a video use the video skills.
metadata:
  source: The PDF named frame by notmad42, kept at references/frame-notmad42.pdf
---

# Frame check

Five checks a frame must pass before it goes into a video. Each is scored 1 to 5; anything below 4 doesn't make the final cut.

## 1. Look first

Open the image itself and look at it. Never score from a file name or a prompt. No image yet? Ask for one. If you can't see images here, say so and stop.

When the frame is a file, make two helper views in a temporary folder and look at them beside the original:

```bash
ffmpeg -v error -y -i FRAME -vf scale=160:-2 -frames:v 1 TMP/thumb.png           # thumbnail check
ffmpeg -v error -y -i FRAME -vf eq=gamma=2.5 -frames:v 1 TMP/lifted.png          # what is inside the shadows
```

For a video, pull the frame first: `ffmpeg -v error -y -ss SECONDS -i VIDEO -frames:v 1 TMP/frame.png`.
The lifted view only shows whether detail exists. Score the shadows on the original: detail nobody can see there doesn't count.

## 2. Score each check

| Check | The idea | Do this | 5 looks like | Below 4 when |
|---|---|---|---|---|
| thumbnail | Bold, simple composition. Detail is fine if it keeps the eye on the subject. | View it about 160 px wide. Say in one line what is happening. | Subject and action read at once. | You have to guess, or two things compete. |
| light | One key light on the subject; the rest falls into deeper, less saturated tones or greys. | Name the side the key light comes from. | One clear key on the subject, the rest falls away. | No clear source, or everything is lit the same. |
| colors | Only 10-15% of the frame's color may be loud, usually on the subject. | Estimate how much is loud color, and where. | 10-15%, sitting on the subject. | Loud color is spread around, or pulls away from the subject. |
| shadows | Not flat, not absolutely black. Depth depends on the frame's intention. | Look inside the three darkest areas. | Deep, and you can still make out what is in them. | A large area is flat black, or the shadows are washed out. |
| depth | Clear foreground, midground and background. Haze can heighten it. | Name what is in front, in the middle and behind. | Three separate layers, helped by haze or scale. | The layers merge, or one is missing. |

## 3. Answer in this shape

Five lines in this order, each note under ten words, then the verdict:

```
thumbnail  5  boy and dog still read at thumbnail size
light      4  sun from the top left, soft on the face
colors     4  orange coat, about 12% of the frame
shadows    3  bottom right is flat black
depth      5  grass, boy, towers in haze

OUT. shadows is below 4.
fix: lift the bottom right until the grass shows.
```

Any check below 4 means OUT; name it. Give one fix for each check below 4, weakest first. If all pass, say IN and skip the fix.

### A frame that passed

`examples/grandma-vase.jpg` (AI image). Open it to calibrate what 4s and 5s look like:

```
thumbnail  5  woman gazing at an orange vase, reads instantly
light      5  low sun from the left, roof shadow across face
colors     5  orange vase and lit skin, about 12%
shadows    4  right post very dark, wood grain still shows
depth      5  leaves, grandma, hazy courtyard

IN.
```

Its first version also scored 4 or higher everywhere but missed the brief: she gazed past the vase. When there is a brief, check the frame against it too, and say so separately from the scores.

## 4. Be honest

- Don't round up to be kind. A 3 is a 3. This includes frames you made yourself.
- If a choice looks deliberate, like a near-black frame, ask what the intention is before marking it down.
- Color share is an estimate. Say "about".
- Several frames or versions? Score each one, then rank them and name the winner.
- Don't edit or generate an image unless asked.

When the user changes a check to suit their own taste, update this file so the change sticks.
