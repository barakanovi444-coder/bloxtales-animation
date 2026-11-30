// Sunset street set (shot 6) — side-scrolling with 4 parallax layers.
import { drawCharacter } from '../characters/rig.js';
import { extra } from '../characters/cast.js';
import { box, fillStroke, INK } from '../graphics/draw.js';
import { wifiIcon } from '../graphics/ui.js';
import { bench, skyline, skyBands } from './props.js';
import { glow } from '../engine/fx.js';
import { idle } from '../engine/easing.js';

export const SKY = ['#7E7BB0', '#A889B5', '#D99AA6', '#F2B38F', '#F7CF9C'];
export const GROUND_Y = 1560;           // where feet touch the sidewalk
const FACADES = ['#B27C7A', '#8E7AA6', '#C49373', '#7F8FB0', '#A9788F'];

const TOWNSFOLK = [
  { cast: extra({ shirt: '#8E7F95', hair: '#5A4B42', hairStyle: 'long', skin: '#D8C2B5' }), x: 640, sit: true, seed: 11 },
  { cast: extra({ shirt: '#6F8C8A', hairStyle: 'bald', skin: '#9C7E6C', glasses: true }), x: 790, sit: true, seed: 12 },
  { cast: extra({ shirt: '#97918A', hair: '#2A2A30' }), x: 1240, sit: false, seed: 13 },
  { cast: extra({ shirt: '#7C8597', hair: '#6B4A3A', hairStyle: 'long', skin: '#C9A48C' }), x: 2150, sit: false, seed: 14 },
];

// Lay the layer out in world space; `camX` = world x at screen centre; f = parallax factor.
const layer = (ctx, camX, f, draw) => { ctx.save(); ctx.translate(540 - camX * f, 0); draw(); ctx.restore(); };

function lampPost(ctx, x, on = 0, t = 0) {
  box(ctx, x - 12, 760, 24, 710, 8, '#4A4E66');
  fillStroke(ctx, null, c => { c.moveTo(x, 780); c.quadraticCurveTo(x, 720, x - 70, 730); }, 16);
  ctx.strokeStyle = '#4A4E66'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, 780); ctx.quadraticCurveTo(x, 720, x - 70, 730); ctx.stroke();
  box(ctx, x - 120, 722, 100, 34, 14, on > 0 ? '#FFE9A8' : '#8C8FA3');
  box(ctx, x - 36, 1440, 72, 34, 8, '#4A4E66');
  if (on > 0) {
    ctx.save(); ctx.globalAlpha = .28 * on; ctx.fillStyle = '#FFE3A0';
    ctx.beginPath(); ctx.moveTo(x - 110, 756); ctx.lineTo(x - 30, 756); ctx.lineTo(x + 110, GROUND_Y); ctx.lineTo(x - 250, GROUND_Y); ctx.closePath(); ctx.fill(); ctx.restore();
    glow(ctx, x - 70, 745, 260, '#FFD98A', .8 * on);
  }
}

function facade(ctx, x, w, col, i, t) {
  const top = 820 + (i % 3) * 70;
  box(ctx, x, top, w, 1470 - top, 6, col);
  // upper windows (dark — nobody home, or nobody looking up)
  for (let wy = top + 50; wy < 1000; wy += 150) for (let wx = x + 50; wx < x + w - 90; wx += 120) box(ctx, wx, wy, 70, 96, 10, '#4E4775', 5);
  // shop front
  box(ctx, x + 30, 1120, w - 60, 350, 10, '#4A4468');
  ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 10;
  for (const k of [.25, .6]) { ctx.beginPath(); ctx.moveTo(x + 30 + (w - 60) * k, 1460); ctx.lineTo(x + 30 + (w - 60) * k + 120, 1130); ctx.stroke(); }
  // striped awning
  ctx.save(); ctx.beginPath(); ctx.rect(x + 10, 1070, w - 20, 60); ctx.clip();
  for (let sx = x + 10, k = 0; sx < x + w; sx += 50, k++) { ctx.fillStyle = k % 2 ? '#F3EFE6' : (i % 2 ? '#E5484D' : '#5FA36A'); ctx.fillRect(sx, 1070, 50, 60); }
  ctx.restore(); box(ctx, x + 10, 1070, w - 20, 60, 8, null);
}

