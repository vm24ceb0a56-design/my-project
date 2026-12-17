#!/bin/sh
# One command: render the silent slide (1920×1080, 60 fps, no audio track) → slide01-ai-electronics.mp4 + poster.jpg
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
cd "$LIB"
node core/render/video.mjs "$HERE" --fps 60 --workers 6 --out "$HERE/out/video.mp4"
ffmpeg -v error -y -i "$HERE/out/video.mp4" -an -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -movflags +faststart "$HERE/slide01-ai-electronics.mp4"
ffmpeg -v error -y -ss 27.9 -i "$HERE/slide01-ai-electronics.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
