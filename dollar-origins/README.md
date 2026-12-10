# The Dollar's Secret Origin — 2D animated mini-documentary

**Output:** `dollar_origins.mp4`: ONE continuous film, 1080×1920 (9:16), 30 fps, **78.2 s**, in **5 scenes of 15–20 s each**. H.264 + AAC, −14 LUFS.
English captions are burned in (word-by-word highlight); `dollar_origins.srt` has them as a separate file. Everything is generated procedurally: no stock footage, images or audio samples.

## Scenes
| # | Scene | Film time | Length | Narration | Beginning → middle → ending |
|---|---|---|---|---|---|
| 1 | **The Hook** | 0.00–15.85 s | 15.9 s | “What if I told you America’s most powerful currency wasn’t actually born in America?” / “…its famous symbol, $, might be older than the United States itself?” / “To find out, we have to go back in time… way back.” | A gold $ crashes onto a night skyline and bills explode; a birth certificate has “U.S.A.” struck out and the $ cracks. A quill inks the $, which pins itself before the 1776 flag: “OLDER?!”. **Ending:** a time tunnel and backwards clock, with the years racing down from 2026. |
| 2 | **The European Origin** | 15.85–31.25 s | 15.4 s | “The story begins over 500 years ago, in a small European town. Back then, people used a silver coin called the Thaler. Its name eventually became the word ‘dollar.’” / “But that’s not the biggest surprise.” | The tunnel lands on 1519 and bursts into an old map; a flight to Bohemia. The mining town (miners, ore, a blacksmith, a merchant), then the mint pour and the hammer on “Thaler”. The hero coin spins and THALER flips to DOLLAR. **Ending:** the coin morphs into the $; a moonlit galleon sails behind it; an iris closes. |
| 3 | **Silver Across the Ocean** | 31.25–47.98 s | 16.7 s | “When America was still a collection of colonies…” / “They were using Spanish silver coins, many minted in Mexico.” / “And in 1792…” | An iris opens on a colonial market; the US-dollar thought bubble is crossed out; a Spanish coin is pulled out instead. A galleon under a peso sun, then the Mexico City mint. **Ending:** “1792” over Philadelphia and the blueprint where the Spanish coin becomes the 1792 dollar. |
| 4 | **The Mystery Symbol** | 47.98–63.12 s | 15.1 s | “But wait…” / “What about the mysterious dollar symbol?” / the peso theory / “…may have Spanish roots.” | A record scratch freezes Scene 3's last frame. The $ turns in fog among orbiting question marks. On a ledger, “Ps” merges into $. **Ending:** a printing press counts up to billions, then the $ grows roots down to a buried Spanish peso. |
| 5 | **The Twist** | 63.12–78.22 s | 15.1 s | “So here’s the twist…” / “…began in Europe, passed through Spain, and was shaped by Mexico.” / “…far more international than you ever imagined.” | A twist vortex. A treasure-map journey from Europe to Spain, across the Atlantic by galleon, to Mexico and on to the USA. **Ending:** shards from three places fuse into the gold $ above a spinning globe; title card “THE DOLLAR – A WORLD STORY”. |

Every scene hands straight on to the next one. The time tunnel runs unbroken across the 1→2 cut. Scene 2 closes on an iris and Scene 3 opens on one. Scene 4 opens on a freeze-frame of Scene 3's last frame. Scene 4 zooms into the Scene 5 vortex. The score is one continuous track that changes mood per scene: it drives the hook, turns mysterious for the symbol, stops dead on “But wait…”, and lifts into D major for the finale.

## Files
| File | What it does |
|---|---|
| `make_film_timeline.py` | Lays all 16 narration clips on the film clock and **asserts every scene is 15–20 s** → `film_timeline.json/.js` |
| `film.html`, `film.js` | The film: sequences the shots of all 5 scenes, the transitions between them, the captions and the sound-cue list |
| `engine.js` | Cartoon renderer: thick-outline shapes, posable characters, coins (Thaler with its lion reverse, Spanish 8 reales, 1792 dollar), bills, flags, map data |
| `scenes.js` | Shots for scenes 1, 3, 4 and 5, timed from the narration word timings |
| `scene2.js` | Shots for Scene 2 (time-tunnel landing, map, mining town, mint, hero coin, coin→$ morph) |
| `film_audio.py` | The film's score + mix; its effects library lives in `audio.py` / `audio2.py` (generators only) |
| `render.js` | Headless Chromium renderer that pipes frames to ffmpeg |
| `vo/` | Narration clips (offline Festival HTS voice); `timeline.json` holds their lengths and display text |
| `build.sh` | Full rebuild |
