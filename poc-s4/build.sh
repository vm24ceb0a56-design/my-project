#!/bin/sh
# Muted PoC slide 4: picture only (60 fps). Needs the Lemo-Opuscar library with core deps.
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
cd "$LIB"
node core/render/video.mjs "$HERE" --fps 60 --workers 6 --out "$HERE/out/video.mp4"
ffmpeg -v error -y -i "$HERE/out/video.mp4" -an -c:v copy -movflags +faststart "$HERE/ai-electronics-slide4.mp4"
ffmpeg -v error -y -ss 40.0 -i "$HERE/ai-electronics-slide4.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
