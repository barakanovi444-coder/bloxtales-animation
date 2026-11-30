// SHOT 7 · 0:24–0:29 · Café window: 12 people, 0 conversations. Eli watches from outside.
import { drawCharacter } from '../characters/rig.js';
import { ELI, extra } from '../characters/cast.js';
import { box, fillStroke, INK } from '../graphics/draw.js';
import { caption, wifiIcon } from '../graphics/ui.js';
import { laptop, skyBands } from './props.js';
import { camera, glow, tint } from '../engine/fx.js';
import { Ease, prog, pop, idle, lerp, blink } from '../engine/easing.js';
import { CH } from './music.js';
import { SKY } from './street.js';

const SHIRTS = ['#7C8597', '#8E7F95', '#6F8C8A', '#97918A', '#8A7F6E', '#6E7FA0', '#9A8296'];
const HAIR = ['#3E4150', '#5A4B42', '#2A2A30', '#6B4A3A', '#4A3A30'];
const SKIN = ['#B9A9A0', '#D8C2B5', '#9C7E6C', '#C9A48C', '#E0C7B8'];
const STYLE = ['short', 'long', 'bald', 'short', 'long'];
const mk = i => extra({ shirt: SHIRTS[i % 7], hair: HAIR[i % 5], skin: SKIN[(i * 3) % 5], hairStyle: STYLE[(i * 2) % 5], glasses: i % 4 === 2 });
// 7 at the back counter, 5 at the window counter = 12
const BACK = Array.from({ length: 7 }, (_, i) => ({ cast: mk(i + 5), x: 175 + i * 122, y: 1010, s: .3, seed: 30 + i }));
const FRONT = Array.from({ length: 5 }, (_, i) => ({ cast: mk(i), x: 190 + i * 175, y: 1270, s: .44, seed: 40 + i }));
const PEOPLE = [...FRONT, ...BACK];
const COUNT0 = 1.0, COUNT_STEP = .075, ZERO = 2.4;
const headPos = p => [p.x, p.y - 300 * p.s - 150 * p.s];

