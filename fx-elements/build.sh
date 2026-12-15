#!/bin/sh
# Muted element demo: picture only (60 fps). Needs the Lemo-Opuscar library with core deps.
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
cd "$LIB"
node core/render/video.mjs "$HERE" --fps 60 --workers 6 --out "$HERE/out/video.mp4"
ffmpeg -v error -y -i "$HERE/out/video.mp4" -an -c:v copy -movflags +faststart "$HERE/elements.mp4"
ffmpeg -v error -y -ss 3.0 -i "$HERE/elements.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
# Over MAX bytes the demo is split in two, stream-copied (no re-encode, no quality loss), at the first keyframe past
# half the file's size, so each part stays well under GitHub's 100 MB push limit.
MAX=${MAX:-60000000}
rm -f "${HERE:?}/elements_part1.mp4" "${HERE:?}/elements_part2.mp4"
if [ "$(wc -c < "$HERE/elements.mp4")" -gt "$MAX" ]; then
  CUT=$(ffprobe -v error -select_streams v -show_entries packet=pts_time,size -of csv=p=0 "$HERE/elements.mp4" | sort -t, -k1 -g |
    awk -F, '{t[NR]=$1; s[NR]=$2; tot+=$2} END {for (i=1; i<=NR; i++) {c+=s[i]; if (c>=tot/2) {print t[i]; exit}}}')
  ffmpeg -v error -y -i "$HERE/elements.mp4" -map 0 -c copy -f segment -segment_times "$CUT" -segment_start_number 1 \
    -reset_timestamps 1 -segment_format_options movflags=+faststart "$HERE/elements_part%d.mp4"
  rm "$HERE/elements.mp4"
  echo "split at ${CUT}s into elements_part1.mp4 + elements_part2.mp4"
fi
