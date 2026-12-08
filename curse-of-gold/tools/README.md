# MP4 export

Run from any directory (needs Playwright + ffmpeg):

1. Video, in 4 parallel chunks of 24 fps frames (846 s = 20304 frames):
   `node vid.js 0 5076 seg0.mp4` … `node vid.js 15228 20304 seg3.mp4`
2. Audio (music, sfx, recorded voice-over): `node aud.js` → `film.wav`
3. Subtitles: `node srt.js` → `film.srt`
4. Mux:
   ```
   ffmpeg -i film.wav -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k film.m4a
   ffmpeg -f concat -safe 0 -i list.txt -i film.m4a -i film.srt -map 0:v -map 1:a -map 2:s \
     -c copy -c:s mov_text -movflags +faststart The_Curse_of_Gold_Part_1.mp4
   ```
