// SHOT 10 · 0:41–0:46 · Building cross-section: Eli runs up floor by floor. "Wait... this is MY building."
import { drawCharacter } from '../characters/rig.js';
import { ELI } from '../characters/cast.js';
import { box, fillStroke, INK } from '../graphics/draw.js';
import { caption, label, wifiIcon } from '../graphics/ui.js';
import { laptop, plant, skyline } from './props.js';
import { EXTRAS } from './office.js';
import { camera, glow, whipV, tint } from '../engine/fx.js';
import { Ease, prog, pop, lerp, idle, rnd } from '../engine/easing.js';
import { PAD } from './music.js';

const FH = 560, BASE = 3200, FLOORS = 4, ROOF = BASE - FLOORS * FH;        // roof slab at y 960
const XL = 110, XR = 430, S = .55;
const fb = k => BASE - k * FH;                                              // floor bottom (slab) y
// Zig-zag stair path: 2 flights per floor. Point i: even = left-bottom of a floor, odd = right landing.
const PTS = []; for (let k = 0; k <= FLOORS; k++) { PTS.push([XL, fb(k)]); if (k < FLOORS) PTS.push([XR, fb(k) - FH / 2]); }
function along(u) { const i = Math.min(PTS.length - 2, Math.floor(u)), f = u - i, a = PTS[i], b = PTS[i + 1]; return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), dir: b[0] > a[0] ? 1 : -1 }; }
const U0 = 1.3, U1 = PTS.length - 1, CLIMB = [.2, 4.0], DOOR = 4.35, FLASH = 4.6;
const SKYC = ['#121A33', '#17203B', '#243257', '#3C3F72', '#6E6596', '#A889B5', '#D99AA6'];
const WALLS = ['#C9B9C9', '#B7C3D6', '#A9B4CF', '#6E7799'];

function eliPos(t) {
  if (t < DOOR - .25) { const u = lerp(U0, U1, Ease.inOutSine(prog(t, CLIMB[0], CLIMB[1]))); return along(u); }
  return { x: lerp(XL, 250, Ease.inOutSine(prog(t, CLIMB[1], DOOR))), y: ROOF, dir: 1 };
}

