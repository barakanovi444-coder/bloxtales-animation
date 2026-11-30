# The Last Signal

A 2D cartoon explainer-style animated short, vertical **9:16** (1080×1920, 30 fps).
It's a standalone project, separate from the original BloxTales animation in the repo root.

## Status — complete ✅
All 18 shots are animated with sound. Running time **1:31.5**.

| Shots | Section |
|---|---|
| 1–5 (0:00–0:18) | Hook: the internet is gone, Day 3, the drawer, "You can.", title |
| 6–9 (0:18–0:41) | Sunset street, café "Conversations: 0", split screen, the network breaks, "Go up." |
| 10–14 (0:41–1:08) | Climb through the building, rooftop messages, "Look up" (Mara), "Turn me off", blackout |
| 15–18 (1:08–1:31.5) | "I know. Desk 14.", dawn, the city starts to talk, "Connection restored.", end card |

Final video: `previews/the-last-signal_final.mp4`

**Transitions:** 5→6 whip-pan (peach flash) · 6→7 dissolve · 7→8 panels slide over · 8→9 zoom into eye → ink → iris ·
9→10 vertical whip up · 10→11 moonlight flash + dissolve · 11→12 / 12→13 cuts · 13→14 cut on the click → black ·
14→15 fade up from black · 15→16 sunrise wipe · 16→17 dissolve into the zoom-out · 17→18 dissolve · end card → fade out.

## Structure
```
cinematic-story/
├── index.html              Player (play/pause, scrub, keys 1–9 jump to shots)
├── src/
│   ├── main.js             Boot: timeline, player, export hooks
│   ├── config.js           Resolution / fps
│   ├── engine/             timeline, easing + animation helpers, camera & FX (glitch, whip, glow…)
│   ├── characters/         rig.js (flat cartoon rig, expressions, mouths) · cast.js (Eli, Mara, extras)
│   ├── graphics/           captions, speech bubbles, Signal message cards, labels, icons
│   ├── scenes/             office.js · street.js · rooftop.js · ledge.js sets · props.js · music.js · shot01–18.js · index.js
│   └── audio/              sfx.js (synthesized SFX + music) · score.js (cue scheduling, WAV render)
├── story/                  Script, characters, style guide, storyboard, sound plan
├── design/                 Character sheet + style frames
├── assets/fonts/           Inter, JetBrains Mono (SIL Open Font License)
├── tools/                  render.mjs (MP4 export) · contact.mjs (frame contact sheet) · still.mjs
├── previews/               Rendered preview videos
└── output/                 Scratch renders (git-ignored)
```

## Preview
```
cd cinematic-story && python3 -m http.server 8080   # open http://localhost:8080
```
Space / click = play/pause · ←/→ = ±1 s · R = restart · 1–9 = jump to shot.

## Export
```
node tools/render.mjs                         # full film + synthesized soundtrack → output/cinematic-story.mp4
node tools/render.mjs --from 8 --to 15 --no-audio
node tools/contact.mjs sheet.png 0.5 2.4 9.3  # frames at given times
```
