// SHOT 6 · 0:18–0:24 · Whip-in from the title onto the sunset street. "FOLLOW THE LIGHT."
import { drawCharacter } from '../characters/rig.js';
import { ELI } from '../characters/cast.js';
import { signalCard } from '../graphics/ui.js';
import { drawStreet, drawStreetFront, GROUND_Y } from './street.js';
import { whip, glow, burst } from '../engine/fx.js';
import { Ease, prog, pop, typed, lerp, blink } from '../engine/easing.js';
import { fillStroke } from '../graphics/draw.js';
import { SUNSET } from './shot05.js';
import { CH } from './music.js';

export const MSG3 = 'FOLLOW THE LIGHT.';
const SPEED = 150, X0 = 300, BUZZ = .8, CARD = 1.0, TYPE = 1.15, CARD_OUT = 3.0, LIGHT = 2.9, LIGHT_X = 1650;
const STEP_RATE = 3.6;                                 // walk cycle (rad/s → ~1.15 steps/s per foot)
export const eliX = t => X0 + SPEED * t;
// Streetlight flicker: on/off pattern, then a steady Signal pulse (1.2 s).
export function lightLevel(t) {
  const k = t - LIGHT; if (k < 0) return 0;
  if (k < .5) return (k < .08 || (k > .18 && k < .24) || k > .32) ? 1 : 0;
  return .75 + .25 * Math.cos((k - .5) / 1.2 * Math.PI * 2);
}

export default {
  name: 'Shot 6 · Follow the light',
  duration: 6,
  draw(ctx, t) {
    const ex = eliX(t);
    // camera: arrives from the whip (decelerating), tracks Eli, leads ahead to reveal the light
    const lead = lerp(120, 450, Ease.inOutCubic(prog(t, 2.5, 3.6))) - 200 * Ease.inOutCubic(prog(t, 4.2, 6));
    const camX = ex + lead - 900 * (1 - Ease.outCubic(prog(t, 0, .55)));
    drawStreet(ctx, camX, t, { lightOn: lightLevel(t), lightX: LIGHT_X });
    // Eli walking, phone in hand
    const ph = t * STEP_RATE * Math.PI, bob = Math.abs(Math.sin(ph)) * 7;
    let face = { expression: 'sad', look: [.3, .9] };
    if (t > BUZZ + .1) face = { expression: 'surprised', look: [.2, .9] };
    if (t > 2.3) face = { expression: 'curious', look: [.9, -.1], headX: 10 };
    if (t > LIGHT + .4) face = { expression: 'curious', look: [1, -.45], headX: 12, headTilt: -.05 };
    ctx.save(); ctx.translate(540 - camX, 0);
    drawCharacter(ctx, ELI, {
      x: ex, y: GROUND_Y - 214 * .78, scale: .78, bob, blink: blink(t, 2), headTilt: Math.sin(ph) * .03 + .03 + (face.headTilt || 0),
      expression: face.expression, look: face.look, headX: face.headX, phone: 'amber',
      pose: { legs: 'walk', phase: ph, armL: [.15 + Math.sin(ph) * .28, -.15], armR: [.25, -2.34], holdR: 'phone' },
    });
    // bouncing arrow over the light
    const ap = pop(t, LIGHT + .25, .35);
    if (ap > 0) {
      const ay = 560 + Math.abs(Math.sin((t - LIGHT) * 5)) * -40;
      ctx.save(); ctx.translate(LIGHT_X - 70, ay); ctx.scale(ap, ap);
      fillStroke(ctx, '#FFD25A', c => { c.moveTo(-40, -90); c.lineTo(40, -90); c.lineTo(40, -20); c.lineTo(80, -20); c.lineTo(0, 60); c.lineTo(-80, -20); c.lineTo(-40, -20); c.closePath(); });
      ctx.restore();
    }
    ctx.restore();
    // phone glow travelling with Eli
    glow(ctx, ex - camX + 540 + 20, GROUND_Y - 214 * .78 - 150, 160, '#FFB347', .45);
    drawStreetFront(ctx, camX);
    // message
    const n = typed(t, TYPE);
    signalCard(ctx, MSG3, 540, 330, { size: 66, scale: pop(t, CARD, .3, CARD_OUT), shown: n, cursor: n < MSG3.length || Math.floor(t * 3) % 2 === 0 });
    burst(ctx, 540 - camX + LIGHT_X - 70, 740, prog(t, LIGHT, LIGHT + .35), { r0: 70, r1: 170, n: 10, color: '#FFF1C2', width: 9 });
    // whip-in from the title: smear + sunset flash clearing
    whip(ctx, 1 - prog(t, 0, .32), -1, SUNSET);
  },
  sound(S) {
    S.at(0, 'whoosh', { dur: .3, gain: .2, from: 2400, to: 500 });
    S.at(0, 'street', { dur: 6.2 });
    for (let k = .5; k < 6; k += 1 / (STEP_RATE / 2) / 1) S.at(k, 'step', { gain: .1 });
    S.at(.4, 'arp', { notes: CH.Am });
    S.at(2.1, 'arp', { notes: CH.F });
    S.at(3.8, 'arp', { notes: CH.C });
    S.at(5.3, 'piano', { n: 'B4', gain: .12 });
    S.at(BUZZ, 'buzz', { dur: .3 });
    S.at(CARD, 'chime');
    S.type(MSG3, TYPE);
    S.at(CARD_OUT, 'pop', { pitch: .7, gain: .15 });
    S.at(LIGHT, 'flicker', { pattern: [[0, .08], [.18, .06], [.32, .5]] });
    S.at(LIGHT + .25, 'pop', { pitch: 1.3 });
    [0, 1.2, 2.4].forEach(k => S.at(LIGHT + .5 + k, 'ping', { pitch: .75, gain: .05 }));
  },
};
