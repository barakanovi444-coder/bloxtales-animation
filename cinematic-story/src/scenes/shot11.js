// SHOT 11 · 0:46–0:53 · Rooftop, night. The Signal is failing: "YOU STOPPED TALKING TO EACH OTHER." Eli's eyes fill.
import { drawRooftop, FLOOR_Y } from './rooftop.js';
import { signalCard } from '../graphics/ui.js';
import { camera } from '../engine/fx.js';
import { Ease, prog, pop, typed, lerp, rnd } from '../engine/easing.js';
import { PAD } from './music.js';

export const MSG6 = 'SOMEWHERE ALONG THE WAY, YOU STOPPED TALKING TO EACH OTHER.';
export const MSG7 = "I CAN'T HOLD YOU TOGETHER ANYMORE.";
const C1 = .45, T1 = .6, SWAP = 4.4, C2 = 4.5, T2 = 4.65, CPS = 21;
// glitch grows as the signal weakens; brief stutters freeze the typing
const stutter = t => (Math.sin(t * 9.1) > .93 ? 1 : 0);

export default {
  name: 'Shot 11 · The Signal is failing',
  duration: 7.5,
  transitionIn: { type: 'dissolve', dur: .5 },
  draw(ctx, t) {
    const k = Ease.inOutSine(prog(t, 0, 7.5));
    let face = { expression: 'sad', look: [.15, .9] };
    if (t > 2.6) face = { expression: 'sad', look: [0, .5] };
    if (t > 5.4) face = { expression: 'teary', look: [0, -.1] };
    camera(ctx, { cx: 450, cy: lerp(1300, 1250, k), zoom: lerp(1.6, 1.95, k), rot: lerp(0, .03, k), t }, () => {
      drawRooftop(ctx, t, { mara: null, eli: { ...face, headTilt: .04 }, phoneGlow: .75 + .25 * Math.sin(t * 23) * (t > 3 ? 1 : .3), moonX: 160 });
    });
    const g1 = .15 + .5 * prog(t, 1.5, 4) + stutter(t) * .4;
    const jit = (a) => (rnd(Math.floor(t * 20)) - .5) * 14 * a;
    const n1 = typed(t, T1, CPS);
    signalCard(ctx, MSG6, 540 + jit(g1), 330, { size: 58, maxW: 860, scale: pop(t, C1, .3, SWAP, .12), shown: n1, glitch: g1, cursor: n1 < MSG6.length || Math.floor(t * 3) % 2 === 0 });
    const g2 = .5 + .4 * prog(t, 4.8, 7.5) + stutter(t + 1) * .4, n2 = typed(t, T2, 14);
    signalCard(ctx, MSG7, 540 + jit(g2), 330, { size: 62, maxW: 860, scale: pop(t, C2, .25), shown: n2, glitch: g2, alpha: .85 + .15 * Math.sin(t * 31), cursor: n2 < MSG7.length || Math.floor(t * 3) % 2 === 0 });
  },
  sound(S) {
    S.at(0, 'wind', { dur: 7.7, gain: .09 });
    S.at(.2, 'buzz', { dur: .3, gain: .35 });
    S.at(C1, 'chime', { detune: 60 });
    S.type(MSG6, T1, CPS);
    S.at(2.2, 'glitch', { dur: .15, gain: .1 }); S.at(3.3, 'glitch', { dur: .2, gain: .12 });
    S.at(SWAP, 'glitch', { dur: .25 });
    S.at(C2, 'chime', { detune: 140, gain: .17 });
    S.type(MSG7, T2, 14);
    S.at(6.0, 'glitch', { dur: .15, gain: .1 });
    S.at(0, 'pad', { notes: PAD.E, dur: 3.6, gain: .05 });
    S.at(3.6, 'pad', { notes: ['A2', 'E3', 'C4', 'E4'], dur: 4.1, gain: .06 });
    S.at(1.2, 'piano', { n: 'E4', gain: .1 }); S.at(2.9, 'piano', { n: 'C4', gain: .1 });
    S.at(5.4, 'breath', { dur: 1.1 });
    S.at(6.7, 'piano', { n: 'B3', gain: .1, dur: 3 });
  },
};
