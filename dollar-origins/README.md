# The Dollar's Secret Origin — 2D animated mini-documentary

**Output:** `dollar_origins.mp4` — 1080×1920 (9:16), 30 fps, 71 s, H.264 + AAC, loudness −14 LUFS.
English subtitles are burned in (word-by-word highlight); `dollar_origins.srt` holds the same lines as a separate file.

Everything is generated procedurally: no stock footage, images or audio samples.

| File | What it does |
|---|---|
| `engine.js` | Cartoon renderer: thick-outline shapes, characters with posable limbs, coins (Thaler / Spanish 8 reales / 1792 US dollar), bills, flags, world map data |
| `scenes.js` | 15 scenes synced to the narration word timings, transitions (whip, zoom, flash), captions, sound-cue table |
| `scene.html` | Canvas host page |
| `render.js` | Headless Chromium frame renderer that pipes frames to ffmpeg |
| `audio.py` | Synthesises the score (D-minor suspense → D-major finale) and every sound effect, ducks the music under the voice and mixes everything |
| `vo/` | Narration clips (offline Festival HTS voice), one per line; `timeline.json` gives their start/end times |
| `build.sh` | Full rebuild |

## Storyboard
| Time | Narration | Visual |
|---|---|---|
| 0–5.7 | Born in America? | A giant gold $ crashes onto a night skyline, bills explode, a birth certificate gets its "U.S.A." struck out, and the $ cracks |
| 5.7–12.4 | Symbol older than the U.S.? | A quill inks the $, which pins itself to a timeline before the 1776 flag: "OLDER?!" |
| 12.4–16.8 | 500 years ago, a European town | Time tunnel (2026 → 1519) into Joachimsthal, Bohemia: mine, village, a miner walking |
| 16.8–23.5 | The Thaler → "dollar" | A mint worker strikes the coin; it flies to camera; THALER → DAALDER → DOLLAR |
| 23.5–25.7 | Not the biggest surprise | A treasure chest rattles and creaks open in a spotlight |
| 25.7–31.0 | Colonies had no US dollars | A colonial market; the thought bubble's US bill is crossed out; a silver coin is pulled out instead |
| 31.0–35.0 | Spanish silver, minted in Mexico | A galleon under a peso-coin sun, then the Mexico City mint pouring coins ("Mo" mint mark) |
| 35.0–42.4 | 1792, US dollar modeled on Spanish coin | "1792" slams over the Philadelphia mint; on a blueprint the Spanish coin is traced into the 1792 dollar |
| 42.4–43.3 | But wait… | Record scratch: desaturated freeze-frame with a pause badge |
| 43.3–45.6 | The mysterious symbol | A rotating $ in fog, orbiting question marks |
| 45.6–50.6 | Theory: abbreviation of peso | A ledger: a quill writes "Ps", the S slides over the P, the bowl fades and the result glows as $ |
| 50.6–56.1 | Billions of dollars, Spanish roots | Printing press and a rolling counter, then the $ grows roots down to a buried Spanish peso |
| 56.1–57.5 | The twist | Spinning vortex |
| 57.5–65.1 | Europe → Spain → Mexico | Animated treasure-map journey: Thaler, peso, a galleon across the Atlantic, Mexico mint, U.S.A. |
| 65.1–71.0 | Far more international | Globe with glowing routes; shards from Europe, Spain and Mexico fuse into the gold $; title card |
