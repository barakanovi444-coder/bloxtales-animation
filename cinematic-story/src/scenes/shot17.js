// SHOT 17 · 1:20.5–1:25 · Zoom out over the city at dawn: windows light up, people start talking,
// and a new network forms — made of people this time (callback to shot 9).
import { drawCharacter } from '../characters/rig.js';
import { ELI, MARA } from '../characters/cast.js';
import { box, fillStroke, INK } from '../graphics/draw.js';
import { camera, glow } from '../engine/fx.js';
import { Ease, prog, pop, lerp, rnd, idle } from '../engine/easing.js';

const SKY = ['#9CC9E6', '#BFD8E8', '#F7D9AE', '#F6B98E', '#F29C84'];
const BCOL = ['#C98B86', '#B97C80', '#D49A8A', '#A9788F', '#C49373'];
const SPEED = 1000;                                       // how fast the wave of light/talk spreads (px/s)
// Buildings (world: our building's roof centre is (0,0))
const BUILDINGS = []; { let x = -2300, i = 0; while (x < 2300) { const w = 200 + rnd(i) * 160; const cx = x + w / 2;
  const roof = Math.abs(cx) < 200 ? 0 : -220 + rnd(i + 50) * 700; BUILDINGS.push({ x: Math.abs(cx) < 200 ? -230 : x, w: Math.abs(cx) < 200 ? 460 : w, roof, col: BCOL[i % 5], i }); x = Math.abs(cx) < 200 ? 230 + 8 : x + w + 8; i++; } }
// Pairs of people who start talking: on rooftops and on the street
const PAIRS = [];
BUILDINGS.forEach((b, i) => { if (Math.abs(b.x + b.w / 2) < 250 || rnd(i + 7) < .1) return; PAIRS.push({ x: b.x + b.w / 2, y: b.roof, i }); });
for (let k = 0; k < 12; k++) PAIRS.push({ x: -1650 + k * 300 + rnd(k + 90) * 80, y: 1980, i: 100 + k, street: true });
const WORDS = ['hi!', 'haha', 'hey', '...', 'you ok?', 'me too', 'tea?', 'oh!', 'same!'];
const dist = p => Math.hypot(p.x, p.y);
const appear = p => .35 + dist(p) / SPEED;
// connect each pair to its two nearest neighbours
const EDGES = []; PAIRS.forEach((a, i) => PAIRS.map((b, j) => [j, Math.hypot(a.x - b.x, a.y - b.y)]).filter(([j]) => j !== i).sort((u, v) => u[1] - v[1]).slice(0, 2)
  .forEach(([j]) => { if (!EDGES.some(([p, q]) => (p === j && q === i))) EDGES.push([i, j]); }));

function icon(ctx, x, y, col, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  fillStroke(ctx, col, c => { c.moveTo(-46, 52); c.quadraticCurveTo(-46, 6, 0, 6); c.quadraticCurveTo(46, 6, 46, 52); c.closePath(); }, 7);
  fillStroke(ctx, '#F3E2D3', c => c.arc(0, -22, 26, 0, Math.PI * 2), 7);
  ctx.restore();
}
function bubble(ctx, x, y, text, s) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = '800 46px Inter'; const w = ctx.measureText(text).width + 50;
  fillStroke(ctx, '#FFFFFF', c => { c.roundRect(-w / 2, -40, w, 80, 30); }, 6);
  fillStroke(ctx, '#FFFFFF', c => { c.moveTo(-14, 38); c.lineTo(0, 62); c.lineTo(14, 38); }, 6); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(-12, 30, 24, 10);
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore();
}

