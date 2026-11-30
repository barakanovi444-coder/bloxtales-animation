// Camera, transitions and graphic effects for the explainer style.
import { INK, box, fillStroke } from '../graphics/draw.js';
import { rnd } from './easing.js';

export const W = 1080, H = 1920;

// Camera: frame the point (cx, cy) at screen centre with zoom; optional shake (px).
export function camera(ctx, { cx = W / 2, cy = H / 2, zoom = 1, rot = 0, shake = 0, t = 0 } = {}, draw) {
  ctx.save();
  const sx = shake * Math.sin(t * 91.3) * .8, sy = shake * Math.cos(t * 77.7) * .8;
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.rotate(rot); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
  draw(); ctx.restore();
}

// Horizontal slice glitch of what is already on the canvas.
export function glitch(ctx, amount, seed = 0) {
  if (amount <= 0) return;
  const c = ctx.canvas; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const n = Math.floor(6 + amount * 14);
  for (let i = 0; i < n; i++) {
    const y = rnd(seed * 13 + i) * c.height, h = 10 + rnd(seed * 7 + i * 3) * 120 * amount;
    const dx = (rnd(seed * 3 + i * 11) - .5) * 160 * amount;
    ctx.drawImage(c, 0, y, c.width, h, dx, y, c.width, h);
    if (rnd(seed + i * 5) > .6) { ctx.globalAlpha = .35 * amount; ctx.fillStyle = rnd(i + seed) > .5 ? '#FF3B6B' : '#3BE0FF'; ctx.fillRect(0, y, c.width, h * .3); ctx.globalAlpha = 1; }
  }
  ctx.restore();
}

// Whip-pan: smear the frame sideways. p 0..1, dir ±1.
export function whip(ctx, p, dir = 1, col = '#F3EFE6') {
  if (p <= 0) return;
  const c = ctx.canvas; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const off = p * p * c.width * dir;
  for (let i = 6; i >= 0; i--) { ctx.globalAlpha = .22; ctx.drawImage(c, -off * (1 + i * .08), 0); }
  ctx.globalAlpha = Math.min(1, p * 1.4); ctx.fillStyle = col; ctx.fillRect(0, 0, c.width, c.height);
  ctx.restore();
}

// Fade the whole frame to a colour.
export function fade(ctx, a, col = '#000') {
  if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = col; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
}

// Radiating burst lines (for pops). p 0..1.
export function burst(ctx, x, y, p, { r0 = 30, r1 = 90, n = 8, color = INK, width = 7 } = {}) {
  if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width * (1 - p); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, ra = r0 + (r1 - r0) * p, rb = ra + 30 * (1 - p);
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * ra, y + Math.sin(a) * ra); ctx.lineTo(x + Math.cos(a) * rb, y + Math.sin(a) * rb); ctx.stroke();
  }
  ctx.restore();
}

// Comic sound-effect starburst ("BZZT!").
export function sfxText(ctx, text, x, y, scale = 1, rot = -.12, fill = '#FFD25A') {
  if (scale <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
  fillStroke(ctx, fill, c => { const n = 12; for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 120 : 165; c.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * .8); } c.closePath(); });
  ctx.font = '900 86px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.strokeText(text, 0, 4);
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, 0, 4);
  ctx.restore();
}

// Short motion/vibration lines beside an object.
export function shakeLines(ctx, x, y, w, h, a) {
  if (a <= 0) return;
  ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.globalAlpha = a;
  for (const side of [-1, 1]) for (let i = -1; i <= 1; i++) {
    const bx = side < 0 ? x - 30 : x + w + 30, by = y + h / 2 + i * 50;
    ctx.beginPath(); ctx.moveTo(bx, by - 18); ctx.lineTo(bx + side * 26, by - 26 - i * 4); ctx.stroke();
  }
  ctx.restore();
}

// Soft additive light.
export function glow(ctx, x, y, r, col, a = .5) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
// Multiply colour wash over the frame (time-of-day lighting).
export function tint(ctx, col, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
}

// Circular iris reveal: everything outside radius r is filled with col.
export function iris(ctx, x, y, r, col = '#1E2235') {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = col; ctx.beginPath();
  ctx.rect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2, true); ctx.fill('evenodd'); ctx.restore();
}

// Vertical whip (for "GO UP"): dir -1 = camera moves up (content slides down).
export function whipV(ctx, p, dir = -1, col = '#1E2235') {
  if (p <= 0) return;
  const c = ctx.canvas; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const off = p * p * c.height * dir;
  for (let i = 6; i >= 0; i--) { ctx.globalAlpha = .22; ctx.drawImage(c, 0, -off * (1 + i * .08)); }
  ctx.globalAlpha = Math.min(1, p * 1.4); ctx.fillStyle = col; ctx.fillRect(0, 0, c.width, c.height);
  ctx.restore();
}
// Draw with a blur filter (depth of field for background elements).
export function blurred(ctx, px, draw) { ctx.save(); ctx.filter = `blur(${px}px)`; draw(); ctx.restore(); }

// Draw into an offscreen layer (same transform), then composite it once with a CSS filter.
// Applying ctx.filter per shape is very slow; one filtered drawImage per frame is cheap.
let _layer = null;
export function filtered(ctx, filter, draw) {
  const c = ctx.canvas;
  if (!_layer || _layer.width !== c.width || _layer.height !== c.height) { _layer = document.createElement('canvas'); _layer.width = c.width; _layer.height = c.height; }
  const l = _layer.getContext('2d');
  l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, c.width, c.height);
  l.setTransform(ctx.getTransform()); draw(l);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = filter; ctx.drawImage(_layer, 0, 0); ctx.restore();
}
