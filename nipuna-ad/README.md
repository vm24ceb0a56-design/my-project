# Nipuna ad, made clip by clip

Script: "Nipuna ad script v2: the guiding dot" (Claude Doc). The red dot from the i in "nipuna" guides every clip and lands on the i in the last one.
1920x1080, 60 fps, picture only (sound comes once the clips are approved).

| # | Clip | Status |
|---|------|--------|
| 1 | Hook and attention: the dot drops and bounces, "Your team writes the code." | rendered (clip-01-hook/) |
| 2 | Problem: the dot becomes a code cursor; AI, projects, client calls pile up | next |
| 3 | Tension: the dot circles faster in a tightening ring of pressures | |
| 4 | Solution: the dot splits into People, Process, Technology | |
| 5 | Srinivas Velaga's services and the clients he has delivered for | |
| 6 | His achievements: career timeline and figures | |
| 7 | Logo: the dot spirals in and lands on the i | |

Each clip folder holds render.py (python3 + Pillow + numpy), every frame in frames/, and the clip mp4.
Render: `python3 render.py frames [start end]` writes PNGs; encode with `ffmpeg -framerate 60 -i frames/f_%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16 clip.mp4`. The committed frames are JPG copies..
