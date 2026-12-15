#!/bin/sh
# One command: picture → events → score/foley → master. Needs the Lemo-Opuscar library (core deps installed).
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
cd "$LIB"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/motion-is-ft.mp4" 24 0 || sh "$HERE/master_ff6.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/motion-is-ft.mp4"
ffmpeg -v error -y -ss 9.4 -i "$HERE/motion-is-ft.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