export function drawStreet(ctx, camX, t, { lightOn = 0, lightX = 1650 } = {}) {
  skyBands(ctx, 1080, 1500, SKY);
  layer(ctx, camX, .05, () => { glow(ctx, 600, 760, 700, '#FFD9A0', .5); fillStroke(ctx, '#FBD9A0', c => c.arc(600, 760, 190, 0, Math.PI * 2)); });
  layer(ctx, camX, .18, () => skyline(ctx, -600, 1180, 4200, { color: '#9C88B8', seed: 21, maxH: 560, minH: 260 }));
  layer(ctx, camX, .45, () => skyline(ctx, -600, 1280, 4600, { color: '#7A6A9E', seed: 33, maxH: 480, minH: 300, win: r => r > .45 ? '#5E5185' : null }));
  layer(ctx, camX, 1, () => {
    // facades + a dead billboard
    let x = -700, i = 0;
    while (x < 3200) { const w = 480 + (i % 2) * 120; facade(ctx, x, w, FACADES[i % FACADES.length], i, t); x += w; i++; }
    box(ctx, 960, 560, 420, 260, 12, '#2C2F3A'); box(ctx, 980, 580, 380, 220, 6, '#16182A', 0);
    wifiIcon(ctx, 1170, 690, .8, { broken: true });
    box(ctx, 1150, 820, 40, 250, 6, '#4A4E66');
    // sidewalk + road
    ctx.fillStyle = '#C9A9A8'; ctx.fillRect(-1000, 1470, 5000, 160); ctx.fillStyle = INK; ctx.fillRect(-1000, 1466, 5000, 7);
    ctx.fillStyle = '#A98C93'; ctx.fillRect(-1000, 1620, 5000, 24); ctx.fillStyle = INK; ctx.fillRect(-1000, 1618, 5000, 6); ctx.fillRect(-1000, 1642, 5000, 6);
    ctx.fillStyle = '#6F6488'; ctx.fillRect(-1000, 1648, 5000, 600);
    ctx.fillStyle = '#F3EFE6'; for (let dx = -1000; dx < 4000; dx += 260) ctx.fillRect(dx, 1790, 140, 16);
    // bus stop + bench
    box(ctx, 540, 1060, 22, 420, 6, '#4A4E66'); box(ctx, 900, 1060, 22, 420, 6, '#4A4E66'); box(ctx, 520, 1040, 420, 36, 10, '#5D6C8C');
    bench(ctx, 715, 1420, 380, '#8C5A3C');
    // lamps
    for (const lx of [200, 1650, 3100]) lampPost(ctx, lx, lx === lightX ? lightOn : 0, t);
    // townspeople staring at dead phones
    for (const p of TOWNSFOLK) {
      const id = idle(t, p.seed), phonePose = { armL: [-.25, 2.34], armR: [.25, -2.34], holdR: 'phone' };
      drawCharacter(ctx, p.cast, {
        x: p.x, y: p.sit ? 1410 : GROUND_Y - 214 * .72, scale: .72, bob: id.bob, blink: id.blink, headTilt: id.headTilt,
        expression: 'numb', look: [0, .9], phone: 'off', pose: p.sit ? { legs: 'sit', ...phonePose } : phonePose,
      });
    }
  });
}

// Foreground layer (in front of Eli): hydrant, bin, sign post — moves faster than the street.
export function drawStreetFront(ctx, camX) {
  layer(ctx, camX, 1.35, () => {
    // hydrant
    box(ctx, 860, 1700, 90, 150, 22, '#E5484D'); box(ctx, 845, 1690, 120, 30, 10, '#C23B40'); box(ctx, 840, 1760, 130, 28, 10, '#C23B40');
    // bin
    box(ctx, 1900, 1660, 150, 230, 16, '#5D6C8C'); box(ctx, 1885, 1650, 180, 30, 10, '#4A4E66');
    // post
    box(ctx, 2800, 1300, 30, 700, 8, '#4A4E66'); box(ctx, 2700, 1300, 230, 110, 14, '#5FA36A');
  });
}
