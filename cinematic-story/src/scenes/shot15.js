// SHOT 15 · 1:08–1:16 · Out of the black: Eli sits beside Mara. "Yours is dead too?" … "I know. Desk 14."
import { drawLedge, SEAT_Y, ELI_X, S } from './ledge.js';
import { camera, fade } from '../engine/fx.js';
import { Ease, prog, lerp, talkMouth } from '../engine/easing.js';

const WALK = [.55, 1.65], HOP = [1.65, 2.0];
export const LINES = [
  { who: 'eli', text: 'Yours is dead too?', at: 2.2, until: 4.3 },
  { who: 'mara', text: 'Three days.', at: 3.2, until: 5.4 },
  { who: 'eli', text: "I'm Eli.", at: 4.3, until: 6.8 },
  { who: 'mara', text: 'I know. Desk 14.', at: 5.4, until: 6.6 },
  { who: 'mara', text: "I'm Mara.", at: 6.6, until: 8.9 },
];
const talking = (who, t) => { for (const l of LINES) if (l.who === who) { const m = talkMouth(t, l.at + .05, l.at + .1 + l.text.length * .045); if (m) return m; } };

export default {
  name: 'Shot 15 · I know. Desk 14.',
  duration: 8,
  draw(ctx, t) {
    // Eli: walks in along the roof, hops up onto the ledge, sits
    let eli;
    if (t < HOP[0]) {
      const ph = t * 3.4 * Math.PI, x = lerp(60, ELI_X, Ease.inOutSine(prog(t, ...WALK))), walking = t > WALK[0] && t < WALK[1];
      eli = { x, y: 1880 - 214 * S, expression: 'hesitant', look: [.9, -.3], headX: 10, bob: walking ? Math.abs(Math.sin(ph)) * 6 : 0,
        phone: 'off', pose: walking ? { legs: 'walk', phase: ph, armL: [.15 + Math.sin(ph) * .25, -.15], armR: [.25, -2.34], holdR: 'phone' } : { armL: [.12, 0], armR: [.25, -2.34], holdR: 'phone' } };
    } else {
      const h = Ease.outBack(prog(t, ...HOP));
      eli = { x: ELI_X, y: lerp(1880 - 214 * S, SEAT_Y, h), expression: 'hesitant', look: [.8, 0], headX: 8 };
      if (t > 2.15) eli = { ...eli, expression: 'neutral', look: [1, -.1] };
      if (t > 3.4) eli = { ...eli, expression: 'warm' };
      if (t > 5.5) eli = { ...eli, expression: 'surprised', headTilt: -.05 };
      if (t > 6.2) eli = { ...eli, expression: 'warm', headTilt: .06 };
      if (t > 7.1) eli = { ...eli, expression: 'laugh', headTilt: -.07, headY: -4 };
    }
    eli.mouth = talking('eli', t) ?? eli.mouth;
    // Mara: curled up → startled → a small laugh → turns to him, opens up
    let mara = { expression: 'sad', look: [0, .7], headTilt: .06, pose: { legs: 'hug', armL: [-.3, 1.9], armR: [.3, -1.9] } };
    if (t > 1.3) mara = { ...mara, expression: 'startled', look: [-1, -.1], headX: -8 };
    if (t > 3.2) mara = { ...mara, expression: 'warm', look: [-.9, 0] };
    if (t > 4.3) mara = { ...mara, expression: 'neutral', look: [-1, 0] };
    if (t > 5.0) mara = { ...mara, pose: { legs: 'sit', armL: [-.05, .6], armR: [.05, -.6] }, headTilt: -.05 };
    if (t > 5.4) mara = { ...mara, expression: 'warm', look: [-1, .1] };
    if (t > 7.1) mara = { ...mara, expression: 'laugh', headTilt: .06 };
    mara.mouth = talking('mara', t) ?? mara.mouth;
    const k = Ease.inOutSine(prog(t, 0, 8));
    camera(ctx, { cx: 540, cy: lerp(1300, 1235, k), zoom: lerp(1.3, 1.55, k), t }, () => {
      drawLedge(ctx, t, { dawn: .35 * Ease.inOutSine(prog(t, 2.5, 8.8)), eli, mara, phoneDown: t > 2.05, bubbles: LINES });
    });
    fade(ctx, 1 - Ease.inOutSine(prog(t, 0, .9)), '#000');   // out of the blackout
  },
  sound(S_) {
    S_.at(.7, 'wind', { dur: 7.5, gain: .035 });
    for (let k = .65; k < 1.65; k += .3) S_.at(k, 'step', { gain: .08 });
    S_.at(1.35, 'breath', { dur: .5, gain: .05 });     // Mara's startled breath
    S_.at(HOP[0] + .15, 'rustle');
    S_.at(2.05, 'tick', { gain: .08, f: 1500 });       // phone set down
    LINES.forEach((l, i) => S_.at(l.at, 'pop', { pitch: l.who === 'eli' ? .85 : 1.05, gain: .14 }));
    S_.at(3.45, 'chuckle', { pitch: 1.2 });
    // the main theme arrives with "I'm Eli." — warm piano, major key
    S_.at(4.3, 'arp', { notes: ['C4', 'G4', 'E5'], gain: .14 });
    S_.at(5.9, 'arp', { notes: ['G3', 'D4', 'B4'], gain: .13 });
    S_.at(6.6, 'glock', { n: 'E6' });
    S_.at(7.1, 'chuckle', { pitch: 1.25, gain: .09 }); S_.at(7.25, 'chuckle', { pitch: .9, gain: .08 });
    S_.at(7.4, 'arp', { notes: ['A3', 'E4', 'C5'], gain: .13 });
    S_.at(7.2, 'pad', { notes: ['C3', 'E3', 'G3'], dur: 4, gain: .045 });
  },
};
