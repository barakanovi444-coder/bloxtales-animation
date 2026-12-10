#!/usr/bin/env bash
# Rebuilds Scene 2 "The European Origin of the Dollar" (1080x1920, 30 fps, 15 s).
set -euo pipefail
cd "$(dirname "$0")"
OUT=${OUT:-build2}; mkdir -p "$OUT"
PAGE=scene2.html node render.js cues cues2.json
python3 audio2.py cues2.json vo "$OUT/mix.wav"
pids=(); for k in 0 1 2; do PAGE=scene2.html node render.js video $((k*150)) $(((k+1)*150)) "$OUT/p$k.mp4" & pids+=($!); done
wait "${pids[@]}"
printf "file 'p0.mp4'\nfile 'p1.mp4'\nfile 'p2.mp4'\n" > "$OUT/c.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/c.txt" -c copy "$OUT/v.mp4"
ffmpeg -v error -y -i "$OUT/v.mp4" -i "$OUT/mix.wav" -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -c:a aac -b:a 192k -shortest -movflags +faststart scene2_european_origin.mp4
echo "done -> scene2_european_origin.mp4"
