# Visual style guide — 2D cartoon explainer

## Look
- **Flat colour fills**, with one flat shadow tone at most (no gradients on characters or props).
- **Thick ink outlines**: 7 px at 1080 px width, colour `#1E2235`, round joins.
- **Clean geometric shapes**: rounded rectangles, circles, simple silhouettes.
- **Backgrounds:** minimal but detailed. A few strong shapes (window, skyline, desk), small props for life (mug, plant, lamp) and flat colour bands for skies.
- **Lighting:** done with flat techniques only. A multiply colour wash sets the time of day, a soft screen glow is used for the phone and sun, and there are no realistic shadows.

## Colour script
| Section | Palette | Feel |
|---|---|---|
| Office, Days 1–3 | cool greys and blues `#B7C3D6` `#8E99AF` | sterile, stuck |
| City at sunset | muted lavender and peach | quiet, lonely |
| Rooftop, night | deep navy `#17203B`–`#2C3C66` with amber phone `#FFB347` and mustard Mara | intimate, tense |
| Dawn | sky blue to peach `#9CC9E6` `#F7D9AE` `#F29C84`, warm windows `#FFE08A` | hope, warmth |

## Typography and graphics
- **Captions:** Inter Black in rounded pills with an ink outline and a hard 8 px drop shadow. Yellow `#FFD25A` or white. Max about 6 words per caption.
- **Signal messages:** JetBrains Mono ExtraBold on the amber card with a blinking cursor, typed at about 18 characters per second.
- **Speech bubbles:** white (Eli) and pale yellow (Mara), with short tails.
- **Infographic elements:** Wi-Fi icons (with a red slash when broken), signal bars, counters, dotted pointer labels, a calendar flip, network lines between people icons.
- **Safe zones:** keep text out of the bottom 18% and the right 12% (where social app UI sits).

## Motion rules
- **Easing everywhere:** ease-in-out for camera moves; ease-out-back (a slight overshoot) for graphics popping in.
- **Pop-ins:** scale 0 → 1.1 → 1 over about 10 frames. Pop-outs are a quick 6-frame shrink.
- **Camera:** gentle push-ins and pull-outs, pans, sideways parallax (3–4 layers), whip-pan transitions, and split-screen slides. No shaky handheld, except a light shake on the "BZZT".
- **Characters:** idle breathing, blinks, head tilts, look-direction changes, hand gestures on key words, and lip-flap while speaking. Each key pose gets anticipation and settle frames.
- **Transitions:** smash cut, whip pan, iris or circle wipe, sunrise wipe, glitch cut (for the Signal).
- **Frame rate:** 30 fps, rendered at 1080×1920.
