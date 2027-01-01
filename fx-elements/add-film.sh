#!/bin/sh
# Adds a finished film to the end of the element reel without re-encoding the reel: the last frame opens like an iris from its
# glowing dot onto the film's first frame, then the film plays at its own speed. Both parts must be 1920x1080 at 60 fps.
# Usage: sh fx-elements/add-film.sh <reel.mp4> <film: mp4, or folder of f_%05d.jpg> <out.mp4>
set -e
REEL=$1; FILM=$2; OUT=$3; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
[ -d "$FILM" ] && IN="-framerate 60 -i $FILM/f_%05d.jpg" || IN="-i $FILM"
N=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "$REEL")
ffmpeg -v error -y -i "$REEL" -vf "select=eq(n\,$((N - 1)))" -frames:v 1 "$T/last.png"
ffmpeg -v error -y $IN -frames:v 1 "$T/first.png"
# 24 frames; the opening speeds up so it hands its motion to the film. Planes are G, B, R; the rim glows violet-blue.
# The distance and mask are spelled out each time: st()/ld() are shared between threads and leave coloured noise lines.
D="(hypot(X-960,Y-496)-1290*pow(1-P,2.4))"; M="clip(0.5-$D/2,0,1)"
ffmpeg -v error -y -loop 1 -framerate 60 -t 0.4 -i "$T/last.png" -loop 1 -framerate 60 -t 0.4 -i "$T/first.png" -filter_complex \
  "[0]format=gbrp[a];[1]format=gbrp[b];[a][b]xfade=transition=custom:duration=0.4:offset=0:expr='clip(A*(1-$M)+B*$M+if(eq(PLANE,1),230,if(eq(PLANE,0),110,140))*exp(-pow($D/16,2)),0,255)'" \
  -frames:v 24 "$T/i_%05d.png"
# Same encoder settings as the reel (crf 14 is written into the stream header, so it must match).
# Full quality, no size limit: only GitHub's 100 MB per file applies.
# PNG frames bring colour and chroma-position tags of their own; these set them to the reel's.
CS=scale=out_color_matrix=bt601:out_range=tv,format=yuv420p,setsar=1
tail_of() { ffmpeg -v error -y -framerate 60 -i "$T/i_%05d.png" $IN -filter_complex "[0]$CS[a];[1]$CS[b];[a][b]concat=n=2:v=1,setparams=range=tv:colorspace=bt470bg:color_primaries=unknown:color_trc=unknown[v]" \
  -map "[v]" -an -c:v libx264 -preset medium -crf 14 -colorspace bt470bg -color_range tv -chroma_sample_location center -video_track_timescale 15360 "$@"; }
xd() { ffprobe -v error -select_streams v -show_entries stream=extradata -show_data -of default=nw=1 "$1"; }
tail_of -frames:v 30 "$T/probe.mp4" # a short try first: the headers must match before the slow part starts
[ "$(xd "$REEL")" = "$(xd "$T/probe.mp4")" ] || { echo "stream headers differ: the join would not play everywhere"; exit 1; }
echo "headers match, encoding the film"
tail_of "$T/tail.mp4"
printf "file '%s'\nfile '%s'\n" "$(realpath "$REEL")" "$T/tail.mp4" > "$T/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$T/list.txt" -c copy -movflags +faststart "$OUT"