export default {
  name: 'Shot 7 · Conversations: 0',
  duration: 5,
  transitionIn: { type: 'dissolve', dur: .45 },
  draw(ctx, t) {
    const k = Ease.inOutSine(prog(t, 0, 5));
    camera(ctx, { cx: 540, cy: lerp(720, 760, k), zoom: lerp(1, 1.08, k), t }, () => {
      ctx.fillStyle = SKY[0]; ctx.fillRect(-300, -600, 1680, 700); skyBands(ctx, 1080, 400, SKY.slice(0, 3));
      // facade
      box(ctx, -300, 120, 1680, 1500, 0, '#B27C7A');
      ctx.strokeStyle = 'rgba(30,34,53,.18)'; ctx.lineWidth = 4;
      for (let y = 150; y < 1500; y += 56) for (let x = -300 + ((y / 56) % 2) * 60; x < 1380; x += 120) { ctx.strokeRect(x, y, 120, 56); }
      // awning + sign
      ctx.save(); ctx.beginPath(); ctx.rect(40, 330, 1000, 120); ctx.clip();
      for (let sx = 40, i = 0; sx < 1040; sx += 62, i++) { ctx.fillStyle = i % 2 ? '#F3EFE6' : '#E5484D'; ctx.fillRect(sx, 330, 62, 120); }
      ctx.restore(); box(ctx, 40, 330, 1000, 120, 10, null);
      for (let sx = 40; sx < 1040; sx += 62) fillStroke(ctx, '#E5484D', c => c.arc(sx + 31, 450, 31, 0, Math.PI), 6);
      box(ctx, 330, 190, 420, 110, 20, '#2E3140'); ctx.fillStyle = '#FFD25A'; ctx.font = '900 76px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CAFÉ', 560, 248);
      fillStroke(ctx, '#F3EFE6', c => { c.moveTo(380, 220); c.lineTo(450, 220); c.lineTo(442, 278); c.lineTo(388, 278); c.closePath(); }, 5);
      // interior through the window
      ctx.save(); ctx.beginPath(); ctx.roundRect(70, 500, 940, 860, 16); ctx.clip();
      ctx.fillStyle = '#5A4A63'; ctx.fillRect(70, 500, 940, 860);
      for (const lx of [250, 540, 830]) { ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(lx, 500); ctx.lineTo(lx, 600); ctx.stroke(); fillStroke(ctx, '#8C8FA3', c => { c.moveTo(lx - 45, 640); c.lineTo(lx + 45, 640); c.lineTo(lx + 25, 600); c.lineTo(lx - 25, 600); c.closePath(); }, 5); }
      box(ctx, 90, 700, 900, 120, 10, '#4A3D55', 5);   // menu board
      ctx.fillStyle = '#F3EFE6'; ctx.font = '800 36px Inter'; ctx.fillText('NO WI-FI · SORRY', 540, 762);
      const person = p => { const id = idle(t, p.seed); drawCharacter(ctx, p.cast, { x: p.x, y: p.y, scale: p.s, bob: id.bob, blink: id.blink, headTilt: id.headTilt, expression: 'numb', look: [0, .85], pose: { legs: 'sit', armL: [-.18, 1.18], armR: [.18, -1.18] } }); };
      BACK.forEach(person); box(ctx, 70, 990, 940, 30, 6, '#8C6A55'); BACK.forEach(p => laptop(ctx, p.x, 994, .3));
      FRONT.forEach(person); box(ctx, 70, 1250, 940, 40, 8, '#A07A60'); FRONT.forEach(p => { laptop(ctx, p.x, 1254, .44); wifiIcon(ctx, p.x, 1216, .4, { broken: true }); });
      tint(ctx, '#C9B7D6', .55);   // dim interior
      // glass reflections
      ctx.strokeStyle = 'rgba(255,240,230,.25)'; ctx.lineWidth = 26;
      for (const gx of [160, 520, 760]) { ctx.beginPath(); ctx.moveTo(gx, 1360); ctx.lineTo(gx + 300, 500); ctx.stroke(); }
      ctx.restore();
      box(ctx, 70, 500, 940, 860, 16, null, 12);
      box(ctx, 40, 1350, 1000, 50, 10, '#8C5A55');           // sill
      ctx.fillStyle = '#C9A9A8'; ctx.fillRect(-300, 1500, 1680, 900); ctx.fillStyle = INK; ctx.fillRect(-300, 1496, 1680, 7);
      // number badges above heads as they're counted
      PEOPLE.forEach((p, i) => {
        const s = pop(t, COUNT0 + i * COUNT_STEP, .25, ZERO + .3 + i * .02); if (s <= 0) return;
        const [hx, hy] = headPos(p), r = p.s > .35 ? 30 : 24;
        ctx.save(); ctx.translate(hx, hy - 40); ctx.scale(s, s);
        fillStroke(ctx, t > ZERO ? '#E5484D' : '#FFFFFF', c => c.arc(0, 0, r, 0, Math.PI * 2), 5);
        ctx.fillStyle = t > ZERO ? '#FFFFFF' : INK; ctx.font = `900 ${r * 1.1}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), 0, 2);
        ctx.restore();
      });
      tint(ctx, '#F7DCCB', .5);   // sunset warmth
      glow(ctx, -100, 300, 900, '#FFD9A0', .35);
    });
    // Eli in the foreground (moves more than the window → parallax push-in)
    const ek = Ease.inOutSine(prog(t, 0, 5)), id = idle(t, 2);
    const sad = t > ZERO + .25;
    camera(ctx, { cx: lerp(540, 570, ek), cy: 960, zoom: lerp(1, 1.08, ek), t }, () => {
      drawCharacter(ctx, ELI, { x: 150, y: 2010, scale: 1.2, bob: id.bob, blink: blink(t, 5), headTilt: (sad ? .1 : .04) + id.headTilt,
        expression: sad ? 'sad' : 'curious', look: [.7, sad ? .2 : -.5], headX: 14, phone: 'amber', pose: { armL: [.12, 0], armR: [.25, -2.34], holdR: 'phone' } });
      glow(ctx, 190, 1610, 260, '#FFB347', .4);
    });
    // counters
    const n = Math.max(0, Math.min(12, Math.floor((t - COUNT0) / COUNT_STEP) + 1));
    caption(ctx, `PEOPLE IN THE ROOM: ${n}`, 540, 115, { size: 54, bg: '#FFFFFF', scale: pop(t, COUNT0 - .2, .3) });
    const zs = t >= ZERO ? lerp(1.8, 1, Ease.inQuad(prog(t, ZERO, ZERO + .14))) : 0;
    caption(ctx, 'CONVERSATIONS: 0', 540, 250, { size: 64, bg: '#E5484D', color: '#FFFFFF', scale: zs, rot: -.03 });
  },
  sound(S) {
    S.at(0, 'street', { dur: 5 });
    S.at(.3, 'typing', { dur: 4.5, density: 9, gain: .03 });   // muffled keys behind glass
    for (let i = 0; i < 12; i++) S.at(COUNT0 + i * COUNT_STEP, 'pop', { pitch: .9 + i * .05, gain: .14 });
    S.at(COUNT0 - .2, 'pop', { pitch: .8, gain: .2 });
    S.at(ZERO, 'bonk');
    S.at(.9, 'arp', { notes: CH.Am });
    S.at(2.6, 'arp', { notes: CH.F, gain: .13 });
    S.at(4.2, 'arp', { notes: CH.E, gain: .13 });
  },
};
