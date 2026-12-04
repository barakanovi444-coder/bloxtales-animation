# The Man Who Sold the Eiffel Tower Twice — Scene 1: The Hook

A 25-second cinematic documentary opening (16:9, 1280×720), built with canvas and Web Audio.

| Time | Shot | Narration |
|---|---|---|
| 0 – 6 s | Aerial Paris at night; slow dolly toward the lit tower over the Seine | "Could an ordinary man really sell the Eiffel Tower… not once, but TWICE?" |
| 6 – 13.5 s | Close-up; the camera tilts up the lattice to the beacon at the top; music builds | "It sounds impossible. But in the 1920s, one man pulled off one of the most unbelievable scams in history." |
| 13.5 – 16.5 s | Back-lit silhouette in a 1920s suit and fedora; face hidden; cigarette ember | "His name was Victor Lustig." |
| 16.5 – 20.5 s | Magnesium-flash transition to an old sepia photograph (grain, scratches, gate weave) | "And this is the incredible true story of the man who sold it." |
| 20.5 s | Hard cut to black (the sound cuts too) | |
| 21 – 25 s | Title: **THE MAN WHO SOLD THE EIFFEL TOWER TWICE** | |

## Watch it
- `renders/scene1.mp4`: a pre-rendered video with music, sound effects and burned-in subtitles.
- `scene1.html`: open it in a browser and tap once. It plays live with the score, and the browser's
  text-to-speech voice reads the narration.

URL options: `?t=14` (freeze a frame), `?start=13`, `?clean=1` (no UI), `?subs=0`, `?voice=0`.

## Re-render the video
```
node export.js            # writes renders/scene1.mp4 (needs Playwright + ffmpeg)
```
The browser's text-to-speech can't be captured, so the MP4 has no voice. Add a recorded or AI
voice-over track in your editor; the narration timings are in the table above.
