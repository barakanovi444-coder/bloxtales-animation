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
# 4) Part 1 audio, loudness-normalised (-14 LUFS)
ffmpeg -v error -y -i "$OUT/mix.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad,atrim=0:71.0" -ac 2 -c:a pcm_s16le "$OUT/a1.wav"
# 5) Scene 2 (European origin), rendered with the same pipeline, appended straight after Part 1's last frame
PAGE=scene2.html node render.js cues cues2.json
python3 audio2.py cues2.json vo "$OUT/mix2.wav"
pids=(); for k in 0 1 2; do PAGE=scene2.html node render.js video $((k*150)) $(((k+1)*150)) "$OUT/s2_$k.mp4" & pids+=($!); done
wait "${pids[@]}"
printf "file 'seg0.mp4'\nfile 'seg1.mp4'\nfile 'seg2.mp4'\nfile 'seg3.mp4'\nfile 's2_0.mp4'\nfile 's2_1.mp4'\nfile 's2_2.mp4'\n" > "$OUT/all.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/all.txt" -c copy "$OUT/video_all.mp4"
ffmpeg -v error -y -i "$OUT/mix2.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad,atrim=0:15.0" -ac 2 -c:a pcm_s16le "$OUT/a2.wav"
ffmpeg -v error -y -i "$OUT/a1.wav" -i "$OUT/a2.wav" -filter_complex "[0][1]concat=n=2:v=0:a=1" -c:a pcm_s16le "$OUT/all.wav"
# 6) one continuous film
ffmpeg -v error -y -i "$OUT/video_all.mp4" -i "$OUT/all.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart dollar_origins.mp4
echo "done -> dollar_origins.mp4 (Part 1 + Scene 2, 86 s)"
