# The Last Signal

A 2D cartoon explainer-style animated short, vertical **9:16** (1080×1920, 30 fps).
It's a standalone project, separate from the original BloxTales animation in the repo root.

## Status
| Shots | Section | State |
|---|---|---|
| 1–5 (0:00–0:18) | Hook: the internet is gone, Day 3, the drawer, "You can.", title | ✅ animated with sound |
| 6–18 | Journey, rooftop, connection | ⏳ next |

Latest preview: `previews/the-last-signal_shots01-05.mp4`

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
│   ├── scenes/             office.js set · props.js · shot01–05.js · index.js (shot order)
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
