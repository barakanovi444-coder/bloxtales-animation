# Cinematic Story (new project)

A standalone cinematic animated short, vertical **9:16** (1080×1920).
Completely separate from the original BloxTales animation in the repo root —
it shares no code, story, characters, scenes or assets with it.

## Status
Project scaffold only. Story and visual references are pending.

## Structure
```
cinematic-story/
├── index.html            Player: 9:16 letterboxed canvas, play/pause/scrub
├── src/
│   ├── config.js         Resolution, FPS, palette, global settings
│   ├── main.js           Boot: wires renderer, timeline, camera, audio
│   ├── engine/
│   │   ├── timeline.js   Shot/scene sequencing on a master clock
│   │   ├── camera.js     Cinematic camera (dolly, pan, zoom, shake, rack focus)
│   │   ├── easing.js     Easing curves for smooth motion
│   │   └── renderer.js   Canvas setup, layers, post effects (grain, vignette)
│   ├── characters/       Character rigs: body parts, faces, expressions
│   ├── scenes/           One file per scene (backgrounds, lighting, action)
│   └── audio/            Music, ambience and SFX cues (Web Audio)
├── story/                Script, shot list, storyboard notes
├── references/           Visual references (characters, environments, mood)
├── assets/               Audio and image assets
├── tools/
│   └── render.mjs        Frame-accurate export to MP4 (Playwright + ffmpeg)
└── output/               Rendered videos (git-ignored)
```

## Run
Serve the folder and open `index.html`:
```
cd cinematic-story && python3 -m http.server 8080
```
Controls: Space = play/pause, ←/→ = seek 1s, R = restart.

## Export
```
node tools/render.mjs            # -> output/cinematic-story.mp4
```