function room(ctx, k, t) {
  const top = fb(k + 1), bot = fb(k);
  box(ctx, 490, top, 520, FH, 0, WALLS[k], 0);
  box(ctx, 70, top, 400, FH, 0, '#8E93AD', 0);                              // stairwell wall
  // window on the far wall shows the sky at this height
  box(ctx, 860, top + 90, 110, 170, 10, SKYC[Math.min(6, 6 - k * 1.5 | 0)]);
  const y = bot - 20;
  if (k === 0) {                                                            // lobby
    box(ctx, 520, y - 300, 150, 300, 8, '#9AA1B2'); box(ctx, 595 - 3, y - 300, 6, 300, 0, INK, 0);
    box(ctx, 525, y - 380, 140, 56, 10, '#E5484D'); ctx.fillStyle = '#FFF'; ctx.font = '900 22px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('OUT OF', 595, y - 362); ctx.fillText('ORDER', 595, y - 340);
    box(ctx, 700, y - 130, 260, 130, 10, '#C49373'); plant(ctx, 960, y, .6);
  } else if (k === 1) {                                                     // Eli's office — two empty chairs
    const seat = (x, cast, sd) => { const id = idle(t, sd); drawCharacter(ctx, cast, { x, y: y - 105, scale: .36, bob: id.bob, blink: id.blink, expression: 'numb', look: [0, .8], pose: { legs: 'sit', armL: [-.18, 1.18], armR: [.18, -1.18] } }); };
    seat(560, EXTRAS[0], 1); seat(700, EXTRAS[1], 3);
    box(ctx, 800, y - 230, 50, 110, 12, '#2F3547'); box(ctx, 900, y - 230, 50, 110, 12, '#2F3547');   // empty chairs
    box(ctx, 500, y - 120, 500, 22, 6, '#C9B08F');
    for (const lx of [560, 700, 825, 925]) { laptop(ctx, lx, y - 116, .3); wifiIcon(ctx, lx, y - 143, .24, { broken: true }); }
  } else if (k === 2) {                                                     // meeting room
    box(ctx, 600, top + 110, 300, 170, 10, '#F3EFE6'); ctx.fillStyle = INK; ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.fillText('Q3 SYNC', 750, top + 200);
    [560, 680, 820, 940].forEach((x, i) => { const id = idle(t, 20 + i); drawCharacter(ctx, EXTRAS[i % 3], { x, y: y - 105, scale: .34, bob: id.bob, blink: id.blink, expression: 'numb', look: [0, .9], phone: 'off', pose: { legs: 'sit', armL: [-.25, 2.34], armR: [.25, -2.34], holdR: 'phone' } }); });
    box(ctx, 510, y - 110, 480, 26, 8, '#8C6A55');
  } else {                                                                  // server room — the dead internet
    box(ctx, 560, top + 70, 220, 40, 10, '#2C2F3A'); ctx.fillStyle = '#E5484D'; ctx.font = '900 24px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SERVER ROOM', 670, top + 91);
    for (let r = 0; r < 4; r++) { const x = 520 + r * 120; box(ctx, x, top + 140, 96, FH - 160, 8, '#3A3D47');
      for (let j = 0; j < 9; j++) { const on = (Math.floor(t * 3 + rnd(r * 9 + j) * 6) % 3) === 0; ctx.fillStyle = on ? '#E5484D' : '#5A2A30'; ctx.beginPath(); ctx.arc(x + 22, top + 175 + j * 38, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#555B70'; ctx.fillRect(x + 36, top + 170 + j * 38, 46, 8); } }
  }
}

function stairs(ctx) {
  for (let i = 0; i < PTS.length - 1; i++) {
    const [ax, ay] = PTS[i], [bx, by] = PTS[i + 1];
    fillStroke(ctx, '#5D6C8C', c => { c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(bx, by + 46); c.lineTo(ax, ay + 46); c.closePath(); }, 6);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath();                          // step notches
    const n = 9; for (let s = 0; s <= n; s++) { const x = lerp(ax, bx, s / n), yy = lerp(ay, by, s / n); if (s) ctx.lineTo(x, yy); ctx.moveTo(x, yy); ctx.lineTo(x + (bx > ax ? 1 : -1) * (Math.abs(bx - ax) / n), yy); } ctx.stroke();
    ctx.strokeStyle = '#2F3547'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ax, ay - 90); ctx.lineTo(bx, by - 90); ctx.stroke();   // handrail
  }
}

export default {
  name: 'Shot 10 · Go up',
  duration: 5,
  draw(ctx, t) {
    const e = eliPos(t);
    const camY = Math.min(e.y - 160, BASE - 800) - 60 * Ease.inOutSine(prog(t, CLIMB[1], 5));
    camera(ctx, { cx: 540, cy: camY, zoom: 1, t }, () => {
      // sky outside, darker the higher we go
      SKYC.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-300, -800 + i * 560, 1680, 570); });
      fillStroke(ctx, '#F3EFD8', c => c.arc(820, 420, 80, 0, 7)); glow(ctx, 820, 420, 260, '#C9D4FF', .3);
      skyline(ctx, -200, 1200, 1500, { color: '#1A2246', seed: 61, maxH: 420, minH: 150 });
      // building
      ctx.fillStyle = '#3A4260'; ctx.fillRect(-300, BASE, 1680, 900);
      box(ctx, 50, ROOF - 10, 980, BASE - ROOF + 10, 0, '#4A5375', 0);
      for (let k = 0; k < FLOORS; k++) room(ctx, k, t);
      box(ctx, 470, ROOF, 20, BASE - ROOF, 0, '#4A5375', 0);
      for (let k = 0; k <= FLOORS; k++) box(ctx, 40, fb(k) - 20, 1000, 40, 6, '#5D6C8C');   // slabs
      box(ctx, 40, ROOF, 20, BASE - ROOF, 0, INK, 0); box(ctx, 1020, ROOF, 20, BASE - ROOF, 0, INK, 0);
      // roof: bulkhead + door
      box(ctx, 70, ROOF - 300, 400, 290, 10, '#4A5375');
      box(ctx, 150, ROOF - 30, 4, 4, 0, INK, 0);
      const open = Ease.outCubic(prog(t, DOOR, DOOR + .4));
      box(ctx, 220, ROOF - 250, 150, 230, 8, '#BFD3FF');                                       // moonlight behind the door
      box(ctx, 220, ROOF - 250, 150 * (1 - open * .85), 230, 8, '#8C5A3C');
      box(ctx, 240, ROOF - 290, 110, 34, 8, '#2C2F3A'); ctx.fillStyle = '#FFD25A'; ctx.font = '900 22px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ROOF', 295, ROOF - 272);
      stairs(ctx);
      // Eli
      const ph = t * 6.2 * Math.PI, climbing = t < CLIMB[1];
      drawCharacter(ctx, ELI, { x: e.x, y: e.y - 214 * S, scale: S, flip: e.dir < 0, bob: Math.abs(Math.sin(ph)) * (climbing ? 9 : 4),
        expression: t > DOOR - .3 ? 'surprised' : 'curious', look: [.8, -.5], headX: 10, headTilt: -.05, phone: 'amber',
        pose: { legs: 'walk', phase: ph, armL: [.15 + Math.sin(ph) * .35, -.2], armR: [.25, -2.34], holdR: 'phone' } });
      glow(ctx, e.x, e.y - 214 * S - 90, 120, '#FFB347', .5);
      glow(ctx, 295, ROOF - 140, 420, '#BFD3FF', .9 * open);
      tint(ctx, '#C9D0EE', .35);
    });
    // "Wait... this is MY building." as he passes his office floor
    const o = Ease.outCubic(prog(t, 1.0, 1.4));
    caption(ctx, 'Wait... this is MY building.', 540, 230, { size: 52, bg: '#FFFFFF', scale: pop(t, 1.0, .35, 2.6), rot: -.03 });
    const officeY = (fb(1) - 250 - camY) + 960;                                                // office floor in screen space
    if (t > 1.2 && t < 2.6 && officeY > 350 && officeY < 1800) label(ctx, ['YOUR DESK'], 760, Math.max(420, officeY - 260), 875, officeY + 20, { size: 30 });
    whipV(ctx, 1 - prog(t, 0, .3), 1);
    // moonlight floods in as the door opens → white flash into the rooftop
    if (t > FLASH) { ctx.save(); ctx.globalAlpha = Ease.inQuad(prog(t, FLASH, 5)); ctx.fillStyle = '#DCE6FF'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
  },
  sound(S) {
    S.at(0, 'whoosh', { dur: .35, gain: .2, from: 500, to: 3200 });
    for (let k = .25; k < CLIMB[1]; k += .2) S.at(k, 'step', { gain: .12 });
    for (let k = .2; k < 4.6; k += .6) S.at(k, 'pulse', { gain: .18 + k * .03 });
    S.at(0, 'pad', { notes: PAD.Dm, dur: 3 });
    S.at(2.6, 'pad', { notes: PAD.E, dur: 2.6 });
    S.at(1.0, 'pop', { pitch: 1.1 });
    S.at(1.25, 'pop', { pitch: 1.3, gain: .15 });
    S.at(DOOR, 'creak');
    S.at(DOOR + .2, 'wind', { dur: 1.4, gain: .1 });
    S.at(4.3, 'riser', { dur: .7, gain: .12 });
  },
};
