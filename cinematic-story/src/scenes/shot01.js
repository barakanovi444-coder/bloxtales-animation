// SHOT 1 · 0:00–0:04 · The hook: every Wi-Fi icon pops, "THE INTERNET IS GONE."
import { drawOffice, PEOPLE } from './office.js';
import { caption } from '../graphics/ui.js';
import { camera, tint } from '../engine/fx.js';
import { Ease, prog, pop, lerp, clamp } from '../engine/easing.js';

const WAVE = 1.55, STEP = .11, SLAM = 2.4;
const popAt = id => WAVE + PEOPLE.findIndex(p => p.id === id) * STEP;

export default {
  name: 'Shot 1 · The internet is gone',
  duration: 4,
  draw(ctx, t) {
    const zoom = 1.12 + .05 * Ease.inOutSine(prog(t, 0, 1.5)) + .06 * Ease.outCubic(prog(t, 1.5, 2.3));
    const shake = t > SLAM ? 16 * (1 - prog(t, SLAM, SLAM + .35)) : 0;
    camera(ctx, { cx: 540, cy: 930, zoom, shake, t }, () => {
      drawOffice(ctx, t, {
        mode: 'before', popAt,
        typing: id => t < popAt(id) + .05,
        face: id => t > popAt(id) + .1
          ? { expression: 'surprised', look: [0, -.4], headTilt: (id === 'mara' ? -.05 : .04) }
          : { expression: 'neutral', look: [0, .75] },
      });
      tint(ctx, '#E3E8F5', prog(t, SLAM - .1, SLAM + .3));
    });
    // "9:41 AM"
    caption(ctx, '9:41 AM', 540, 290, { size: 84, bg: '#FFFFFF', scale: pop(t, .2, .35, 1.35), rot: -.03 });
    // Slam: scales down from big to 1
    if (t >= SLAM) {
      const k = prog(t, SLAM, SLAM + .16);
      caption(ctx, 'THE INTERNET IS GONE.', 540, 330, { size: 92, bg: '#E5484D', color: '#FFFFFF', maxW: 760, rot: -.04, scale: lerp(2.4, 1, Ease.inQuad(k)), alpha: clamp(k * 3) });
    }
  },
  sound(S) {
    S.at(0, 'groove', { until: 2.12, gain: 1.35 });
    S.at(0, 'typing', { dur: 1.75, density: 26 });
    PEOPLE.forEach((p, i) => S.at(popAt(p.id), 'pop', { pitch: 1 + i * .14 }));
    S.at(.2, 'pop', { pitch: .8, gain: .25 });
    S.at(2.05, 'powerdown');
    S.at(SLAM, 'slam');
    S.at(SLAM, 'room', { dur: 1.6 });
  },
};
