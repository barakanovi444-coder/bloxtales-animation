// ===== Core 2D cartoon engine: helpers, characters, props, map data =====
const cv = document.getElementById('c');
let ctx = cv.getContext('2d');
const W = 1080, H = 1920, TAU = Math.PI * 2;
const OUT = '#1a1026';

// ---------- math ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eo = t => 1 - Math.pow(1 - t, 3);
const ei = t => t * t * t;
const eob = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const eel = t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (TAU / 3)) + 1;
function R(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
const pop = (t, a, d = .45) => eob(prog(t, a, a + d));

// ---------- primitives ----------
function P() { ctx.beginPath(); }
function fs(fill, lw = 7, stroke = OUT) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.01, r), 0, TAU); }
function ell(x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.01, Math.abs(rx)), Math.max(.01, Math.abs(ry)), rot, 0, TAU); }
function poly(pts, close = true) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); if (close) ctx.closePath(); }
function lg(x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (stops.length - 1), s)); return g; }
function rg(x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (stops.length - 1), s)); return g; }
function fillAll(f) { ctx.fillStyle = f; ctx.fillRect(-4000, -4000, 9000, 9000); }
function sv() { ctx.save(); } function rs() { ctx.restore(); }
function txt(s, x, y, size, opt = {}) {
  ctx.font = `${size}px ${opt.font || 'Bebas'}`;
  ctx.textAlign = opt.align || 'center'; ctx.textBaseline = opt.base || 'middle';
  if (opt.ls) ctx.letterSpacing = opt.ls + 'px'; else ctx.letterSpacing = '0px';
  if (opt.shadow) { ctx.fillStyle = opt.shadow; ctx.fillText(s, x + size * .05, y + size * .06); }
  if (opt.lw) { ctx.lineWidth = opt.lw; ctx.strokeStyle = opt.stroke || OUT; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = opt.fill || '#fff'; ctx.fillText(s, x, y);
  ctx.letterSpacing = '0px';
}
function cam(cx, cy, z = 1, rot = 0) { ctx.translate(W / 2, H / 2); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-cx, -cy); }
function glow(color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
function noGlow() { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }

// offscreen canvas cache
function off(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const old = window._ctxSwap; fn(g, c); return c; }
function withCtx(g, fn) { const keep = ctx; ctx = g; try { fn(); } finally { ctx = keep; } }

// ---------- strokes (for handwriting) ----------
function arcPts(cx, cy, r, a0, a1, n = 40, sx = 1) { const p = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); p.push([cx + Math.cos(a) * r * sx, cy + Math.sin(a) * r]); } return p; }
function lenOf(p) { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
function partial(p, f) {
  if (f <= 0) return [p[0]]; if (f >= 1) return p;
  const L = lenOf(p) * f; let acc = 0; const out = [p[0]];
  for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc + d >= L) { const k = (L - acc) / d; out.push([lerp(p[i - 1][0], p[i][0], k), lerp(p[i - 1][1], p[i][1], k)]); return out; } acc += d; out.push(p[i]); }
  return out;
}
function strokePts(p, w, col) { poly(p, false); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function sStroke(R0, sc = 1) { // S curve, centred at 0
  const a = arcPts(0, -R0, R0, -0.15 * Math.PI, -1.5 * Math.PI, 40, sc);
  const b = arcPts(0, R0, R0, -0.5 * Math.PI, 0.85 * Math.PI, 40, sc);
  return a.concat(b.slice(1));
}

// ---------- quill ----------
function quill(x, y, ang = -0.6) {
  sv(); ctx.translate(x, y); ctx.rotate(ang);
  // nib
  poly([[0, 0], [10, -26], [-10, -26]]); fs('#2a2a33', 4);
  // shaft + feather
  P(); ctx.moveTo(0, -20); ctx.bezierCurveTo(30, -140, 10, -260, -20, -360); ctx.bezierCurveTo(-60, -260, -50, -120, 0, -20); fs('#fff7e8', 6);
  P(); ctx.moveTo(-8, -40); ctx.bezierCurveTo(5, -150, -5, -250, -20, -350); ctx.lineWidth = 4; ctx.strokeStyle = '#c9b48a'; ctx.stroke();
  for (let i = 0; i < 8; i++) { const yy = -100 - i * 30; P(); ctx.moveTo(-8 - i * 1.2, yy); ctx.lineTo(-40 + i * 2, yy - 18); ctx.lineWidth = 3; ctx.strokeStyle = '#d8c7a4'; ctx.stroke(); }
  rs();
}

// ---------- coins ----------
function arcText(str, r, size, col, font = 'MontB') {
  ctx.font = `${size}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col;
  const step = (size * 0.78) / r; const start = -Math.PI / 2 - step * (str.length - 1) / 2;
  for (let i = 0; i < str.length; i++) { sv(); ctx.rotate(start + i * step + Math.PI / 2); ctx.fillText(str[i], 0, -r); rs(); }
}
function pillar(x, y, h, w) {
  rr(x - w / 2, y - h / 2, w, h, 3); fs(null, 0);
  ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.fillRect(x - w * .8, y - h / 2 - 8, w * 1.6, 10); ctx.fillRect(x - w * .8, y + h / 2 - 2, w * 1.6, 10);
}
const MET = {
  silver: ['#ffffff', '#dfe6ee', '#9aa6b5', '#5d6878', '#3b4352'],
  gold: ['#fff6c2', '#ffd54a', '#e3a21a', '#a8650c', '#6b3c05'],
};
function coin(x, y, r, spin = 0, face = 'gold', glowAmt = 0) {
  const c = Math.cos(spin), sx = Math.max(0.04, Math.abs(c)); const m = face === 'gold' ? MET.gold : MET.silver;
  sv(); ctx.translate(x, y);
  if (glowAmt > 0) { sv(); ctx.globalAlpha = glowAmt; ctx.fillStyle = rg(0, 0, r * .5, r * 2.1, [face === 'gold' ? 'rgba(255,210,80,.7)' : 'rgba(220,235,255,.7)', 'rgba(255,255,255,0)']); circ(0, 0, r * 2.1); ctx.fill(); rs(); }
  // edge thickness
  const th = r * 0.16 * Math.sqrt(1 - sx * sx) * Math.sign(Math.sin(spin) || 1);
  for (let i = 6; i >= 1; i--) { ell(th * i / 6, 0, r * sx, r); ctx.fillStyle = m[3]; ctx.fill(); }
  ell(th, 0, r * sx, r); fs(m[3], 6);
  sv(); ctx.scale(sx, 1);
  circ(0, 0, r); fs(lg(-r, -r, r, r, [m[0], m[1], m[2], m[3]]), 7 / sx);
  circ(0, 0, r * .86); ctx.lineWidth = r * .04; ctx.strokeStyle = m[2]; ctx.stroke();
  // beaded border
  ctx.fillStyle = m[3]; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; circ(Math.cos(a) * r * .93, Math.sin(a) * r * .93, r * .018); ctx.fill(); }
  const dk = m[4], lt = m[0];
  const emb = (fn) => { sv(); ctx.translate(r * .012, r * .016); ctx.fillStyle = lt; ctx.strokeStyle = lt; fn(lt); rs(); ctx.fillStyle = dk; ctx.strokeStyle = dk; fn(dk); };
  if (face === 'gold') {
    emb(c2 => { ctx.font = `${r * 1.25}px MontB`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = c2; ctx.fillText('$', 0, r * .06); });
  } else if (face === 'thaler') {
    emb(c2 => {
      ctx.fillStyle = c2; arcText('JOACHIMSTHALER', r * .72, r * .14, c2);
      // standing saint figure
      circ(0, -r * .32, r * .1); ctx.fill();
      poly([[-r * .07, -r * .2], [r * .07, -r * .2], [r * .2, r * .38], [-r * .2, r * .38]]); ctx.fill();
      ctx.fillRect(r * .14, -r * .38, r * .03, r * .78); // staff
      // shield
      P(); ctx.moveTo(-r * .45, -r * .05); ctx.lineTo(-r * .27, -r * .05); ctx.lineTo(-r * .27, r * .15); ctx.quadraticCurveTo(-r * .36, r * .3, -r * .45, r * .15); ctx.closePath(); ctx.fill();
    });
  } else if (face === 'lion') { // Thaler reverse: crowned Bohemian lion
    emb(c2 => {
      ctx.fillStyle = c2; arcText('MONETA·ARGENTEA·BOHEMIAE', r * .72, r * .11, c2);
      P(); ctx.moveTo(-r * .18, r * .42); ctx.lineTo(-r * .1, r * .1); ctx.quadraticCurveTo(-r * .3, -r * .05, -r * .12, -r * .28);
      ctx.quadraticCurveTo(-r * .05, -r * .4, r * .08, -r * .34); ctx.lineTo(r * .2, -r * .38); ctx.lineTo(r * .16, -r * .26); ctx.lineTo(r * .3, -r * .22);
      ctx.lineTo(r * .14, -r * .12); ctx.lineTo(r * .24, r * .0); ctx.lineTo(r * .1, r * .02); ctx.quadraticCurveTo(r * .14, r * .2, r * .26, r * .42);
      ctx.lineTo(r * .12, r * .42); ctx.lineTo(r * .02, r * .2); ctx.lineTo(-r * .04, r * .42); ctx.closePath(); ctx.fill();
      P(); ctx.moveTo(-r * .2, r * .05); ctx.bezierCurveTo(-r * .5, -r * .05, -r * .4, -r * .45, -r * .3, -r * .5); ctx.lineWidth = r * .035; ctx.stroke();
      P(); ctx.moveTo(-r * .2, r * .1); ctx.bezierCurveTo(-r * .55, r * .05, -r * .5, -r * .3, -r * .42, -r * .36); ctx.stroke();
      poly([[-r * .02, -r * .4], [r * .0, -r * .52], [r * .06, -r * .45], [r * .11, -r * .55], [r * .15, -r * .45], [r * .21, -r * .52], [r * .2, -r * .4]]); ctx.fill();
    });
  } else if (face === 'peso') {
    emb(c2 => {
      ctx.fillStyle = c2; arcText('HISPANIARUM·ET·IND·REX', r * .72, r * .115, c2);
      pillar(-r * .38, r * .02, r * .62, r * .1); pillar(r * .38, r * .02, r * .62, r * .1);
      // crown
      poly([[-r * .2, -r * .28], [-r * .22, -r * .46], [-r * .1, -r * .36], [0, -r * .5], [r * .1, -r * .36], [r * .22, -r * .46], [r * .2, -r * .28]]); ctx.fill();
      // shield
      P(); ctx.moveTo(-r * .2, -r * .24); ctx.lineTo(r * .2, -r * .24); ctx.lineTo(r * .2, r * .1); ctx.quadraticCurveTo(0, r * .36, -r * .2, r * .1); ctx.closePath(); ctx.lineWidth = r * .035; ctx.stroke();
      ctx.font = `${r * .3}px MontB`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('8', 0, -r * .02);
      ctx.font = `${r * .14}px MontB`; ctx.fillText('Mo', -r * .38, r * .48); ctx.fillText('8R', r * .38, r * .48);
      // banners
      for (const s of [-1, 1]) { P(); ctx.moveTo(s * r * .5, -r * .12); ctx.bezierCurveTo(s * r * .3, -r * .02, s * r * .46, r * .1, s * r * .26, r * .16); ctx.lineWidth = r * .03; ctx.stroke(); }
    });
  } else if (face === 'liberty') { // 1794 Flowing Hair dollar, obverse: Liberty with flowing hair
    emb(c2 => {
      ctx.fillStyle = c2; ctx.strokeStyle = c2; arcText('LIBERTY', r * .72, r * .17, c2);
      for (let i = 0; i < 15; i++) { const a = Math.PI * (.62 + (i < 8 ? i * .05 : .5 + (i - 8) * .05)) + (i < 8 ? 0 : .32); circ(Math.cos(a) * r * .76, Math.sin(a) * r * .76, r * .035); ctx.fill(); }
      ctx.font = `${r * .17}px MontB`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1794', 0, r * .7);
      // head in profile, facing right
      P(); ctx.moveTo(-r * .05, -r * .42); ctx.bezierCurveTo(r * .2, -r * .44, r * .3, -r * .24, r * .26, -r * .08); ctx.lineTo(r * .33, r * .02); ctx.lineTo(r * .25, r * .05);
      ctx.lineTo(r * .27, r * .12); ctx.lineTo(r * .22, r * .16); ctx.quadraticCurveTo(r * .2, r * .3, r * .02, r * .3); ctx.lineTo(-r * .02, r * .44); ctx.lineTo(-r * .2, r * .44); ctx.lineTo(-r * .14, r * .2);
      ctx.bezierCurveTo(-r * .3, r * .05, -r * .28, -r * .36, -r * .05, -r * .42); ctx.closePath(); ctx.fill();
      // flowing hair streams behind
      ctx.lineWidth = r * .04; ctx.lineCap = 'round';
      for (let k = 0; k < 5; k++) { P(); ctx.moveTo(-r * (.1 + k * .03), -r * (.3 - k * .1)); ctx.bezierCurveTo(-r * (.4 + k * .02), -r * (.2 - k * .1), -r * .3, r * (.1 + k * .06), -r * (.48 - k * .02), r * (.25 + k * .05)); ctx.stroke(); }
    });
  } else if (face === 'eagle94') { // 1794 reverse: small eagle in a wreath
    emb(c2 => {
      ctx.fillStyle = c2; ctx.strokeStyle = c2; arcText('UNITED·STATES·OF·AMERICA', r * .72, r * .115, c2);
      ctx.lineWidth = r * .035; for (const s of [-1, 1]) { P(); ctx.arc(0, r * .02, r * .48, Math.PI / 2 + s * .25, Math.PI / 2 + s * 2.5, s < 0); ctx.stroke(); for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + s * (.45 + i * .3); ell(Math.cos(a) * r * .48, r * .02 + Math.sin(a) * r * .48, r * .06, r * .025, a + s * .8); ctx.fill(); } }
      circ(0, -r * .18, r * .07); ctx.fill(); poly([[0, -r * .12], [r * .08, r * .14], [0, r * .22], [-r * .08, r * .14]]); ctx.fill();
      for (const s of [-1, 1]) { poly([[0, -r * .08], [s * r * .36, -r * .34], [s * r * .3, -r * .14], [s * r * .38, -r * .12], [s * r * .26, r * .02], [s * r * .1, r * .1]]); ctx.fill(); }
    });
  } else if (face === 'usd') {
    emb(c2 => {
      ctx.fillStyle = c2; arcText('UNITED·STATES·OF·AMERICA', r * .72, r * .115, c2);
      // eagle
      circ(0, -r * .22, r * .09); ctx.fill();
      poly([[0, -r * .14], [r * .1, r * .2], [0, r * .3], [-r * .1, r * .2]]); ctx.fill();
      for (const s of [-1, 1]) { poly([[0, -r * .1], [s * r * .5, -r * .42], [s * r * .42, -r * .2], [s * r * .52, -r * .18], [s * r * .38, 0], [s * r * .46, r * .02], [s * r * .12, r * .14]]); ctx.fill(); }
      ctx.font = `${r * .15}px MontB`; ctx.textAlign = 'center'; ctx.fillText('ONE DOLLAR', 0, r * .44);
      ctx.font = `${r * .12}px MontB`; ctx.fillText('1792', 0, r * .62);
    });
  }
  // shine sweep
  sv(); circ(0, 0, r); ctx.clip(); ctx.globalAlpha = .35; const sp = ((spin * .3) % 2 + 2) % 2 - 1;
  ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.rotate(-.6); ctx.fillRect(sp * r * 1.6 - r * .12, -r * 1.5, r * .24, r * 3); rs();
  rs(); rs();
}

// ---------- dollar bill ----------
function bill(x, y, w, rot = 0, flip = 1, alpha = 1) {
  const h = w * 0.43; sv(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(flip, 1); ctx.globalAlpha *= alpha;
  rr(-w / 2, -h / 2, w, h, w * .03); fs(lg(-w / 2, -h / 2, w / 2, h / 2, ['#d9ecc9', '#b9d9a2', '#cfe6bc']), Math.max(3, w * .018));
  rr(-w / 2 + w * .04, -h / 2 + h * .08, w * .92, h * .84, w * .02); ctx.lineWidth = w * .012; ctx.strokeStyle = '#3f7a45'; ctx.stroke();
  ell(0, 0, w * .16, h * .34); fs('#e8f3dc', w * .01, '#3f7a45');
  sv(); ell(0, 0, w * .16, h * .34); ctx.clip(); ctx.fillStyle = '#4e8a55'; circ(0, -h * .06, h * .15); ctx.fill(); ell(0, h * .3, h * .3, h * .2); ctx.fill(); rs();
  ctx.fillStyle = '#3f7a45'; ctx.font = `${h * .3}px MontB`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('1', -w * .38, -h * .26); ctx.fillText('1', w * .38, h * .26);
  ctx.font = `${h * .32}px MontB`; ctx.fillText('$', -w * .34, h * .2); ctx.fillText('$', w * .34, -h * .2);
  ctx.font = `${h * .1}px MontB`; ctx.fillText('ONE DOLLAR', 0, h * .41);
  rs();
}

// ---------- characters ----------
const SK = ['#f6c9a0', '#e3a878', '#b97a4e', '#8a5634'];
function person(o) {
  const { x, y, s = 1, dir = 1 } = o;
  const skin = o.skin || SK[0], shirt = o.shirt || '#4a7fc1', pants = o.pants || '#3b3350', coat = o.coat;
  const leg = o.leg || 0, bob = o.bob || 0;
  sv(); ctx.translate(x, y - bob); ctx.scale(s * dir, s);
  const limb = (px, py, ang, len, wid, col, end) => { sv(); ctx.translate(px, py); ctx.rotate(-ang); rr(-wid / 2, -wid / 2, wid, len + wid / 2, wid / 2); fs(col, 6); if (end) end(len); rs(); };
  const shoe = (len) => { ell(10, len + 4, 22, 11); fs('#2b1f1a', 6); };
  const hand = (len) => { circ(0, len + 6, 14); fs(skin, 6); if (o.holdFn) o.holdFn(len + 6); };
  const handB = (len) => { circ(0, len + 6, 14); fs(skin, 6); };
  // back limbs
  limb(-10, -105, -leg * .55, 95, 30, pants, shoe);
  limb(-14, -188, o.armB !== undefined ? o.armB : -leg * .5, 88, 26, coat || shirt, handB);
  // body
  P(); ctx.moveTo(-36, -205); ctx.quadraticCurveTo(0, -215, 36, -205); ctx.lineTo(42, coat ? -70 : -100); ctx.quadraticCurveTo(0, coat ? -62 : -92, -42, coat ? -70 : -100); ctx.closePath(); fs(coat || shirt, 7);
  if (coat) { P(); ctx.moveTo(4, -200); ctx.lineTo(10, -75); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); P(); ctx.moveTo(-2, -205); ctx.lineTo(18, -190); ctx.lineTo(8, -150); ctx.closePath(); fs(shirt, 4); for (let i = 0; i < 4; i++) { circ(18, -175 + i * 25, 4); fs('#f2c84b', 2); } }
  if (o.apron) { P(); ctx.moveTo(-20, -170); ctx.lineTo(40, -170); ctx.lineTo(46, -70); ctx.lineTo(-24, -70); ctx.closePath(); fs(o.apron, 6); }
  if (o.dress) { P(); ctx.moveTo(-40, -130); ctx.lineTo(42, -130); ctx.lineTo(62, -10); ctx.quadraticCurveTo(0, 0, -62, -10); ctx.closePath(); fs(o.dress, 7); P(); ctx.moveTo(-36, -130); ctx.lineTo(38, -130); ctx.lineWidth = 8; ctx.strokeStyle = '#fff3dd'; ctx.stroke(); }
  // front leg
  if (!o.dress) limb(10, -105, leg * .55, 95, 30, pants, shoe); else { ell(18, -2, 22, 10); fs('#2b1f1a', 5); }
  // head
  rr(-10, -232, 24, 30, 6); fs(skin, 5);
  circ(-12, -262, 12); fs(skin, 5);
  circ(8, -262, 50); fs(skin, 7);
  if (o.hair) { P(); ctx.arc(8, -262, 51, Math.PI * .95, Math.PI * 1.9); ctx.quadraticCurveTo(30, -290, -40, -255); ctx.closePath(); fs(o.hair, 6); }
  const bl = o.blink ? .15 : 1;
  for (const ex of [18, 42]) { ell(ex, -268, 10, 13 * bl); fs('#fff', 4); if (bl > .5) { circ(ex + 3 + (o.look || 0), -266, 5.5); ctx.fillStyle = OUT; ctx.fill(); circ(ex + 5, -269, 2); ctx.fillStyle = '#fff'; ctx.fill(); } }
  if (o.brow !== undefined) for (const ex of [18, 42]) { P(); ctx.moveTo(ex - 10, -290 - o.brow); ctx.lineTo(ex + 10, -292 - o.brow * 1.3); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(); }
  ell(56, -252, 9, 8); fs(skin, 5);
  ell(10, -246, 8, 5); ctx.fillStyle = 'rgba(230,90,90,.35)'; ctx.fill();
  if (o.mustache) { P(); ctx.moveTo(52, -240); ctx.quadraticCurveTo(36, -246, 26, -234); ctx.quadraticCurveTo(40, -238, 52, -240); ctx.quadraticCurveTo(64, -246, 70, -236); ctx.quadraticCurveTo(62, -240, 52, -240); fs(o.mustache, 4); }
  const m = o.mouth || 0; P(); if (m > .1) { ell(42, -230, 9, 4 + m * 8); fs('#6b1d2a', 4); } else { ctx.arc(40, -238, 12, .3, Math.PI - .5); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke(); }
  // hats
  if (o.hat === 'tricorn') { P(); ctx.moveTo(-50, -292); ctx.quadraticCurveTo(8, -360, 66, -292); ctx.quadraticCurveTo(8, -312, -50, -292); fs('#272042', 7); P(); ctx.moveTo(-46, -294); ctx.quadraticCurveTo(8, -316, 62, -294); ctx.lineWidth = 5; ctx.strokeStyle = '#e8c35a'; ctx.stroke(); P(); ctx.moveTo(-40, -250); ctx.quadraticCurveTo(-62, -240, -52, -215); ctx.quadraticCurveTo(-40, -230, -34, -245); fs('#eee', 5); }
  if (o.hat === 'bonnet') { P(); ctx.arc(8, -262, 60, Math.PI * .75, Math.PI * 2.08); ctx.quadraticCurveTo(10, -300, -38, -222); fs('#fff8ec', 7); P(); ctx.moveTo(-30, -225); ctx.lineTo(30, -200); ctx.lineWidth = 5; ctx.strokeStyle = '#d65a6a'; ctx.stroke(); }
  if (o.hat === 'cap') { P(); ctx.arc(8, -268, 52, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); fs(o.capCol || '#6b4a2e', 7); ell(52, -270, 30, 8); fs(o.capCol || '#6b4a2e', 6); }
  if (o.hat === 'wig') { // powdered 18th-century wig with side curls and a ribbon-tied queue
    P(); ctx.arc(6, -268, 54, Math.PI * .88, Math.PI * 2.02); ctx.quadraticCurveTo(10, -300, -46, -240); ctx.closePath(); fs(o.wigCol || '#eeeae2', 6);
    for (const yy of [-250, -226]) { ell(-34, yy, 16, 11); fs(o.wigCol || '#eeeae2', 5); }
    rr(-66, -262, 18, 56, 8); fs(o.wigCol || '#eeeae2', 5); P(); ctx.moveTo(-70, -250); ctx.lineTo(-44, -244); ctx.lineWidth = 7; ctx.strokeStyle = '#1a1026'; ctx.stroke();
  }
  if (o.hat === 'miner') { P(); ctx.arc(8, -268, 54, Math.PI, TAU); ctx.closePath(); fs('#c58a2c', 7); circ(40, -300, 10); fs('#fff3a0', 4); }
  // front arm
  limb(14, -188, o.armF !== undefined ? o.armF : leg * .5, 88, 26, coat || shirt, hand);
  rs();
}

// ---------- environment bits ----------
function cloud(x, y, s, col = '#fff', a = 1) { sv(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); P(); ctx.arc(-60, 10, 40, Math.PI * .5, Math.PI * 1.5); ctx.arc(-10, -20, 55, Math.PI, TAU); ctx.arc(55, 0, 45, Math.PI * 1.3, Math.PI * .5); ctx.closePath(); fs(col, 6 / s); rs(); }
function bird(x, y, s, ph) { const f = Math.sin(ph) * 18; P(); ctx.moveTo(x - 22 * s, y - f * s); ctx.quadraticCurveTo(x - 8 * s, y - 8 * s, x, y); ctx.quadraticCurveTo(x + 8 * s, y - 8 * s, x + 22 * s, y - f * s); ctx.lineWidth = 5 * s; ctx.strokeStyle = OUT; ctx.stroke(); }
function pine(x, y, h, col = '#2f6b45') { poly([[x, y - h], [x + h * .32, y - h * .35], [x + h * .18, y - h * .35], [x + h * .4, y], [x - h * .4, y], [x - h * .18, y - h * .35], [x - h * .32, y - h * .35]]); fs(col, 5); }
function rays(x, y, n, r, rot, col, a) { sv(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; for (let i = 0; i < n; i++) { ctx.rotate(TAU / n); P(); ctx.moveTo(0, 0); ctx.lineTo(r, -r * .08); ctx.lineTo(r, r * .08); ctx.closePath(); ctx.fill(); } rs(); }
function banner(text, x, y, t0, t, col = '#c8332f', size = 58) {
  const p = pop(t, t0, .5); if (p <= 0) return;
  sv(); ctx.translate(x, y); ctx.scale(p, p); ctx.font = `${size}px Bebas`; ctx.letterSpacing = '4px'; const w = ctx.measureText(text).width + 70; ctx.letterSpacing = '0px';
  for (const s of [-1, 1]) { poly([[s * w / 2 - s * 10, -size * .45 + 14], [s * w / 2 + s * 50, -size * .45 + 14], [s * w / 2 + s * 30, size * .2 + 14], [s * w / 2 + s * 50, size * .6 + 14], [s * w / 2 - s * 10, size * .6 + 14]]); fs(shade(col, -.25), 6); }
  rr(-w / 2, -size * .55, w, size * 1.1, 8); fs(col, 7);
  txt(text, 0, 4, size, { fill: '#fff6e0', ls: 4 });
  rs();
}
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(r)},${f(g)},${f(b)})`; }
function flagUS(x, y, w, t, stars = 13) {
  const h = w * .6, n = 18, cw = w / n;
  for (let i = 0; i < n; i++) {
    const wv = Math.sin(t * 5 - i * .5) * w * .04 * (i / n), wv2 = Math.sin(t * 5 - (i + 1) * .5) * w * .04 * ((i + 1) / n);
    for (let s = 0; s < 13; s++) { ctx.fillStyle = s % 2 ? '#f4efe6' : '#c8332f'; P(); ctx.moveTo(x + i * cw, y + wv + s * h / 13); ctx.lineTo(x + (i + 1) * cw + .6, y + wv2 + s * h / 13); ctx.lineTo(x + (i + 1) * cw + .6, y + wv2 + (s + 1) * h / 13 + .6); ctx.lineTo(x + i * cw, y + wv + (s + 1) * h / 13 + .6); ctx.fill(); }
    if (i < n * .42) { ctx.fillStyle = '#26407c'; P(); ctx.moveTo(x + i * cw, y + wv); ctx.lineTo(x + (i + 1) * cw + .6, y + wv2); ctx.lineTo(x + (i + 1) * cw + .6, y + wv2 + h * 7 / 13); ctx.lineTo(x + i * cw, y + wv + h * 7 / 13); ctx.fill(); }
  }
  const cx = x + w * .21, cy = y + h * 3.5 / 13; ctx.fillStyle = '#fff';
  if (stars >= 50) { for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) { circ(x + w * (.035 + (c + (r % 2) * .5) * .065), y + h * (.04 + r * .055) + Math.sin(t * 5 - 2) * w * .01, w * .011); ctx.fill(); } }
  else for (let i = 0; i < stars; i++) { const a = i / stars * TAU; circ(cx + Math.cos(a) * w * .12, cy + Math.sin(a) * h * .17 + Math.sin(t * 5 - 3) * w * .01, w * .014); ctx.fill(); }
  // outline
  P(); for (let i = 0; i <= n; i++) { const wv = Math.sin(t * 5 - i * .5) * w * .04 * (i / n); i ? ctx.lineTo(x + i * cw, y + wv) : ctx.moveTo(x, y); }
  for (let i = n; i >= 0; i--) { const wv = Math.sin(t * 5 - i * .5) * w * .04 * (i / n); ctx.lineTo(x + i * cw, y + h + wv); } ctx.closePath(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
}
function flagSpain(x, y, w, t) { // Cross of Burgundy ensign
  const h = w * .66, n = 14, cw = w / n; const off = i => Math.sin(t * 5 - i * .55) * w * .05 * (i / n);
  P(); for (let i = 0; i <= n; i++) ctx.lineTo(x + i * cw, y + off(i)); for (let i = n; i >= 0; i--) ctx.lineTo(x + i * cw, y + h + off(i)); ctx.closePath(); fs('#f7f0e2', 6);
  sv(); ctx.clip(); ctx.lineWidth = w * .1; ctx.strokeStyle = '#c42a2a'; ctx.lineCap = 'butt';
  P(); for (let i = 0; i <= n; i++) ctx.lineTo(x + i * cw, y + off(i) + h * i / n); ctx.stroke();
  P(); for (let i = 0; i <= n; i++) ctx.lineTo(x + i * cw, y + off(i) + h * (1 - i / n)); ctx.stroke(); rs();
}

// ---------- particles ----------
function sparkle(x, y, s, a = 1, col = '#fff') { sv(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.fillStyle = col; P(); for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2; ctx.lineTo(Math.cos(an) * s, Math.sin(an) * s); ctx.lineTo(Math.cos(an + Math.PI / 4) * s * .25, Math.sin(an + Math.PI / 4) * s * .25); } ctx.closePath(); ctx.fill(); rs(); }
function dust(t, n, col, seed = 1, a = .5) { ctx.fillStyle = col; for (let i = 0; i < n; i++) { const x = (R(i + seed) * W + t * 20 * (R(i * 3 + seed) - .5) * 2 + 2000) % W; const y = (R(i * 7 + seed) * H - t * 30 * (.3 + R(i * 5))) % H; const yy = y < 0 ? y + H : y; ctx.globalAlpha = a * (.4 + .6 * Math.sin(t * 2 + i)); circ(x, yy, 2 + R(i * 11) * 4); ctx.fill(); } ctx.globalAlpha = 1; }

// ---------- world map (lon/lat polygons, simplified) ----------
const LAND = [
  // North & Central America
  [[-125, 48], [-124, 40], [-120, 34.5], [-117, 32.5], [-114, 30], [-110, 23], [-105, 20], [-100, 17], [-95, 16], [-92, 14.5], [-88, 13], [-85, 11], [-83, 8.5], [-79, 8], [-77, 8.8], [-80, 9.6], [-83, 15], [-88, 16], [-88, 21], [-90.5, 21], [-91.5, 18.6], [-94.5, 18.3], [-97.3, 21.5], [-97.3, 26], [-94, 29.5], [-89, 30.2], [-85, 29.8], [-83, 29], [-82, 26], [-80.5, 25.2], [-80, 27.5], [-81.3, 31], [-79, 33.5], [-76, 35], [-76, 37.5], [-74, 40.5], [-70, 41.7], [-70.5, 43.5], [-66, 44.8], [-64, 46.5], [-61, 46.5], [-56, 51.5], [-60, 55], [-62, 58], [-65, 60], [-74, 62], [-78, 62.5], [-82, 66], [-130, 66], [-131, 55], [-127, 50]],
  // South America (northern part)
  [[-77, 8.8], [-75, 10.8], [-72, 12], [-68, 10.6], [-62, 10.8], [-60, 8.5], [-52, 5], [-50, 1], [-46, -1], [-38, -4], [-35, -6], [-81, -6], [-80, -2], [-80, 1], [-78, 4], [-78, 7]],
  // Cuba, Hispaniola
  [[-85, 21.8], [-80, 23.1], [-75, 20.2], [-77.5, 19.9], [-83, 21.8]], [[-74.4, 19.8], [-70, 19.8], [-68.4, 18.5], [-71.5, 17.7], [-74.3, 18.3]],
  // Greenland part
  [[-45, 60], [-40, 65], [-36, 66], [-56, 66], [-52, 63]],
  // Europe
  [[-9, 43], [-1.8, 43.4], [-1.2, 46], [-2.4, 47.2], [-4.6, 48.4], [-1.5, 49.6], [1.5, 50.5], [4, 51.6], [5, 53.3], [8.5, 53.8], [8.5, 55.5], [8.3, 57.1], [10.5, 57.6], [10.6, 54.6], [14, 54], [19, 54.5], [21.2, 56], [21.5, 57.5], [24, 57.3], [23.5, 59.3], [28, 60], [40, 62], [42, 66], [45, 66], [45, 41], [41, 41], [36, 41.5], [29, 41], [26, 40.6], [26.2, 38.5], [22.5, 36.5], [21, 38.5], [19.4, 41], [19.5, 42.5], [15.8, 43.8], [13.6, 45.6], [12.3, 44.5], [14, 42], [16.2, 41], [18.4, 40.1], [16.5, 38.8], [15.6, 38], [15.7, 40], [12.5, 41.6], [10.5, 43], [8.7, 44.4], [6.5, 43.1], [3.2, 43.2], [3.2, 41.9], [0.8, 41], [-0.3, 39.4], [0, 38.7], [-0.8, 37.6], [-2.1, 36.7], [-5.6, 36], [-6.4, 36.8], [-7.4, 37.2], [-8.9, 37], [-8.9, 38.5], [-9.4, 39.4], [-8.7, 41.5]],
  // Scandinavia
  [[5, 58.5], [5.2, 61.5], [8, 63.5], [11, 65], [14, 66], [30, 66], [30, 62], [25, 60.2], [21.5, 61], [21, 63.5], [18, 62.5], [18.5, 60], [16.5, 57.5], [16, 56.2], [12.8, 55.5], [11.5, 58.8], [8, 58]],
  // Great Britain & Ireland
  [[-5.6, 50.1], [1.4, 51.2], [1.7, 52.7], [0, 53.5], [-1.5, 55.5], [-2, 57.6], [-3.4, 58.6], [-5, 58.5], [-5.6, 56.3], [-4.8, 54.8], [-3.1, 53.8], [-4.6, 53.3], [-4.2, 52.2], [-5, 51.6], [-3.4, 51.4]],
  [[-10.3, 51.6], [-6, 52.1], [-6, 54], [-7.5, 55.3], [-10, 54.2], [-9.8, 53]],
  // Africa (north)
  [[-5.9, 35.8], [-9.6, 30.5], [-13, 27.6], [-17, 21], [-17.4, 14.7], [-16.7, 12.5], [-13, 8.5], [-8, 4.5], [-2, 5], [5, 6], [8.7, 4], [9.6, 2], [9.4, -6], [40, -6], [40, -3], [42, 0], [51, 11.5], [43.3, 11.8], [39, 16], [35, 23.5], [32.5, 29.8], [32.3, 31.3], [29, 31], [25, 32], [20, 30.6], [19, 32.6], [15.3, 32.2], [11, 33.2], [11, 37], [9.8, 37.3], [3, 36.8], [-2, 35.2]],
  // Middle east chunk
  [[32.3, 31.3], [35, 36], [36, 41.5], [45, 41], [45, 12], [43, 13], [39, 21], [35, 28], [34, 29.5]],
];
const PLACES = { boh: [12.9, 50.4], spain: [-4.5, 40], mex: [-99.1, 19.4], usa: [-75.2, 40] };
