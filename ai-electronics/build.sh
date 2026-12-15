#!/bin/sh
# One command: picture (60 fps) → events → score/foley → master. Needs the Lemo-Opuscar library with core deps.
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
cd "$LIB"
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --fps 60 --workers 6 --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/ai-electronics.mp4" 60 0 \
  || sh "$HERE/master_ff6.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/ai-electronics.mp4"
ffmpeg -v error -y -ss 42.8 -i "$HERE/ai-electronics.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
