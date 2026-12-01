# The Trader: character bible

Original 2D character created for the "How I Made $879,000 From My Bedroom" series.
**Every appearance must be drawn with `trader.js`.** Don't redraw him by hand, so he
looks identical in every video.

![model sheet](trader-sheet.png)

## Design
| Trait | Spec |
|---|---|
| Age / build | ~25, average build, slight desk-hunch |
| Hair | Short dark brown `#3b2519`, chunky fringe swept to his left, **two-spike crown tuft** (signature silhouette) |
| Eyes | Brown iris `#5a341f`, heavy upper lids (default 30% closed), under-eye bags, so he always looks a little tired |
| Skin | Warm brown `#b67a52`, light stubble shadow on the jaw |
| Outfit | Dark charcoal hoodie `#3a3d45` with a bunched hood, white drawstrings, kangaroo pocket; simple blue-grey pants `#3d4b5f`; white sneakers |
| Prop | **Black headphones always around his neck with amber `#f0a830` rings.** These are his identifying accent |
| Line | Bold dark outline `#16121a`, 6 units at scale 1 (scales with him) |

## API
```html
<script src="characters/trader/trader.js"></script>
```
```js
Trader.draw(ctx, {
  x, y, s,              // position of the neck base, scale (1 = ~860 px tall standing)
  view: "front"|"back", pose: "sit"|"stand", body: true,
  turn: -1..1,          // 3/4 head turn
  tilt, lean, headX, headY, breathe: Math.sin(t*2.2), time: t,
  expr: "neutral"|"focused"|"tired"|"worried"|"tense"|"shock"|"smirk"|"happy"
        | Trader.blendExpr("focused", "shock", 0.4) | { brow, ang, lid, low, curve, open, w, skew, pupil, bags },
  look: { x: -1..1, y: -1..1 }, blink: 0..1, talk: 0..1,
  light: { amb, ambAmt, key, keyAmt, kx, ky, kr, rim, rimAmt, rimW },  // cinematic lighting
  eyeReflect: (ctx, irisX, irisY, r, side) => { ... }                   // draw screen reflections in the eyes
});
Trader.drawHand(ctx, { x, y, s, rot, side: "R"|"L", fingers: [pinky, ring, middle, index], light, sleeve });
```
Lighting tips: use `rim` only for back-lit shots (camera behind him). For front shots keep
`keyAmt` around 0.15–0.3 so his hair stays brown.

Open `sheet.html` in a browser to see the live model sheet.
