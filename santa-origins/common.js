// ===== Santa Claus documentary — shared: timeline access, characters, backgrounds, map, compositing, captions =====
// Loaded after timeline.js + engine.js (the same cartoon engine as the dollar film), before part1.js / part2.js.
const PT = window.PART, TLP = TL.parts[PT - 1], SCN = TLP.scenes, END = TLP.end;
const SPOKEN_W = { '300': 16, '1823,': 22, '1931,': 22, 'Coca-Cola': 12, 'Sinterklaas': 13, 'Sinterklaas.': 13 };
// word timings: spread each clip's length over its words by letter count, with pauses after punctuation
const WORDS = SCN.map(S => S.lines.map(L => {
  const toks = L.text.split(/\s+/); const dur = L.end - L.start;
  const pauses = toks.map((w, i) => i === toks.length - 1 ? 0 : /[,:]$/.test(w) ? .22 : /[.?!…]$/.test(w) ? .32 : 0);
  const wts = toks.map(w => SPOKEN_W[w] || (w.replace(/[^a-z0-9]/gi, '').length + 2));
  const sp = dur - pauses.reduce((a, b) => a + b, 0); const tw = wts.reduce((a, b) => a + b, 0);
  let t = L.start; return toks.map((w, i) => { const o = { w, t0: t, t1: t + wts[i] / tw * sp }; t = o.t1 + pauses[i]; return o; });
}));
// time (part clock) a word starts: scene s (0-based), line l, word containing `sub`
function wq(s, l, sub) { const f = WORDS[s][l].find(o => o.w.toLowerCase().includes(sub.toLowerCase())); if (!f) console.error('no word', s, l, sub); return f ? f.t0 : SCN[s].lines[l].start; }
const LS = (s, l) => SCN[s].lines[l].start, LE = (s, l) => SCN[s].lines[l].end;

