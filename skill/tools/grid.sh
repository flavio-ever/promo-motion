#!/usr/bin/env bash
# Overlay a measurement grid on any PNG — read exact pixel bounds to position overlays
# (spotlights, badges, crops) precisely over an app screenshot or rendered frame.
#   tools/grid.sh <in.png> [out.png]
# Yellow lines every 200px, red every 100px. Default out = <in>_grid.png
set -euo pipefail
IN="${1:?usage: grid.sh <in.png> [out.png]}"
OUT="${2:-${IN%.*}_grid.png}"
ffmpeg -y -i "$IN" -vf \
  "drawgrid=w=100:h=100:t=1:c=red@0.5,drawgrid=w=200:h=200:t=3:c=yellow@0.95" \
  "$OUT" >/dev/null 2>&1
echo "grid -> $OUT"
