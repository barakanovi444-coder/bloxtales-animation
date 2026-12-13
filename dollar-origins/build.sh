#!/usr/bin/env bash
# Builds the documentary as TWO videos of 4 scenes each (9:16, 1080x1920, 30 fps, ~70 s each, max 1:30),
# cut from one continuous 8-scene film (~137 s) whose scenes are 15-20 s each.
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
# 6) the two parts: Part 1 = Scenes 1-4 + cliffhanger, Part 2 = cold-open hook + Scenes 5-8
ffmpeg -v error -y -i dollar_origins.mp4 -vn -ac 2 -ar 48000 -c:a pcm_s16le "$OUT/film.wav"
for p in 1 2; do
  PAGE=part$p.html node render.js cues "$OUT/part$p.json"
  NF=$(python3 -c "import math,json;print(math.ceil(json.load(open('$OUT/part$p.json'))['end']*30-1e-6))"); Q=$(( (NF + 3) / 4 )); pids=()
  for k in 0 1 2 3; do s=$((k*Q)); e=$(( (k+1)*Q < NF ? (k+1)*Q : NF ))
    PAGE=part$p.html node render.js video $s $e "$OUT/p${p}_$k.mp4" & pids+=($!); done
  wait "${pids[@]}"
  printf "file 'p${p}_0.mp4'\nfile 'p${p}_1.mp4'\nfile 'p${p}_2.mp4'\nfile 'p${p}_3.mp4'\n" > "$OUT/concat$p.txt"
  ffmpeg -v error -y -f concat -safe 0 -i "$OUT/concat$p.txt" -c copy "$OUT/part$p.mp4"
done
python3 parts_audio.py "$OUT/film.wav" "$OUT/part1.json" "$OUT/part2.json" "$OUT/a1.wav" "$OUT/a2.wav"
for p in 1 2; do
  I=$(ffmpeg -i "$OUT/a$p.wav" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
  ffmpeg -v error -y -i "$OUT/part$p.mp4" -i "$OUT/a$p.wav" -map 0:v -map 1:a -c:v copy -af "volume=$(python3 -c "print(-14-($I))")dB,apad" \
    -c:a aac -b:a 192k -shortest -movflags +faststart dollar_origins_part$p.mp4
done
python3 parts_srt.py "$OUT/part1.json" "$OUT/part2.json"
echo "done -> dollar_origins_part1.mp4, dollar_origins_part2.mp4 (full cut: dollar_origins.mp4)"
