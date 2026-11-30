// Rooftop at night (shots 11–14). World is wider than the frame: Eli near x 420, Mara on the far ledge.
import { drawCharacter } from '../characters/rig.js';
import { ELI, MARA } from '../characters/cast.js';
import { box, fillStroke, INK } from '../graphics/draw.js';
import { skyline } from './props.js';
import { glow, tint, filtered } from '../engine/fx.js';
import { idle, rnd } from '../engine/easing.js';

export const NIGHT = ['#121A33', '#17203B', '#1D2848', '#243257', '#2C3C66'];
export const LEDGE_Y = 1185, FLOOR_Y = 1760;

/**
 * o.eli  : character state overrides for Eli (x, scale, expression, look, …) or null to hide
 * o.mara : state overrides for Mara or null; o.maraX
 * o.phone: 'amber' | 'off'; o.phoneGlow 0..1; o.maraBlur px; o.wind 0..1
 */
export function drawRooftop(ctx, t, o = {}) {
  // sky, stars, moon
  NIGHT.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-1200, -1000 + i * 460, 4600, 470); });
  for (let i = 0; i < 60; i++) { const tw = .5 + .5 * Math.sin(t * 2 + i); ctx.globalAlpha = .4 + .6 * tw; ctx.fillStyle = '#F3EFD8'; ctx.beginPath(); ctx.arc(-400 + rnd(i) * 3000, -300 + rnd(i + 70) * 1250, 2 + rnd(i + 5) * 3, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  // city below
  skyline(ctx, -900, 1250, 3600, { color: '#141B38', seed: 71, maxH: 520, minH: 180, win: r => r > .94 ? '#3B4A7A' : null });
  // water tank + antenna with the Signal's red beacon (1.2 s pulse)
  box(ctx, 860, 1000, 16, 190, 4, '#2A3150'); box(ctx, 1000, 1000, 16, 190, 4, '#2A3150');
  box(ctx, 820, 780, 240, 230, 30, '#2A3150'); fillStroke(ctx, '#2A3150', c => { c.moveTo(810, 790); c.lineTo(940, 700); c.lineTo(1070, 790); c.closePath(); });
  box(ctx, 1290, 620, 14, 570, 4, '#2A3150');
  for (const [y, w] of [[700, 80], [820, 110], [940, 140]]) { ctx.strokeStyle = '#2A3150'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(1297 - w / 2, y); ctx.lineTo(1297 + w / 2, y); ctx.stroke(); }
  // roof
  ctx.fillStyle = '#3A4260'; ctx.fillRect(-1200, 1300, 4600, 1400);
  box(ctx, -1200, 1180, 4600, 130, 4, '#4A5375');
  ctx.strokeStyle = 'rgba(30,34,53,.35)'; ctx.lineWidth = 4; for (let x = -1200; x < 3400; x += 160) { ctx.beginPath(); ctx.moveTo(x, 1300); ctx.lineTo(x - 300, 2600); ctx.stroke(); }
  tint(ctx, '#A9B4E6');
  // Mara on the far ledge (her mustard jacket is the one warm colour in the night)
  if (o.mara !== null) {
    const m = { x: o.maraX ?? 1750, y: LEDGE_Y, scale: .56, ...(o.mara || {}) }, id = idle(t, 4);
    glow(ctx, m.x, m.y - 170 * m.scale / .56, 300 * m.scale / .56, '#AFC2FF', .45);     // moonlight rim
    filtered(ctx, `${o.maraBlur ? `blur(${o.maraBlur}px) ` : ''}brightness(0.95)`, l =>
      drawCharacter(l, MARA, { bob: id.bob * .5, blink: id.blink, headTilt: id.headTilt + .05, expression: 'sad', look: [0, .6], phone: 'off',
        pose: { legs: 'hug', armL: [-.3, 1.9], armR: [.3, -1.9] }, ...m }));
    o.afterMara?.(m);
  }
  // railing in front of the ledge
  ctx.strokeStyle = INK; ctx.lineWidth = 8;
  for (let x = -1200; x < 3400; x += 120) { ctx.beginPath(); ctx.moveTo(x, 1185); ctx.lineTo(x, 1060); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-1200, 1060); ctx.lineTo(3400, 1060); ctx.stroke();
  // wind: streaks drifting across
  const wind = o.wind ?? 1;
  if (wind > 0) { ctx.strokeStyle = 'rgba(220,230,255,.35)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 18; i++) { const x = ((t * (500 + rnd(i) * 300) + rnd(i + 9) * 3600) % 3600) - 800, y = 300 + rnd(i + 3) * 1500;
      ctx.globalAlpha = wind * .6; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 60, y - 10, x + 120, y); ctx.stroke(); } ctx.globalAlpha = 1; }
  // Eli (foreground, lit by the phone)
  if (o.eli !== null) {
    const e = { x: 420, y: FLOOR_Y - 214, scale: 1, ...(o.eli || {}) }, id = idle(t, 2);
    filtered(ctx, 'brightness(0.8)', l => drawCharacter(l, ELI, { bob: id.bob, blink: id.blink, headTilt: id.headTilt, phone: o.phone ?? 'amber',
      pose: { armL: [.12, 0], armR: [.25, -2.34], holdR: 'phone' }, ...e }));
    const pg = o.phoneGlow ?? 1, hx = e.x + 22 * e.scale, hy = e.y - 150 * e.scale;
    glow(ctx, hx, hy, 380 * e.scale, '#FFB347', .55 * pg);
    glow(ctx, hx, hy - 160 * e.scale, 200 * e.scale, '#FFB347', .35 * pg);   // up-light on the face
  }
  // the antenna beacon & moon stay bright (drawn last)
  const beacon = .5 + .5 * Math.cos(t / 1.2 * Math.PI * 2);
  fillStroke(ctx, '#E5484D', c => c.arc(1297, 612, 14, 0, 7), 5); glow(ctx, 1297, 612, 90, '#FF5A5A', .6 * beacon);
  const mx = o.moonX ?? 300, my = o.moonY ?? 480;
  glow(ctx, mx, my, 360, '#C9D4FF', .3); fillStroke(ctx, '#F3EFD8', c => c.arc(mx, my, 110, 0, 7));
}