export default {
  name: 'Shot 17 · The city starts to talk',
  duration: 4.5,
  transitionIn: { type: 'dissolve', dur: .5 },
  draw(ctx, t) {
    const z = Ease.inOutCubic(prog(t, .1, 3.9));
    const zoom = 3.1 * Math.pow(.72 / 3.1, z);                // exponential zoom feels constant-speed
    camera(ctx, { cx: 0, cy: lerp(-80, 690, z), zoom, t }, () => {
      SKY.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-3000, -2600 + i * 600, 6000, 610); });
      glow(ctx, 520, -380, 1300, '#FFD9A0', .5); fillStroke(ctx, '#FFE3A1', c => c.arc(520, -380, 230, 0, Math.PI * 2), 9);
      // far layer
      for (let i = 0; i < 26; i++) { const x = -2600 + i * 210, h = 500 + rnd(i + 300) * 700; box(ctx, x, -300 - h + 900, 200, h + 2000, 6, '#E8B4A0', 7); }
      // buildings + windows lighting up outward from our rooftop
      for (const b of BUILDINGS) {
        box(ctx, b.x, b.roof, b.w, 2400, 6, b.col, 9);
        for (let wy = b.roof + 70; wy < 1880; wy += 120) for (let wx = b.x + 30; wx < b.x + b.w - 60; wx += 80) {
          const on = t > appear({ x: wx, y: wy }) + rnd(wx * .37 + wy) * .5;
          ctx.fillStyle = on ? '#FFE08A' : '#8E6A78'; ctx.fillRect(wx, wy, 40, 60);
          if (on) { glow(ctx, wx + 20, wy + 30, 60, '#FFE08A', .15);
            if (rnd(wx * 1.3 + wy * .7) > .8) { ctx.fillStyle = '#6B4A5A'; for (const dx of [11, 29]) { ctx.beginPath(); ctx.arc(wx + dx, wy + 38, 8, 0, 7); ctx.fill(); ctx.fillRect(wx + dx - 9, wy + 46, 18, 14); } } }
        }
      }
      // street
      ctx.fillStyle = '#C8968A'; ctx.fillRect(-3000, 1900, 6000, 160); ctx.fillStyle = '#8E6F88'; ctx.fillRect(-3000, 2060, 6000, 600);
      ctx.fillStyle = INK; ctx.fillRect(-3000, 1896, 6000, 9);
      // the new network: dotted lines between people who are talking
      EDGES.forEach(([a, b]) => { const A = PAIRS[a], B = PAIRS[b], t0 = Math.max(appear(A), appear(B)) + .25, p = Ease.outCubic(prog(t, t0, t0 + .5));
        if (p <= 0) return; const ay = A.y - 60, by = B.y - 60;
        ctx.save(); ctx.strokeStyle = '#FFB347'; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.setLineDash([2, 38]);
        ctx.beginPath(); ctx.moveTo(A.x, ay); ctx.lineTo(lerp(A.x, B.x, p), lerp(ay, by, p)); ctx.stroke(); ctx.restore(); });
      // pairs
      PAIRS.forEach((p, k) => { const s = pop(t, appear(p), .35), y = p.street ? p.y - 60 : p.y - 74;
        if (s <= 0) return;
        icon(ctx, p.x - 70, y, BCOL[(k + 2) % 5] === p.col ? '#5FA36A' : ['#E5484D', '#4F8CD6', '#5FA36A', '#E9A44C', '#8E7AA6'][k % 5], 1.45 * s);
        icon(ctx, p.x + 70, y, ['#FFD25A', '#E07A4F', '#6F8C8A', '#A9788F', '#4F8CD6'][k % 5], 1.45 * s);
        bubble(ctx, p.x + (k % 2 ? 50 : -50), y - 200, WORDS[k % WORDS.length], 1.5 * pop(t, appear(p) + .2, .3)); });
      // Eli & Mara on our rooftop, still laughing
      const id = idle(t, 2);
      for (const [cast, x, look, seed] of [[ELI, -48, [1, 0], 2], [MARA, 48, [-1, 0], 4]]) drawCharacter(ctx, cast, { x, y: -6, scale: .2, bob: idle(t, seed).bob, expression: 'laugh', look, headTilt: x < 0 ? -.08 : .08, pose: { legs: 'sit', armL: [-.05, .6], armR: [.05, -.6] } });
    });
  },
  sound(S) {
    S.at(0, 'murmur', { dur: 4.7, gain: .045 });
    S.at(0, 'pad', { notes: ['C3', 'G3', 'C4', 'E4'], dur: 4.6, gain: .06 });
    S.at(.1, 'arp', { notes: ['C4', 'G4', 'E5'], gain: .13 });
    S.at(1.6, 'arp', { notes: ['A3', 'E4', 'C5'], gain: .13 });
    S.at(3.1, 'arp', { notes: ['F3', 'C4', 'A4'], gain: .13 });
    PAIRS.map(appear).sort((a, b) => a - b).filter(a => a < 4.4).forEach((a, i) => { S.at(a + .2, 'pop', { pitch: 1.1 + (i % 6) * .08, gain: .06 });
      if (i % 2 === 0) S.at(a + .2, 'glock', { n: ['C6', 'E6', 'G6', 'A6', 'D6'][i % 5], gain: .04 }); });
    [.5, 1.8, 3.2].forEach((k, i) => S.at(k, 'bird', { pitch: .9 + i * .12 }));
  },
};
