#!/usr/bin/env bash
# Builds the Santa Claus documentary: two 9:16 videos (1080x1920, 30 fps), 4 scenes of 15-20 s each, 60-70 s per part.
# Needs: node + playwright (chromium), ffmpeg, python3 with numpy/scipy, Festival (text2wave) only to remake vo/.
set -euo pipefail
cd "$(dirname "$0")"
OUT=${OUT:-build}; mkdir -p "$OUT"
python3 make_timeline.py                                   # narration on each part's clock (checks 15-20 s scenes)
for p in 1 2; do
  PAGE=part$p.html node render.js cues "$OUT/cues$p.json"   # sound cues + captions straight from the animation
  python3 santa_audio.py $p "$OUT/cues$p.json" "$OUT/mix$p.wav"
  NF=$(python3 -c "import math,json;print(math.ceil(json.load(open('$OUT/cues$p.json'))['end']*30))"); Q=$(( (NF + 3) / 4 )); pids=()
  for k in 0 1 2 3; do s=$((k*Q)); e=$(( (k+1)*Q < NF ? (k+1)*Q : NF ))
    PAGE=part$p.html node render.js video $s $e "$OUT/p${p}_$k.mp4" & pids+=($!); done
  wait "${pids[@]}"
  printf "file 'p${p}_0.mp4'\nfile 'p${p}_1.mp4'\nfile 'p${p}_2.mp4'\nfile 'p${p}_3.mp4'\n" > "$OUT/concat$p.txt"
  ffmpeg -v error -y -f concat -safe 0 -i "$OUT/concat$p.txt" -c copy "$OUT/video$p.mp4"
  ffmpeg -v error -y -i "$OUT/video$p.mp4" -i "$OUT/mix$p.wav" -map 0:v -map 1:a -c:v copy \
    -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -c:a aac -b:a 192k -shortest -movflags +faststart santa_part$p.mp4
done
python3 make_srt.py "$OUT/cues1.json" "$OUT/cues2.json"
echo "done -> santa_part1.mp4, santa_part2.mp4"
