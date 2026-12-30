#!/bin/sh
# Full-size plates, one shot after another; safe to stop and start again (finished frames are skipped).
#   sh final.sh <python> [<shot>:<frames> ...]      without shots: all of them
# <python> needs bpy 5.3, numpy and scipy. After editing a shot, delete plates/<shot> first or the old frames stay.
# Then join, make the music and encode (Node with Playwright and Chromium, ffmpeg):
#   node post/render.mjs frames --jpg --force && python3 audio/score.py music.wav
#   ffmpeg -framerate 25 -i frames/%04d.jpg -i music.wav -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
#     -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:v libx264 -preset slow -crf 14 -c:a aac -b:a 320k -shortest -movflags +faststart prism-shades.mp4
cd "$(dirname "$0")" || exit 1
[ $# -ge 1 ] || { echo "usage: sh final.sh <python> [<shot>:<frames> ...]" >&2; exit 2; }
py=$1; shift
[ $# -gt 0 ] || set -- side:124-161 mech:162-198 top:199-239 dial:240-285 tool:286-325 dock:326-352 plate:353-378 disc:379-409 pull:410-438 \
  arms:439-477 build:478-519 arm_a:520-538 arm_b:520-549 lens:550-578 rim:579-598 turn:599-637 front:638-686 burst:640-644
export MIN_SAMPLES="${MIN_SAMPLES:-20}"   # lifts the shots' low sample caps: fewer would flicker
failed=0
for job in "$@"; do
  shot=${job%%:*}
  "$py" render.py "$shot" "plates/$shot" "${job#*:}" 1920 "${SAMPLES:-24}" "${THREADS:-0}" || { echo "FAILED $shot" >&2; failed=1; }
done
exit $failed
