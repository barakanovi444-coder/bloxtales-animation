# Narration script: "How I Made $879,000 From My Bedroom"

Total runtime **1:26** · 29 lines · first-person dramatization of the Navinder Singh Sarao story.
Captions in the video are already timed to these lines (`captions.srt` has the same timings).

## Voice direction
- **Who:** man in his late 20s to 30s, West London accent (natural British, not posh). First person, telling his own story looking back.
- **Tone:** cinematic documentary narration, close-mic, low and calm. Confident in scenes 1–4, crisp and clear for the explainer (scene 5), tense in scene 6, tired and reflective in scene 7.
- **Pace:** about 2.5–3 words per second. Every line must fit inside its **max length**; shorter is fine.
- **Never** sound like he's bragging about the crime. Lines 16 and 29 are the serious ones.
- **Pronunciation:** *Hounslow* = **HOWNZ-loh** · *E-mini* isn't spoken · *2010* = "twenty-ten" · *2015* = "twenty-fifteen".

## How to generate and add the voice
1. Generate **one audio file per line** using the *Say* text (copy from `voice-lines.txt` or `voice-lines.csv`). Name them `01.mp3` … `29.mp3` (wav/m4a also work).
   ElevenLabs tip: use the same voice and settings for every line; stability ~45%, style ~20%.
2. Put the files in one folder and run:
   ```bash
   node tools/add-voiceover.js renders/flash-crash-full.mp4 <folder-with-clips> renders/flash-crash-final.mp4
   ```
   Each clip is placed at its exact start time, the music ducks under the voice, and any clip that runs over its slot is reported.

## Scene 1: The Hook

| # | Starts | Max length | Say (voice text) | Direction |
|---|---|---|---|---|
| 01 | 0:00.35 | 5.2 s | **How did I make eight hundred and seventy-nine thousand dollars… from my bedroom?**<br>*Caption:* How did I make $879,000… from my bedroom? | Hook. Quiet, intimate, almost a confession. Slow down and lean on "from my bedroom". |

## Scene 2: The Ordinary Life

| # | Starts | Max length | Say (voice text) | Direction |
|---|---|---|---|---|
| 02 | 0:06.15 | 2.5 s | **In twenty-ten, I wasn't on Wall Street.**<br>*Caption:* In 2010, I wasn't on Wall Street. | Matter-of-fact, a slight smile. Stress "wasn't". |
| 03 | 0:09.00 | 3.0 s | **I was trading from my parents' home in London.** | Understated, ordinary. Let "London" land. |

## Scene 3: The Market Moves

| # | Starts | Max length | Say (voice text) | Direction |
|---|---|---|---|---|
| 04 | 0:15.30 | 3.2 s | **That day, the American stock market suddenly began to plunge.** | Tension rises. Short pause after "That day". Drop the voice on "plunge". |
| 05 | 0:19.50 | 2.4 s | **And while the world watched in confusion,** | Wide, almost awed. Keep it rising, unfinished. |
| 06 | 0:22.15 | 2.5 s | **I was right in the middle of it.** | Low and close to the mic. A hint of pride you're not supposed to like. |

## Scene 4: The Secret Program

| # | Starts | Max length | Say (voice text) | Direction |
|---|---|---|---|---|
| 07 | 0:25.50 | 3.1 s | **My secret? A trading program I'd had specially modified.** | Conspiratorial. Beat after "My secret?". |
| 08 | 0:28.90 | 2.7 s | **It flooded the market with huge sell orders…** | Build. Weight on "huge". |
| 09 | 0:31.75 | 1.9 s | **orders I never meant to keep.**<br>*Caption:* Orders I never meant to keep. | Flat, quiet, a little cold. This is the turn. |

## Scene 5: How Spoofing Works

