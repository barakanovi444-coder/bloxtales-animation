# Santa Claus: A World Story — 2D animated mini-documentary in two parts

**Output:** two vertical videos, 1080×1920 (9:16), 30 fps, H.264 + AAC, −14 LUFS. Each has 4 scenes of 15–20 s, with burned-in word-by-word English captions and a matching `.srt` file. Everything is generated procedurally, in the same cartoon style and with the same narrator voice as the dollar documentary (`../dollar-origins`).

| Video | Length | Scenes | Shape |
|---|---|---|---|
| `santa_part1.mp4` — *Santa Was a Real Person* | **65.3 s** | 1 The Hook (15.6) · 2 The Bishop of Myra (17.2) · 3 Sinterklaas (15.6) · 4 Across the Ocean (17.0) | **Hook:** “What if I told you Santa Claus was a real person?”, North Pole crossed out, Myra in Turkey → **rising:** Bishop Nicholas, secret gifts, the gold in the stockings, Saint Nicholas, Sinterklaas and the shoes, the voyage to New York, “Sinterklaas” said fast becomes “Santa Claus” → **ending:** “So who gave him the red suit?” + TO BE CONTINUED / PART 2 card |
| `santa_part2.mp4` — *Who Invented Santa's Red Suit?* | **62.9 s** | 5 The Poem (15.6) · 6 The Cartoonist (15.6) · 7 The Red Suit (15.7) · 8 The Twist (16.0) | **Hook:** “Who really gave Santa his famous look?” → **rising:** the 1823 poem (sleigh, 8 reindeer, chimney), Thomas Nast (beard, belly, North Pole workshop, naughty-or-nice list), the soda-ad myth, “But wait…” red Santas long before 1931 → **ending:** the twist, Turkey → Netherlands → New York → American artists, “SANTA CLAUS – A WORLD STORY” |

## Files
| File | What it does |
|---|---|
| `script.json` | The narration of both parts, scene by scene |
| `vo/` | Narration clips (offline Festival HTS voice, the same as the dollar film) |
| `make_timeline.py` | Lays the narration on each part's clock, **asserts every scene is 15–20 s and every part 60–70 s** → `timeline.json/.js` |
| `engine.js` | The shared cartoon engine (copied from the dollar film) |
| `common.js` | Santa, Bishop Nicholas / Sinterklaas, horse, props, night skies, map, compositing, transitions, captions |
| `part1.js`, `part2.js` (+ `part1.html`, `part2.html`) | The shots of each part, timed from the narration word timings, and their sound cues |
| `santa_audio.py` | Original Christmas score (celesta, pizzicato, sleigh bells, pads; stops dead on “But wait…”), SFX from the dollar film's library, narration ducking |
| `render.js`, `build.sh`, `make_srt.py` | Headless renderer, full rebuild, subtitles |
