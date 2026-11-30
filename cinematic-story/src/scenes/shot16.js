// SHOT 16 · 1:16–1:20.5 · Sunrise wipe → "6 HOURS LATER". Still talking, still laughing.
import { drawLedge, ELI_X } from './ledge.js';
import { caption } from '../graphics/ui.js';
import { camera } from '../engine/fx.js';
import { Ease, prog, pop, lerp, talkMouth } from '../engine/easing.js';

const LINES = [
  { who: 'eli', text: 'Coffee later?', at: .55, until: 2.7 },
  { who: 'mara', text: 'That café has no Wi-Fi.', at: 1.55, until: 3.6 },
  { who: 'eli', text: 'Perfect.', at: 2.7, until: 5 },
];
const talking = (who, t) => { for (const l of LINES) if (l.who === who) { const m = talkMouth(t, l.at + .05, l.at + .1 + l.text.length * .045); if (m) return m; } };

export default {
  name: 'Shot 16 · Six hours later',
  duration: 4.5,
  transitionIn: { type: 'wipeUp', dur: .85 },
  draw(ctx, t) {
    const laugh = t > 3.15;
    const eli = { expression: laugh ? 'laugh' : t > 2.7 ? 'warm' : 'talk', look: [1, 0], headX: 8, headTilt: laugh ? -.08 : .05,
      pose: t > .5 && t < 1.4 ? { legs: 'sit', armL: [.9, -1.7], armR: [.05, -.6] } : undefined };   // a little shrug-gesture while asking
    const mara = { expression: laugh || (t > 1.1 && t < 1.5) ? 'laugh' : t > 1.5 ? 'talk' : 'warm', look: [-1, 0], headX: -8, headTilt: laugh ? .08 : -.05,
      pose: laugh ? { legs: 'sit', armL: [-.05, .6], armR: [.3, -2.6] } : undefined };                  // hand to mouth when she laughs
    eli.mouth = laugh ? undefined : talking('eli', t);
    mara.mouth = laugh ? undefined : talking('mara', t);
    if (!eli.pose) delete eli.pose; if (!mara.pose) delete mara.pose;
    const k = Ease.inOutSine(prog(t, 0, 4.5));
    camera(ctx, { cx: lerp(560, 520, k), cy: lerp(1215, 1190, k), zoom: lerp(1.5, 1.6, k), t }, () => {
      drawLedge(ctx, t, { dawn: 1, eli: { x: ELI_X, ...eli }, mara, bubbles: LINES });
    });
    caption(ctx, '6 HOURS LATER', 540, 120, { size: 64, bg: '#FFFFFF', rot: .03, scale: pop(t, .25, .35) });
  },
  sound(S) {
    S.at(0, 'whoosh', { dur: .8, gain: .12, from: 200, to: 1600 });
    S.at(0, 'pad', { notes: ['F3', 'A3', 'C4', 'E4'], dur: 4.6, gain: .05 });
    [.4, 1.3, 2.4, 3.6].forEach((k, i) => S.at(k, 'bird', { pitch: 1 + (i % 2) * .15 }));
    S.at(.25, 'pop', { pitch: 1.2 });
    LINES.forEach(l => S.at(l.at, 'pop', { pitch: l.who === 'eli' ? .85 : 1.05, gain: .14 }));
    S.at(1.15, 'chuckle', { pitch: 1.25, gain: .07 });
    S.at(3.15, 'chuckle', { pitch: 1.2, gain: .1 }); S.at(3.3, 'chuckle', { pitch: .9, gain: .09 }); S.at(3.6, 'chuckle', { pitch: 1.25, gain: .07 });
    S.at(.1, 'arp', { notes: ['F3', 'C4', 'A4'], gain: .13 });
    S.at(1.6, 'arp', { notes: ['C4', 'G4', 'E5'], gain: .13 });
    S.at(3.1, 'arp', { notes: ['G3', 'D4', 'B4'], gain: .13 });
    ['G5', 'A5', 'C6'].forEach((n, i) => S.at(3.15 + i * .2, 'glock', { n }));
  },
};
