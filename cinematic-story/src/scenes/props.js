// Reusable flat props & environment pieces.
import { INK, OUT, box, fillStroke } from '../graphics/draw.js';

export function chairBack(ctx, x, y, s = 1, color = '#3B4256') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(ctx, -120, -330, 240, 300, 60, color);
  ctx.restore();
}
// Desk seen from the front. y = desk top surface.
export function desk(ctx, x, y, w, { top = '#D9B48A', front = '#C29A6E', legs = true } = {}) {
  if (legs) { box(ctx, x - w / 2 + 30, y + 40, 26, 320, 8, '#6B6F80'); box(ctx, x + w / 2 - 56, y + 40, 26, 320, 8, '#6B6F80'); }
  box(ctx, x - w / 2, y, w, 34, 10, top);
  box(ctx, x - w / 2 + 20, y + 30, w - 40, 90, 10, front);
}
// Laptop from the front: we see the back of the lid. screenOn draws glow at top edge.
export function laptop(ctx, x, y, s = 1, { lid = '#C9CED8', glow = null } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glow) { ctx.globalAlpha = .25; ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(0, -170, 170, 40, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  box(ctx, -150, -175, 300, 175, 16, lid);
  fillStroke(ctx, '#AEB4C2', c => c.arc(0, -88, 20, 0, 7), 5);
  box(ctx, -170, -10, 340, 18, 8, '#9AA1B2');
  ctx.restore();
}
export function mug(ctx, x, y, s = 1, color = '#E5484D') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  fillStroke(ctx, null, c => c.arc(36, -40, 18, -Math.PI / 2, Math.PI / 2), 9);
  box(ctx, -34, -80, 70, 80, 12, color);
  ctx.restore();
}
export function plant(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [a, l] of [[-.6, 120], [-.2, 150], [.25, 140], [.65, 110]])
    fillStroke(ctx, '#5FA36A', c => { c.save(); c.rotate(a); c.ellipse(0, -l / 2 - 40, 26, l / 2, 0, 0, 7); c.restore(); });
  box(ctx, -50, -60, 100, 70, 14, '#E07A4F');
  ctx.restore();
}
export function deskLamp(ctx, x, y, s = 1, on = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = 'round';
  for (const [w, c] of [[24, INK], [12, '#4A5068']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-30, -130); ctx.lineTo(40, -200); ctx.stroke(); }
  fillStroke(ctx, '#4A5068', c => { c.moveTo(20, -230); c.lineTo(110, -170); c.lineTo(60, -140); c.closePath(); });
  box(ctx, -50, -12, 100, 20, 8, '#4A5068');
  ctx.restore();
}
export function bench(ctx, x, y, w, color = '#8C5A3C') {
  box(ctx, x - w / 2 + 30, y, 24, 120, 6, '#4A4E5C'); box(ctx, x + w / 2 - 54, y, 24, 120, 6, '#4A4E5C');
  box(ctx, x - w / 2, y - 16, w, 34, 10, color);
}
// Flat skyline silhouette with windows. litFn(i,j) -> window colour or null.
export function skyline(ctx, x0, base, width, { seed = 3, color = '#2D3550', win = null, maxH = 620, minH = 220 } = {}) {
  let r = seed * 9301 + 49297; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  let x = x0;
  while (x < x0 + width) {
    const w = 120 + rnd() * 140, h = minH + rnd() * (maxH - minH);
    box(ctx, x, base - h, w, h + 20, 6, color, 6);
    if (rnd() > .6) box(ctx, x + w * .4, base - h - 50, 12, 50, 3, color, 5);
    if (win) for (let wy = base - h + 40; wy < base - 40; wy += 60) for (let wx = x + 22; wx < x + w - 30; wx += 44) {
      const c = win(rnd()); if (c) { ctx.fillStyle = c; ctx.fillRect(wx, wy, 20, 30); }
    }
    x += w + 8;
  }
}
// Vertical sky gradient (flat bands, explainer style: 3 hard steps).
export function skyBands(ctx, w, h, cols) {
  const bh = h / cols.length; cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * bh, w, bh + 1); });
}