| # | Starts | Max length | Say (voice text) | Direction |
|---|---|---|---|---|
| 10 | 0:35.30 | 2.0 s | **First, giant sell orders. Fake ones.** | Explainer mode: crisp, clear. Small pause before "Fake ones". |
| 11 | 0:37.55 | 1.9 s | **Other traders saw them… and panicked.** | Quick. Hit "panicked". |
| 12 | 0:39.50 | 1.3 s | **The price dropped…** | Falling intonation, leave it hanging. |
| 13 | 0:40.90 | 1.6 s | **and I bought cheap.** | Calm and precise. |
| 14 | 0:42.75 | 1.6 s | **Then I cancelled the fakes.** | Clean, almost casual. |
| 15 | 0:44.50 | 1.8 s | **Price bounced back. I sold. Profit.** | Three short beats. Tiny pause between each. |
| 16 | 0:46.45 | 2.3 s | **This is spoofing. Illegal market manipulation.**<br>*Caption:* This is spoofing: illegal market manipulation. | Tone drops. Serious, no swagger. Every word clear. |

## Scene 6: The Investigation

| # | Starts | Max length | Say (voice text) | Direction |
|---|---|---|---|---|
| 17 | 0:49.35 | 3.0 s | **For years, it worked. And the money kept coming.** | Relaxed, a little hollow. Time passing. |
| 18 | 0:52.55 | 2.9 s | **But in America, investigators were digging through the records.** | Shift to suspense. Slightly lower and slower. |
| 19 | 0:55.65 | 2.4 s | **Years of data. All pointing to one place…** | Tighten. Build towards the next word. |
| 20 | 0:58.15 | 1.1 s | **Hounslow.** | Single word, dead stop. Pronounced HOWNZ-loh (rhymes with "towns"). |
| 21 | 0:59.50 | 3.0 s | **April twenty-first, twenty-fifteen. Police at my door.**<br>*Caption:* April 21st, 2015. Police at my door. | Hushed, heart racing. Pause after the date. |
| 22 | 1:02.70 | 1.4 s | **And everything changed.** | Quiet, final. Let it breathe. |

## Scene 7: The Consequences

| # | Starts | Max length | Say (voice text) | Direction |
|---|---|---|---|---|
| 23 | 1:05.25 | 2.8 s | **Bail: over five million pounds. I couldn't pay.** | Reflective, tired. Beat after "Bail". |
| 24 | 1:08.40 | 2.9 s | **Four months in prison. A long fight against extradition.** | Heavy, slow. |
| 25 | 1:11.60 | 2.7 s | **I lost. In Chicago, I pleaded guilty.** | "I lost." short and flat. Then plain honesty. |
| 26 | 1:14.55 | 2.9 s | **No more prison. Just one year of home confinement.** | A small exhale of relief, not celebration. |
| 27 | 1:17.60 | 2.6 s | **Banned from trading for life. Millions forfeited.** | Plain statement of cost. Firm. |
| 28 | 1:20.35 | 2.9 s | **It started in this bedroom. And it ended here.** | Quietest line of the film. Bookend to the opening. |
| 29 | 1:23.60 | 1.8 s | **Spoofing is illegal. Don't try it.** | Out of character: direct to camera, clear and sincere. |

## Full read-through

How did I make eight hundred and seventy-nine thousand dollars… from my bedroom?
In twenty-ten, I wasn't on Wall Street.
I was trading from my parents' home in London.
That day, the American stock market suddenly began to plunge.
And while the world watched in confusion,
I was right in the middle of it.
My secret? A trading program I'd had specially modified.
It flooded the market with huge sell orders…
orders I never meant to keep.
First, giant sell orders. Fake ones.
Other traders saw them… and panicked.
The price dropped…
and I bought cheap.
Then I cancelled the fakes.
Price bounced back. I sold. Profit.
This is spoofing. Illegal market manipulation.
For years, it worked. And the money kept coming.
But in America, investigators were digging through the records.
Years of data. All pointing to one place…
Hounslow.
April twenty-first, twenty-fifteen. Police at my door.
And everything changed.
Bail: over five million pounds. I couldn't pay.
Four months in prison. A long fight against extradition.
I lost. In Chicago, I pleaded guilty.
No more prison. Just one year of home confinement.
Banned from trading for life. Millions forfeited.
It started in this bedroom. And it ended here.
Spoofing is illegal. Don't try it.
