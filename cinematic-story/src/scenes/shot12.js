// SHOT 12 · 0:53–0:58 · "LOOK UP." — Eli lifts his eyes; the camera crosses the empty rooftop to Mara.
import { drawRooftop, FLOOR_Y, LEDGE_Y } from './rooftop.js';
import { signalCard, label } from '../graphics/ui.js';
import { camera, fade, glow } from '../engine/fx.js';
import { Ease, prog, pop, typed, lerp } from '../engine/easing.js';
import { fillStroke } from '../graphics/draw.js';

export const MSG8 = 'LOOK UP.';
const CARD = .15, TYPE = .35, LIFT = .95, PAN = [1.35, 2.75], PUSH = [2.75, 5.5], LABEL = 3.5, TEAR = 3.0, ELI_X = 640;
const MARA_X = 1500, MS = .6, M_HEAD = [MARA_X, LEDGE_Y - 300 * MS];

function cam(t) {
  const a = { cx: ELI_X + 10, cy: 1240, zoom: 2.0 }, b = { cx: 1080, cy: 1170, zoom: .92 }, c = { cx: 1500, cy: 930, zoom: 1.75 };
  const p = Ease.inOutCubic(prog(t, ...PAN)), q = Ease.inOutSine(prog(t, ...PUSH));
  const mix = (k) => lerp(lerp(a[k], b[k], p), c[k], q);
  return { cx: mix('cx'), cy: mix('cy'), zoom: mix('zoom') };
}

export default {
  name: 'Shot 12 · Look up',
  duration: 5.5,
  draw(ctx, t) {
    const cv = cam(t);
    const lift = Ease.inOutSine(prog(t, LIFT, LIFT + .5));
    const eli = { expression: t > LIFT + .2 ? 'surprised' : 'teary', look: [lerp(0, .85, lift), lerp(.8, -.55, lift)], headTilt: lerp(.06, -.06, lift), headX: lerp(0, 12, lift) };
    // Mara: lost in thought; the tear falls; she never looks up
    const mara = { expression: t > 2.4 ? 'teary' : 'sad', look: [-.1, .7], headTilt: .07, scale: MS, x: MARA_X };
    camera(ctx, { ...cv, t }, () => {
      drawRooftop(ctx, t, { eli: { ...eli, x: ELI_X }, mara, maraX: MARA_X, moonX: 1580, moonY: 760, wind: 1 - prog(t, 1.2, 2.2),
        afterMara: m => {   // a single tear sliding down her cheek and falling
          const p = prog(t, TEAR, TEAR + 1.3); if (p <= 0 || p >= 1) return;
          const x = m.x - 52 * MS, y = M_HEAD[1] + 64 * MS + Ease.inQuad(p) * 120 * MS;
          fillStroke(ctx, '#8FD3FF', c => { c.moveTo(x, y - 12 * MS * 2); c.quadraticCurveTo(x + 9, y, x, y + 8); c.quadraticCurveTo(x - 9, y, x, y - 12 * MS * 2); }, 3);
        } });
    });
    // the world closes in around her: a soft vignette tightens during the push
    const v = Ease.inOutSine(prog(t, PUSH[0], PUSH[1]));
    if (v > 0) { const g = ctx.createRadialGradient(540, 980, 260, 540, 980, 1150); g.addColorStop(0, 'rgba(5,8,20,0)'); g.addColorStop(1, `rgba(5,8,20,${.75 * v})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); }
    const n = typed(t, TYPE, 8);
    signalCard(ctx, MSG8, 540, 320, { size: 92, scale: pop(t, CARD, .35, 1.45, .3), shown: n, glitch: .2, cursor: n < MSG8.length || Math.floor(t * 3) % 2 === 0 });
    // label pointing at Mara (screen-space position of her head)
    const hx = (M_HEAD[0] - cv.cx) * cv.zoom + 540, hy = (M_HEAD[1] - cv.cy) * cv.zoom + 960;
    const ls = pop(t, LABEL, .45);
    if (ls > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, ls); ctx.translate(540, 1640); ctx.scale(ls, ls); ctx.translate(-540, -1640);
      label(ctx, ['MARA', 'Desk next to yours.', '2 years. 0 conversations.'], 540, 1640, hx, hy + 140, { size: 40 }); ctx.restore(); }
    fade(ctx, .25 * (1 - prog(t, 0, .4)), '#000');
  },
  sound(S) {
    S.at(0, 'wind', { dur: 2.2, gain: .09, fadeOut: 1 });
    S.at(0, 'buzz', { dur: .25, gain: .3 });
    S.at(CARD, 'chime', { detune: 90, gain: .16 });
    S.type(MSG8, TYPE, 8);
    S.at(.4, 'heartbeat', { gain: .45 }); S.at(1.25, 'heartbeat', { gain: .4 });
    S.at(LIFT, 'breath', { dur: .9, gain: .06 });
    S.at(PAN[0], 'whoosh', { dur: 1.2, gain: .08, from: 300, to: 900 });
    // the reveal: strings swell, then one held note for Mara
    S.at(1.3, 'pad', { notes: ['F2', 'A3', 'C4', 'E4'], dur: 3.6, gain: .075 });
    S.at(1.55, 'arp', { notes: ['C5', 'E5', 'A5'], step: .45, gain: .13 });
    S.at(TEAR + .4, 'sniff');
    S.at(LABEL, 'pop', { pitch: .75, gain: .14 });
    S.at(3.9, 'piano', { n: 'A4', gain: .11, dur: 3 });
  },
};
