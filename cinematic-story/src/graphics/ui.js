// On-screen explainer graphics: captions, speech bubbles, phone message cards, labels, icons.
import { INK, OUT, box, fillStroke } from './draw.js';

const FONT = 'Inter, "Inter Display", system-ui, sans-serif';
const MONO = '"JetBrains Mono", monospace';

function wrap(ctx, text, maxW) {
  const words = text.split(' '), lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  lines.push(line); return lines;
}

// Bold caption pill. Optional `chars` reveals text progressively (typewriter).
export function caption(ctx, text, x, y, { size = 58, bg = '#FFD25A', color = INK, maxW = 860, align = 'center', rot = 0, scale = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
  ctx.font = `900 ${size}px ${FONT}`;
  const lines = wrap(ctx, text, maxW), lh = size * 1.12;
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + size * .9, h = lines.length * lh + size * .55;
  const bx = align === 'center' ? -w / 2 : 0;
  ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(bx + 8, -h / 2 + 10, w, h, size * .4); ctx.fill(); // hard drop shadow
  box(ctx, bx, -h / 2, w, h, size * .4, bg);
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, bx + w / 2, -h / 2 + size * .3 + lh * (i + .5) - lh * .02));
  ctx.restore();
}

// Speech bubble with tail pointing to (tx, ty).
export function speech(ctx, text, x, y, tx, ty, { size = 44, bg = '#FFFFFF', maxW = 520 } = {}) {
  ctx.save(); ctx.font = `800 ${size}px ${FONT}`;
  const lines = wrap(ctx, text, maxW), lh = size * 1.18;
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + size * 1.1, h = lines.length * lh + size * .8;
  const bx = x - w / 2, by = y - h / 2;
  const mx = Math.max(bx + 40, Math.min(bx + w - 40, tx));
  fillStroke(ctx, bg, c => {
    c.roundRect(bx, by, w, h, 34);
  });
  // tail
  const tailY = ty > y ? by + h : by;
  const dx = tx - mx, dy = ty - tailY, len = Math.hypot(dx, dy), k = Math.min(1, 70 / len);
  const tipX = mx + dx * k, tipY = tailY + dy * k;
  fillStroke(ctx, bg, c => { c.moveTo(mx - 22, tailY); c.lineTo(tipX, tipY); c.lineTo(mx + 22, tailY); });
  ctx.fillStyle = bg; ctx.fillRect(mx - 18, tailY - (ty > y ? 8 : -1), 36, 8); // hide seam
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, x, by + size * .4 + lh * (i + .5)));
  ctx.restore();
}

// The Signal's message card (big, readable in 9:16) — amber chat card with mono text + cursor.
export function signalCard(ctx, text, x, y, { size = 50, glow = 'amber', maxW = 760, glitch = 0, cursor = true } = {}) {
  const bg = glow === 'white' ? '#F4F7FF' : '#FFB347';
  ctx.save(); ctx.font = `800 ${size}px ${MONO}`;
  const lines = wrap(ctx, text, maxW), lh = size * 1.25;
  const w = Math.min(maxW, Math.max(...lines.map(l => ctx.measureText(l).width))) + size * 1.2, h = lines.length * lh + size * 1.5;
  ctx.globalAlpha = .25; ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x - w / 2 - 30, y - h / 2 - 30, w + 60, h + 60, 60); ctx.fill(); ctx.globalAlpha = 1;
  box(ctx, x - w / 2, y - h / 2, w, h, 30, '#2A2D3A');
  box(ctx, x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28, 20, bg, 0);
  // header: tiny signal icon + "UNKNOWN"
  ctx.font = `800 ${size * .42}px ${MONO}`; ctx.fillStyle = '#8A4B10'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('● UNKNOWN SENDER', x - w / 2 + 40, y - h / 2 + size * .72);
  ctx.font = `800 ${size}px ${MONO}`; ctx.fillStyle = INK;
  lines.forEach((l, i) => {
    const off = glitch ? (Math.sin(i * 12.9 + glitch * 7) * 10 * glitch) : 0;
    ctx.fillText(l, x - w / 2 + 40 + off, y - h / 2 + size * 1.55 + lh * i);
  });
  if (cursor) { const last = lines[lines.length - 1]; ctx.fillRect(x - w / 2 + 46 + ctx.measureText(last).width, y - h / 2 + size * 1.05 + lh * (lines.length - 1), size * .55, size * .95); }
  ctx.restore();
}

// Pointer label: rounded tag with an arrow line to a target.
export function label(ctx, lines, x, y, tx, ty, { size = 34, bg = '#FFFFFF' } = {}) {
  ctx.save(); ctx.font = `800 ${size}px ${FONT}`;
  const lh = size * 1.25, w = Math.max(...lines.map(l => ctx.measureText(l).width)) + size * 1.2, h = lines.length * lh + size * .7;
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.quadraticCurveTo(x, ty, tx, ty); ctx.stroke(); ctx.setLineDash([]);
  fillStroke(ctx, INK, c => c.arc(tx, ty, 10, 0, 7), 0);
  box(ctx, x - w / 2, y - h / 2, w, h, 22, bg);
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => { ctx.font = `${i === 0 ? 900 : 700} ${i === 0 ? size * 1.15 : size}px ${FONT}`; ctx.fillText(l, x, y - h / 2 + size * .35 + lh * (i + .5)); });
  ctx.restore();
}

// Wi-Fi icon; `broken` draws a red slash. state 0..1 = arcs visible.
export function wifiIcon(ctx, x, y, s = 1, { broken = false, color = '#FFFFFF' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  fillStroke(ctx, color, c => c.arc(0, 0, 60, 0, 7));
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const r of [16, 30]) { ctx.beginPath(); ctx.arc(0, 18, r, -Math.PI * .78, -Math.PI * .22); ctx.stroke(); }
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 20, 6, 0, 7); ctx.fill();
  if (broken) { ctx.strokeStyle = '#E5484D'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-34, -34); ctx.lineTo(34, 34); ctx.stroke(); }
  ctx.restore();
}

// Signal bars icon (n of 4 filled).
export function signalBars(ctx, x, y, s = 1, n = 4, color = '#7BD88F') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 4; i++) box(ctx, -60 + i * 32, 20 - i * 22, 24, 30 + i * 22, 6, i < n ? color : '#FFFFFF55', 5);
  ctx.restore();
}
