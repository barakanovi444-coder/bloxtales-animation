# Research: @ricksclips3000 — latest 30 Shorts (2D characters in a 3D world)

Video list: `list.txt` (30 most recent Shorts, newest first; all 30 are in the target style).

## 1. What access works from the cloud session

| Source | Result |
|---|---|
| Channel Shorts listing (titles, IDs) | Works |
| Video page / player (`youtube.com/watch`, `/youtubei/v1/player`) | Blocked: YouTube answers with its "unusual traffic" page for this datacenter IP |
| Video streams (playback / download) | Not reachable (depends on the player response above) |
| Transcripts / captions | Not reachable (also served by the player API); not retried, to avoid working around the block |
| oEmbed (`youtube.com/oembed`) | Works: title + author only |
| Image CDN `i.ytimg.com` | Works: custom thumbnail + 3 auto-generated frames per video (~25 / 50 / 75 % of runtime) |
| YouTube Data API v3 (`googleapis.com`) | Reachable, but needs an API key (403 without one) |

The block comes from YouTube itself, not from this environment's network rules.
I did not try to get around it (other player clients, headless browser, proxies).

So far: about 3 real frames per video (90 stills), and no motion, audio or edit timing.

## 2. Authorized ways to actually watch the videos

1. **Your own browser through Remote Control (recommended).** Open the Claude desktop app and turn on
   Remote Control for a folder (Settings → Claude Code → Remote Control). Then connect this session to your computer.
   With the desktop app's built-in browser or Claude in Chrome, I can open each Short as a normal viewer
   from your own connection and take screenshots during playback. No downloading by you.
   Limitation: screenshots give a few frames per second at best, not 30 fps.
   That's enough for camera moves, cuts, effects and lighting, but not for frame-exact timing.
   True 30 fps frame-by-frame analysis only works on a video file.
2. **YouTube Data API v3 key** (free, from Google Cloud Console). You enter it in the secure credential form.
   It gives exact duration, publish date, description, tags and view/like counts for all 30.
   It does *not* give transcripts: `captions.download` works only for the channel owner.
3. **Ask the channel owner** for source files or permission. This is the only route to project files
   and to transcripts you can rely on.

## 3. Style findings from the 90 stills available

**Characters (flat 2D)**
- One consistent rig: big round white head, thick black outline, dot eyes plus strong eyebrows for expression,
  sack/bean-shaped body in flat colour, very thin black stick arms and legs.
- Identity comes from a prop or outfit: hats (police, samurai, cowboy, top hat), moustaches, vests, helmets.
- Flat fills with little or no shading. The scene's colour grade is applied over them: they tint blue
  at night (#16, #3) and warm in lamplight (#17, #27).
- They stand in the 3D world like billboards and cast soft contact shadows on the 3D floor
  (visible in #1, #10, #14, #15, #23).
- Crowds are many copies of the same cut-out (#7, #18).

**Backgrounds (3D)**
- Stylized real-time 3D (game-engine look): slightly low-poly props, PBR materials, saturated palette.
- Each video has a strong lighting mood: golden hour (#1, #13, #18), blue hour or night with practical lights
  (#3, #14, #22, #25), neon/casino (#28), clean daylight (#5, #7, #9, #29).
- Volumetric light shafts (#12, #20), bloom on bright sources, depth-of-field blur behind close-ups
  (#26, #28, #16 frame 3), water and sky effects (#12, #16).
- Clear subject/background contrast: the white heads are always the brightest point of the frame.

**Shot types seen (camera)**
- Medium two-shots or three-shots at eye level with slightly wide lenses (most thumbnails).
- Low-angle hero shots (#4, #9, #23), top-down shots (#14 ladder, #16 pool), POV / over-shoulder from inside
  cars (#0, #8), Dutch-angle falls (#29), extreme close-ups on faces (#17, #26, #28).
- Wide establishing shots with tiny characters (#7 army, #18 garden, #11 frame 3).
- Camera movement itself can't be checked from stills.

**Effects**
- Explosions and fire (#4), energy/spark bursts (#15), flying debris and splinters (#23, #9 cart),
  light beams (#12). Effects look 3D or particle-based, mixed with 2D cartoon accents (sweat drops,
  red angry eyes on #5).

**Captions and text**
- Captions burned in one word at a time: white bold sans-serif with a black outline, centred at about 70 % of
  the frame height.
- In-world signs carry the story beats ("PARDONS", "YEARS AT WAR 100", "WINNERS 400,000", "FINDERS KEEPERS").

**Format and content**
- Vertical 1080×1920. Explainer topics ("Why… / How… / The… that…"), history and science trivia,
  with narration over the scenes. The narrator's voice and editing pace still need checking with audio or playback.

## 4. Still open (needs playback)
- Camera movement (push-ins, pans, shake), cut rhythm and transitions, how the characters are animated
  (boil, squash/stretch, puppet-style limb rotation), lip-sync, audio and music, exact durations.
