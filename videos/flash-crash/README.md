# How I Made $879,000 From My Bedroom: Scenes 1–6 (0:00–1:05)

Vertical 1080×1920, 30 fps. Open `index.html` to play (tap for sound), or render an MP4:

```bash
node tools/render-video.js renders/flash-crash-scenes-1-6.mp4   # needs Playwright + ffmpeg
```
URL options: `?start=15` start at a time · `?t=12.5` freeze a frame · `?clean` hide UI.

The voiceover isn't recorded. The captions are timed to the lines below, so record or
generate the VO to match these timings, or tell me the real timings and I'll re-sync.

| Time | Shot | Voiceover |
|---|---|---|
| 0.0–1.3 | Exterior: Hounslow street at dusk, push into his blue-lit window | "How did I make eight hundred and seventy-nine thousand dollars… |
| 1.3–6.0 | Behind him in the dark bedroom, slow dolly in. **$879,000** counter, **ONE DAY** | …from my bedroom?" (0.35–5.5) |
| 6.0–8.7 | Wall Street, tilt down; label struck through, "NOT HERE" | "Back in 2010, I wasn't working on Wall Street." (6.2–8.6) |
| 8.7–12.2 | Whip to the whole bedroom: LONDON · 2010, call-outs | "I was trading from my parents' home in London." (9.0–12.0) |
| 12.2–15.0 | Reverse angle: his face in the screen glow, eyes scanning | (typing, pulse) |
| 15.0–18.0 | Monitor close-up: 6 May 2010, E-mini chart starts to fall | "That day, the American stock market suddenly began to plunge." (15.3–18.5) |
| 18.0–19.45 | Extreme close-up of his eyes, crash reflected, sweat | |
| 19.45–21.75 | Montage: news / trading floor / street ticker | "And while the world watched in confusion," (19.5–21.9) |
| 21.75–23.25 | His hands over keyboard and mouse, then a click | "I was right in the middle of it." (22.2–24.5) |
| 23.25–25.0 | His face lit red, push in, heartbeat, cut to black | |
| **Scene 4** | | |
| 25.0–27.15 | Tape rewind in the same room: screens red → blue, clock 7:41 → 6:05 pm, "◀◀ EARLIER THAT DAY", 2:41 → 1:05 PM New York | "My secret? A trading program I'd had specially modified." (25.5–28.6) |
| 27.15–30.0 | Over his shoulder: the program window, cursor flips it ON, log fills with placed / modified / cancelled orders | |
| 30.0–33.0 | Explainer: the order book. His 4 giant sell orders slam onto the sellers' side, real buyers shrink, price slips. "≈ $200 MILLION IN SELL ORDERS". Then the orders blink out ("CANCELLED") and come back a tick away. "CHANGED 19,000+ TIMES THAT DAY" | "It flooded the market with huge sell orders…" (28.9–31.6) · "…orders I never meant to keep." (31.8–33.3) |
| 33.0–35.0 | His face, screens flickering red; stamp: **SPOOFING · ILLEGAL MARKET MANIPULATION** | |
| **Scene 5** | Step tracker (1–6) across the top for steps 1–6 | |
| 35.0–37.5 | Step 1: order book, 4 giant sell orders labelled FAKE slam in, "FAKE SELL WALL" | "First, giant sell orders. Fake ones." (35.3–37.3) |
| 37.5–39.5 | Step 2: grid of 6 other traders see the red wall, "!", hit SELL → "SOLD!" | "Other traders saw them… and panicked." (37.6–39.3) |
| 39.5–41.0 | Step 3: price chart drops 1,128.00 → 1,126.75, camera rides the price tag | "The price dropped…" (39.5–40.7) |
| 41.0–42.7 | Step 4: his face, click, green light, "BUY ✓ AT THE LOWER PRICE" | "…and I bought cheap." (40.9–42.4) |
| 42.7–44.5 | Step 5: back on the book (his buy filled), the fake orders shatter: "CANCELLED" | "Then I cancelled the fakes." (42.8–44.3) |
| 44.5–46.3 | Step 6: price recovers to 1,128.25; chart pulls out to show BUY and SELL markers and "+ PROFIT" | "The price bounced back, and I sold for a profit." (44.6–46.2) |
| 46.3–49.0 | His face in red light, prison-bar shadows sweep across him: **SPOOFING = ILLEGAL MARKET MANIPULATION** | "It's called spoofing. And it's illegal market manipulation." (46.5–48.7) |
| **Scene 6** | | |
| 49.0–52.4 | Time-lapse in the bedroom: day/night cycling in the window, clock spinning, year timeline 2010 → 2014, "NO ONE STOPPED HIM" | "For years, the orders kept coming… and so did the money." (49.4–52.2) |
| 52.4–55.6 | "MEANWHILE, IN THE UNITED STATES": noir office, anonymous investigators at a wall screen of cancelled-order spikes, "PATTERN DETECTED"; records highlighted | "But in America, investigators were digging through the records." (52.6–55.3) |
| 55.6–59.4 | Dot map: line Chicago → London ("U.S. CASE FILED IN CHICAGO"), zoom in, street map near Heathrow, pin: **HOUNSLOW** | "Millions of orders. Years of data. All pointing to one place…" (55.7–58.0) · "Hounslow." (58.15–59.2) |
| 59.4–60.9 | The same house from Scene 1, police car and blue lights, "21 APRIL 2015" | "On April 21st, 2015, the police came to my door." (59.6–62.3) |
| 60.9–62.6 | His face: screen-blue turns to police-blue, knocks, shock | |
| 62.6–65.0 | Empty chair; monitors switch off one by one; black; newspaper spins in and slams: "'FLASH CRASH' TRADER ARRESTED"; white flash | "And everything changed." (62.7–64.0) |

## Fact notes
- Navinder Singh Sarao traded E-mini S&P 500 futures from his parents' home in Hounslow, west London.
- 6 May 2010 "Flash Crash": the Dow fell almost 1,000 points (≈998.5 intraday, ~9%) within minutes, around 2:42–2:47 pm New York time (7:42–7:47 pm London).
- He reportedly made about $879,000 that day. He later pleaded guilty (2016) to spoofing and wire fraud, i.e. **illegal market manipulation**. Later scenes must say this clearly.
- Scene 4 sources: CFTC and DOJ filings (2015) describe a modified, commercially available trading platform running a "layering" algorithm that placed large sell orders in E-mini S&P futures and kept modifying them so they were unlikely to be filled. On 6 May 2010 it was active for over two hours, was modified more than 19,000 times, and was switched off at about 1:40 pm New York time. Orders on the book were reported at roughly $170–200 million.
- Scene 6: the US cases say the spoofing ran from 2009 to 2014. The exchange (CME) did question some of his orders early on, but no one stopped the trading, hence "NO ONE STOPPED HIM" rather than "undetected". He was arrested at his parents' home in Hounslow on 21 April 2015 by UK police at the request of US authorities; the criminal case was filed in federal court in Chicago. UK press called him "the Hound of Hounslow". The newspaper is fictional ("The City Post").
- Scene 5 is a simplified illustration of how spoofing works in general (prices are illustrative, not his actual trades).
- Regulators' 2010 report blamed the crash mainly on other factors (notably one very large sell program). Prosecutors said his trading *contributed*. Don't claim he single-handedly caused it.
- The first-person narration is a dramatization, not his own words. On-screen label: "Dramatized retelling · based on real events".
- On-screen chart prices are illustrative, not real tick data.
