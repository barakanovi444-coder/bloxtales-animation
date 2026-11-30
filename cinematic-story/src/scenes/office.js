// The open-plan office set (shots 1, 2, 4 and later 10).
import { drawCharacter } from '../characters/rig.js';
import { ELI, MARA, extra } from '../characters/cast.js';
import { box, INK } from '../graphics/draw.js';
import { wifiIcon } from '../graphics/ui.js';
import { chairBack, desk, laptop, mug, plant, deskLamp, skyline } from './props.js';
import { idle, prog, Ease, pop } from '../engine/easing.js';
import { burst, glow, tint } from '../engine/fx.js';

export const EXTRAS = [
  extra({ shirt: '#7C8597' }),
  extra({ shirt: '#8E7F95', hair: '#5A4B42', hairStyle: 'long', skin: '#D8C2B5' }),
  extra({ shirt: '#6F8C8A', hairStyle: 'bald', skin: '#9C7E6C', glasses: true }),
];
// People in wave order (left → right). Back row is small and further away.
export const PEOPLE = [
  { id: 'x0', cast: EXTRAS[0], x: 220, y: 930, s: .36, row: 'back', seed: 1 },
  { id: 'eli', cast: ELI, x: 300, y: 1500, s: .8, row: 'front', seed: 2 },
  { id: 'x1', cast: EXTRAS[1], x: 540, y: 930, s: .36, row: 'back', seed: 3 },
  { id: 'mara', cast: MARA, x: 790, y: 1500, s: .8, row: 'front', seed: 4 },
  { id: 'x2', cast: EXTRAS[2], x: 860, y: 930, s: .36, row: 'back', seed: 5 },
];
const PAL = {
  before: { wall: '#D3E2F1', win: '#EEF6FC', city: '#B4C6DE', floor: '#A7B4C9' },
  after: { wall: '#B7C3D6', win: '#DDE8F4', city: '#9FB0CB', floor: '#8E99AF' },
};
const SIT = { legs: 'sit', armL: [-.18, 1.18], armR: [.18, -1.18] };

/**
 * o.mode: 'before' | 'after'
 * o.popAt(id) -> time the person's Wi-Fi icon pops (before-mode), or undefined
 * o.typing(id) -> bool
 * o.face(id)  -> { expression, look, headTilt, headX, mouth }
 */
export function drawOffice(ctx, t, o = {}) {
  const mode = o.mode || 'after', P = PAL[mode];
  const popAt = o.popAt || (() => undefined), typing = o.typing || (() => false), face = o.face || (() => ({}));
  const isOff = p => mode === 'after' || (popAt(p.id) !== undefined && t >= popAt(p.id));

  // room
  ctx.fillStyle = P.wall; ctx.fillRect(-400, -400, 1880, 2720);
  box(ctx, 80, 150, 920, 560, 24, P.win);
  ctx.save(); ctx.beginPath(); ctx.roundRect(80, 150, 920, 560, 24); ctx.clip();
  skyline(ctx, 60, 740, 1000, { color: P.city, seed: 5, maxH: 480, minH: 200 }); ctx.restore();
  box(ctx, 80, 150, 920, 560, 24, null); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(540, 150); ctx.lineTo(540, 710); ctx.stroke();
  ctx.fillStyle = P.floor; ctx.fillRect(-400, 990, 1880, 1400);
  ctx.fillStyle = INK; ctx.fillRect(-400, 986, 1880, 7);

  const person = p => {
    const id = idle(t, p.seed), f = face(p.id) || {};
    let pose = SIT;
    if (typing(p.id)) {
      const k = t * 19 + p.seed * 3;
      pose = { legs: 'sit', armL: [-.18 + Math.sin(k) * .04, 1.18 + Math.sin(k * 1.3) * .16], armR: [.18 + Math.cos(k * .9) * .04, -1.18 + Math.sin(k * 1.1 + 1) * .16] };
    }
    drawCharacter(ctx, p.cast, {
      x: p.x, y: p.y, scale: p.s, pose, bob: id.bob, blink: id.blink,
      headTilt: id.headTilt + (f.headTilt || 0), headX: f.headX, headY: f.headY,
      expression: f.expression || (mode === 'before' ? 'neutral' : 'numb'),
      look: f.look || (mode === 'before' && !isOff(p) ? [0, .7] : undefined), mouth: f.mouth,
    });
  };
  const lidIcon = (p, lidY, sc) => {
    if (!isOff(p)) return;
    const pa = popAt(p.id), s = mode === 'after' ? 1 : pop(t, pa + .12, .3);
    if (s > 0) wifiIcon(ctx, p.x, lidY, sc * s, { broken: true });
  };
  const screenGlow = (p, y, r) => { if (!isOff(p)) glow(ctx, p.x, y, r, '#BFE3FF', .55); };

  // back row
  const back = PEOPLE.filter(p => p.row === 'back');
  back.forEach(p => chairBack(ctx, p.x, p.y, .36));
  back.forEach(person);
  back.forEach(p => screenGlow(p, 830, 110));
  box(ctx, 40, 916, 1000, 22, 8, '#C9B08F'); box(ctx, 56, 936, 968, 54, 8, '#B39773');
  back.forEach(p => { laptop(ctx, p.x, 920, .36); lidIcon(p, 887, .32); });

  // front row
  const front = PEOPLE.filter(p => p.row === 'front');
  front.forEach(p => chairBack(ctx, p.x, 1500, .8, '#2F3547'));
  front.forEach(person);
  front.forEach(p => screenGlow(p, 1300, 230));
  desk(ctx, 540, 1480, 1180);
  box(ctx, 532, 1280, 16, 202, 6, '#7F889C');
  front.forEach(p => { laptop(ctx, p.x, 1484, .72); lidIcon(p, 1420, .62); });
  mug(ctx, 490, 1482, .7, '#E07A4F'); plant(ctx, 990, 1482, .55); deskLamp(ctx, 80, 1482, .7);

  // floating Wi-Fi icons (before-mode) with pop wave
  if (mode === 'before') for (const p of PEOPLE) {
    const pa = popAt(p.id), ix = p.x, iy = p.row === 'back' ? 735 : 1065, sc = p.row === 'back' ? .42 : .6;
    const fl = Math.sin(t * 2.5 + p.seed) * 8;
    let s = 1;
    if (pa !== undefined && t >= pa) { const k = t - pa; s = k < .07 ? 1 + 4 * k : k < .15 ? 1.28 * (1 - (k - .07) / .08) : 0; }
    if (s > 0) wifiIcon(ctx, ix, iy + fl, sc * s, { color: '#FFFFFF' });
    if (pa !== undefined) burst(ctx, ix, iy + fl, prog(t, pa + .07, pa + .4), { r0: 40 * sc / .6, r1: 120 * sc / .6, n: 9 });
  }
  if (mode === 'after') tint(ctx, '#E3E8F5');
}
