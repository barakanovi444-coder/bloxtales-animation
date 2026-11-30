// Shared flat-style drawing helpers.
export const INK = '#1E2235';
export const OUT = 7;
export function rr(c, x, y, w, h, r) { c.roundRect(x, y, w, h, r); }
export function fillStroke(ctx, fill, path, lw = OUT) {
  ctx.beginPath(); path(ctx);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
export function box(ctx, x, y, w, h, r, fill, lw = OUT) { fillStroke(ctx, fill, c => rr(c, x, y, w, h, r), lw); }
