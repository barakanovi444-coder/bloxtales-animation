// SHOT 3 · 0:08–0:11 · The drawer buzzes. "ELI. ARE YOU THERE?"
import { drawCharacter } from '../characters/rig.js';
import { ELI } from '../characters/cast.js';
import { box, INK } from '../graphics/draw.js';
import { signalCard } from '../graphics/ui.js';
import { chairBack, laptop, mug, deskLamp, skyline } from './props.js';
import { camera, glow, sfxText, shakeLines, tint } from '../engine/fx.js';
import { Ease, prog, pop, typed, idle, lerp } from '../engine/easing.js';

export const MSG1 = 'ELI. ARE YOU THERE?';
const BUZZ = [[.25, .3], [.65, .3]], OPEN = 1.2, CARD = 1.6, TYPE = 1.75;
const buzzing = t => BUZZ.some(([a, d]) => t >= a && t < a + d);

export default {
  name: 'Shot 3 · The drawer',
  duration: 3,
  draw(ctx, t) {
    const zk = Ease.outCubic(prog(t, .95, 1.25));
    const shake = buzzing(t) ? 9 : 0;
    camera(ctx, { cx: lerp(540, 690, zk), cy: lerp(980, 1290, zk), zoom: lerp(1, 1.3, zk), shake, t }, () => {
      // room
      ctx.fillStyle = '#B7C3D6'; ctx.fillRect(-400, -400, 1880, 2720);
      box(ctx, 120, 120, 840, 500, 24, '#DDE8F4');
      ctx.save(); ctx.beginPath(); ctx.roundRect(120, 120, 840, 500, 24); ctx.clip(); skyline(ctx, 100, 650, 900, { color: '#9FB0CB', seed: 8, maxH: 420 }); ctx.restore();
      box(ctx, 120, 120, 840, 500, 24, null);
      ctx.fillStyle = '#8E99AF'; ctx.fillRect(-400, 1000, 1880, 1400); ctx.fillStyle = INK; ctx.fillRect(-400, 996, 1880, 7);
      // Eli
      const id = idle(t, 2);
      let face = { expression: 'numb' };
      if (t > .33) face = { expression: 'startled', look: [.9, .8], headTilt: .1 };
      if (t > OPEN) face = { expression: 'surprised', look: [.9, .9], headTilt: .12 };
      chairBack(ctx, 400, 1340, 1.2, '#2F3547');
      drawCharacter(ctx, ELI, { x: 400, y: 1340, scale: 1.2, pose: { legs: 'sit', armL: [-.18, 1.18], armR: [.18, -1.18] }, bob: id.bob, blink: t > .33 ? 0 : id.blink, headTilt: id.headTilt + (face.headTilt || 0), expression: face.expression, look: face.look });
      // desk
      box(ctx, -60, 1310, 1200, 40, 10, '#D9B48A');
      box(ctx, -40, 1346, 1160, 100, 10, '#C29A6E');
      laptop(ctx, 400, 1316, 1.0); deskLamp(ctx, 60, 1312, .9); mug(ctx, 640, 1312, .9, '#E07A4F');
      // drawer pedestal
      const rx = buzzing(t) ? Math.sin(t * 140) * 7 : 0;
      const op = Ease.outBack(prog(t, OPEN, OPEN + .3)), d = op * 80;
      box(ctx, 690, 1440, 320, 520, 12, '#B08A60');
      box(ctx, 712 + rx, 1470, 276, 180, 12, '#2A2530');                         // drawer cavity
      if (op > 0) { ctx.save(); ctx.beginPath(); ctx.rect(712, 1470, 276, d + 20); ctx.clip();
        box(ctx, 800, 1490, 110, 60, 10, '#FFB347'); ctx.restore(); }               // phone screen peeking out
      glow(ctx, 850, 1480, 320, '#FFB347', .75 * op);
      ctx.save(); ctx.translate(850 + rx, 1560 + d); ctx.scale(1 + .06 * op, 1 + .06 * op);
      box(ctx, -138, -90, 276, 180, 12, '#C9A274'); box(ctx, -45, -16, 90, 24, 12, '#6B5A48'); ctx.restore();
      box(ctx, 712, 1680, 276, 220, 12, '#C9A274'); box(ctx, 805, 1774, 90, 24, 12, '#6B5A48');
      if (buzzing(t)) shakeLines(ctx, 712, 1480, 276, 160, 1);
      tint(ctx, '#E3E8F5');
    });
    sfxText(ctx, 'BZZT!', 790, 1010, pop(t, .27, .25, .95), -.14);
    const s = pop(t, CARD, .3), n = typed(t, TYPE);
    signalCard(ctx, MSG1, 540, 250, { size: 66, maxW: 880, scale: s, shown: n, cursor: n < MSG1.length || Math.floor(t * 3) % 2 === 0 });
  },
  sound(S) {
    S.at(0, 'room', { dur: 3 });
    BUZZ.forEach(([a, d]) => S.at(a, 'buzz', { dur: d }));
    S.at(.95, 'whoosh', { dur: .3, gain: .22 });
    S.at(OPEN, 'drawer');
    S.at(CARD, 'chime');
    S.type(MSG1, TYPE);
  },
};
