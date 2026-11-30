// SHOT 8 · 0:29–0:35 · Split screen: Dinner / Date night / Playtime — then Eli's sad face; zoom into his eye.
import { drawCharacter } from '../characters/rig.js';
import { ELI, extra } from '../characters/cast.js';
import { box, fillStroke, INK } from '../graphics/draw.js';
import { caption } from '../graphics/ui.js';
import { skyBands, skyline } from './props.js';
import { camera, glow, fade } from '../engine/fx.js';
import { Ease, prog, pop, idle, lerp, blink, rnd } from '../engine/easing.js';
import { CH, PAD } from './music.js';

const PH = 640, IN = [0, .3, .6], OUT = [3.7, 3.85, 4.0], DIR = [-1, 1, -1], ZOOM = 4.9;
const PHONE = { armL: [-.25, 2.34], armR: [.25, -2.34], holdR: 'phone' };
const DAD = extra({ shirt: '#6F8C8A', hairStyle: 'bald', skin: '#9C7E6C', glasses: true });
const MOM = extra({ shirt: '#8E7F95', hair: '#5A4B42', hairStyle: 'long', skin: '#D8C2B5' });
const KID = extra({ shirt: '#E07A4F', hair: '#3E4150', skin: '#C9A48C' });
const HIM = extra({ shirt: '#5D6C8C', hair: '#2A2A30', skin: '#B9876A' });
const HER = extra({ shirt: '#A9788F', hair: '#7A3B2E', hairStyle: 'long', skin: '#E0C7B8' });
const KID2 = extra({ shirt: '#5FA36A', hair: '#6B4A3A', skin: '#E0C7B8' });

const who = (ctx, cast, x, y, s, t, seed, o = {}) => { const id = idle(t, seed);
  drawCharacter(ctx, cast, { x, y, scale: s, bob: id.bob, blink: id.blink, headTilt: id.headTilt + (o.headTilt || 0), expression: 'numb', look: o.look || [0, .9], headX: o.headX, phone: 'off', pose: { legs: 'sit', ...(o.pose || PHONE) } }); };

function heart(ctx, x, y, s, crack) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  fillStroke(ctx, '#9AA0B4', c => { c.moveTo(0, 40); c.bezierCurveTo(-90, -20, -50, -90, 0, -45); c.bezierCurveTo(50, -90, 90, -20, 0, 40); });
  if (crack > 0) { ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -45); ctx.lineTo(-10 * crack, -20); ctx.lineTo(8 * crack, -2); ctx.lineTo(-6 * crack, 22 * crack); ctx.stroke(); }
  ctx.restore();
}

