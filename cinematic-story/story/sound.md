# Sound design & music — The Last Signal

## Core idea: silence is the antagonist
A city with no internet should sound *wrong*. There's no traffic hum, no notifications, no music from windows. The mix is built around **absence**, so every small sound (a buzz, a footstep, a breath) lands hard. The film moves from **silence to signal to silence to human voices**.

## Signature sounds
| Sound | Description | Use |
|---|---|---|
| **The Buzz** | A close, dry haptic vibration, slightly too loud | Each incoming message (starting with the hook) |
| **The Signal motif** | A 3-note rising chime (e.g. E–B–F♯) through a soft analog-synth pluck with long reverb | Under each message; it detunes and breaks up as the Signal weakens; plays one last time, whole and clean, on "CONNECTION RESTORED" |
| **Typing ticks** | Soft clicks timed to each letter as it appears | The text's rhythm becomes its voice |
| **Glitch** | Bit-crushed static stutters | Shots 4–5 and 11, when the signal struggles |
| **Room tone of nothing** | A very low, filtered wind bed with distant indistinct murmuring | Under all the city shots |

## Cue sheet
| Shots | Time | Sound design | Music |
|---|---|---|---|
| 1 | 0:00–0:04 | Dead silence, then **BUZZ**; typing ticks; the Signal motif (first time) | None |
| 2–3 | 0:04–0:13 | Wind drone swells; a crowd that should be noisy is eerily quiet; a single cough; a distant dog | Low sub-bass drone enters (an "unease" pad) |
| 4–5 | 0:13–0:19 | Buzz, typing, glitch burst; **title hit**: a deep boom plus a reversed-static riser | A sharp pad swell into the hit, then cut |
| 6–7 | 0:19–0:30 | Footsteps with long street reverb; paper scraping; an electric streetlight buzz-flicker; TV static crackle | Sparse felt piano, single notes with lots of space, minor key |
| 8 | 0:30–0:36 | Muffled by the glass: cutlery not moving, a clock ticking, the child's taps on a dead screen | Piano continues; soft low strings come in under it (the sorrow theme) |
| 9–10 | 0:36–0:46 | Wind rising, rusted metal creaks, footsteps on metal stairs, a beacon hum pulsing at 1.2 s | Building pulse: a heartbeat-like synth bass synced to the beacon |
| 11–12 | 0:46–0:57 | Rapid buzzes; the glitching Signal motif; Eli's breathing; the wind peaks | Strings swell with tension and peak on "LOOK UP" |
| 13 | 0:57–1:02 | The wind drops away; just a quiet sniff from Mara | Strings resolve to one sustained note |
| 14 | 1:02–1:07 | Heartbeat fades up, slowing down; the motif plays one weak note | **Music cuts out completely** |
| 15 | 1:07–1:10 | Power-off click; **total silence** for about 1 s (true digital silence) | None |
| 16 | 1:10–1:20 | The world returns gently: soft wind, fabric rustle as he sits, both their voices close and intimate, her small laugh | **Main theme**: warm felt piano in a major key, gentle and hopeful |
| 17 | 1:20–1:26 | Distant voices rise across the city, doors opening, first birds | Theme blooms with strings and soft pads, cinematic but restrained |
| 18 | 1:26–1:30 | The Signal motif plays once, **whole, clean and in tune**, on "CONNECTION RESTORED" | Final piano chord rings out; under the black, laughter and birdsong carry on |

## Music style references (direction, not copies)
Minimal, emotional cinematic ambient: felt/prepared piano, analog synth pads, a small string section. Restraint over bombast, so the emotional peak lands through silence (shot 15) and not volume.

## Production approach
1. **Synthesized in the browser (default).** The drones, motif, buzz, glitches, heartbeat, wind and simple piano/pad music can all be generated with Web Audio and rendered to a WAV mixed into the final MP4. Everything stays original and royalty-free.
2. **Upgrade path.** Drop licensed or royalty-free music and foley recordings into `assets/audio/` and they replace the synthesized versions cue by cue.
3. **Dialogue** (shot 16, 4 short lines). It needs a decision; see the open questions in the approval message.
