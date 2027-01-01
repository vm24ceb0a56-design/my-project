#!/bin/bash
# bash bake/bake.sh   builds the tracer and writes every still in assets/ (about half an hour on 4 cores; needs g++, python3 with numpy and Pillow)
set -e; cd "$(dirname "$0")"; T=$(mktemp -d); g++ -Ofast -march=native -fopenmp trace.cpp scenes.cpp glasses.cpp -o "$T/trace"
bake() { # look samples name:scale ...
  local look=$1 spp=$2; shift 2
  for s in "$@"; do n=${s%:*}; "$T/trace" "$n" "$T/$n.raw" "$spp" "${s#*:}"; python3 post.py "$T/$n.raw" "$T/$n.png" "$look"
    python3 -c "from PIL import Image; import sys; Image.open(sys.argv[1]).save(sys.argv[2], quality=93)" "$T/$n.png" "../assets/$n.webp"; done; }
bake --alpha 64 glasses:1 glasses_front:.8 glasses_open:.65 glasses_far:.6 cutcap:.7   # cut-outs
bake --alpha 40 $(for a in 43 42 41 40 39 38 37 36 26 25; do echo cutout$a:.9; done)   # the same switch from ten angles (degrees)
bake --black 110 exploded:.75 clear:.95 leaf:.7 keycap:.7 macro:.75 glasses_table:.65   # pictures on black
rm -r "$T"