const PANELS = [
  { tag: 'DINNER', draw(ctx, t) {
    ctx.fillStyle = '#7C6A8E'; ctx.fillRect(0, 0, 1080, PH);
    box(ctx, 760, 70, 200, 150, 10, '#E9E2D6'); fillStroke(ctx, '#E5484D', c => c.arc(860, 145, 34, 0, Math.PI * 2), 5);
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(540, 0); ctx.lineTo(540, 60); ctx.stroke();
    fillStroke(ctx, '#FFE3A0', c => { c.moveTo(480, 110); c.lineTo(600, 110); c.lineTo(570, 60); c.lineTo(510, 60); c.closePath(); }, 5);
    glow(ctx, 540, 130, 380, '#FFD98A', .35);
    who(ctx, DAD, 270, 430, .6, t, 51); who(ctx, KID, 540, 455, .46, t, 52); who(ctx, MOM, 810, 430, .6, t, 53);
    box(ctx, -20, 455, 1120, 200, 0, '#E9E2D6'); ctx.fillStyle = INK; ctx.fillRect(-20, 450, 1120, 7);
    for (const px of [270, 540, 810]) {
      fillStroke(ctx, '#FFFFFF', c => c.ellipse(px, 520, 95, 30, 0, 0, Math.PI * 2), 5);
      fillStroke(ctx, '#E9A44C', c => c.ellipse(px - 15, 510, 40, 16, 0, 0, Math.PI * 2), 4);
      fillStroke(ctx, '#5FA36A', c => c.arc(px + 35, 508, 14, 0, Math.PI * 2), 4);
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 5;               // steam: the food goes cold
      for (const sx of [-20, 10]) { ctx.beginPath(); for (let k = 0; k < 6; k++) ctx.lineTo(px + sx + Math.sin(t * 4 + k + px) * 8, 480 - k * 14); ctx.stroke(); }
    }
  } },
  { tag: 'DATE NIGHT', draw(ctx, t) {
    ctx.fillStyle = '#4E4775'; ctx.fillRect(0, 0, 1080, PH);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 40); ctx.quadraticCurveTo(540, 140, 1080, 40); ctx.stroke();
    for (let i = 1; i < 12; i++) { const x = i * 90, y = 40 + Math.sin(i / 12 * Math.PI) * 50; fillStroke(ctx, '#8C8FA3', c => c.arc(x, y + 14, 12, 0, Math.PI * 2), 4); }
    who(ctx, HIM, 300, 440, .62, t, 61, { headX: -16, look: [-1, .75], headTilt: -.06 });
    who(ctx, HER, 780, 440, .62, t, 62, { headX: 16, look: [1, .75], headTilt: .06 });
    fillStroke(ctx, '#8C5A3C', c => c.ellipse(540, 480, 360, 55, 0, 0, Math.PI * 2));
    box(ctx, 520, 480, 40, 180, 8, '#6B4A3A');
    box(ctx, 526, 380, 28, 70, 6, '#F3EFE6');
    const fl = 1 + Math.sin(t * 22) * .08;
    fillStroke(ctx, '#FFB347', c => c.ellipse(540, 362, 12 * fl, 22 * fl, 0, 0, Math.PI * 2), 4);
    glow(ctx, 540, 362, 160, '#FFD98A', .55);
    heart(ctx, 540, 170 + Math.sin(t * 2) * 6, pop(t, 1.0, .35), Ease.outCubic(prog(t, 1.6, 1.8)));
  } },
  { tag: 'PLAYTIME', draw(ctx, t) {
    ctx.fillStyle = '#8FA3C4'; ctx.fillRect(0, 0, 1080, PH);
    box(ctx, 90, 60, 230, 170, 12, '#DDE8F4'); fillStroke(ctx, '#FFD25A', c => c.arc(205, 140, 40, 0, Math.PI * 2), 5);
    ctx.fillStyle = '#C9B08F'; ctx.fillRect(0, 420, 1080, 220); ctx.fillStyle = INK; ctx.fillRect(0, 416, 1080, 7);
    fillStroke(ctx, '#E07A4F', c => c.ellipse(540, 540, 400, 80, 0, 0, Math.PI * 2));
    [['A', '#E5484D'], ['B', '#5FA36A'], ['C', '#4F8CD6']].forEach(([l, col], i) => {
      box(ctx, 120 + i * 78, 500 - (i === 1 ? 60 : 0), 72, 72, 8, col); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(l, 156 + i * 78, 538 - (i === 1 ? 60 : 0)); });
    fillStroke(ctx, '#FFD25A', c => c.arc(880, 520, 50, 0, Math.PI * 2)); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(880, 520, 50, -1.2, 1.2); ctx.stroke();
    who(ctx, KID2, 540, 480, .62, t, 71, { pose: { armL: [-.3, 2.37], armR: [.3, -2.37] } });
    box(ctx, 448, 300, 184, 130, 14, '#3A3D47');                 // dead tablet (back), held up
    const tk = (t * 2.6) % 1;                                      // tap tap tap
    if (tk < .5) { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.globalAlpha = 1 - tk * 2; ctx.beginPath(); ctx.arc(625, 290, 14 + tk * 50, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.fillStyle = '#FFFFFF'; ctx.font = '800 34px Inter'; ctx.textAlign = 'left'; ctx.fillText('tap', 665, 260 - tk * 20);
  } },
];

function eliScene(ctx, t) {
  ctx.fillStyle = '#D99AA6'; ctx.fillRect(-600, -600, 2300, 3600);
  skyBands(ctx, 1080, 1920, ['#4E4775', '#6E6596', '#7E7BB0', '#A889B5', '#D99AA6']);
  skyline(ctx, -50, 1400, 1200, { color: '#5E5185', seed: 44, maxH: 700, minH: 350, win: r => r > .8 ? '#7A6A9E' : null });
  for (let i = 0; i < 9; i++) glow(ctx, rnd(i) * 1080, 700 + rnd(i + 20) * 600, 90 + rnd(i + 3) * 60, '#FFD9A0', .25);
  const id = idle(t, 2), still = t > ZOOM - .1;
  drawCharacter(ctx, ELI, { x: 540, y: 1960, scale: 2.2, bob: still ? 0 : id.bob, blink: still ? 0 : blink(t, 7), headTilt: 0,
    expression: 'sad', look: [0, .25], phone: 'amber', pose: { armL: [.12, 0], armR: [.25, -2.34], holdR: 'phone' } });
  glow(ctx, 600, 1700, 420, '#FFB347', .35);
}

export default {
  name: 'Shot 8 · Split screen',
  duration: 6,
  transitionIn: { type: 'under', dur: .95 },
  draw(ctx, t) {
    if (t > OUT[0] - .05) {
      const z = Ease.inCubic(prog(t, ZOOM, 5.95));
      const eye = [452, 1308];
      camera(ctx, { cx: lerp(540, eye[0], z), cy: lerp(1100, eye[1], z), zoom: lerp(1, 1.06, prog(t, 3.7, ZOOM)) * Math.pow(45, z), t }, () => eliScene(ctx, t));
      fade(ctx, prog(t, 5.55, 5.95), '#1E2235');
    }
    PANELS.forEach((p, i) => {
      const xin = DIR[i] * 1100 * (1 - Ease.outCubic(prog(t, IN[i], IN[i] + .5)));
      const xout = -DIR[i] * 1100 * Ease.inCubic(prog(t, OUT[i], OUT[i] + .45));
      if (t < IN[i] || Math.abs(xout) >= 1100) return;
      ctx.save(); ctx.translate(xin + xout, i * PH);
      ctx.beginPath(); ctx.rect(0, 0, 1080, PH); ctx.clip();
      const drift = 1 + .04 * prog(t, IN[i], 4.2);
      ctx.save(); ctx.translate(540, PH / 2); ctx.scale(drift, drift); ctx.translate(-540, -PH / 2); p.draw(ctx, t); ctx.restore();
      caption(ctx, p.tag, 40, 70, { size: 40, bg: '#FFD25A', align: 'left', scale: pop(t, IN[i] + .35, .3), rot: -.03 });
      box(ctx, 5, 5, 1070, PH - 10, 4, null, 12);
      ctx.restore();
    });
  },
  sound(S) {
    S.at(0, 'pad', { notes: PAD.Am, dur: 5.4 });
    IN.forEach((a, i) => { S.at(a, 'whoosh', { dur: .4, gain: .2 }); S.at(a + .35, 'pop', { pitch: 1 + i * .15, gain: .2 }); });
    S.at(1.6, 'snap', { pitch: .6, gain: .14 });
    for (let k = 1.2; k < 3.6; k += 1 / 2.6) S.at(k, 'tick', { gain: .07, f: 2200 });
    OUT.forEach(a => S.at(a, 'whoosh', { dur: .35, gain: .14, from: 2600, to: 500 }));
    S.at(.3, 'arp', { notes: CH.Am, gain: .13 });
    S.at(2.0, 'arp', { notes: CH.F, gain: .13 });
    S.at(3.7, 'arp', { notes: CH.Dm, gain: .14 });
    S.at(ZOOM, 'riser', { dur: 1.0, gain: .14 });
    S.at(ZOOM + .1, 'piano', { n: 'E3', gain: .14, dur: 3 });
  },
};
