// SHOT 14 · 1:04–1:07 · Click. The amber light drains from Eli's face. Total black. Total silence.
import { drawRooftop, FLOOR_Y } from './rooftop.js';
import { camera, fade } from '../engine/fx.js';
import { Ease, prog, lerp } from '../engine/easing.js';

export default {
  name: 'Shot 14 · Blackout',
  duration: 3,
  draw(ctx, t) {
    const drain = Ease.inOutSine(prog(t, .05, .75));
    camera(ctx, { cx: 560, cy: 1180, zoom: lerp(2.3, 2.38, prog(t, 0, 1.4)), t }, () => {
      drawRooftop(ctx, t, { eli: { x: 560, y: FLOOR_Y - 214 * 1.15, scale: 1.15, expression: 'hesitant', look: [.1, .95], headTilt: .07, blink: t > .55 ? Ease.inOutSine(prog(t, .55, .8)) : 0 },
        maraX: 1060, mara: { scale: .5 }, maraBlur: 8, moonX: 230, wind: 0, phone: t > .05 ? 'off' : 'amber', phoneGlow: 1 - drain });
    });
    fade(ctx, Ease.inQuad(prog(t, .45, 1.25)), '#000');
  },
  sound(S) {
    S.at(.02, 'powerdown', { gain: .08 });
    // then: nothing. True silence until the end of the shot.
  },
};
