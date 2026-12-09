#!/usr/bin/env bash
# Rebuilds "The Dollar's Secret Origin" (1080x1920, 30fps, ~71s).
# Needs: node + playwright (chromium), ffmpeg, python3 with numpy/scipy, festival + festvox-us-slt-hts (only to regenerate the voice).
set -euo pipefail
cd "$(dirname "$0")"
OUT=${OUT:-build}; mkdir -p "$OUT"
FRAMES=2130   # ceil(END * 30)
# 1) sound-cue table + subtitle chunks straight from the animation timeline
node render.js cues cues.json
# 2) score + SFX + voiceover mix
python3 audio.py cues.json vo "$OUT/mix.wav"
# 3) render frames in 4 parallel segments
Q=533; pids=()
for k in 0 1 2 3; do s=$((k*Q)); e=$(( (k+1)*Q < FRAMES ? (k+1)*Q : FRAMES ))
  node render.js video $s $e "$OUT/seg$k.mp4" & pids+=($!); done
wait "${pids[@]}"
printf "file 'seg0.mp4'\nfile 'seg1.mp4'\nfile 'seg2.mp4'\nfile 'seg3.mp4'\n" > "$OUT/concat.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/concat.txt" -c copy "$OUT/video_silent.mp4"
# 4) mux + loudness normalise (-14 LUFS)
ffmpeg -v error -y -i "$OUT/video_silent.mp4" -i "$OUT/mix.wav" -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -c:a aac -b:a 192k -shortest -movflags +faststart dollar_origins.mp4
echo "done -> dollar_origins.mp4"
