// SHOT 4 · 0:11–0:15 · "THEY CAN'T HEAR ME ANYMORE. YOU CAN." Nobody else notices.
import { drawOffice } from './office.js';
import { caption, signalCard } from '../graphics/ui.js';
import { camera, glow, glitch } from '../engine/fx.js';
import { Ease, prog, pop, typed, lerp } from '../engine/easing.js';

export const MSG2 = "THEY CAN'T HEAR ME ANYMORE. YOU CAN.";
const CARD = .55, TYPE = .7;

export default {
  name: 'Shot 4 · You can',
  duration: 4,
  draw(ctx, t) {
    const k = Ease.inOutSine(prog(t, 0, 4));
    camera(ctx, { cx: 450, cy: lerp(1040, 1120, k), zoom: lerp(1.5, 1.38, k), t }, () => {
      drawOffice(ctx, t + 8, {
        mode: 'after',
        face: id => {
          if (id !== 'eli') return {};
          if (t < 1.6) return { expression: 'surprised', look: [.1, .95], headTilt: .05 };
          if (t < 2.6) return { expression: 'surprised', look: [0, -.1] };
          if (t < 3.1) return { expression: 'curious', look: [-1, 0], headX: -10, headTilt: -.06 };
          return { expression: 'curious', look: [1, 0], headX: 10, headTilt: .06 };
        },
      });
      glow(ctx, 300, 1330, 260, '#FFB347', .7);   // amber light from the phone below frame
    });
    caption(ctx, 'NO SERVICE', 540, 300, { size: 58, bg: '#E5484D', color: '#FFFFFF', scale: pop(t, .2, .3) });
    const n = typed(t, TYPE);
    signalCard(ctx, MSG2, 540, 600, { size: 68, maxW: 860, scale: pop(t, CARD, .3), shown: n, cursor: n < MSG2.length || Math.floor(t * 3) % 2 === 0 });
    glitch(ctx, prog(t, 3.65, 4) * 1.2, Math.floor(t * 30));
  },
  sound(S) {
    S.at(0, 'room', { dur: 4 });
    S.at(.1, 'buzz', { dur: .35 });
    S.at(.2, 'pop', { pitch: .9 });
    S.at(CARD, 'chime');
    S.type(MSG2, TYPE);
    S.at(2.6, 'whoosh', { dur: .2, gain: .1 });
    S.at(3.1, 'whoosh', { dur: .2, gain: .1 });
    S.at(3.65, 'glitch', { dur: .35 });
  },
};
