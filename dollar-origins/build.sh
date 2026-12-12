#!/usr/bin/env bash
# Builds THE documentary: one continuous 9:16 film (1080x1920, 30 fps, ~117 s) in 7 scenes of 15-20 s.
# Needs: node + playwright (chromium), ffmpeg, python3 with numpy/scipy.
set -euo pipefail
cd "$(dirname "$0")"
OUT=${OUT:-build}; mkdir -p "$OUT"
# 1) lay the narration out on the film clock (checks every scene is 15-20 s)
python3 make_film_timeline.py
# 2) sound cues + caption chunks straight from the animation
PAGE=film.html node render.js cues film_cues.json
# 3) score + SFX + narration
python3 film_audio.py film_cues.json vo "$OUT/mix.wav"
# 4) render frames in 4 parallel segments
NF=$(python3 -c "import math,json;print(math.ceil(json.load(open('film_cues.json'))['end']*30))"); Q=$(( (NF + 3) / 4 )); pids=()
for k in 0 1 2 3; do s=$((k*Q)); e=$(( (k+1)*Q < NF ? (k+1)*Q : NF ))
  PAGE=film.html node render.js video $s $e "$OUT/f$k.mp4" & pids+=($!); done
wait "${pids[@]}"
printf "file 'f0.mp4'\nfile 'f1.mp4'\nfile 'f2.mp4'\nfile 'f3.mp4'\n" > "$OUT/concat.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/concat.txt" -c copy "$OUT/video.mp4"
# 5) mux + loudness normalise (-14 LUFS)
ffmpeg -v error -y -i "$OUT/video.mp4" -i "$OUT/mix.wav" -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -c:a aac -b:a 192k -shortest -movflags +faststart dollar_origins.mp4
echo "done -> dollar_origins.mp4"