// ---------- characters ----------
const SKIN = '#f6c9a0', SKIN2 = '#e8b088';
function limbAt(px, py, ang, len, wid, col, end) { sv(); ctx.translate(px, py); ctx.rotate(-ang); rr(-wid / 2, -wid / 2, wid, len + wid / 2, wid / 2); fs(col, 6); if (end) end(len); rs(); }
function beardCloud(cx, cy, w, h, col) { P(); ctx.moveTo(cx - w, cy - h * .1); for (let i = 0; i <= 8; i++) { const a = Math.PI * (i / 8); ctx.quadraticCurveTo(cx - Math.cos(a - .2) * w * 1.08, cy + Math.sin(a - .2) * h * 1.08, cx - Math.cos(a) * w, cy + Math.sin(a) * h * (i === 4 ? 1.06 : 1)); } ctx.closePath(); fs(col, 6); }
// Santa (feet at x,y; ~430 px tall at s = 1). o.style: 'modern' (red suit), 'nast' (Nast's furry tan coat), 'elf' (the poem's little elf)
function santa(x, y, s, o = {}) {
  const st = o.style || 'modern';
  const suit = o.suit || (st === 'nast' ? '#8a5a34' : st === 'elf' ? '#6b4a2e' : '#d0312d'), fur = o.fur || (st === 'modern' ? '#fbf7f0' : '#e8dcc4');
  const belly = o.belly !== undefined ? o.belly : st === 'elf' ? .75 : 1, wave = o.wave || 0, bob = o.bob || 0;
  sv(); ctx.translate(x, y - bob); ctx.scale(s * (o.dir || 1), s);
  // legs + boots
  for (const lx of [-42, 42]) { rr(lx - 24, -130, 48, 110, 18); fs(suit, 6); rr(lx - 30, -40, 62, 40, 14); fs('#241a1a', 6); }
  // back arm
  limbAt(-88 * belly, -258, -.35 - wave * .2, 110, 44, suit, len => { rr(-26, len - 10, 52, 22, 10); fs(fur, 5); circ(0, len + 26, 22); fs(st === 'modern' ? '#241a1a' : '#5b3b22', 5); });
  // body
  ell(0, -190, 118 * belly, 112); fs(suit, 7);
  if (st !== 'elf') { rr(-118 * belly + 6, -112, 236 * belly - 12, 34, 16); fs(fur, 6); }
  rr(-14, -298, 28, 190, 12); fs(fur, 5);
  rr(-116 * belly + 4, -188, 232 * belly - 8, 34, 6); fs('#241a1a', 5); rr(-24, -194, 48, 46, 8); fs('#ffd54a', 5); rr(-12, -182, 24, 22, 4); fs('#241a1a', 3);
  if (st === 'nast') for (let i = 0; i < 5; i++) { sv(); ctx.globalAlpha = .4; P(); ctx.moveTo(-70 + i * 35, -260); ctx.lineTo(-80 + i * 38, -120); ctx.lineWidth = 3; ctx.strokeStyle = '#4a2e18'; ctx.stroke(); rs(); }
  // beard + head
  beardCloud(0, -300, 82, 118, '#fbfbf6');
  circ(0, -350, 64); fs(SKIN, 7);
  ell(-34, -334, 16, 11); ctx.fillStyle = 'rgba(230,80,80,.45)'; ctx.fill(); ell(34, -334, 16, 11); ctx.fill();
  const bl = o.blink ? .15 : 1;
  for (const ex of [-24, 24]) { ell(ex, -362, 9, 11 * bl); fs('#fff', 4); if (bl > .5) { circ(ex + (o.look || 0), -360, 5); ctx.fillStyle = OUT; ctx.fill(); } }
  for (const ex of [-24, 24]) { P(); ctx.moveTo(ex - 14, -384); ctx.quadraticCurveTo(ex, -394, ex + 14, -384); ctx.lineWidth = 9; ctx.strokeStyle = '#fbfbf6'; ctx.lineCap = 'round'; ctx.stroke(); }
  circ(0, -340, 15); fs('#ef8b7a', 5);
  const m = o.mouth || 0; ell(0, -306, 14, 4 + m * 10); fs('#6b1d2a', 4);
  P(); ctx.moveTo(0, -318); ctx.quadraticCurveTo(-30, -332, -62, -312); ctx.quadraticCurveTo(-34, -312, 0, -318); ctx.quadraticCurveTo(34, -312, 62, -312); ctx.quadraticCurveTo(30, -332, 0, -318); fs('#fbfbf6', 5);
  // hat
  if (st === 'nast') { P(); ctx.arc(0, -372, 66, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); fs('#8a5a34', 6); rr(-72, -392, 144, 26, 12); fs(fur, 5); for (const hx of [-30, 0, 30]) { circ(hx, -412, 10); fs('#2f7a3e', 4); } circ(0, -420, 8); fs('#c8332f', 4); }
  else { const fl = Math.sin((o.t || 0) * 3) * .08; P(); ctx.moveTo(-66, -392); ctx.quadraticCurveTo(-10, -500, 40 + 60 * Math.cos(fl), -450 + 20 * Math.sin(fl)); ctx.quadraticCurveTo(40, -440, 68, -392); ctx.closePath(); fs(suit, 7); circ(44 + 60 * Math.cos(fl), -446 + 20 * Math.sin(fl), 20); fs(fur, 5); rr(-74, -404, 148, 34, 16); fs(fur, 6); }
  // front arm
  limbAt(88 * belly, -258, .35 + wave, 110, 44, suit, len => { rr(-26, len - 10, 52, 22, 10); fs(fur, 5); circ(0, len + 26, 22); fs(st === 'modern' ? '#241a1a' : '#5b3b22', 5); if (o.hold) o.hold(len + 26); });
  rs();
}
// Nicholas the bishop / Sinterklaas (feet at x,y; ~470 px tall). o.beard colour, o.robe colour, o.staff
function bishop(x, y, s, o = {}) {
  const robe = o.robe || '#b3262e', beard = o.beard || '#9a9590', bob = o.bob || 0;
  sv(); ctx.translate(x, y - bob); ctx.scale(s * (o.dir || 1), s);
  // staff (crozier) behind
  if (o.staff !== false) { sv(); ctx.translate(-120, 0); ctx.rotate(-.05); rr(-8, -470, 16, 470, 8); fs('#e3a21a', 5); P(); ctx.arc(14, -470, 26, Math.PI, Math.PI * 2.6); ctx.lineWidth = 15; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#ffd54a'; ctx.stroke(); rs(); }
  // robe (long, flared)
  P(); ctx.moveTo(-70, -290); ctx.quadraticCurveTo(0, -305, 70, -290); ctx.lineTo(112, -6); ctx.quadraticCurveTo(0, 8, -112, -6); ctx.closePath(); fs(robe, 7);
  P(); ctx.moveTo(-90, -40); ctx.quadraticCurveTo(0, -30, 90, -40); ctx.lineTo(104, -6); ctx.quadraticCurveTo(0, 6, -104, -6); ctx.closePath(); fs('#f4efe4', 5);
  rr(-22, -292, 44, 260, 10); fs('#f4efe4', 5); for (let i = 0; i < 3; i++) { const cy = -250 + i * 80; rr(-5, cy - 18, 10, 36, 2); fs('#e3a21a', 2); rr(-15, cy - 7, 30, 10, 2); fs('#e3a21a', 2); }
  P(); ctx.moveTo(-74, -286); ctx.quadraticCurveTo(0, -220, 74, -286); ctx.lineWidth = 16; ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#ffd54a'; ctx.stroke();
  // back arm holds the staff
  limbAt(-66, -270, -.9, 100, 40, robe, len => { circ(0, len + 18, 18); fs(SKIN, 5); });
  // head, beard
  circ(0, -350, 58); fs(SKIN, 7);
  P(); ctx.moveTo(-56, -350); ctx.quadraticCurveTo(-60, -260, 0, (o.long ? -190 : -235)); ctx.quadraticCurveTo(60, -260, 56, -350); ctx.quadraticCurveTo(30, -318, 0, -322); ctx.quadraticCurveTo(-30, -318, -56, -350); fs(beard, 6);
  P(); ctx.moveTo(0, -322); ctx.quadraticCurveTo(-24, -332, -44, -318); ctx.moveTo(0, -322); ctx.quadraticCurveTo(24, -332, 44, -318); ctx.lineWidth = 9; ctx.strokeStyle = beard; ctx.stroke();
  circ(0, -344, 12); fs('#eba48a', 4);
  const bl = o.blink ? .15 : 1; for (const ex of [-22, 22]) { ell(ex, -364, 8, 10 * bl); fs('#fff', 4); if (bl > .5) { circ(ex + (o.look || 0), -362, 4.5); ctx.fillStyle = OUT; ctx.fill(); } }
  for (const ex of [-22, 22]) { P(); ctx.moveTo(ex - 12, -382); ctx.lineTo(ex + 12, -384); ctx.lineWidth = 7; ctx.strokeStyle = beard; ctx.stroke(); }
  // mitre
  const mc = o.mitre || '#f4efe4';
  P(); ctx.moveTo(-50, -392); ctx.quadraticCurveTo(-62, -470, 0, -530); ctx.quadraticCurveTo(62, -470, 50, -392); ctx.closePath(); fs(mc, 7);
  rr(-52, -402, 104, 20, 6); fs('#ffd54a', 5); rr(-6, -500, 12, 96, 3); fs('#ffd54a', 3); rr(-26, -466, 52, 12, 3); fs('#ffd54a', 3);
  // front arm (blessing / tossing)
  limbAt(66, -270, o.arm !== undefined ? o.arm : .3, 100, 40, robe, len => { circ(0, len + 18, 18); fs(SKIN, 5); if (o.hold) o.hold(len + 18); });
  rs();
}
function horse(x, y, s, t, o = {}) {   // a white horse (Sinterklaas' Amerigo), walking or standing
  const g = o.walk ? Math.sin(t * 7) : 0, col = o.col || '#f3f1ec';
  sv(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
  for (const [lx, ph] of [[-110, 0], [-70, Math.PI], [70, Math.PI], [110, 0]]) { sv(); ctx.translate(lx, -170); ctx.rotate(Math.sin(ph) * g * .35); rr(-14, 0, 28, 170, 12); fs(col, 6); rr(-16, 150, 32, 22, 6); fs('#3a2a22', 5); rs(); }
  ell(0, -200, 160, 78); fs(col, 7);
  P(); ctx.moveTo(110, -230); ctx.quadraticCurveTo(150, -330, 190, -360); ctx.lineTo(250, -320); ctx.quadraticCurveTo(262, -296, 240, -286); ctx.lineTo(196, -292); ctx.quadraticCurveTo(170, -240, 150, -180); ctx.closePath(); fs(col, 7);
  circ(214, -334, 6); ctx.fillStyle = OUT; ctx.fill(); P(); ctx.moveTo(186, -362); ctx.lineTo(196, -392); ctx.lineTo(206, -360); fs(col, 5);
  P(); ctx.moveTo(176, -356); ctx.quadraticCurveTo(130, -320, 118, -232); ctx.lineWidth = 16; ctx.strokeStyle = '#d8d0c0'; ctx.stroke();
  P(); ctx.moveTo(-158, -214); ctx.quadraticCurveTo(-210, -180 + g * 10, -200, -100); ctx.lineWidth = 18; ctx.strokeStyle = '#d8d0c0'; ctx.stroke();
  if (o.saddle) { rr(-70, -290, 120, 40, 14); fs('#b3262e', 6); }
  rs();
}
function kid(x, y, s, o = {}) { person({ x, y, s, dir: o.dir || 1, skin: o.skin || SKIN, shirt: o.shirt || '#3f7fc1', pants: o.pants || '#3b3350', hair: o.hair || '#5a3a22', leg: o.leg || 0, bob: o.bob || 0, armF: o.armF, armB: o.armB, mouth: o.mouth, blink: o.blink, dress: o.dress, hat: o.hat, look: o.look }); }

// ---------- props ----------
function goldBag(x, y, s, rot = 0) { sv(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); P(); ctx.moveTo(-14, -34); ctx.quadraticCurveTo(-46, -10, -40, 22); ctx.quadraticCurveTo(0, 40, 40, 22); ctx.quadraticCurveTo(46, -10, 14, -34); ctx.closePath(); fs('#c08a4a', 5); rr(-18, -40, 36, 12, 5); fs('#8a5a2e', 4); txt('$', 0, 6, 34, { font: 'MontB', fill: '#ffd54a' }); rs(); }
function stocking(x, y, s, col = '#c8332f', swing = 0) { sv(); ctx.translate(x, y); ctx.rotate(swing); ctx.scale(s, s); P(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(26, 110); ctx.quadraticCurveTo(26, 150, -10, 150); ctx.lineTo(-50, 150); ctx.quadraticCurveTo(-72, 130, -50, 112); ctx.lineTo(-26, 104); ctx.closePath(); fs(col, 6); rr(-32, -8, 64, 30, 10); fs('#fbf7f0', 5); rs(); }
function shoe(x, y, s, col = '#5b3b22') { sv(); ctx.translate(x, y); ctx.scale(s, s); P(); ctx.moveTo(-60, 0); ctx.lineTo(-60, -40); ctx.quadraticCurveTo(-40, -60, -10, -46); ctx.quadraticCurveTo(40, -40, 66, -18); ctx.quadraticCurveTo(70, 0, 50, 0); ctx.closePath(); fs(col, 6); ell(-30, -42, 22, 8); fs('#2b1d14', 4); rs(); }
function carrot(x, y, s, r = 0) { sv(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); P(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(0, 60); ctx.closePath(); fs('#f08a2a', 4); P(); ctx.moveTo(0, 0); ctx.lineTo(-10, -18); ctx.moveTo(0, 0); ctx.lineTo(10, -18); ctx.lineWidth = 6; ctx.strokeStyle = '#3f8a3a'; ctx.stroke(); rs(); }
function candy(x, y, s, r = 0, col = '#c8332f') { sv(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s); P(); ctx.moveTo(0, 50); ctx.lineTo(0, -10); ctx.arc(-16, -10, 16, 0, Math.PI, true); ctx.lineWidth = 16; ctx.strokeStyle = OUT; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.setLineDash([7, 7]); ctx.strokeStyle = col; ctx.stroke(); ctx.setLineDash([]); rs(); }
function present(x, y, w, h, col, rib = '#ffd54a', r = 0) { sv(); ctx.translate(x, y); ctx.rotate(r); rr(-w / 2, -h, w, h, 8); fs(col, 6); rr(-8, -h, 16, h, 2); fs(rib, 3); rr(-w / 2, -h * .55, w, 14, 2); fs(rib, 3); ell(-16, -h - 10, 18, 10, -.4); fs(rib, 4); ell(16, -h - 10, 18, 10, .4); fs(rib, 4); rs(); }
function fireplace(x, y, w, t) {   // hearth with a fire; mantel at y - 330
  rr(x - w / 2 - 30, y - 340, w + 60, 36, 6); fs('#7a4a2e', 6);
  rr(x - w / 2, y - 304, w, 304, 6); fs('#b8644a', 6);
  for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) { sv(); ctx.globalAlpha = .25; rr(x - w / 2 + 6 + c * (w / 6) + (r % 2) * 20, y - 296 + r * 42, w / 6 - 14, 34, 3); ctx.strokeStyle = '#6b3420'; ctx.lineWidth = 3; ctx.stroke(); rs(); }
  P(); ctx.moveTo(x - w * .32, y); ctx.lineTo(x - w * .32, y - 170); ctx.quadraticCurveTo(x, y - 230, x + w * .32, y - 170); ctx.lineTo(x + w * .32, y); ctx.closePath(); fs('#2a1610', 6);
  for (let i = 0; i < 5; i++) { const fx = x + (i - 2) * w * .1, fh = 70 + 30 * Math.sin(t * 9 + i * 2) + i % 2 * 20; P(); ctx.moveTo(fx - 30, y - 18); ctx.quadraticCurveTo(fx - 26, y - fh * .6, fx + 4 * Math.sin(t * 7 + i), y - fh); ctx.quadraticCurveTo(fx + 26, y - fh * .6, fx + 30, y - 18); ctx.closePath(); ctx.fillStyle = i % 2 ? '#ffd54a' : '#f08a2a'; ctx.fill(); }
  rr(x - w * .25, y - 26, w * .5, 22, 10); fs('#6b4226', 5);
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(x, y - 60, 10, w * .9, ['rgba(255,170,60,.28)', 'rgba(255,120,40,0)']); ctx.fillRect(x - w, y - 400, w * 2, 420); rs();
}
function nightSky(t, a = '#0b1530', b = '#243a6b', moon = [820, 330]) {
  fillAll(lg(0, 0, 0, H, [a, b]));
  for (let i = 0; i < 70; i++) { const tw = .5 + .5 * Math.sin(t * 2 + i * 1.7); sv(); ctx.globalAlpha = .3 + .6 * tw; circ(R(i) * W, R(i * 3 + 1) * H * .6, 1.5 + R(i * 5) * 2.5); ctx.fillStyle = '#fff8e0'; ctx.fill(); rs(); }
  if (moon) { sv(); ctx.fillStyle = rg(moon[0], moon[1], 20, 260, ['rgba(255,246,210,.35)', 'rgba(255,246,210,0)']); circ(moon[0], moon[1], 260); ctx.fill(); rs(); circ(moon[0], moon[1], 110); fs('#fff4cf', 7); circ(moon[0] - 30, moon[1] - 20, 18); ctx.fillStyle = 'rgba(200,180,120,.35)'; ctx.fill(); circ(moon[0] + 34, moon[1] + 30, 12); ctx.fill(); }
}
function snow(t, n = 80, a = .9, seed = 3) { ctx.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const sp = 60 + R(i * 9 + seed) * 90; const x = (R(i + seed) * W + Math.sin(t * .8 + i) * 30 + W) % W; const y = (R(i * 7 + seed) * H + t * sp) % H; sv(); ctx.globalAlpha = a * (.4 + .6 * R(i * 3)); circ(x, y, 3 + R(i * 11) * 5); ctx.fill(); rs(); } }
function roofs(y, t, col = '#2c3354', seed = 1) {   // a row of snowy rooftops with chimneys
  for (let i = 0; i < 7; i++) { const x = -60 + i * 180 + R(i + seed) * 40, w = 190, h = 120 + R(i * 3 + seed) * 120;
    rr(x, y - h, w, h + 600, 0); fs(col, 6); P(); ctx.moveTo(x - 14, y - h); ctx.lineTo(x + w / 2, y - h - 90); ctx.lineTo(x + w + 14, y - h); ctx.closePath(); fs('#3a2a3a', 6);
    P(); ctx.moveTo(x - 14, y - h); ctx.lineTo(x + w / 2, y - h - 90); ctx.lineTo(x + w + 14, y - h); ctx.lineTo(x + w / 2, y - h - 70); ctx.closePath(); fs('#f4f6ff', 4);
    rr(x + w * .62, y - h - 100, 34, 60, 3); fs('#8a3a2e', 5);
    for (let k = 0; k < 2; k++) { rr(x + 34 + k * 80, y - h + 40, 44, 54, 4); fs(R(i * 5 + k) > .35 ? '#ffd76a' : '#1d2540', 5); } }
}

// ---------- map ----------
const XL = [ // extra land the dollar film never needed: Anatolia, Italy, Greece, the Balkans
  [[26, 40.2], [29, 41.2], [33, 42], [36, 41.7], [41, 41.2], [44, 41], [44, 37], [36, 36.2], [32.5, 36.1], [30.5, 36.3], [28.5, 36.7], [27.2, 37.4], [26.2, 38.6]],
  [[7.6, 44], [10.5, 44], [12.4, 44.2], [13.6, 43.5], [16, 41.4], [18.5, 40.2], [16.6, 39], [15.7, 38], [15.6, 40], [12.4, 41.8], [10.2, 43], [8.5, 44.3]],
  [[13.6, 45.6], [16, 43.5], [19.4, 41.8], [21, 39.5], [22.8, 37.6], [23, 38.2], [24, 40.2], [26.2, 40.8], [28, 41.4], [28.6, 43.6], [27.8, 45.6], [22, 47.5], [16.5, 46.8]],
  [[12.3, 37.9], [15.6, 38.2], [15.1, 36.7]], [[23.5, 35.3], [26.3, 35.2], [24.2, 34.9]],
];
function mapView(clon, clat, scale) { return { clon, clat, scale, p: (lon, lat) => [540 + (lon - clon) * scale, 960 - (lat - clat) * scale * 1.22] }; }
function drawMap(V, t, o = {}) {
  fillAll(lg(0, 0, 0, H, [o.sea1 || '#1f5f8a', o.sea2 || '#123f63']));
  sv(); ctx.globalAlpha = .12; ctx.strokeStyle = '#cfe8ff'; ctx.lineWidth = 2; for (let lo = -180; lo <= 180; lo += 15) { P(); const [x] = V.p(lo, 0); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let la = -60; la <= 80; la += 15) { P(); const [, y] = V.p(0, la); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } rs();
  for (let i = 0; i < 6; i++) { sv(); ctx.globalAlpha = .1; P(); const y0 = (i * 340 + t * 20) % H; ctx.moveTo(0, y0); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, y0 + Math.sin(x * .02 + t + i) * 8); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); rs(); }
  for (const poly0 of LAND.concat(XL)) { P(); poly0.forEach(([lo, la], i) => { const [x, y] = V.p(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); fs(o.land || '#e9d9a6', Math.max(4, 6)); }
}
function pin(x, y, label, a, col = '#c8332f', size = 40, ldx = 0) {
  if (a <= 0) return; sv(); ctx.translate(x, y); ctx.scale(a, a);
  P(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, -40, -30, -62); ctx.arc(0, -62, 30, Math.PI, 0); ctx.quadraticCurveTo(30, -40, 0, 0); fs(col, 6); circ(0, -62, 11); fs('#fff', 4);
  if (label) { ctx.font = `${size}px MontB`; const w = ctx.measureText(label).width + 36; rr(ldx - w / 2, -150, w, 58, 29); fs('#fff6e0', 5); txt(label, ldx, -120, size, { font: 'MontB', fill: OUT }); }
  rs();
}
function pill(text, x, y, s, size, bg = 'rgba(0,0,0,.5)', col = '#fff', font = 'MontB', lw = 0) {
  if (s <= 0) return; sv(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = `${size}px ${font}`; const w = ctx.measureText(text).width + size * 1.1;
  rr(-w / 2, -size * .75, w, size * 1.5, size * .75); fs(bg, lw); txt(text, 0, size * .04, size, { fill: col, font }); rs();
}
function bigYear(y, x, yy, lt, col = '#ffd54a') { const s = pop(lt, 0, .5); if (s <= 0) return; sv(); ctx.translate(x, yy); ctx.scale(s, s); glow('rgba(255,200,80,.6)', 40); txt(y, 0, 0, 300, { fill: col, lw: 22, shadow: 'rgba(0,0,0,.4)' }); noGlow(); rs(); }
function catmull(pts, n = 14) {
  const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
  out.push(pts[pts.length - 1]); return out;
}
function along(p, f) { const q = partial(p, clamp(f)); const a = q[q.length - 1], b = q[Math.max(0, q.length - 2)]; return [a[0], a[1], Math.atan2(a[1] - b[1], a[0] - b[0])]; }
function ship(x, y, s, dir, t, sails = '#fbf1dc', flag) {
  sv(); ctx.translate(x, y + Math.sin(t * 3) * 3 * s); ctx.rotate(Math.sin(t * 2.2) * .05); ctx.scale(s * dir, s);
  for (const [px, h] of [[-60, 150], [10, 190], [70, 130]]) { rr(px - 5, -h, 10, h, 3); fs('#6b4226', 4); P(); ctx.moveTo(px - 46, -h + 22); ctx.quadraticCurveTo(px + 16, -h * .55, px - 46, -28); ctx.lineTo(px + 40, -28); ctx.quadraticCurveTo(px + 60, -h * .55, px + 40, -h + 22); ctx.closePath(); fs(sails, 5); }
  if (flag) { sv(); ctx.translate(10, -200); rr(0, -40, 70, 14, 0); fs('#c8332f', 3); rr(0, -26, 70, 14, 0); fs('#fff', 3); rr(0, -12, 70, 14, 0); fs('#2b4a9a', 3); rs(); }
  P(); ctx.moveTo(-130, -30); ctx.lineTo(136, -40); ctx.quadraticCurveTo(120, 22, 90, 36); ctx.lineTo(-100, 36); ctx.quadraticCurveTo(-130, 12, -130, -30); fs('#7a4528', 6);
  for (let i = 0; i < 5; i++) { circ(-80 + i * 40, 2, 7); fs('#3a2414', 3); }
  rs();
}
function waves(y, t, col = '#2a6f9e', amp = 14, a = 1) { sv(); ctx.globalAlpha *= a; P(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + Math.sin(x * .015 + t * 2) * amp + Math.sin(x * .04 - t * 3) * amp * .4); ctx.lineTo(W, H); ctx.closePath(); fs(col, 6); rs(); }

// ---------- compositing ----------
let GRAIN = [];
const OA = document.createElement('canvas'); OA.width = W; OA.height = H; const oa = OA.getContext('2d');
const OB = document.createElement('canvas'); OB.width = W; OB.height = H; const ob = OB.getContext('2d');
const SEG = []; const seg = (t0, t1, fn, tr, name) => SEG.push({ t0, t1, fn, tr, name });
function segIdx(t) { for (let i = SEG.length - 1; i >= 0; i--) if (t >= SEG[i].t0) return i; return 0; }
function renderSeg(i, t, g) { withCtx(g, () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, W, H); sv(); SEG[i].fn(t - SEG[i].t0, t); rs(); }); }
let OVERLAY = null;   // part-level overlay (end cards), drawn under the captions
function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  const i = segIdx(t), tr = SEG[i].tr, d = t - SEG[i].t0, TD = .38;
  renderSeg(i, t, ob); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if ((tr === 'whip' || tr === 'zoom') && d < TD && i > 0) {
    renderSeg(i - 1, t, oa); const e = eio(d / TD);
    if (tr === 'whip') { for (let k = 0; k < 4; k++) { ctx.globalAlpha = k ? .25 : 1; ctx.drawImage(OA, -e * W - k * 60 * Math.sin(e * Math.PI), 0); ctx.drawImage(OB, (1 - e) * W + k * 60 * Math.sin(e * Math.PI), 0); } ctx.globalAlpha = 1; }
    else { ctx.drawImage(OB, 0, 0); ctx.globalAlpha = 1 - e; const s = 1 + e * 1.6; ctx.drawImage(OA, W / 2 - W * s / 2, H / 2 - H * s / 2, W * s, H * s); ctx.globalAlpha = 1; }
  } else if (tr === 'iris' && d < .55 && i > 0) {
    renderSeg(i - 1, t, oa); ctx.drawImage(OA, 0, 0);
    const r = lerp(0, 1250, ei(d / .55)); sv(); P(); ctx.arc(540, 960, r, 0, TAU); ctx.clip(); ctx.drawImage(OB, 0, 0); rs();
    sv(); ctx.lineWidth = 16; ctx.strokeStyle = '#fff3d6'; P(); ctx.arc(540, 960, r, 0, TAU); ctx.stroke(); rs();
  } else if (tr === 'dissolve' && d < .6 && i > 0) { renderSeg(i - 1, t, oa); ctx.drawImage(OA, 0, 0); ctx.globalAlpha = eio(d / .6); ctx.drawImage(OB, 0, 0); ctx.globalAlpha = 1; }
  else ctx.drawImage(OB, 0, 0);
  if (tr === 'flash' && d < .32) { ctx.fillStyle = `rgba(255,252,240,${Math.pow(1 - d / .32, 2) * .92})`; ctx.fillRect(0, 0, W, H); }
  if (t < .45) { ctx.fillStyle = `rgba(0,0,0,${1 - t / .45})`; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = rg(540, 960, 600, 1250, ['rgba(0,0,0,0)', 'rgba(0,0,0,.42)']); ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(GRAIN[Math.floor(t * 24) % 4], 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (OVERLAY) { sv(); OVERLAY(t); rs(); }
  ctx.fillStyle = lg(0, 1440, 0, 1820, ['rgba(0,0,0,0)', 'rgba(0,0,0,.35)', 'rgba(0,0,0,0)']); ctx.fillRect(0, 1440, W, 380);
  subs(t);
}

// ---------- captions (word-by-word highlight, same look as the dollar film) ----------
const ALLW = WORDS.flat();
const CHUNKS = (() => { const out = []; ALLW.forEach((ws, li) => { let cur = []; const flush = () => { if (cur.length) out.push({ li, words: cur }); cur = []; }; ws.forEach(w => { cur.push(w); const len = cur.map(x => x.w).join(' ').length; if (cur.length >= 4 || len > 20 || /[,.?!…:]$/.test(w.w) && cur.length >= 2) flush(); }); flush(); });
  const LL = SCN.flatMap(S => S.lines); out.forEach(c => c.t0 = c.words[0].t0); out.forEach((c, i) => { const nx = out[i + 1]; c.t1 = nx && nx.li === c.li ? nx.t0 : Math.min(LL[c.li].end + .35, nx ? nx.t0 : 999); }); return out; })();
function subs(t) {
  const c = CHUNKS.find(c => t >= c.t0 - .03 && t < c.t1); if (!c) return;
  const size = 68; ctx.font = `${size}px MontB`;
  const lines = [[]]; let lw = 0; const sp = ctx.measureText(' ').width + 26;
  c.words.forEach(w => { const ww = ctx.measureText(w.w).width; if (lw + ww > 900 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, ww }); lw += ww + sp; });
  const ap = .6 + .4 * eob(clamp((t - c.t0 + .03) / .14)); const baseY = 1610 - (lines.length - 1) * 42;
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, w) => a + w.ww, 0) + sp * (ln.length - 1); let x = 540 - tw / 2; const y = baseY + li * 86;
    ln.forEach(w => {
      const active = t >= w.t0 - .02 && t < w.t1 + .02; const k = active ? 1 + .07 * eob(clamp((t - w.t0) / .15)) : 1;
      sv(); ctx.translate(x + w.ww / 2, y); ctx.scale(k * ap, k * ap); ctx.font = `${size}px MontB`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.lineWidth = 13; ctx.strokeStyle = '#000'; ctx.strokeText(w.w, 0, 4); ctx.strokeText(w.w, 0, 0); ctx.fillStyle = active ? '#ffd54a' : '#fff'; ctx.fillText(w.w, 0, 0); rs();
      x += w.ww + sp;
    });
  });
}
const CUES = []; const cue = (t, type, vol = 1) => CUES.push({ t: +t.toFixed(3), type, vol });
window.ready = (async () => {
  await document.fonts.load('100px Bebas'); await document.fonts.load('100px MontB'); await document.fonts.load('100px MontX');
  for (let k = 0; k < 4; k++) GRAIN.push(off(540, 960, g => { const id = g.createImageData(540, 960); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); }));
  return true;
})();
window.draw = draw; window.END = END; window.SB = SCN.map(s => s.t0).concat([END]);
window.cues = () => CUES.slice().sort((a, b) => a.t - b.t);
window.CHUNKS = CHUNKS; window.VO = SCN.flatMap(S => S.lines);
