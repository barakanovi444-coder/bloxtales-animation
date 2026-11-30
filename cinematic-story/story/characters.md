# Characters — cartoon designs
See `../design/character-sheet.png` (rendered from `src/characters/`).

**Construction (all characters):** a big rounded head (about 1/3 of body height), a simple tapered torso, tube limbs with round mitten hands, and rounded shoes. Every shape has a 7 px ink outline (`#1E2235`), a flat fill and at most one flat shadow tone. Faces are built from separate parts (eyes, eyelids, brows, mouth) so expressions and lip-sync are just parameter changes.

## ELI (21), the protagonist
- **Look:** warm brown skin, a messy black hair clump, thick brows with a **scar gap in the left brow**, big round eyes.
- **Outfit:** olive bomber jacket over a charcoal hoodie, white earbuds hanging around his neck (a habit), dark jeans, white sneakers.
- **Prop:** an old chunky phone with a cracked corner that glows amber when the Signal speaks.
- **Body language:** hunched over his laptop at the start; upright and turned towards Mara at the end.

## MARA (22), the desk neighbour
- **Look:** fair skin with freckles, an auburn bob with a swept fringe, **round glasses** (one chipped lens), a small silver earring.
- **Outfit:** a **mustard-yellow rain jacket**, her colour signature, readable even in the night scenes. Dark leggings, black boots.
- **Body language:** curled up and hugging her knees on the rooftop; leaning in and laughing at dawn.

## THE SIGNAL (the internet's voice)
It has no body. It appears as an **amber message card** labelled "● UNKNOWN SENDER", with monospace text that types out with a block cursor. Its mood shows in the typing: fast and clean, then glitchy and shaky, then calm. The final card is **white** instead of amber.

## THE DISCONNECTED (extras)
The same rig with muted, desaturated outfits and neutral or numb faces, each holding a dead device. At dawn the same extras are re-coloured warm, with smiles and speech bubbles.

## Expression set
| Key | Used in |
|---|---|
| numb | office, Day 3 |
| surprised | the phone buzzes; "LOOK UP" |
| curious | following the light |
| sad | the café, split screen |
| teary | the rooftop messages |
| hesitant | "TURN ME OFF" |
| startled (Mara) | Eli sits down |
| warm / laugh | the conversation, dawn |

**Mouth shapes for speech:** M (closed), A, E, O, smile, plus the open laugh. The rig is built for automatic lip-flap cycling while a bubble is "speaking".

**Idle animation (always on):** breathing bob (about 3 s cycle), blinks every 2–5 s (two-frame close and open), small head tilts, and pupils that shift their look direction.
