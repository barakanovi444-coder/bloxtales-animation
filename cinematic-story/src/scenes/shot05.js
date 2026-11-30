// SHOT 5 · 0:15–0:18 · Title: signal bars drop to zero, glitch, reassemble into THE LAST SIGNAL.
import { box, INK } from '../graphics/draw.js';
import { glitch, whip } from '../engine/fx.js';
import { Ease, prog, pop, clamp } from '../engine/easing.js';

export const SUNSET = '#F2B38F';
const DROPS = [.25, .45, .65, .85], SNAP = 1.3;
const BAR_COLS = ['#E5484D', '#F28B3C', '#FFD25A', '#7BD88F'];

export default {
  name: 'Shot 5 · Title',
  duration: 3,
  draw(ctx, t) {
    ctx.fillStyle = '#17203B'; ctx.fillRect(0, 0, 1080, 1920);
    // expanding signal rings after the snap
    for (let i = 0; i < 4; i++) {
      const p = (t - SNAP - i * .3) / 1.6; if (p <= 0 || p >= 1) continue;
      ctx.strokeStyle = '#FFB347'; ctx.globalAlpha = (1 - p) * .5; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(540, 760, 120 + p * 700, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }
    // bars
    const left = t < SNAP ? 4 - DROPS.filter(d => t >= d).length : 4;
    const snapS = t >= SNAP ? Ease.outBack(prog(t, SNAP, SNAP + .35)) : 1;
    ctx.save(); ctx.translate(540, 760); ctx.scale(2.6, 2.6);
    for (let i = 0; i < 4; i++) {
      const di = 3 - i;                       // tallest bar drops first
      let y = 0, a = 1, col = t >= SNAP ? '#FFB347' : BAR_COLS[Math.max(0, left - 1)];
      if (t < SNAP && t >= DROPS[di]) { const p = prog(t, DROPS[di], DROPS[di] + .35); y = Ease.inQuad(p) * 160; a = 1 - p; }
      if (t >= SNAP) { const p = prog(t, SNAP + i * .05, SNAP + i * .05 + .3); y = (1 - Ease.outBack(p)) * -120; a = clamp(p * 3); }
      ctx.globalAlpha = a;
      const h = 30 + i * 22;
      ctx.save(); ctx.translate(-60 + i * 32 + 12, 52 + y); ctx.scale(snapS, snapS);
      box(ctx, -12, -h, 24, h, 6, col, 5); ctx.restore();
    }
    ctx.restore(); ctx.globalAlpha = 1;
    // title letters pop in, staggered
    const line = (txt, y, size, col, t0) => {
      ctx.font = `900 ${size}px Inter`; ctx.textBaseline = 'middle';
      const total = ctx.measureText(txt).width; let x = 540 - total / 2;
      [...txt].forEach((ch, i) => {
        const w = ctx.measureText(ch).width, s = pop(t, t0 + i * .035, .3);
        if (s > 0) { ctx.save(); ctx.translate(x + w / 2, y); ctx.scale(s, s); ctx.textAlign = 'center';
          ctx.lineWidth = size * .14; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.strokeText(ch, 0, 0);
          ctx.fillStyle = col; ctx.fillText(ch, 0, 0); ctx.restore(); }
        x += w;
      });
    };
    line('THE LAST', 1120, 130, '#FFFFFF', SNAP + .1);
    line('SIGNAL', 1300, 210, '#FFB347', SNAP + .3);
    glitch(ctx, t < SNAP ? prog(t, .95, 1.05) * (1 - prog(t, 1.25, SNAP)) : prog(t, 0, .12) > 0 && t < .12 ? 1 - t / .12 : 0, Math.floor(t * 30));
    whip(ctx, prog(t, 2.72, 3), 1, SUNSET);   // flashes to the sunset tone shot 6 opens on
  },
  sound(S) {
    DROPS.forEach((d, i) => S.at(d, 'drop', { pitch: 1 - i * .15 }));
    S.at(.6, 'riser', { dur: .7 });
    S.at(.95, 'glitch', { dur: .3 });
    S.at(SNAP, 'boom', { gain: .75 });
    S.at(SNAP, 'chime', { gain: .35 });
    S.at(2.72, 'whoosh', { dur: .35, gain: .3 });
  },
};
