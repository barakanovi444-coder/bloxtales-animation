// SHOT 2 · 0:04–0:08 · Calendar flips to Day 3. Nothing has changed.
import { drawOffice } from './office.js';
import { caption } from '../graphics/ui.js';
import { box, INK } from '../graphics/draw.js';
import { camera } from '../engine/fx.js';
import { Ease, prog, pop, lerp } from '../engine/easing.js';

function calendar(ctx, x, y, s, num, squash) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(-182, -192, 380, 420, 36); ctx.fill();
  box(ctx, -190, -200, 380, 420, 36, '#FFFFFF');
  ctx.save(); ctx.beginPath(); ctx.roundRect(-190, -200, 380, 420, 36); ctx.clip();
  box(ctx, -200, -210, 400, 130, 0, '#E5484D'); ctx.restore();
  box(ctx, -190, -200, 380, 420, 36, null);
  for (const rx of [-90, 90]) box(ctx, rx - 14, -232, 28, 62, 14, '#D7DBE5');
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DAY', 0, -138);
  ctx.save(); ctx.translate(0, 60); ctx.scale(1, Math.max(.02, 1 - squash)); ctx.fillStyle = INK; ctx.font = '900 230px Inter'; ctx.fillText(String(num), 0, 10); ctx.restore();
  ctx.restore();
}

const FLIPS = [.55, 1.0];
export default {
  name: 'Shot 2 · Day 3',
  duration: 4,
  draw(ctx, t) {
    const zoom = 1.12 + .1 * Ease.inOutSine(prog(t, 0, 4));
    camera(ctx, { cx: lerp(540, 470, prog(t, 0, 4)), cy: lerp(930, 1010, prog(t, 0, 4)), zoom, t }, () => {
      drawOffice(ctx, t + 4, {
        mode: 'after',
        face: id => (id === 'mara' && t > 2.9 && t < 3.55) ? { look: [-1, .1], headTilt: -.06 } : {},
      });
    });
    // calendar: pops in, flips 1→2→3, then shrinks up to become the title tag
    let num = 1, squash = 0;
    FLIPS.forEach((f, i) => { if (t >= f + .1) num = i + 2; const d = Math.abs(t - (f + .1)); if (d < .1) squash = 1 - d / .1; });
    const mv = Ease.inOutCubic(prog(t, 1.55, 1.95));
    calendar(ctx, 540, lerp(780, 300, mv), pop(t, .05, .35) * lerp(1, .55, mv), num, squash);
    caption(ctx, 'Still no internet.', 540, 510, { size: 58, bg: '#FFD25A', scale: pop(t, 2.0, .35) });
    caption(ctx, 'Eli has sat here for 2 years.', 540, 1760, { size: 48, bg: '#FFFFFF', scale: pop(t, 2.6, .35) });
  },
  sound(S) {
    S.at(0, 'room', { dur: 4 });
    [.5, 1.5, 2.5, 3.5].forEach((c, i) => S.at(c, 'clock', { tock: i % 2 }));
    S.at(.05, 'pop', { pitch: .7 });
    FLIPS.forEach(f => S.at(f, 'flick'));
    S.at(1.55, 'whoosh', { dur: .4, gain: .18 });
    S.at(2.0, 'pop', { pitch: 1.1 });
    S.at(2.6, 'pop', { pitch: 1.25 });
  },
};
