// SHOT 9 · 0:35–0:41 · Infographic: "I WAS BUILT TO CARRY YOUR VOICES." The network breaks; everyone drifts into their own bubble.
import { fillStroke, INK } from '../graphics/draw.js';
import { signalCard } from '../graphics/ui.js';
import { iris, glow, burst, whipV } from '../engine/fx.js';
import { Ease, prog, pop, typed, lerp, rnd } from '../engine/easing.js';
import { CH, PAD } from './music.js';

export const MSG4 = 'I WAS BUILT TO CARRY YOUR VOICES.';
export const MSG5 = 'GO UP.';
const C = [540, 1140], CARD = .6, TYPE = .75, CARD_OUT = 4.85, BREAK = 3.0, BUBBLE = 4.0, GOUP = 5.1;
const COLORS = ['#E5484D', '#5FA36A', '#4F8CD6', '#E9A44C', '#A9788F', '#6F8C8A', '#FFD25A', '#E07A4F', '#8E7AA6', '#7BD88F', '#C49373', '#5D6C8C'];
// 12 people on a loose ring
const NODES = Array.from({ length: 12 }, (_, i) => {
  const a = i / 12 * Math.PI * 2 - Math.PI / 2, r = 320 + (rnd(i) - .5) * 70;
  return { x: C[0] + Math.cos(a) * r, y: C[1] + Math.sin(a) * r * 1.22, col: COLORS[i], a };
});
const EDGES = [];
for (let i = 0; i < 12; i++) { EDGES.push([i, (i + 1) % 12]); if (i % 2 === 0) EDGES.push([i, (i + 5) % 12]); }
const breakAt = k => BREAK + (rnd(k * 3.3) * .8 + k / EDGES.length * .8);          // staggered snapping
const mix = (a, b, k) => { const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return '#' + [0, 1, 2].map(i => Math.round(lerp(p(a, i), p(b, i), k)).toString(16).padStart(2, '0')).join(''); };

function person(ctx, x, y, col, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  fillStroke(ctx, col, c => { c.moveTo(-46, 52); c.quadraticCurveTo(-46, 6, 0, 6); c.quadraticCurveTo(46, 6, 46, 52); c.closePath(); }, 6);
  fillStroke(ctx, '#F3E2D3', c => c.arc(0, -22, 26, 0, Math.PI * 2), 6);
  ctx.restore();
}

export default {
  name: 'Shot 9 · The network breaks',
  duration: 6,
  draw(ctx, t) {
    ctx.fillStyle = '#17203B'; ctx.fillRect(0, 0, 1080, 1920);
    glow(ctx, C[0], C[1], 700, '#3C4E86', .5);
    const drift = Ease.inOutCubic(prog(t, BREAK + .2, 5.4));
    const pos = NODES.map((n, i) => { const out = 1 + .16 * drift; return [C[0] + (n.x - C[0]) * out + Math.sin(t * .9 + i) * 6, C[1] + (n.y - C[1]) * out + Math.cos(t * .8 + i) * 6]; });
    // edges: draw on, carry pulses, then snap
    EDGES.forEach(([a, b], k) => {
      const on = prog(t, .35 + k * .03, .75 + k * .03), br = breakAt(k), gone = t > br;
      if (on <= 0 || gone) { if (gone) { const [ax, ay] = pos[a], [bx, by] = pos[b]; burst(ctx, (ax + bx) / 2, (ay + by) / 2, prog(t, br, br + .35), { r0: 10, r1: 60, n: 6, color: '#FFB347', width: 6 }); } return; }
      const [ax, ay] = pos[a], [bx, by] = pos[b], ex = lerp(ax, bx, on), ey = lerp(ay, by, on);
      const flick = t > br - .25 ? (Math.floor(t * 40) % 2 ? .3 : 1) : 1;
      ctx.save(); ctx.globalAlpha = flick; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,179,71,.25)'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = '#FFB347'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
      // voice pulses travelling along the line
      if (on >= 1) for (const off of [0, .5]) {
        const p = ((t * .45 + rnd(k) + off) % 1), px = lerp(ax, bx, p), py = lerp(ay, by, p);
        fillStroke(ctx, '#FFFFFF', c => c.roundRect(px - 20, py - 15, 40, 30, 10), 4);
      }
      ctx.restore();
    });
    // people + their bubbles
    NODES.forEach((n, i) => {
      const [x, y] = pos[i], grey = Ease.inOutSine(prog(t, BREAK + .3, BREAK + 1.6));
      person(ctx, x, y, mix(n.col, '#6A7391', grey), 1.3 * pop(t, .05 + i * .03, .35));
      const bs = pop(t, BUBBLE + i * .06, .4);
      if (bs > 0) { ctx.save(); ctx.globalAlpha = .9; ctx.strokeStyle = '#BFD3FF'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y + 10, 100 * bs, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = .12; ctx.fillStyle = '#BFD3FF'; ctx.fill(); ctx.globalAlpha = .7; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x - 52 * bs, y - 40 * bs, 11 * bs, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    });
    // Signal cards
    const n1 = typed(t, TYPE);
    signalCard(ctx, MSG4, 540, 300, { size: 62, maxW: 820, scale: pop(t, CARD, .3, CARD_OUT), shown: n1, cursor: n1 < MSG4.length || Math.floor(t * 3) % 2 === 0, glitch: t > BREAK ? .25 : 0 });
    const n2 = typed(t, GOUP + .15, 14);
    signalCard(ctx, MSG5, 540, 300, { size: 96, scale: pop(t, GOUP, .3), shown: n2, cursor: n2 < MSG5.length || Math.floor(t * 3) % 2 === 0 });
    // iris opening out of Eli's pupil (the ink frame shot 8 ends on)
    iris(ctx, 540, 960, Ease.outCubic(prog(t, 0, .6)) * 1200, '#1E2235');
    whipV(ctx, prog(t, 5.72, 6), -1);   // camera whips UP into the climb
  },
  sound(S) {
    S.at(0, 'whoosh', { dur: .5, gain: .16, from: 300, to: 1800 });
    S.at(0, 'pad', { notes: PAD.F, dur: 3.2 });
    S.at(3.0, 'pad', { notes: PAD.Dm, dur: 3.2 });
    for (let i = 0; i < 12; i++) S.at(.05 + i * .03, 'pop', { pitch: 1.1 + i * .04, gain: .09 });
    S.at(CARD, 'chime');
    S.type(MSG4, TYPE);
    [1.0, 1.45, 1.9, 2.35, 2.8].forEach((k, i) => S.at(k, 'ping', { pitch: [1, 1.25, 1.5, 1.25, 1.12][i] }));
    EDGES.forEach((_, k) => S.at(breakAt(k), 'snap', { pitch: 1 - k * .02 }));
    for (let i = 0; i < 12; i++) S.at(BUBBLE + i * .06, 'pop', { pitch: .6 + i * .02, gain: .07 });
    [['A5', .8], ['G5', 1.6], ['E5', 2.4], ['C5', 3.2], ['B4', 3.9], ['A4', 4.6]].forEach(([n, k]) => S.at(k, 'piano', { n, gain: .12 }));
    S.at(GOUP - .1, 'buzz', { dur: .3 });
    S.at(GOUP, 'chime');
    S.type(MSG5, GOUP + .15, 14);
    S.at(GOUP + .2, 'arp', { notes: CH.E, gain: .12, step: .3 });
    S.at(5.7, 'whoosh', { dur: .35, gain: .2, from: 400, to: 3000 });
  },
};
