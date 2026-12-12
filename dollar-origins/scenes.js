// ===== Scenes, transitions, subtitles, sound-cue table =====
const TLL = window.TL; // [{i,start,end,text}]
const END = TLL[14].end + 1.75;

// ---------- word timing (for subtitles + sync) ----------
const SPOKEN_W = { '500': 12, '1792,': 19, '$,': 14, '1700s.': 17, '1792.': 19, '1944,': 19, '1971,': 19 };
const WORDS = TLL.map(L => {
  const toks = L.text.split(/\s+/); const dur = L.end - L.start;
  const pauses = toks.map((w, i) => i === toks.length - 1 ? 0 : /[,]$/.test(w) ? .22 : /[.?!…]$/.test(w) ? .32 : /[“”"]$/.test(w) ? .1 : 0);
  const wts = toks.map(w => SPOKEN_W[w] || (w.replace(/[^a-z0-9]/gi, '').length + 2));
  const sp = dur - pauses.reduce((a, b) => a + b, 0); const tw = wts.reduce((a, b) => a + b, 0);
  let t = L.start; return toks.map((w, i) => { const o = { w, t0: t, t1: t + wts[i] / tw * sp }; t = o.t1 + pauses[i]; return o; });
});
function wAt(li, sub) { const f = WORDS[li].find(o => o.w.toLowerCase().includes(sub.toLowerCase())); return f ? f.t0 : TLL[li].start; }

// ---------- scene boundaries ----------
const SB = [0, TLL[1].start - .13, TLL[2].start - .15, TLL[3].start - .1, TLL[4].start - .15, TLL[5].start - .15, TLL[6].start - .19, TLL[7].start - .17, TLL[8].start - .18, TLL[9].start - .1, TLL[10].start - .12, TLL[11].start - .15, TLL[12].start - .15, TLL[13].start - .12, TLL[14].start - .17, END];
const K = {
  land: .55, certIn: 2.3, strike: wAt(0, "wasn"), crack: wAt(0, 'born') + .15,
  dollarWord: wAt(1, '$') , usWord: wAt(1, 'United'), olderWord: wAt(1, 'older'),
  thaler: wAt(3, 'Thaler'), dollar4: wAt(3, 'dollar'), daalder: 0,
  colonWeren: wAt(5, "weren"), spanish7: wAt(6, 'Spanish'), mexico7: wAt(6, 'Mexico'),
  y1792: wAt(7, '1792'), created: wAt(7, 'created'), model: wAt(7, 'model'),
  abbr: wAt(10, 'abbrev'), peso: wAt(10, 'peso'), billions: wAt(11, 'billions'), roots: wAt(11, 'roots'),
  europe: wAt(13, 'Europe'), spain: wAt(13, 'Spain'), mexico: wAt(13, 'Mexico'), international: wAt(14, 'international'),
};
const TRANS = [null, 'whip', 'zoom', 'flash', 'zoom', 'whip', 'whip', 'flash', 'cut', 'zoom', 'whip', 'flash', 'cut', 'flash', 'zoom'];

function shk(t, times, amp = 30, dec = .55) { let x = 0, y = 0; times.forEach((t0, i) => { const d = t - t0; if (d >= 0 && d < dec) { const k = Math.pow(1 - d / dec, 2) * amp; x += Math.sin(d * 75 + i) * k; y += Math.cos(d * 63 + i * 2) * k; } }); return [x, y]; }

// ---------- pre-rendered textures ----------
let PARCH, MAPC, STREET, WALL, LEDGER, GRAIN = [];
const MK = 12, MLON0 = -132, MLAT0 = 67, MPAD = 300;
const mx = lon => (lon - MLON0) * MK + MPAD, my = lat => (MLAT0 - lat) * MK + MPAD;
function parchment(g, w, h, seed = 3) {
  withCtx(g, () => {
    ctx.fillStyle = lg(0, 0, w, h, ['#f3e0b0', '#ead096', '#f1dca8']); ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = R(i * 3 + seed) * w, y = R(i * 7 + seed) * h, r = 40 + R(i * 13 + seed) * 220; ctx.fillStyle = rg(x, y, 0, r, ['rgba(160,110,50,.13)', 'rgba(160,110,50,0)']); circ(x, y, r); ctx.fill(); }
    for (let i = 0; i < 2500; i++) { ctx.fillStyle = `rgba(110,70,30,${R(i + seed) * .08})`; ctx.fillRect(R(i * 2.3 + seed) * w, R(i * 5.1 + seed) * h, 2, 2); }
    ctx.fillStyle = rg(w / 2, h / 2, Math.min(w, h) * .3, Math.max(w, h) * .75, ['rgba(0,0,0,0)', 'rgba(110,60,20,.45)']); ctx.fillRect(0, 0, w, h);
  });
}
function prerender() {
  PARCH = off(W, H, g => parchment(g, W, H));
  // ---- world map
  const mw = (47 - MLON0) * MK + MPAD * 2, mh = (MLAT0 + 6) * MK + MPAD * 2;
  MAPC = off(mw, mh, g => withCtx(g, () => {
    ctx.fillStyle = '#4a2e1c'; ctx.fillRect(0, 0, mw, mh);
    rr(MPAD - 60, MPAD - 60, mw - MPAD * 2 + 120, mh - MPAD * 2 + 120, 20); ctx.save(); ctx.clip(); parchment(ctx, mw, mh, 9); ctx.restore();
    ctx.save(); rr(MPAD - 20, MPAD - 20, mw - MPAD * 2 + 40, mh - MPAD * 2 + 40, 10); ctx.clip();
    ctx.fillStyle = 'rgba(80,160,170,.55)'; ctx.fillRect(0, 0, mw, mh);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3;
    for (let i = 0; i < 260; i++) { const x = R(i * 3.7) * mw, y = R(i * 9.1) * mh; P(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14, y - 10, x + 28, y); ctx.quadraticCurveTo(x + 42, y + 10, x + 56, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(90,60,30,.25)'; ctx.lineWidth = 2; ctx.setLineDash([10, 10]);
    for (let lo = -120; lo <= 40; lo += 20) { P(); ctx.moveTo(mx(lo), 0); ctx.lineTo(mx(lo), mh); ctx.stroke(); }
    for (let la = 0; la <= 60; la += 20) { P(); ctx.moveTo(0, my(la)); ctx.lineTo(mw, my(la)); ctx.stroke(); }
    ctx.setLineDash([]);
    LAND.forEach((pl, k) => { poly(pl.map(p => [mx(p[0]), my(p[1])])); ctx.fillStyle = 'rgba(60,30,10,.25)'; ctx.save(); ctx.translate(6, 8); ctx.fill(); ctx.restore(); fs(lg(0, 0, 0, mh, ['#e6d08e', '#cfd58c', '#e9c98a']), 6, '#5a3a1e'); });
    LAND.forEach(pl => { poly(pl.map(p => [mx(p[0]), my(p[1])])); ctx.save(); ctx.clip(); for (let i = 0; i < 400; i++) { const x = R(i * 1.7) * mw, y = R(i * 4.3) * mh; ctx.fillStyle = 'rgba(90,120,60,.12)'; circ(x, y, 20 + R(i) * 40); ctx.fill(); } ctx.restore(); });
    ctx.restore();
    txt('ATLANTIC OCEAN', mx(-45), my(30), 70, { fill: 'rgba(40,70,90,.55)', ls: 10 });
    txt('EUROPE', mx(18), my(56), 56, { fill: 'rgba(90,55,25,.6)', ls: 8 }); txt('AFRICA', mx(15), my(15), 56, { fill: 'rgba(90,55,25,.6)', ls: 8 });
    txt('NORTH AMERICA', mx(-102), my(50), 56, { fill: 'rgba(90,55,25,.6)', ls: 8 });
    // compass
    ctx.save(); ctx.translate(mx(-50), my(52)); for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); poly([[0, -(i % 2 ? 50 : 90)], [12, 0], [-12, 0]]); fs(i % 2 ? '#e9d7a8' : '#a5432f', 3, '#5a3a1e'); } circ(0, 0, 12); fs('#f4e6c0', 3, '#5a3a1e'); ctx.restore();
    rr(MPAD - 20, MPAD - 20, mw - MPAD * 2 + 40, mh - MPAD * 2 + 40, 10); ctx.lineWidth = 10; ctx.strokeStyle = '#5a3a1e'; ctx.stroke();
  }));
  // ---- colonial street
  STREET = off(W, H, g => withCtx(g, () => {
    ctx.fillStyle = lg(0, 0, 0, 1300, ['#6fb6e6', '#a9d8f0', '#f3e7c8']); ctx.fillRect(0, 0, W, H);
    // harbour water + masts
    ctx.fillStyle = '#5c9cc2'; ctx.fillRect(0, 1080, W, 120);
    for (let i = 0; i < 6; i++) { const x = 80 + i * 180 + R(i) * 60; ctx.fillStyle = '#6a4a30'; ctx.fillRect(x, 760 + R(i * 3) * 60, 10, 360); ctx.fillRect(x - 60, 840 + R(i * 3) * 60, 130, 8); }
    // buildings
    const bl = [[-40, 260, 520, '#b4523b'], [210, 300, 640, '#9c4435'], [500, 250, 560, '#c0603f'], [740, 380, 600, '#a54a39']];
    bl.forEach(([x, w, hh, c], k) => {
      const top = 1380 - hh; rr(x, top, w, hh, 4); fs(c, 8);
      for (let r = 0; r < 120; r++) { ctx.fillStyle = 'rgba(60,20,10,.18)'; ctx.fillRect(x + R(r + k * 50) * (w - 40) + 10, top + R(r * 3 + k) * (hh - 20), 34, 14); }
      poly([[x - 16, top], [x + w + 16, top], [x + w - 10, top - 90], [x + 10, top - 90]]); fs('#3d3d55', 8);
      rr(x + w * .7, top - 160, 40, 90, 3); fs('#7a3a2c', 6);
      for (let rw = 0; rw < 3; rw++) for (let cl = 0; cl < Math.floor(w / 110); cl++) { const wx = x + 30 + cl * 110, wy = top + 50 + rw * 150; if (wy > 1240) continue; rr(wx, wy, 64, 96, 4); fs('#2f4e6e', 6); ctx.strokeStyle = '#f6f1e6'; ctx.lineWidth = 6; ctx.strokeRect(wx, wy, 64, 96); P(); ctx.moveTo(wx + 32, wy); ctx.lineTo(wx + 32, wy + 96); ctx.moveTo(wx, wy + 48); ctx.lineTo(wx + 64, wy + 48); ctx.lineWidth = 4; ctx.stroke(); }
    });
    rr(300, 1210, 90, 170, 40); fs('#3e5c3b', 7); // door
    rr(70, 1110, 330, 64, 10); fs('#efe1bc', 6); txt('GENERAL STORE', 235, 1144, 46, { fill: '#5a2e1b' });
    // street
    ctx.fillStyle = '#9d8a74'; ctx.fillRect(0, 1380, W, 600);
    for (let r = 0; r < 14; r++) for (let c = 0; c < 14; c++) { ell(c * 86 + (r % 2) * 43, 1400 + r * 40, 38, 15); fs(r % 3 ? '#b3a18a' : '#a8957d', 3, 'rgba(60,40,30,.6)'); }
    ctx.fillStyle = 'rgba(40,20,10,.25)'; ctx.fillRect(0, 1380, W, 18);
  }));
  // ---- mint stone wall
  WALL = off(W, H, g => withCtx(g, () => {
    ctx.fillStyle = '#5a4136'; ctx.fillRect(0, 0, W, H);
    for (let r = 0; r < 26; r++) for (let c = 0; c < 8; c++) { const x = c * 150 + (r % 2) * 75 - 40, y = r * 62; rr(x + 4, y + 4, 142, 54, 12); fs(shade(['#7a5a4a', '#6e5040', '#846252'][(r + c) % 3], R(r * 9 + c) * .12 - .06), 4, 'rgba(30,15,10,.8)'); }
    ctx.fillStyle = '#4a2e1c'; ctx.fillRect(0, 380, W, 60); ctx.fillRect(0, 1360, W, 600);
    for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#5b3a24' : '#664229'; ctx.fillRect(0, 1360 + i * 50, W, 48); }
    ctx.strokeStyle = OUT; ctx.lineWidth = 8; ctx.strokeRect(-10, 380, W + 20, 60); ctx.strokeRect(-10, 1360, W + 20, 700);
  }));
  // ---- ledger page
  LEDGER = off(W, H, g => withCtx(g, () => {
    parchment(ctx, W, H, 21);
    ctx.strokeStyle = 'rgba(120,80,60,.35)'; ctx.lineWidth = 2; for (let y = 140; y < H; y += 64) { P(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(180,60,50,.4)'; P(); ctx.moveTo(150, 0); ctx.lineTo(150, H); ctx.moveTo(820, 0); ctx.lineTo(820, H); ctx.stroke();
    ctx.font = 'italic 40px "DejaVu Serif"'; ctx.fillStyle = 'rgba(60,35,20,.75)'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const rows = [['1778   Rec’d of Mr. Hale', '120 Ps'], ['           Paid for flour', '45 Ps'], ['           Tobacco, 3 hhds', '300 Ps'], ['           Freight to N. Orleans', '62 Ps']];
    rows.forEach((r, i) => { ctx.fillText(r[0], 170, 190 + i * 64); ctx.fillText(r[1], 850, 190 + i * 64); });
    ctx.font = 'italic 40px "DejaVu Serif"'; ctx.fillText('           Sundries', 170, 1470); ctx.fillText('18 Ps', 850, 1470);
  }));
  for (let k = 0; k < 4; k++) GRAIN.push(off(540, 960, g => { const id = g.createImageData(540, 960); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); }));
}

// ---------- big extruded $ ----------
function bigDollar(x, y, size, o = {}) {
  sv(); ctx.translate(x, y); ctx.scale(o.sx || 1, o.sy || 1);
  ctx.font = `${size}px MontB`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const gm = o.silver ? MET.silver : MET.gold;
  if (o.glow) { sv(); ctx.globalAlpha *= o.glow; ctx.fillStyle = rg(0, 0, 10, size * .8, [o.silver ? 'rgba(200,220,255,.7)' : 'rgba(255,200,60,.75)', 'rgba(255,180,40,0)']); circ(0, 0, size * .8); ctx.fill(); rs(); }
  const ex = size * .03;
  for (let i = 10; i >= 1; i--) { ctx.fillStyle = gm[4]; ctx.fillText('$', ex * i / 10 * 1.2, ex * i / 10 * 1.4); }
  ctx.lineWidth = size * .035; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.strokeText('$', 0, 0); ctx.strokeText('$', ex * 1.2, ex * 1.4);
  ctx.fillStyle = lg(-size * .3, -size * .5, size * .3, size * .5, [gm[0], gm[1], gm[2], gm[1], gm[3]]); ctx.fillText('$', 0, 0);
  // highlight
  sv(); ctx.globalAlpha = .5; ctx.fillStyle = '#fff'; ctx.fillText('$', -size * .012, -size * .016); rs();
  ctx.fillStyle = lg(-size * .3, -size * .5, size * .3, size * .5, [gm[1], gm[1], gm[2], gm[2], gm[3]]); ctx.fillText('$', size * .004, size * .006);
  if (o.shine !== undefined && o.shine < 1) { const sp = o.shine; const g = ctx.createLinearGradient(-size * .5, -size * .5, size * .5, size * .5); const a = clamp(sp - .08), b = clamp(sp), c2 = clamp(sp + .08); g.addColorStop(0, 'rgba(255,255,255,0)'); if (a > 0) g.addColorStop(a, 'rgba(255,255,255,0)'); g.addColorStop(b, 'rgba(255,255,255,.75)'); if (c2 < 1) g.addColorStop(c2, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillText('$', size * .004, size * .006); }
  rs();
}

// ================= SCENES (lt = local time) =================
const CITY = [...Array(16)].map((_, i) => ({ x: -60 + i * 80 + R(i) * 30, w: 90 + R(i * 2) * 70, h: 220 + R(i * 3) * 380 }));
const CITYN = [...Array(9)].map((_, i) => ({ x: -80 + i * 140 + R(i * 5) * 30, w: 130 + R(i * 6) * 50, h: 160 + R(i * 7) * 300 }));
function S1(t) {
  const [sx, sy] = shk(t, [K.land, K.crack, K.strike + .9], 34);
  const z = lerp(1.35, 1.0, eo(prog(t, 0, 1.3))) + t * .01;
  sv(); cam(540 + sx, 960 + sy, z, Math.sin(t * .6) * .008);
  fillAll(lg(0, -200, 0, 1500, ['#070a24', '#1d1650', '#4b2366', '#c2507a']));
  for (let i = 0; i < 140; i++) { ctx.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 2 + i)); ctx.fillStyle = '#fff'; circ(R(i) * 1300 - 110, R(i * 2.7) * 1100 - 150, 1.5 + R(i * 9) * 2.5); ctx.fill(); } ctx.globalAlpha = 1;
  // searchlights
  sv(); ctx.globalCompositeOperation = 'lighter';
  [[220, 1, .4], [860, -1, 1.7]].forEach(([bx, d, ph]) => { const a = -Math.PI / 2 + Math.sin(t * .9 + ph) * .45 * d; sv(); ctx.translate(bx, 1450); ctx.rotate(a); ctx.fillStyle = lg(0, 0, 1700, 0, ['rgba(255,240,200,.35)', 'rgba(255,240,200,0)']); poly([[0, 0], [1700, -150], [1700, 150]]); ctx.fill(); rs(); });
  rs();
  // far city
  CITY.forEach(b => { rr(b.x, 1450 - b.h, b.w, b.h + 20, 3); fs('#2a215e', 5, '#151033'); });
  // glow behind $
  const land = K.land, yD = t < land ? lerp(-260, 790, Math.pow(t / land, 1.7)) : 790;
  const sq = t < land ? [0.8, 1.25] : [1 + .22 * Math.exp(-(t - land) * 7) * Math.cos((t - land) * 22), 1 - .22 * Math.exp(-(t - land) * 7) * Math.cos((t - land) * 22)];
  if (t > land) { sv(); ctx.globalCompositeOperation = 'lighter'; rays(540, 790, 18, 1300, t * .15, 'rgba(255,200,90,.12)', clamp((t - land) * 2)); rs(); }
  // motion streaks
  if (t < land + .05) { ctx.fillStyle = 'rgba(255,220,120,.5)'; for (let i = 0; i < 8; i++) ctx.fillRect(340 + i * 55, yD - 900, 8, 700); }
  const crackP = prog(t, K.crack, K.crack + .35);
  bigDollar(540, yD, 820, { sx: sq[0], sy: sq[1], glow: t > land ? .9 : .4, shine: (t * .45) % 1.6 });
  if (crackP > 0) { // crack + leaking light
    const cp = [[-30, -330], [10, -250], [-25, -180], [20, -100], [-15, -20], [30, 60], [-10, 140], [25, 230], [-5, 320]];
    sv(); ctx.translate(540, 790); const pp = partial(cp, crackP);
    strokePts(pp, 22, OUT); glow('#fff6c0', 40); strokePts(pp, 8, '#fffbe6'); noGlow();
    if (crackP >= 1) { sv(); ctx.globalCompositeOperation = 'lighter'; rays(0, 0, 10, 700, -t * .3, 'rgba(255,250,210,.18)', .8 + .2 * Math.sin(t * 20)); rs(); }
    rs();
  }
  // shockwave
  if (t > land) { const d = t - land; sv(); ctx.globalAlpha = clamp(1 - d * 1.4); ell(540, 1200, 200 + d * 1400, 40 + d * 260); ctx.lineWidth = 22 * (1 - d * .5); ctx.strokeStyle = '#ffe9a8'; ctx.stroke(); rs(); }
  // near city with windows
  CITYN.forEach((b, k) => { rr(b.x, 1500 - b.h, b.w, b.h + 200, 4); fs('#141030', 7); for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) { const wy = 1530 - b.h + r * 38, wx = b.x + 14 + c * (b.w - 20) / 4; if (wy > 1480) continue; ctx.fillStyle = R(k * 100 + r * 7 + c) > .45 ? (R(k + r + c + Math.floor(t * 2)) > .97 ? '#433a70' : '#ffd77a') : '#2c2558'; ctx.fillRect(wx, wy, 18, 22); } });
  // flag atop a tower
  const fb = CITYN[5]; ctx.fillStyle = '#ccc'; rr(fb.x + 60, 1500 - fb.h - 220, 10, 222, 3); fs('#d9d9e3', 4); flagUS(fb.x + 70, 1500 - fb.h - 215, 180, t);
  ctx.fillStyle = '#0b0820'; ctx.fillRect(-300, 1500, 1700, 700);
  // flying bills
  if (t > land) { const d = t - land; for (let i = 0; i < 34; i++) { const vx = (R(i) - .5) * 1600, vy = -(700 + R(i * 2) * 1000); const dd = d; const x = 540 + vx * dd * Math.exp(-dd * .6), y = 1150 + vy * dd + 700 * dd * dd; if (y > 2100) continue; bill(x, y, 150 + R(i * 3) * 60, R(i * 4) * 6 + dd * (R(i * 5) - .5) * 9, Math.cos(dd * 7 + i)); } }
  for (let i = 0; i < 14; i++) { const st = 1.3 + R(i * 8) * 3; if (t < st) continue; const d = t - st; bill(R(i * 9) * 1080 + Math.sin(d * 2 + i) * 60, -150 + d * 380, 120, Math.sin(d * 3 + i) * .8, Math.cos(d * 5 + i)); }
  // birth certificate
  const ci = eob(prog(t, K.certIn, K.certIn + .6));
  if (ci > 0) {
    sv(); ctx.translate(540, lerp(1900, 1250, ci)); ctx.rotate(-.04);
    rr(-330, -170, 660, 340, 14); fs('#f4e5bf', 8); rr(-305, -145, 610, 290, 8); ctx.lineWidth = 4; ctx.strokeStyle = '#b08a4a'; ctx.stroke();
    txt('CERTIFICATE OF BIRTH', 0, -95, 64, { fill: '#5b3417', ls: 3 });
    txt('NAME:  THE DOLLAR  ($)', -270, -15, 36, { font: 'MontX', fill: '#4a3020', align: 'left' });
    txt('BORN IN:', -270, 60, 36, { font: 'MontX', fill: '#4a3020', align: 'left' });
    txt('U.S.A.', -60, 60, 50, { font: 'MontB', fill: '#1f3b7a', align: 'left' });
    const sp = prog(t, K.strike + .5, K.strike + .85); if (sp > 0) { P(); ctx.moveTo(-75, 62); ctx.lineTo(-75 + 200 * sp, 52); ctx.lineWidth = 12; ctx.strokeStyle = '#d42b2b'; ctx.stroke(); }
    const st = prog(t, K.strike + .9, K.strike + 1.15); if (st > 0) { sv(); ctx.translate(200, 40); ctx.rotate(.2); const s = lerp(3, 1, eo(st)); ctx.scale(s, s); ctx.globalAlpha = st; circ(0, 0, 80); ctx.lineWidth = 10; ctx.strokeStyle = '#d42b2b'; ctx.stroke(); txt('?', 0, 6, 130, { font: 'MontB', fill: '#d42b2b' }); rs(); }
    rs();
  }
  rs();
  // title (screen space)
  const tp = pop(t, .7, .5);
  if (tp > 0) { sv(); ctx.translate(540, 250); ctx.scale(tp, tp); txt("THE DOLLAR'S", 0, -60, 110, { fill: '#fff', lw: 16, ls: 4, shadow: 'rgba(0,0,0,.5)' }); txt('SECRET ORIGIN', 0, 50, 150, { fill: '#ffd54a', lw: 18, ls: 6, shadow: 'rgba(0,0,0,.5)' }); rs(); }
}

function S2(lt, gt) {
  const z = lerp(1.08, .98, eio(prog(lt, 2.6, 4.3))); sv(); cam(540, 960 + Math.sin(lt) * 6, z);
  ctx.drawImage(PARCH, 0, 0);
  dust(gt, 40, 'rgba(255,240,200,1)', 5, .35);
  const Rr = 115, cx = 540, cy0 = 760;
  // move $ into pin
  const mv = eio(prog(lt, 3.1, 3.9)); const cx2 = lerp(cx, 340, mv), cy2 = lerp(cy0, 930, mv), sc = lerp(1, .42, mv);
  // timeline
  const tl = eo(prog(lt, 2.7, 3.4)); const ly = 1180; const yx = y => 120 + (y - 1750) * 18;
  if (tl > 0) {
    P(); ctx.moveTo(90, ly); ctx.lineTo(90 + 900 * tl, ly); ctx.lineWidth = 16; ctx.strokeStyle = '#5b3417'; ctx.stroke();
    [1750, 1760, 1770, 1780, 1790].forEach((y, i) => { const a = clamp(tl * 5 - i); if (a <= 0) return; ctx.globalAlpha = a; ctx.fillStyle = '#5b3417'; ctx.fillRect(yx(y) - 4, ly - 20, 8, 40); txt(String(y), yx(y), ly + 60, 46, { fill: '#5b3417' }); ctx.globalAlpha = 1; });
  }
  // pin for $
  if (mv > 0) { sv(); ctx.globalAlpha = mv; P(); ctx.moveTo(340, 1010); ctx.lineTo(340, ly); ctx.lineWidth = 8; ctx.strokeStyle = '#5b3417'; ctx.stroke(); circ(340, ly, 14); fs('#c8332f', 5); txt('1770s?', 340, 1290 + 20, 52, { fill: '#c8332f', lw: 0 }); rs(); }
  // $ drawing
  sv(); ctx.translate(cx2, cy2); ctx.scale(sc, sc);
  if (mv > 0) { circ(0, 0, 250); fs('#f7ecd0', 10 / sc); }
  const sp = sStroke(Rr); const vl = [[0, -2 * Rr - 50], [0, 2 * Rr + 50]];
  const f1 = prog(lt, .25, 1.55), f2 = prog(lt, 1.6, 2.1);
  const goldA = prog(lt, 2.15, 2.6);
  const inkCol = '#2b1a10';
  if (f1 > 0) strokePts(partial(sp, f1), 40, inkCol);
  if (f2 > 0) strokePts(partial(vl, f2), 30, inkCol);
  if (goldA > 0) { sv(); ctx.globalAlpha = goldA; glow('rgba(255,190,40,.9)', 40); strokePts(sp, 40, '#e9a91c'); strokePts(vl, 30, '#e9a91c'); noGlow(); strokePts(sp, 14, '#fff3b0'); strokePts(vl, 10, '#fff3b0'); rs(); sparkle(70, -150, 50 * Math.sin(prog(lt, 2.2, 2.9) * Math.PI), 1); }
  // quill
  if (lt < 2.3) { const tip = f2 > 0 ? partial(vl, f2).slice(-1)[0] : partial(sp, f1).slice(-1)[0]; const away = lt > 2.1 ? (lt - 2.1) * 900 : 0; quill(tip[0] + away, tip[1] - away, -.5 + Math.sin(lt * 9) * .05); }
  rs();
  // US flag pin @1776
  const fp = pop(lt, K.usWord - SB[1], .5);
  if (fp > 0) { const fx = yx(1776); sv(); ctx.translate(fx, ly); ctx.scale(fp, fp); ctx.fillStyle = '#5b3417'; rr(-6, -330, 12, 330, 4); fs('#7a5534', 5); flagUS(6, -320, 220, gt); txt('1776', 0, 130, 70, { fill: '#1f3b7a' }); txt('USA IS BORN', 0, 185, 40, { fill: '#1f3b7a', font: 'MontB' }); rs(); }
  // "older?" arrow
  const ap = eo(prog(lt, K.olderWord - SB[1], K.olderWord - SB[1] + .6));
  if (ap > 0) { const a = [], x0 = 340, x1 = yx(1776) - 20; for (let i = 0; i <= 30; i++) { const u = i / 30; a.push([lerp(x0 + 120, x1, u), 700 - Math.sin(u * Math.PI) * 140]); } const pp = partial(a, ap); strokePts(pp, 14, '#c8332f'); if (ap > .95) { poly([[x1 + 10, 720], [x1 - 34, 690], [x1 - 6, 660]]); fs('#c8332f', 0); } const p2 = pop(lt, K.olderWord - SB[1] + .4); if (p2 > 0) { sv(); ctx.translate(560, 520); ctx.scale(p2, p2); ctx.rotate(-.06); txt('OLDER?!', 0, 0, 120, { fill: '#c8332f', lw: 12, stroke: '#fff3d6' }); rs(); } }
  rs();
}

function townHouse(x, y, w, h, roof, t, k) {
  rr(x, y - h, w, h, 3); fs('#f4e6c8', 6);
  ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 7; P(); ctx.moveTo(x, y - h * .5); ctx.lineTo(x + w, y - h * .5); ctx.moveTo(x + w * .33, y - h); ctx.lineTo(x + w * .33, y); ctx.moveTo(x + w * .66, y - h); ctx.lineTo(x + w * .66, y); ctx.moveTo(x, y - h); ctx.lineTo(x + w * .33, y - h * .5); ctx.moveTo(x + w, y - h); ctx.lineTo(x + w * .66, y - h * .5); ctx.stroke();
  rr(x + w * .4, y - h * .42, w * .2, h * .3, 4); fs('#ffcf6b', 5);
  poly([[x - 14, y - h], [x + w / 2, y - h - w * .65], [x + w + 14, y - h]]); fs(roof, 7);
  rr(x + w * .66, y - h - w * .55, 22, w * .35, 2); fs('#7a4a35', 5);
  for (let i = 0; i < 5; i++) { const ph = ((t * .45 + i / 5 + k * .37) % 1); sv(); ctx.globalAlpha = (1 - ph) * .7; circ(x + w * .66 + 11 + Math.sin(ph * 6 + k) * 20 + ph * 50, y - h - w * .58 - ph * 220, 12 + ph * 30); fs('#e8e4ef', 0); rs(); }
}
function S3(lt, gt) {
  const TUN = 1.25;
  if (lt < TUN + .2) {
    sv(); ctx.translate(540, 900); const sp = lt * 4 + lt * lt * 3;
    fillAll('#0b0718');
    for (let i = 14; i >= 0; i--) { const r = ((i * 110 + lt * 1400) % 1650); circ(0, 0, r); fs(i % 2 ? 'rgba(232,170,40,.85)' : '#1b1240', 10, '#0b0718'); }
    sv(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const a = R(i) * TAU + sp * .2, d = ((R(i * 3) * 900 + lt * 2200) % 1100); ctx.strokeStyle = `rgba(255,240,200,${d / 1100})`; ctx.lineWidth = 4; P(); ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d); ctx.lineTo(Math.cos(a) * (d + 120), Math.sin(a) * (d + 120)); ctx.stroke(); } rs();
    // clock
    circ(0, 0, 230); fs('#f4e6c8', 12); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.fillStyle = OUT; circ(Math.cos(a) * 195, Math.sin(a) * 195, 10); ctx.fill(); }
    for (const [L, w, s] of [[150, 14, -sp * 1.1], [190, 9, -sp * 9]]) { sv(); ctx.rotate(s); rr(-w / 2, -L, w, L, 4); fs(OUT, 0); rs(); }
    circ(0, 0, 16); fs('#c8332f', 5);
    const yr = Math.round(lerp(2026, 1519, eio(clamp(lt / (TUN - .1)))));
    txt(String(yr), 0, 420, 230, { fill: '#ffd54a', lw: 18, ls: 6 });
    rs();
    if (lt < TUN) return;
  }
  const u = lt - TUN; const cy = lerp(560, 1010, eio(clamp(u / 2.6))), z = lerp(1.15, 1, eo(clamp(u / 3)));
  sv(); ctx.globalAlpha = clamp((lt - TUN) / .15); cam(540, cy, z);
  fillAll(lg(0, -400, 0, 1300, ['#5d8fd6', '#9cc6ea', '#ffd9a8', '#ffb38a']));
  const sunY = lerp(980, 820, eo(clamp(u / 3)));
  sv(); ctx.globalCompositeOperation = 'lighter'; rays(780, sunY, 14, 1400, gt * .05, 'rgba(255,230,160,.16)', 1); rs();
  circ(780, sunY, 110); fs('#fff1b8', 8, '#e89b3a');
  cloud(200 + u * 25, 300, 1.1, '#fff'); cloud(820 - u * 15, 170, .8, '#fff'); cloud(560 + u * 20, 520, .6, '#fff4e6');
  poly([[-200, 1150], [80, 760], [260, 930], [470, 700], [700, 960], [880, 740], [1300, 1150]]); fs('#93a9d4', 7);
  poly([[350, 840], [470, 700], [570, 812], [520, 790], [470, 830], [420, 800]]); fs('#fff', 5);
  poly([[750, 850], [880, 740], [970, 830], [920, 815], [880, 845]]); fs('#fff', 5);
  P(); ctx.moveTo(-200, 1250); ctx.quadraticCurveTo(200, 900, 560, 1080); ctx.quadraticCurveTo(880, 940, 1300, 1180); ctx.lineTo(1300, 2000); ctx.lineTo(-200, 2000); fs('#5e9a63', 7);
  for (let i = 0; i < 20; i++) pine(-60 + i * 70 + R(i) * 30, 1140 + Math.sin(i * .7) * 50 + R(i * 2) * 40, 90 + R(i * 3) * 50, '#2f6b45');
  // mine on the hillside
  P(); ctx.moveTo(-200, 1450); ctx.quadraticCurveTo(80, 1120, 330, 1300); ctx.lineTo(330, 2000); ctx.lineTo(-200, 2000); fs('#7a8b4e', 7);
  P(); ctx.arc(150, 1300, 70, Math.PI, TAU); ctx.lineTo(220, 1330); ctx.lineTo(80, 1330); ctx.closePath(); fs('#24160f', 7);
  ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 14; P(); ctx.moveTo(80, 1335); ctx.lineTo(80, 1240); ctx.arc(150, 1300, 70, Math.PI * 1.15, TAU * .93); ctx.lineTo(220, 1335); ctx.stroke();
  const cartX = 150 + ((u * 120) % 260); rr(cartX - 40, 1300, 80, 40, 6); fs('#5a5a66', 6); circ(cartX - 22, 1345, 10); fs('#333', 4); circ(cartX + 22, 1345, 10); fs('#333', 4); ell(cartX, 1298, 34, 14); fs('#c9cfd8', 5);
  // river
  P(); ctx.moveTo(1300, 1300); ctx.bezierCurveTo(900, 1360, 700, 1500, 380, 1560); ctx.lineTo(380, 1640); ctx.bezierCurveTo(700, 1600, 950, 1460, 1300, 1400); fs('#6fbfe0', 6);
  // village
  const H_ = [[400, 1330, 110, 110, '#b8432f'], [520, 1310, 120, 120, '#9e3a2a'], [860, 1300, 110, 100, '#b8432f'], [950, 1340, 120, 120, '#8f3b2b'], [360, 1460, 130, 120, '#a8402f'], [780, 1470, 120, 120, '#9e3a2a']];
  // church
  rr(650, 1100, 90, 260, 4); fs('#f4e6c8', 7); P(); ctx.moveTo(640, 1100); ctx.bezierCurveTo(640, 1040, 695, 1050, 695, 980); ctx.bezierCurveTo(695, 1050, 750, 1040, 750, 1100); ctx.closePath(); fs('#3f8a74', 7); rr(691, 930, 8, 50, 2); fs('#e8c35a', 4); rr(678, 946, 34, 8, 2); fs('#e8c35a', 4); P(); ctx.arc(695, 1160, 22, Math.PI, TAU); ctx.lineTo(717, 1190); ctx.lineTo(673, 1190); fs('#3a2a40', 5);
  rr(600, 1230, 200, 130, 4); fs('#f4e6c8', 7); poly([[590, 1230], [700, 1170], [810, 1230]]); fs('#9e3a2a', 7);
  H_.forEach((h, k) => townHouse(h[0], h[1], h[2], h[3], h[4], gt, k));
  // path + miner villager
  P(); ctx.moveTo(-100, 1560); ctx.quadraticCurveTo(500, 1500, 1200, 1620); ctx.lineWidth = 50; ctx.strokeStyle = '#d9c08a'; ctx.stroke();
  const vx = lerp(120, 560, clamp(u / 3.2)); const ph = u * 9;
  person({ x: vx, y: 1585, s: .75, leg: Math.sin(ph) * .8, bob: Math.abs(Math.sin(ph)) * 6, shirt: '#7a4a2e', pants: '#3e3a4a', hat: 'miner', armB: -Math.sin(ph) * .5, armF: 2.4, holdFn: L => { sv(); ctx.rotate(.4); rr(-6, L - 120, 12, 150, 4); fs('#8a5a32', 4); P(); ctx.moveTo(-50, L - 120); ctx.quadraticCurveTo(0, L - 150, 50, L - 120); ctx.lineWidth = 12; ctx.strokeStyle = '#9aa3ad'; ctx.stroke(); rs(); } });
  for (let i = 0; i < 5; i++) bird(300 + i * 60 + u * 80, 640 + Math.sin(i * 2) * 40, .9, gt * 9 + i);
  rs();
  banner('JOACHIMSTHAL · BOHEMIA', 540, 260, TUN + .5, lt, '#c8332f', 64);
  const yb = pop(lt, TUN + .9, .5); if (yb > 0) { sv(); ctx.translate(540, 360); ctx.scale(yb, yb); txt('EARLY 1500s', 0, 0, 72, { fill: '#ffe08a', lw: 12 }); rs(); }
  // whiteout of tunnel
  if (lt > TUN - .05 && lt < TUN + .35) { ctx.fillStyle = `rgba(255,255,240,${1 - clamp((lt - TUN) / .35)})`; ctx.fillRect(0, 0, W, H); }
}

function S4(lt, gt) {
  const per = .85, strikes = [0, 1, 2].map(n => n * per + .61);
  const phase2 = 3.3;
  const [sx, sy] = shk(lt, strikes, 16, .3);
  const flick = .85 + .15 * Math.sin(gt * 23) * Math.sin(gt * 7.3);
  if (lt < phase2 + .3) {
    sv(); cam(540 + sx, 1060 + sy, lerp(1.05, 1.2, eio(clamp(lt / 3))));
    ctx.drawImage(WALL, 0, 0);
    // window shaft of light
    sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(0, 0, 0, 1300, ['rgba(255,220,150,.22)', 'rgba(255,220,150,0)']); poly([[120, 460], [290, 460], [620, 1360], [300, 1360]]); ctx.fill(); rs();
    rr(120, 470, 170, 200, 6); fs('#ffe3a0', 8); ctx.fillStyle = OUT; ctx.fillRect(200, 470, 8, 200); ctx.fillRect(120, 566, 170, 8);
    // furnace
    P(); ctx.moveTo(780, 1360); ctx.lineTo(780, 960); ctx.arc(930, 960, 150, Math.PI, TAU); ctx.lineTo(1080, 1360); fs('#7a4c36', 8);
    P(); ctx.moveTo(840, 1360); ctx.lineTo(840, 1040); ctx.arc(930, 1040, 90, Math.PI, TAU); ctx.lineTo(1020, 1360); fs(rg(930, 1250, 20, 230, ['#fff6b0', '#ff9a2a', '#b32a10']), 7);
    for (let i = 0; i < 7; i++) { const fh = 90 + 60 * Math.sin(gt * 9 + i * 1.7); P(); ctx.moveTo(850 + i * 25, 1360); ctx.quadraticCurveTo(860 + i * 25, 1360 - fh, 875 + i * 25, 1360 - fh * 1.3); ctx.quadraticCurveTo(880 + i * 25, 1360 - fh * .5, 895 + i * 25, 1360); fs(i % 2 ? '#ffd23a' : '#ff7a1a', 0); }
    sv(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .45 * flick; ctx.fillStyle = rg(930, 1200, 0, 900, ['rgba(255,140,40,.8)', 'rgba(255,120,30,0)']); ctx.fillRect(0, 0, W, H); rs();
    // shelf with coin sacks
    ctx.fillStyle = '#5b3a24'; rr(60, 860, 300, 22, 4); fs('#6b4529', 6); ell(130, 820, 50, 45); fs('#c9a46a', 6); ell(250, 825, 45, 40); fs('#b8935a', 6); txt('$', 130, 825, 40, { fill: '#7a5a2a' });
    // anvil + die
    poly([[510, 1300], [690, 1300], [670, 1330], [640, 1340], [640, 1420], [700, 1460], [500, 1460], [560, 1420], [560, 1340], [480, 1320]]); fs('#4a4f5c', 8);
    rr(570, 1265, 60, 40, 6); fs('#8a93a3', 6);
    // coin blanks pile
    for (let i = 0; i < 9; i++) { ell(740 + (i % 3) * 36, 1440 - Math.floor(i / 3) * 14, 28, 10); fs('#d9dee6', 4); }
    // worker
    const u = (lt % per) / per, n = Math.floor(lt / per);
    let a = 1.14; if (n < 3) { a = u < .6 ? lerp(1.14, 2.9, eo(u / .6)) : u < .72 ? lerp(2.9, 1.14, ei((u - .6) / .12)) : 1.14; } else a = lerp(1.14, 1.0, clamp(lt - 3 * per));
    person({ x: 330, y: 1480, s: 1.5, shirt: '#d8c9a8', pants: '#4a3b30', apron: '#7b5233', hat: 'cap', capCol: '#5b4636', mustache: '#5b3a24', skin: SK[1], armF: a, armB: .3, brow: u > .55 && u < .8 ? -4 : 2, mouth: u > .62 && u < .8 ? .6 : 0, blink: (gt % 3.1) < .12,
      holdFn: L => { rr(-7, L - 10, 14, 95, 5); fs('#8a5a32', 4); rr(-30, L + 78, 60, 34, 6); fs('#6e7685', 5); } });
    // sparks
    strikes.forEach(st => { const d = lt - st; if (d < 0 || d > .6) return; for (let i = 0; i < 16; i++) { const an = -Math.PI / 2 + (R(i + st * 9) - .5) * 2.6, v = 500 + R(i * 3 + st) * 600; const x = 600 + Math.cos(an) * v * d, y = 1265 + Math.sin(an) * v * d + 1200 * d * d; sv(); ctx.globalAlpha = 1 - d / .6; glow('#ffb000', 16); circ(x, y, 6); ctx.fillStyle = '#fff2a0'; ctx.fill(); noGlow(); rs(); } sv(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(1 - d * 5); ctx.fillStyle = rg(600, 1265, 0, 220, ['rgba(255,240,180,1)', 'rgba(255,200,80,0)']); circ(600, 1265, 220); ctx.fill(); rs(); });
    rs();
  }
  // coin flies to camera, then the word morph
  const fly = prog(lt, 2.35, phase2);
  if (lt >= phase2) {
    const a2 = clamp((lt - phase2) / .3);
    sv(); ctx.globalAlpha = a2; fillAll(rg(540, 700, 50, 1300, ['#6b4224', '#2b170f', '#120806'])); rs();
    sv(); ctx.globalAlpha = a2; ctx.globalCompositeOperation = 'lighter'; rays(540, 640, 16, 1400, gt * .1, 'rgba(255,210,120,.08)', 1); rs();
    dust(gt, 40, '#ffdf9a', 7, .5 * a2);
  }
  if (fly > 0) {
    const e = eio(fly); const x = lerp(600, 540, e), y = lerp(1265, 640, e) - Math.sin(e * Math.PI) * 250, r = lerp(25, 240, ei(fly) * .3 + e * .7);
    coin(x, y, r, lt >= phase2 ? Math.sin(gt * 1.2) * .35 : (1 - e) * 14, 'thaler', clamp(e));
    if (lt > phase2) { sparkle(x + 170, y - 170, 40 * Math.abs(Math.sin(gt * 3)), 1); sparkle(x - 190, y + 120, 30 * Math.abs(Math.sin(gt * 2.4 + 1)), 1); }
  }
  if (lt >= phase2) {
    const tDA = K.thaler - SB[3] + 1.25, tDO = K.dollar4 - SB[3] - .05;
    const words = [['THALER', 'BOHEMIA · 1500s', '#dfe6ee', phase2 + .1], ['DAALDER', 'DUTCH', '#e9d7a8', tDA], ['DOLLAR', 'ENGLISH', '#ffd54a', tDO]];
    let k = 0; words.forEach((w, i) => { if (lt >= w[3]) k = i; });
    const w = words[k]; const d = lt - w[3]; const sY = d < .25 ? eob(clamp(d / .25)) : 1;
    sv(); ctx.translate(540, 1170); ctx.scale(1 + (k === 2 ? .08 * Math.sin(clamp(d * 3) * Math.PI) : 0), sY);
    if (k === 2) glow('rgba(255,200,60,.9)', 50);
    txt(w[0], 0, 0, 230, { fill: w[2], lw: 18, ls: 10, shadow: 'rgba(0,0,0,.5)' }); noGlow(); rs();
    const lp = pop(lt, w[3] + .1, .4); if (lp > 0) { sv(); ctx.translate(540, 1320); ctx.scale(lp, lp); rr(-200, -34, 400, 68, 34); fs('rgba(0,0,0,.45)', 0); txt(w[1], 0, 2, 46, { fill: '#fff', font: 'MontB' }); rs(); }
    // chain
    const chain = words.slice(0, k + 1).map(x => x[0]).join('  →  ');
    txt(chain, 540, 1420, 44, { fill: 'rgba(255,230,170,.85)', font: 'MontX' });
    if (k === 2) for (let i = 0; i < 6; i++) sparkle(540 + Math.cos(i + gt) * 330, 1170 + Math.sin(i * 2 + gt) * 110, 30 * Math.abs(Math.sin(gt * 3 + i)), 1);
  }
}

function S5(lt, gt) {
  const open = eo(prog(lt, .75, 1.7)); const rattle = lt < .75 ? Math.sin(lt * 70) * 8 * (1 - lt / .75) : 0;
  const hb = Math.exp(-((lt % .8) * 9));
  sv(); cam(540, lerp(1020, 1080, eio(clamp(lt / 2.2))), lerp(1, 1.32, eio(clamp(lt / 2.2))));
  fillAll(rg(540, 900, 50, 1100, ['#2c2340', '#120d1e', '#06040b']));
  // spotlight
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(0, 0, 0, 1300, ['rgba(255,240,210,.25)', 'rgba(255,240,210,.03)']); poly([[470, -100], [610, -100], [880, 1320], [200, 1320]]); ctx.fill(); rs();
  ell(540, 1300, 380, 70); fs('rgba(0,0,0,.5)', 0);
  sv(); ctx.translate(540 + rattle, 1100);
  // glow from inside
  if (open > 0) { sv(); ctx.globalCompositeOperation = 'lighter'; rays(0, -100, 14, 1300, gt * .4, `rgba(255,210,90,${.2 * open})`, 1); ctx.fillStyle = rg(0, -100, 0, 600, [`rgba(255,220,120,${.7 * open})`, 'rgba(255,200,80,0)']); circ(0, -100, 600); ctx.fill(); rs(); }
  // coin pile
  if (open > 0) { for (let i = 0; i < 22; i++) { const row = Math.floor(i / 8); ell(-190 + (i % 8) * 54 + row * 22, -92 - row * 22 - Math.sin(i * 1.7) * 6, 34, 14); fs(i % 3 ? '#dfe6ee' : '#f4f7fb', 4); } coin(-40, -150, 44, .3, 'peso', 1); coin(90, -140, 40, -.4, 'peso', 1); }
  // chest body
  rr(-240, -100, 480, 250, 18); fs('#8a4e2a', 9);
  for (const xx of [-180, 0, 180]) { rr(xx - 18, -100, 36, 250, 4); fs('#c9922c', 6); }
  rr(-40, -110, 80, 90, 10); fs('#e3b23c', 6); circ(0, -70, 14); fs('#3a2410', 4);
  // lid
  sv(); ctx.translate(-240, -100); ctx.rotate(-open * 1.15 + (lt < .75 ? Math.abs(Math.sin(lt * 35)) * -.05 : 0));
  P(); ctx.moveTo(0, 0); ctx.lineTo(0, -60); ctx.quadraticCurveTo(240, -170, 480, -60); ctx.lineTo(480, 0); ctx.closePath(); fs('#9a5a32', 9);
  for (const xx of [60, 240, 420]) { P(); ctx.moveTo(xx - 18, 0); ctx.lineTo(xx - 18, -100 + Math.abs(xx - 240) * .3); ctx.lineTo(xx + 18, -100 + Math.abs(xx - 240) * .3); ctx.lineTo(xx + 18, 0); fs('#c9922c', 6); }
  rs(); rs();
  dust(gt, 50, '#ffe6a0', 11, .5 * open);
  rs();
  ctx.fillStyle = `rgba(80,0,0,${hb * .25})`; ctx.fillRect(0, 0, W, H);
  const qp = pop(lt, 1.2, .5); if (qp > 0) { sv(); ctx.translate(540, 360); ctx.scale(qp, qp); ctx.rotate(Math.sin(gt * 3) * .08); txt('?', 0, 0, 300, { fill: '#ffd54a', lw: 18, font: 'MontB' }); rs(); }
}

function S6(lt, gt) {
  const z = lerp(1, 1.14, eio(clamp(lt / 5.2)));
  sv(); cam(lerp(540, 520, clamp(lt / 5)), lerp(1000, 1060, clamp(lt / 5)), z);
  ctx.drawImage(STREET, 0, 0);
  cloud(150 + lt * 20, 300, 1, '#fff'); cloud(850 - lt * 12, 220, .8, '#fff');
  // stall
  const walkEnd = 1.7; const cx = lerp(-120, 410, eo(clamp(lt / walkEnd))); const walking = lt < walkEnd; const ph = lt * 10;
  // merchant (behind counter)
  const happy = lt > 4.6;
  person({ x: 810, y: 1470, s: 1.3, dir: -1, dress: '#6a8f5a', shirt: '#6a8f5a', hat: 'bonnet', skin: SK[0], apron: '#fff', armF: .5 + (happy ? .6 : 0), armB: .2, mouth: happy ? .7 : 0, blink: (gt % 2.7) < .12, look: lt > 1.5 ? 0 : -2, brow: happy ? 4 : 0 });
  rr(620, 1240, 380, 200, 8); fs('#a0703f', 8); for (let i = 0; i < 4; i++) { ctx.strokeStyle = '#7a4f2a'; ctx.lineWidth = 4; P(); ctx.moveTo(620, 1280 + i * 40); ctx.lineTo(1000, 1280 + i * 40); ctx.stroke(); }
  for (let i = 0; i < 11; i++) { circ(660 + (i % 6) * 32 + (i > 5 ? 16 : 0), 1225 - (i > 5 ? 26 : 0), 20); fs(i % 3 ? '#d6342c' : '#e8b33a', 5); }
  rr(880, 1150, 90, 90, 6); fs('#c99a5a', 6); txt('FLOUR', 925, 1195, 30, { fill: '#5a2e1b' });
  // awning
  poly([[600, 960], [1020, 960], [1060, 1060], [560, 1060]]); fs('#fff', 8); ctx.save(); poly([[600, 960], [1020, 960], [1060, 1060], [560, 1060]]); ctx.clip(); for (let i = 0; i < 8; i++) { ctx.fillStyle = '#d6342c'; poly([[600 + i * 60, 960], [630 + i * 60, 960], [625 + i * 66, 1060], [590 + i * 66, 1060]]); ctx.fill(); } ctx.restore();
  for (let i = 0; i < 9; i++) { P(); ctx.arc(588 + i * 54, 1060, 27, 0, Math.PI); fs(i % 2 ? '#d6342c' : '#fff', 6); }
  ctx.fillStyle = '#6b4226'; rr(600, 1060, 16, 380, 3); fs('#6b4226', 5); rr(1000, 1060, 16, 380, 3); fs('#6b4226', 5);
  // barrel
  ell(1040, 1470, 70, 90); fs('#8a5a32', 7);
  // customer
  const reach = prog(lt, 2.0, 2.5), pull = prog(lt, 4.5, 4.9);
  const armF = walking ? Math.sin(ph) * .5 : lerp(lerp(.2, -.35, reach), 2.75, eo(pull));
  person({ x: cx, y: 1560, s: 1.35, coat: '#2f5d9a', shirt: '#f1eadb', pants: '#e9dfc6', hat: 'tricorn', skin: SK[0], leg: walking ? Math.sin(ph) * .8 : 0, bob: walking ? Math.abs(Math.sin(ph)) * 8 : 0, armB: walking ? -Math.sin(ph) * .5 : .1, armF,
    blink: (gt % 3.3) < .12, look: lt > 2.6 && lt < 4.5 ? -6 : 0, brow: lt > 3 && lt < 4.5 ? -3 : 1, mouth: lt > 4.6 ? .4 : 0,
    holdFn: pull > .2 ? L => { coin(0, L + 40, 46, Math.sin(gt * 3) * .5, 'peso', 1.2); } : null });
  if (pull > .5) for (let i = 0; i < 4; i++) sparkle(cx + 40 + Math.cos(i * 1.6 + gt * 2) * 90, 1000 + Math.sin(i * 1.6 + gt * 2) * 90, 24 * Math.abs(Math.sin(gt * 4 + i)), 1);
  // thought bubble
  const bp = pop(lt, K.colonWeren - SB[5] - .6, .5);
  if (bp > 0 && lt < 4.65) {
    const bx = cx + 40, by = 760; sv(); ctx.globalAlpha = clamp((4.65 - lt) / .15);
    circ(cx + 40, 1120, 16 * bp); fs('#fff', 6); circ(cx + 60, 1050, 26 * bp); fs('#fff', 6);
    sv(); ctx.translate(bx + 40, by); ctx.scale(bp, bp);
    P(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.arc(Math.cos(a) * 250, Math.sin(a) * 140, 70, a - 1.2, a + 1.2); } ctx.closePath(); fs('#fff', 8);
    bill(0, 0, 330, -.05, 1, .9); txt('USA', 0, -95, 46, { fill: '#2b5a33', font: 'MontB' });
    const xp = prog(lt, K.colonWeren - SB[5] + .3, K.colonWeren - SB[5] + .8);
    if (xp > 0) { strokePts(partial([[-170, -110], [170, 110]], clamp(xp * 2)), 28, '#d42b2b'); if (xp > .5) strokePts(partial([[170, -110], [-170, 110]], clamp(xp * 2 - 1)), 28, '#d42b2b'); }
    const np = pop(lt, K.colonWeren - SB[5] + .9, .4); if (np > 0) { sv(); ctx.translate(0, 160); ctx.scale(np, np); ctx.rotate(-.08); txt("DOESN'T EXIST YET", 0, 0, 56, { fill: '#d42b2b', lw: 10, stroke: '#fff' }); rs(); }
    rs(); rs();
  }
  rs();
  banner('THE 13 COLONIES · 1700s', 540, 250, .3, lt, '#1f3b7a', 62);
}

function waves(t, y0, n, cols, amp) { for (let k = 0; k < n; k++) { const y = y0 + k * 90; P(); ctx.moveTo(-200, 2100); ctx.lineTo(-200, y); for (let x = -200; x <= 1300; x += 30) ctx.lineTo(x, y + Math.sin(x * .012 + t * (1.4 + k * .3) + k) * amp + Math.sin(x * .03 - t * 2) * amp * .3); ctx.lineTo(1300, 2100); ctx.closePath(); fs(cols[k % cols.length], 6); } }
function galleon(x, y, s, t) {
  sv(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.3) * .04); ctx.scale(s, s);
  [[-150, -420, 1], [40, -500, 1.15], [210, -360, .9]].forEach(([mx_, top, k], i) => {
    rr(mx_ - 8, top, 16, -top, 4); fs('#6b4226', 6);
    for (let j = 0; j < 2; j++) { const sy = top + 40 + j * 150 * k, sw = 150 * k, bl = 30 + Math.sin(t * 2 + i + j) * 10; P(); ctx.moveTo(mx_ - sw / 2, sy); ctx.lineTo(mx_ + sw / 2, sy); ctx.quadraticCurveTo(mx_ + sw / 2 + bl, sy + 65 * k, mx_ + sw / 2 - 5, sy + 130 * k); ctx.lineTo(mx_ - sw / 2 + 5, sy + 130 * k); ctx.quadraticCurveTo(mx_ - sw / 2 + bl, sy + 65 * k, mx_ - sw / 2, sy); fs('#fbf1dc', 6); if (j === 0) { sv(); ctx.globalAlpha = .9; P(); ctx.moveTo(mx_ + 18, sy + 20); ctx.lineTo(mx_ + 18 + 0, sy + 110 * k); ctx.moveTo(mx_ - 38, sy + 65 * k); ctx.lineTo(mx_ + 74, sy + 65 * k); ctx.lineWidth = 22; ctx.strokeStyle = '#c42a2a'; ctx.stroke(); rs(); } }
    flagSpain(mx_ + 8, top - 10, 80, t + i);
  });
  P(); ctx.moveTo(-330, -40); ctx.lineTo(330, -70); ctx.quadraticCurveTo(300, 60, 220, 90); ctx.lineTo(-250, 90); ctx.quadraticCurveTo(-320, 40, -330, -40); fs('#7a4528', 8);
  rr(200, -140, 140, 90, 8); fs('#7a4528', 7);
  ctx.strokeStyle = '#e8c35a'; ctx.lineWidth = 7; P(); ctx.moveTo(-320, -10); ctx.lineTo(320, -36); ctx.stroke();
  for (let i = 0; i < 7; i++) { circ(-230 + i * 70, 30, 13); fs('#2a1a12', 4); }
  rs();
}
function S7(lt, gt) {
  const SPLIT = K.mexico7 - SB[6] - .55;
  if (lt < SPLIT + .35) {
    sv(); cam(540 + lt * 20, 1000, lerp(1.12, 1.0, eo(clamp(lt / 2.5))));
    fillAll(lg(0, 0, 0, 1150, ['#3b2a73', '#c4567a', '#ff9a5a', '#ffd27a']));
    sv(); ctx.globalCompositeOperation = 'lighter'; rays(540, 1060, 16, 1400, gt * .08, 'rgba(255,230,170,.14)', 1); rs();
    coin(540, 1060, 270, Math.sin(gt * .6) * .2, 'peso', 1.2);
    cloud(180, 360, 1.2, '#ffc0a0', .9); cloud(900, 520, .9, '#ffb0a0', .9);
    for (let i = 0; i < 4; i++) bird(700 + i * 50 - lt * 60, 520 + Math.sin(i) * 30, .8, gt * 8 + i);
    sv(); ctx.globalAlpha = .9; ctx.fillStyle = '#2b5f86'; ctx.fillRect(-200, 1150, 1500, 900); rs();
    sv(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++) { const y = 1170 + R(i) * 300, w = 30 + R(i * 2) * 120 * (1 - (y - 1170) / 400); ctx.fillStyle = `rgba(255,220,150,${.5 * Math.abs(Math.sin(gt * 2 + i))})`; ctx.fillRect(540 - w / 2 + Math.sin(i * 3) * 120, y, w, 6); } rs();
    galleon(lerp(330, 560, clamp(lt / 3)), 1260, .95, gt);
    waves(gt, 1320, 4, ['#2f78a8', '#2a6b98', '#215b85', '#1b4c72'], 26);
    for (let i = 0; i < 10; i++) { const x = (i * 140 + gt * 60) % 1300 - 100, y = 1330 + (i % 4) * 90; sparkle(x, y, 16 * Math.abs(Math.sin(gt * 3 + i)), .8); }
    rs();
    banner('SPANISH SILVER', 540, 250, .25, lt, '#c42a2a', 66);
    if (lt < SPLIT) return;
  }
  const u = lt - SPLIT;
  sv(); if (u < .35) { ctx.globalAlpha = clamp(u / .35); ctx.translate((1 - eo(u / .35)) * 500, 0); }
  sv(); cam(540, 1000, lerp(1.08, 1.0, eo(clamp(u / 1.5))));
  fillAll(lg(0, 0, 0, 1300, ['#4a9fe0', '#9fd2f2', '#ffe8b8']));
  poly([[-100, 1000], [250, 640], [330, 610], [420, 650], [800, 1000]]); fs('#8fa0c4', 7); poly([[250, 640], [330, 610], [420, 650], [380, 700], [330, 670], [290, 700]]); fs('#fff', 5);
  for (let i = 0; i < 5; i++) { const ph = (gt * .3 + i / 5) % 1; sv(); ctx.globalAlpha = (1 - ph) * .7; circ(330 + ph * 120, 590 - ph * 300, 20 + ph * 50); fs('#e8e6f0', 0); rs(); }
  // mint building
  rr(80, 820, 920, 520, 6); fs('#e3a07a', 8); rr(80, 780, 920, 60, 4); fs('#c97f5a', 7);
  rr(410, 560, 260, 260, 4); fs('#e3a07a', 8); P(); ctx.arc(540, 560, 130, Math.PI, TAU); fs('#d48c66', 8); P(); ctx.arc(540, 650, 45, Math.PI, TAU); ctx.lineTo(585, 740); ctx.lineTo(495, 740); fs('#3a2a40', 6); circ(540, 680, 22); fs('#e8c35a', 5);
  for (let i = 0; i < 6; i++) { const ax = 130 + i * 145; if (i === 2 || i === 3) continue; P(); ctx.arc(ax + 50, 1060, 50, Math.PI, TAU); ctx.lineTo(ax + 100, 1200); ctx.lineTo(ax, 1200); fs('#6b3e30', 6); }
  P(); ctx.arc(540, 1120, 110, Math.PI, TAU); ctx.lineTo(650, 1340); ctx.lineTo(430, 1340); fs('#3a2420', 8);
  rr(250, 870, 580, 90, 10); fs('#f6e7c4', 7); txt('CASA DE MONEDA', 540, 900, 52, { fill: '#7a2a1a' }); txt('DE MÉXICO', 540, 940, 34, { fill: '#7a2a1a', font: 'MontB' });
  // ground + coin stream + pile
  ctx.fillStyle = '#d9b77a'; ctx.fillRect(-200, 1340, 1500, 800); ctx.strokeStyle = OUT; ctx.lineWidth = 8; P(); ctx.moveTo(-200, 1340); ctx.lineTo(1300, 1340); ctx.stroke();
  for (let i = 0; i < 40; i++) { const ph = (u * 1.6 + i / 40) % 1; const x = 540 + (R(i) - .5) * 120 * ph + Math.sin(i) * 20, y = 1180 + ph * 260 + ph * ph * 120; coin(x, y, 22, gt * 6 + i, 'peso'); }
  for (let i = 0; i < 26; i++) { const row = Math.floor(i / 7); ell(330 + (i % 7) * 70 + row * 30, 1520 - row * 30 - Math.abs(3 - (i % 7)) * 6 + 30, 38, 14); fs('#dfe6ee', 5); }
  // agaves
  for (const ax of [120, 960]) for (let j = -3; j <= 3; j++) { sv(); ctx.translate(ax, 1420); ctx.rotate(j * .32); P(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(-12, -110, 0, -180); ctx.quadraticCurveTo(12, -110, 16, 0); fs('#5f9a7a', 5); rs(); }
  rs();
  const cf = prog(u, .55, 1.4);
  if (cf > 0) { const e = eob(cf); coin(lerp(540, 540, e), lerp(1300, 700, e), lerp(20, 230, e), (1 - clamp(cf * 1.2)) * 12 + Math.sin(gt) * .2, 'peso', e); txt('“Mo” = MEXICO CITY MINT', 540, 1010, 44, { fill: '#fff', font: 'MontB', lw: 10 }); }
  rs();
  banner('MINTED IN MEXICO', 540, 250, SPLIT + .3, lt, '#1f7a4a', 66);
}

function S8(lt, gt) {
  const BP = 2.55;
  if (lt < BP + .3) {
    const slam = K.y1792 - SB[7];
    const [sx, sy] = shk(lt, [slam + .25], 30);
    sv(); cam(540 + sx, 1000 + sy, lerp(1.1, 1.0, eo(clamp(lt / 2))));
    fillAll(lg(0, 0, 0, 1300, ['#3f8fdc', '#9dd0f3', '#e9f4f7']));
    cloud(220 + lt * 20, 330, 1.1); cloud(880 - lt * 18, 560, .8);
    // hall
    rr(150, 900, 780, 460, 6); fs('#b5503b', 8);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { if (c === 2 || c === 3) continue; rr(190 + c * 125, 960 + r * 170, 70, 110, 4); fs('#2f4e6e', 6); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.strokeRect(190 + c * 125, 960 + r * 170, 70, 110); }
    poly([[130, 900], [950, 900], [900, 840], [180, 840]]); fs('#4a4a5e', 8);
    rr(440, 560, 200, 340, 4); fs('#b5503b', 8); rr(470, 420, 140, 140, 4); fs('#f4f1ea', 7); circ(540, 640, 50); fs('#fff', 6); P(); ctx.moveTo(540, 640); ctx.lineTo(540, 605); ctx.moveTo(540, 640); ctx.lineTo(565, 650); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
    P(); ctx.moveTo(460, 420); ctx.quadraticCurveTo(540, 300, 620, 420); fs('#f4f1ea', 7); rr(535, 250, 10, 80, 3); fs('#e8c35a', 4);
    rr(480, 1180, 120, 180, 50); fs('#3e5c3b', 7); rr(400, 1110, 280, 56, 8); fs('#f6e7c4', 6); txt('U.S. MINT', 540, 1140, 46, { fill: '#7a2a1a' });
    rr(850, 600, 10, 760, 3); fs('#ddd', 4); flagUS(860, 610, 200, gt, 15);
    ctx.fillStyle = '#6aa85a'; ctx.fillRect(-200, 1360, 1500, 800); ctx.strokeStyle = OUT; ctx.lineWidth = 8; P(); ctx.moveTo(-200, 1360); ctx.lineTo(1300, 1360); ctx.stroke();
    for (const tx of [60, 1020]) { rr(tx - 14, 1180, 28, 190, 6); fs('#6b4226', 6); circ(tx, 1120, 110); fs('#4f8f4a', 7); circ(tx - 40, 1080, 60); fs('#5ea356', 5); }
    rs();
    const sp = prog(lt, slam, slam + .3);
    if (sp > 0) { const s = lerp(3.2, 1, eo(sp)); sv(); ctx.translate(540, 470); ctx.scale(s, s); ctx.globalAlpha = sp; glow('rgba(255,200,60,.8)', 40); txt('1792', 0, 0, 300, { fill: '#ffd54a', lw: 22, ls: 10, shadow: 'rgba(0,0,0,.5)' }); noGlow(); rs(); }
    banner('PHILADELPHIA', 540, 250, slam + .6, lt, '#1f3b7a', 62);
    if (lt < BP) return;
  }
  const u = lt - BP;
  sv(); if (u < .3) { ctx.globalAlpha = clamp(u / .3); }
  sv(); cam(540, 960, lerp(1.06, 1.0, eo(clamp(u / 4))));
  fillAll('#1c4c8c');
  ctx.strokeStyle = 'rgba(160,210,255,.22)'; ctx.lineWidth = 2; for (let x = 0; x < W; x += 60) { P(); ctx.moveTo(x, -100); ctx.lineTo(x, 2100); ctx.stroke(); } for (let y = 0; y < 2000; y += 60) { P(); ctx.moveTo(-100, y); ctx.lineTo(1200, y); ctx.stroke(); }
  ctx.fillStyle = rg(540, 900, 100, 1100, ['rgba(255,255,255,.08)', 'rgba(0,0,0,.35)']); ctx.fillRect(-100, -100, 1300, 2200);
  const p1 = pop(u, .05, .5);
  if (p1 > 0) { sv(); ctx.translate(540, 600); ctx.scale(p1, p1); coin(0, 0, 200, Math.sin(gt) * .15, 'peso', .5); rs(); }
  txt('SPANISH SILVER DOLLAR', 540, 350, 62, { fill: '#cfe8ff', ls: 4, lw: 0 });
  // scan line
  const sc = prog(u, .6, 1.5); if (sc > 0 && sc < 1) { const x = lerp(320, 760, sc); sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(x - 40, 0, x + 40, 0, ['rgba(80,220,255,0)', 'rgba(150,240,255,.8)', 'rgba(80,220,255,0)']); ctx.fillRect(x - 40, 380, 80, 440); rs(); }
  // dimension line
  const dm = eo(prog(u, 1.0, 1.6)); if (dm > 0) { ctx.strokeStyle = '#9fe6ff'; ctx.lineWidth = 5; ctx.setLineDash([16, 12]); P(); ctx.moveTo(340, 600); ctx.lineTo(340, lerp(600, 1220, dm)); ctx.moveTo(740, 600); ctx.lineTo(740, lerp(600, 1220, dm)); ctx.stroke(); ctx.setLineDash([]); }
  const lb = pop(u, 1.4, .4); if (lb > 0) { sv(); ctx.translate(540, 880); ctx.scale(lb, lb); rr(-300, -42, 600, 84, 42); fs('#ffd54a', 6); txt('USED AS THE MODEL', 0, 4, 56, { fill: '#3a2410', ls: 2 }); rs(); P(); ctx.moveTo(540, 935); ctx.lineTo(540, 985); ctx.lineWidth = 10; ctx.strokeStyle = '#ffd54a'; ctx.stroke(); poly([[515, 980], [565, 980], [540, 1010]]); fs('#ffd54a', 0); }
  // trace + new coin
  const tr = prog(u, 1.9, 2.6); if (tr > 0 && u < 2.9) { ctx.strokeStyle = '#9fe6ff'; ctx.lineWidth = 8; glow('#66d9ff', 20); P(); ctx.arc(540, 1230, 200, -Math.PI / 2, -Math.PI / 2 + TAU * tr); ctx.stroke(); noGlow(); }
  const nc = prog(u, 2.5, 3.0); if (nc > 0) { const e = eob(nc); coin(540, 1230, 200 * e, (1 - nc) * 6 + Math.sin(gt * 1.1) * .15, 'usd', e); if (nc < 1) { ctx.fillStyle = `rgba(200,240,255,${1 - nc})`; circ(540, 1230, 260); ctx.fill(); } }
  rs(); rs();
  const lb2 = pop(u, 3.0, .4); if (lb2 > 0) { sv(); ctx.translate(540, 1470); ctx.scale(lb2, lb2); txt('U.S. DOLLAR · 1792', 0, 0, 62, { fill: '#fff', ls: 4, lw: 10 }); rs(); }
}

function S9(lt, gt) {
  // freeze-frame of the end of the previous scene (a lone dollar bill), desaturated with punch-in
  const fr = SB[9] - SB[8] - .01;
  const e = eo(clamp(lt / .25));
  sv(); ctx.translate(540, 960); ctx.scale(1 + e * .14, 1 + e * .14); ctx.rotate(e * .03); ctx.translate(-540, -960);
  ctx.filter = 'grayscale(1) contrast(1.25) brightness(.8)'; if (window.FREEZE6) window.FREEZE6(); else if (window.FREEZE5) window.FREEZE5(); else if (window.FREEZE4) window.FREEZE4(); else if (window.FREEZE3) window.FREEZE3(); else S8(SB[8] - SB[7] + .0, SB[8]); ctx.filter = 'none'; rs();
  ctx.fillStyle = `rgba(150,0,20,${.25 + .1 * Math.sin(lt * 30)})`; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, (i * 397 + lt * 2400) % H, W, 14); }
  sv(); ctx.translate(90, 1240); rr(0, 0, 26, 80, 4); fs('#fff', 0); rr(44, 0, 26, 80, 4); fs('#fff', 0); txt('PAUSE', 160, 42, 60, { fill: '#fff', align: 'left', font: 'MontB' }); rs();
  const p = pop(lt, .05, .3); sv(); ctx.translate(540, 1000); ctx.scale(p, p); circ(0, 0, 150); fs('#d42b2b', 14, '#fff'); txt('!', 0, 10, 220, { font: 'MontB', fill: '#fff' }); rs();
}

function S10(lt, gt) {
  sv(); cam(540, 960, lerp(1, 1.18, eio(clamp(lt / 2.4))));
  fillAll(rg(540, 860, 50, 1200, ['#22314f', '#0d1426', '#04060d']));
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(0, 0, 0, 1200, ['rgba(180,210,255,.28)', 'rgba(180,210,255,0)']); poly([[480, -100], [600, -100], [900, 1200], [180, 1200]]); ctx.fill(); rs();
  for (let i = 0; i < 9; i++) { const x = ((i * 300 + lt * (40 + i * 10)) % 1600) - 260; ell(x, 1150 + (i % 3) * 120, 420, 90); ctx.fillStyle = 'rgba(150,170,210,.08)'; ctx.fill(); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + lt * .7; const x = 540 + Math.cos(a) * 400, y = 860 + Math.sin(a) * 200; const front = Math.sin(a) > 0; sv(); ctx.globalAlpha = front ? .9 : .35; txt('?', x, y, front ? 120 : 80, { fill: '#9fc3ff', font: 'MontB', lw: 8 }); rs(); }
  bigDollar(540, 860 + Math.sin(lt * 2) * 20, 640, { sx: Math.cos(lt * 1.6 + .3), glow: .9, shine: (lt * .6) % 1.6 });
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + lt * .7; if (Math.sin(a) <= 0) continue; txt('?', 540 + Math.cos(a) * 400, 860 + Math.sin(a) * 200, 120, { fill: '#9fc3ff', font: 'MontB', lw: 8 }); }
  dust(gt, 40, '#cfe0ff', 13, .4);
  rs();
  banner('THE MYSTERY SYMBOL', 540, 250, .2, lt, '#3a2a73', 62);
}

function pStroke() { const p = [[0, 210], [0, -200]]; for (let i = 0; i <= 30; i++) { const u = i / 30; const a = -Math.PI / 2 + u * Math.PI; p.push([Math.cos(a) * 140 * 1.05, -95 + Math.sin(a) * 105]); } p.push([0, 10]); return p; }
function S11(lt, gt) {
  const mergeA = K.abbr - SB[10] + .2, mergeB = mergeA + 1.3;
  sv(); cam(540, 960, lerp(1.12, 1.0, eo(clamp(lt / 1.5))) + Math.max(0, lt - mergeB) * .03);
  ctx.drawImage(LEDGER, 0, 0);
  const ps = pStroke(), ss = sStroke(62);
  const fP = prog(lt, .25, 1.3), fS = prog(lt, 1.4, 2.1);
  const m = eio(prog(lt, mergeA, mergeB));
  const ink = '#2b1a10';
  const Px = lerp(400, 540, m), Sx = lerp(660, 540, m), Sy = lerp(900, 860, m), Ssc = lerp(1, 2.05, m);
  // P
  sv(); ctx.translate(Px, 860);
  const stem = partial(ps, Math.min(fP, 2 / ps.length * 0 + .35) / .35 * .35);
  const pp = partial(ps, fP);
  const stemLen = lenOf([[0, 210], [0, -200]]) / lenOf(ps);
  // draw stem
  strokePts(partial([[0, 210], [0, -200]], clamp(fP / stemLen)), 34, ink);
  // draw bowl (fades during merge)
  if (fP > stemLen) { sv(); ctx.globalAlpha = 1 - m; strokePts(pp.slice(1), 34, ink); rs(); }
  // stem extends into $ line
  if (m > 0) { strokePts([[0, 210 + 60 * m], [0, -200 - 60 * m]], 34, ink); }
  rs();
  // s
  sv(); ctx.translate(Sx, Sy); ctx.scale(Ssc, Ssc); if (fS > 0) strokePts(partial(ss, fS), 34 / Ssc * (1 + m * .2), ink); rs();
  // gold reveal
  const gA = prog(lt, mergeB, mergeB + .4);
  if (gA > 0) { sv(); ctx.globalAlpha = gA; glow('rgba(255,180,30,1)', 50); sv(); ctx.translate(540, 860); strokePts([[0, 270], [0, -260]], 36, '#e9a91c'); ctx.scale(2.05, 2.05); strokePts(ss, 36 / 2.05, '#e9a91c'); rs(); noGlow(); sv(); ctx.translate(540, 860); strokePts([[0, 270], [0, -260]], 12, '#fff3b0'); ctx.scale(2.05, 2.05); strokePts(ss, 12 / 2.05, '#fff3b0'); rs(); rs(); for (let i = 0; i < 5; i++) sparkle(540 + Math.cos(i * 1.3) * 260, 860 + Math.sin(i * 2.1) * 300, 40 * Math.abs(Math.sin(gt * 3 + i)), gA); }
  // quill
  if (lt < 2.4) { let tip; if (fS > 0) { const q = partial(ss, fS).slice(-1)[0]; tip = [Sx + q[0], Sy + q[1]]; } else { const q = pp.slice(-1)[0]; tip = [Px + q[0], 860 + q[1]]; } const away = Math.max(0, lt - 2.15) * 1500; quill(tip[0] + away, tip[1] - away, -.45 + Math.sin(gt * 10) * .05); }
  // labels
  const l1 = pop(lt, 2.0, .4); if (l1 > 0 && lt < mergeA + .2) { sv(); ctx.globalAlpha = clamp((mergeA + .2 - lt) / .2); ctx.translate(540, 1260); ctx.scale(l1, l1); txt('“Ps” = PESOS', 0, 0, 92, { fill: '#c8332f', lw: 12, stroke: '#fff3d6' }); rs(); }
  const l2 = pop(lt, mergeA, .4); if (l2 > 0) { sv(); ctx.translate(540, 1290); ctx.scale(l2, l2); const a1 = prog(lt, mergeA, mergeA + .3), a2 = prog(lt, mergeA + .6, mergeA + .9), a3 = prog(lt, mergeB, mergeB + .3); ctx.globalAlpha = 1; txt('P', -230, 0, 130, { fill: `rgba(43,26,16,${a1})`, font: 'MontB' }); txt('+', -120, 0, 100, { fill: `rgba(200,51,47,${a1})`, font: 'MontB' }); txt('S', -10, 0, 130, { fill: `rgba(43,26,16,${a2})`, font: 'MontB' }); txt('=', 100, 0, 100, { fill: `rgba(200,51,47,${a3})`, font: 'MontB' }); sv(); ctx.globalAlpha = a3; txt('$', 220, 0, 150, { fill: '#e9a91c', font: 'MontB', lw: 8 }); rs(); rs(); }
  rs();
  banner('ONE POPULAR THEORY', 540, 250, .2, lt, '#7a2a1a', 62);
}

const ROOTS = (() => { const segs = []; function br(x, y, a, len, w, d, t0) { if (d > 5 || len < 20) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; segs.push({ x, y, x2, y2, w, t0, t1: t0 + .18 }); const n = d < 2 ? 3 : 2; for (let i = 0; i < n; i++) br(x2, y2, a + (R(segs.length * 3 + i) - .5) * 1.3, len * (.62 + R(segs.length + i) * .2), w * .65, d + 1, t0 + .16); } br(540, 900, Math.PI / 2, 150, 40, 0, 0); br(500, 900, Math.PI * .72, 140, 30, 1, .05); br(580, 900, Math.PI * .28, 140, 30, 1, .05); return segs; })();
function S12(lt, gt) {
  const RT = K.roots - SB[11] - 1.0;
  if (lt < RT + .35) {
    sv(); cam(540, 960, lerp(1.15, 1.0, eo(clamp(lt / RT))));
    fillAll(rg(540, 700, 100, 1300, ['#1f6a5a', '#0f3a35', '#071c1a']));
    // conveyor of bills (grid scrolling)
    for (let r = -1; r < 9; r++) for (let c = 0; c < 4; c++) { const y = 900 + r * 140 + (lt * 380 % 140); bill(170 + c * 250, y, 220, 0, 1, .9); }
    // press rollers
    for (const yy of [520, 700]) { rr(40, yy - 80, 1000, 160, 80); fs(lg(0, yy - 80, 0, yy + 80, ['#5d6878', '#dfe6ee', '#9aa6b5', '#3b4352']), 9); sv(); rr(40, yy - 80, 1000, 160, 80); ctx.clip(); for (let i = 0; i < 16; i++) { const x = ((i * 90 + lt * 900 * (yy > 600 ? 1 : -1)) % 1440 + 1440) % 1440 - 200; ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(x, yy - 80, 20, 160); } rs(); }
    rr(10, 360, 60, 520, 10); fs('#3b4352', 8); rr(1010, 360, 60, 520, 10); fs('#3b4352', 8);
    // bills flying to camera
    for (let i = 0; i < 14; i++) { const ph = ((lt * .9 + i / 14) % 1); const s = .3 + ph * 2.2; sv(); ctx.globalAlpha = ph < .85 ? 1 : (1 - ph) / .15; bill(540 + (R(i) - .5) * 900 * ph, 640 + (R(i * 2) - .3) * 900 * ph, 200 * s, (R(i * 3) - .5) * 2 * ph, Math.cos(ph * 9 + i)); rs(); }
    rs();
    const cnt = Math.floor(Math.pow(clamp((lt - .2) / (RT - .4)), 2.2) * 1e9);
    const cp = pop(lt, .1, .4); sv(); ctx.translate(540, 240); ctx.scale(cp, cp); rr(-420, -110, 840, 220, 30); fs('rgba(0,0,0,.6)', 8, '#ffd54a');
    txt('$' + cnt.toLocaleString('en-US') + (cnt >= 1e9 * .999 ? '+' : ''), 0, -18, 96, { fill: '#ffd54a', font: 'MontB' }); txt('BILLIONS PRINTED', 0, 66, 46, { fill: '#fff', ls: 8 }); rs();
    if (lt < RT) return;
  }
  const u = lt - RT;
  sv(); if (u < .35) ctx.globalAlpha = clamp(u / .35);
  const cy = lerp(700, 1000, eio(clamp((u - .4) / 2.2)));
  sv(); cam(540, cy, lerp(1.0, .9, clamp(u / 3)));
  fillAll(lg(0, 0, 0, 900, ['#0e1530', '#2a2a5e', '#6a4a7a']));
  for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,255,255,${.5 + .5 * Math.sin(gt * 2 + i)})`; circ(R(i) * 1080, R(i * 3) * 700, 2); ctx.fill(); }
  // soil layers
  const lay = [['#5a3a22', 900], ['#4a2f1c', 1080], ['#3d2617', 1260], ['#331f13', 1420], ['#2a180e', 1560]]; lay.forEach(([c, y]) => { P(); ctx.moveTo(-300, y); for (let x = -300; x <= 1400; x += 60) ctx.lineTo(x, y + Math.sin(x * .02 + y) * 12); ctx.lineTo(1400, 2600); ctx.lineTo(-300, 2600); fs(c, 6); });
  for (let i = 0; i < 40; i++) { ell(R(i) * 1080, 950 + R(i * 2) * 1000, 16 + R(i * 3) * 20, 10 + R(i * 4) * 10); fs('#6b4a30', 4); }
  ctx.fillStyle = '#4f8f4a'; ctx.fillRect(-300, 880, 1700, 26); ctx.strokeStyle = OUT; ctx.lineWidth = 6; P(); ctx.moveTo(-300, 880); ctx.lineTo(1400, 880); ctx.stroke();
  // Spanish-coloured glow stratum + buried peso
  const gr = clamp((u - .3) / 1.9);
  const glowA = prog(u, 1.6, 2.3);
  if (glowA > 0) { sv(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = glowA; ctx.fillStyle = rg(540, 1480, 30, 500, ['rgba(255,200,40,.7)', 'rgba(220,40,30,.35)', 'rgba(200,30,20,0)']); circ(540, 1480, 500); ctx.fill(); rs(); }
  coin(540, 1480, 120, Math.sin(gt) * .25, 'peso', glowA);
  ROOTS.forEach(s => { const f = clamp((gr * 1.25 - s.t0) / (s.t1 - s.t0)); if (f <= 0) return; strokePts([[s.x, s.y], [lerp(s.x, s.x2, f), lerp(s.y, s.y2, f)]], s.w + 8, OUT); strokePts([[s.x, s.y], [lerp(s.x, s.x2, f), lerp(s.y, s.y2, f)]], s.w, glowA > 0 ? '#e9b04a' : '#c98d3a'); });
  // main taproot to coin
  const tf = clamp(gr * 1.1); strokePts(partial([[540, 900], [530, 1080], [555, 1240], [540, 1370]], tf), 46, OUT); strokePts(partial([[540, 900], [530, 1080], [555, 1240], [540, 1370]], tf), 36, '#e0a43c');
  bigDollar(540, 610, 640, { glow: .8, shine: (gt * .5) % 1.6 });
  rs(); rs();
  const lp = pop(u, 1.9, .5); if (lp > 0) { sv(); ctx.translate(540, 250); ctx.scale(lp, lp); txt('SPANISH ROOTS', 0, 0, 120, { fill: '#ffd54a', lw: 16, ls: 6 }); rs(); }
}

function S13(lt, gt) {
  const z = 1 + lt * .5;
  sv(); ctx.translate(540, 900); ctx.scale(z, z); ctx.rotate(lt * 4 + lt * lt * 3);
  fillAll('#1a1030');
  for (let k = 0; k < 12; k++) { P(); for (let i = 0; i <= 40; i++) { const r = i * 40, a = k / 12 * TAU + i * .12; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } for (let i = 40; i >= 0; i--) { const r = i * 40, a = (k + .5) / 12 * TAU + i * .12; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = k % 2 ? '#e9a91c' : '#c8332f'; ctx.fill(); }
  rs();
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(540, 900, 0, 700, ['rgba(255,240,200,.9)', 'rgba(255,200,80,0)']); circ(540, 900, 700); ctx.fill(); rs();
  coin(540, 900, 210 + Math.sin(lt * 10) * 10, lt * 12, 'gold', 1);
  const tp = pop(lt, .15, .35); sv(); ctx.translate(540, 330); ctx.scale(tp, tp); ctx.rotate(-.05); txt('THE TWIST', 0, 0, 190, { fill: '#fff', lw: 20, ls: 8, shadow: 'rgba(0,0,0,.6)' }); rs();
}

function routePts() {
  const pt = k => [mx(PLACES[k][0]), my(PLACES[k][1])];
  const qb = (a, b, c, n = 40) => [...Array(n + 1)].map((_, i) => { const u = i / n; return [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]; });
  return [qb(pt('boh'), pt('spain'), [mx(5), my(50)]), qb(pt('spain'), pt('mex'), [mx(-45), my(8)]), qb(pt('mex'), pt('usa'), [mx(-92), my(36)])];
}
const ROUTE = routePts();
function S14(lt, gt) {
  const s0 = SB[13];
  const tE = K.europe - s0, tS = K.spain - s0, tM = K.mexico - s0, tEnd = SB[14] - s0;
  const segT = [[tE + .2, tS - .05], [tS + .15, tM - .05], [tM + .12, Math.min(tM + .7, tEnd - .05)]];
  const stops = [['boh', 'thaler', 'EUROPE', tE], ['spain', 'peso', 'SPAIN', tS], ['mex', 'peso', 'MEXICO', tM], ['usa', 'gold', 'U.S.A.', segT[2][1]]];
  const pt = k => [mx(PLACES[k][0]), my(PLACES[k][1])];
  // traveller position
  let tp = pt('usa'), camP, camZ;
  const overview = [mx(-45), my(32)];
  if (lt < tE) { const e = eio(prog(lt, 1.2, tE - .1)); camP = [lerp(lerp(overview[0], pt('usa')[0], eo(clamp(lt / 1.2))), pt('boh')[0], e), lerp(lerp(overview[1], pt('usa')[1], eo(clamp(lt / 1.2))), pt('boh')[1], e)]; camZ = lerp(lerp(.78, 1.05, eo(clamp(lt / 1.2))), 1.25, e) - Math.sin(e * Math.PI) * .3; tp = pt('boh'); }
  else { tp = pt('boh'); segT.forEach(([a, b], i) => { if (lt >= a) tp = partial(ROUTE[i], prog(lt, a, b)).slice(-1)[0]; }); camP = tp; const inAtl = prog(lt, segT[1][0], segT[1][1]); camZ = 1.25 - Math.sin(inAtl * Math.PI) * .5 - (lt > segT[2][0] ? lerp(0, .5, eio(prog(lt, segT[2][0], tEnd))) : 0); }
  sv(); cam(camP[0], camP[1] + 80, camZ);
  fillAll('#3a2416'); for (let k = -20; k < 40; k++) { ctx.fillStyle = k % 2 ? '#4a2f1d' : '#432a1a'; ctx.fillRect(-3000, k * 110, 9000, 108); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-3000, k * 110 + 104, 9000, 6); }
  ctx.drawImage(MAPC, 0, 0);
  // drawn route
  segT.forEach(([a, b], i) => { const f = prog(lt, a, b); if (f <= 0) return; const pp = partial(ROUTE[i], f); ctx.setLineDash([22, 16]); strokePts(pp, 16, '#c8332f'); ctx.setLineDash([]); });
  // stops
  stops.forEach(([k, face, label, t0], i) => {
    const p = pop(lt, t0, .5); if (p <= 0) return; const [x, y] = pt(k);
    sv(); ctx.translate(x, y); ctx.scale(p, p);
    circ(0, 0, 22); fs('#c8332f', 6); circ(0, 0, 8); fs('#fff', 0);
    coin(0, -120, 70, Math.sin(gt * 2 + i) * .4, face, .8);
    rr(-130, 40, 260, 70, 35); fs('#fff3d6', 6); txt(label, 0, 78, 56, { fill: '#5b3417', ls: 3 });
    rs();
  });
  // traveller: a little galleon on the Atlantic, otherwise a coin
  if (lt >= segT[0][0]) { const atl = lt >= segT[1][0] && lt < segT[1][1]; if (atl) galleon(tp[0], tp[1] + 10, .22, gt); else { glow('#fff', 30); coin(tp[0], tp[1] - 40, 34, gt * 8, 'gold'); noGlow(); } }
  rs();
  // vignette frame
  ctx.fillStyle = rg(540, 960, 500, 1200, ['rgba(0,0,0,0)', 'rgba(20,10,0,.65)']); ctx.fillRect(0, 0, W, H);
  if (lt < tE) banner('THE JOURNEY OF THE DOLLAR', 540, 250, .2, lt, '#5b3417', 56);
}

// --- globe
function ortho(lon, lat, lon0, lat0, r) { const d = Math.PI / 180; const l = (lon - lon0) * d, p = lat * d, p0 = lat0 * d; const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l); const x = r * Math.cos(p) * Math.sin(l), y = -r * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)); return [x, y, cosc]; }
function S15(lt, gt) {
  const G = [540, 1330], Rg = 360, lon0 = lerp(-58, -30, lt / 6), lat0 = 28;
  fillAll(rg(540, 900, 50, 1300, ['#1c2a5a', '#0b1030', '#03040c']));
  for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(255,255,255,${.3 + .7 * Math.abs(Math.sin(gt + i))})`; circ(R(i) * 1080, R(i * 3) * 1920, 1 + R(i * 5) * 2.5); ctx.fill(); }
  const form = K.international - SB[14] - .35;
  // globe
  sv(); ctx.translate(G[0], G[1]);
  ctx.fillStyle = rg(0, 0, Rg * .9, Rg * 1.35, ['rgba(80,160,255,.5)', 'rgba(80,160,255,0)']); circ(0, 0, Rg * 1.35); ctx.fill();
  circ(0, 0, Rg); fs(rg(-Rg * .3, -Rg * .4, 20, Rg * 1.2, ['#6fd0ff', '#2c7fc9', '#123c78']), 10);
  sv(); circ(0, 0, Rg); ctx.clip();
  LAND.forEach(pl => { const pp = pl.map(p => ortho(p[0], p[1], lon0, lat0, Rg)); if (pp.every(q => q[2] < 0)) return; poly(pp.map(q => q[2] < 0 ? [q[0] / Math.hypot(q[0], q[1]) * Rg, q[1] / Math.hypot(q[0], q[1]) * Rg] : [q[0], q[1]])); fs('#7cc46a', 5, '#1a3a26'); });
  // route arcs
  const legs = [['boh', 'spain'], ['spain', 'mex'], ['mex', 'usa']];
  legs.forEach(([a, b], i) => { const f = prog(lt, .1 + i * .35, .5 + i * .35); if (f <= 0) return; const A = PLACES[a], B = PLACES[b]; const pts = []; for (let j = 0; j <= 40; j++) { const u = j / 40; const q = ortho(lerp(A[0], B[0], u), lerp(A[1], B[1], u), lon0, lat0, Rg * (1 + Math.sin(u * Math.PI) * .12)); pts.push([q[0], q[1]]); } glow('#ffd54a', 20); strokePts(partial(pts, f), 9, '#ffd54a'); noGlow(); });
  rs();
  sv(); circ(0, 0, Rg); ctx.clip(); ctx.fillStyle = rg(Rg * .5, Rg * .4, Rg * .2, Rg * 1.3, ['rgba(0,0,0,0)', 'rgba(0,0,20,.55)']); ctx.fillRect(-Rg, -Rg, Rg * 2, Rg * 2); rs();
  circ(0, 0, Rg); ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.stroke();
  // place markers
  const lab = [['boh', 'EUROPE'], ['spain', 'SPAIN'], ['mex', 'MEXICO'], ['usa', 'USA']];
  lab.forEach(([k, l], i) => { const q = ortho(PLACES[k][0], PLACES[k][1], lon0, lat0, Rg); if (q[2] < 0) return; const p = pop(lt, .3 + i * .3, .4); if (p <= 0) return; sv(); ctx.translate(q[0], q[1]); ctx.scale(p, p); circ(0, 0, 14); fs('#ffd54a', 5); txt(l, 0, -36, 44, { fill: '#fff', lw: 8 }); rs(); });
  rs();
  // $ assembled from three shards
  const D = [540, 640], size = 560;
  const bands = [[-.62, -.18], [-.18, .2], [.2, .64]];
  const srcs = ['boh', 'spain', 'mex'];
  const done = lt > form + .05;
  if (done) {
    const d = lt - form;
    sv(); ctx.globalCompositeOperation = 'lighter'; rays(D[0], D[1], 20, 1600, gt * .2, 'rgba(255,215,110,.16)', clamp(d * 2)); rs();
    bigDollar(D[0], D[1], size, { glow: 1, shine: (gt * .5) % 1.6, sx: 1 + .1 * Math.exp(-d * 5) * Math.cos(d * 25), sy: 1 + .1 * Math.exp(-d * 5) * Math.cos(d * 25) });
    if (d < .6) { sv(); ctx.globalAlpha = clamp(1 - d / .6); ctx.lineWidth = 30 * (1 - d); ctx.strokeStyle = '#fff6c0'; circ(D[0], D[1], 100 + d * 1400); ctx.stroke(); rs(); ctx.fillStyle = `rgba(255,250,230,${clamp(.9 - d * 2.5)})`; ctx.fillRect(0, 0, W, H); }
  } else {
    bands.forEach(([a, b], i) => {
      const t0 = .9 + i * .25, f = prog(lt, t0, form); if (f <= 0) return;
      const q = ortho(PLACES[srcs[i]][0], PLACES[srcs[i]][1], lon0, lat0, Rg); const sx = G[0] + q[0], sy = G[1] + q[1];
      const e = eio(f); const x = lerp(sx, D[0], e), y = lerp(sy, D[1], e) - Math.sin(e * Math.PI) * 200; const sc = lerp(.15, 1, e);
      sv(); ctx.translate(x, y); ctx.rotate((1 - e) * (i - 1) * 2.5); ctx.scale(sc, sc);
      ctx.beginPath(); ctx.rect(-size, a * size, size * 2, (b - a) * size); ctx.clip();
      bigDollar(0, 0, size, { glow: .6, silver: i !== 2 }); rs();
      sv(); ctx.globalCompositeOperation = 'lighter'; glow('#fff', 30); sparkle(x, y, 40, 1); noGlow(); rs();
    });
  }
  // title
  const t1 = pop(lt, form + 1.1, .5), t2 = pop(lt, form + 1.5, .5);
  if (t1 > 0) { sv(); ctx.translate(540, 210); ctx.scale(t1, t1); txt('THE DOLLAR', 0, 0, 170, { fill: '#ffd54a', lw: 18, ls: 8, shadow: 'rgba(0,0,0,.6)' }); rs(); }
  if (t2 > 0) { sv(); ctx.translate(540, 315); ctx.scale(t2, t2); rr(-300, -40, 600, 80, 40); fs('#c8332f', 7); txt('A WORLD STORY', 0, 4, 64, { fill: '#fff', ls: 6 }); rs(); }
  const fo = prog(lt, END - SB[14] - .55, END - SB[14]); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}

const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15];

// ---------- subtitles ----------
const CHUNKS = (() => { const out = []; WORDS.forEach((ws, li) => { let cur = []; const flush = () => { if (cur.length) out.push({ li, words: cur }); cur = []; }; ws.forEach((w, i) => { cur.push(w); const len = cur.map(x => x.w).join(' ').length; if (cur.length >= 4 || len > 20 || /[,.?!…]$/.test(w.w) && cur.length >= 2) flush(); }); flush(); }); out.forEach(c => c.t0 = c.words[0].t0); out.forEach((c, i) => { const nx = out[i + 1]; c.t1 = nx && nx.li === c.li ? nx.t0 : Math.min(TLL[c.li].end + .35, nx ? nx.t0 : 999); }); return out; })();
function subtitles(t) {
  const c = CHUNKS.find(c => t >= c.t0 - .03 && t < c.t1); if (!c) return;
  const size = 68; ctx.font = `${size}px MontB`;
  const lines = [[]]; let lw = 0; const sp = ctx.measureText(' ').width + 26;
  c.words.forEach(w => { const ww = ctx.measureText(w.w).width; if (lw + ww > 900 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, ww }); lw += ww + sp; });
  const ap = .6 + .4 * eob(clamp((t - c.t0 + .03) / .14));
  const baseY = 1610 - (lines.length - 1) * 42;
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, w) => a + w.ww, 0) + sp * (ln.length - 1); let x = 540 - tw / 2; const y = baseY + li * 86;
    ln.forEach(w => {
      const active = t >= w.t0 - .02 && t < w.t1 + .02; const k = active ? 1 + .07 * eob(clamp((t - w.t0) / .15)) : 1;
      sv(); ctx.translate(x + w.ww / 2, y); ctx.scale(k * ap, k * ap);
      ctx.font = `${size}px MontB`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.lineWidth = 13; ctx.strokeStyle = '#000'; ctx.strokeText(w.w, 0, 4); ctx.strokeText(w.w, 0, 0);
      ctx.fillStyle = active ? '#ffd54a' : '#fff'; ctx.fillText(w.w, 0, 0); rs();
      x += w.ww + sp;
    });
  });
}

// ---------- compositing ----------
const OA = document.createElement('canvas'); OA.width = W; OA.height = H; const oa = OA.getContext('2d');
const OB = document.createElement('canvas'); OB.width = W; OB.height = H; const ob = OB.getContext('2d');
function sceneIdx(t) { for (let i = SB.length - 2; i >= 0; i--) if (t >= SB[i]) return i; return 0; }
function renderScene(i, t, g) { withCtx(g, () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, W, H); sv(); SCENES[i](t - SB[i], t); rs(); }); }
function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const i = sceneIdx(t); const tr = TRANS[i]; const TD = .38; const d = t - SB[i];
  renderScene(i, t, ob);
  if (tr && tr !== 'cut' && tr !== 'flash' && d < TD) {
    renderScene(i - 1, t, oa); const e = eio(d / TD);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    if (tr === 'whip') {
      for (let k = 0; k < 4; k++) { ctx.globalAlpha = k ? .25 : 1; ctx.drawImage(OA, -e * W - k * 60 * Math.sin(e * Math.PI), 0); ctx.drawImage(OB, (1 - e) * W + k * 60 * Math.sin(e * Math.PI), 0); }
      ctx.globalAlpha = 1;
    } else if (tr === 'zoom') {
      ctx.drawImage(OB, 0, 0);
      ctx.globalAlpha = 1 - e; const s = 1 + e * 1.6; ctx.drawImage(OA, W / 2 - W * s / 2, H / 2 - H * s / 2, W * s, H * s); ctx.globalAlpha = 1;
    }
  } else ctx.drawImage(OB, 0, 0);
  if (tr === 'flash' && d < .35) { ctx.fillStyle = `rgba(255,252,240,${Math.pow(1 - d / .35, 2) * .95})`; ctx.fillRect(0, 0, W, H); }
  if (tr === 'cut' && d < .08) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(0, 0, W, H); }
  // post: vignette + grain
  ctx.fillStyle = rg(540, 960, 600, 1250, ['rgba(0,0,0,0)', 'rgba(0,0,0,.42)']); ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(GRAIN[Math.floor(t * 24) % 4], 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  // caption shade + subtitles
  ctx.fillStyle = lg(0, 1440, 0, 1820, ['rgba(0,0,0,0)', 'rgba(0,0,0,.35)', 'rgba(0,0,0,0)']); ctx.fillRect(0, 1440, W, 380);
  subtitles(t);
}

// ---------- sound cue table (consumed by audio builder) ----------
function cues() {
  const c = []; const A = (t, type, vol = 1) => c.push({ t: +t.toFixed(3), type, vol });
  A(0, 'riser_short', .8); A(K.land, 'impact', 1.2); A(K.land, 'coins', .8); A(K.certIn, 'paper', .6); A(K.strike + .5, 'swish', .5); A(K.strike + .95, 'stamp', 1); A(K.crack, 'crack', 1);
  A(SB[1] - .2, 'whoosh', .9); A(SB[1] + .25, 'quill', .7); A(SB[1] + 2.2, 'shimmer', .7); A(K.usWord, 'pop', .7); A(K.olderWord + .4, 'pop', .8);
  A(SB[2] - .1, 'tunnel', 1); A(SB[2] + 1.25, 'impact_soft', .7); A(SB[2] + 1.3, 'birds', .6);
  A(SB[3], 'impact_soft', .6); [0, 1, 2].forEach(n => A(SB[3] + n * .85 + .61, 'anvil', 1)); A(SB[3] + 2.4, 'coin_spin', .8); A(K.thaler - .1, 'shimmer', .7); A(K.thaler + 1.2, 'flip', .7); A(K.dollar4 - .05, 'flip', .8); A(K.dollar4, 'shimmer', .9);
  A(SB[4], 'heartbeat', 1); A(SB[4] + .05, 'rattle', .9); A(SB[4] + .75, 'creak', 1); A(SB[4] + 1.0, 'shimmer', .8);
  A(SB[5] - .2, 'whoosh', .8); A(SB[5] + .2, 'steps', .6); A(K.colonWeren - .6, 'pop', .7); A(K.colonWeren + .3, 'buzzer', .7); A(SB[5] + 4.6, 'coin_ding', 1);
  A(SB[6] - .2, 'whoosh', .8); A(SB[6] + .1, 'waves', .9); A(K.mexico7 - .55, 'whoosh', .7); A(K.mexico7 - .3, 'coins', .9); A(K.mexico7 + .2, 'coin_spin', .7);
  A(SB[7], 'impact_soft', .6); A(K.y1792 + .25, 'impact', 1.1); A(SB[7] + 2.55, 'whoosh', .5); A(SB[7] + 3.15, 'scan', .7); A(SB[7] + 4.45, 'scan', .5); A(SB[7] + 5.1, 'shimmer', .9);
  A(SB[8], 'scratch', 1.1); A(SB[8] + .05, 'impact', .7);
  A(SB[9], 'drone_hit', 1); A(SB[10] - .2, 'whoosh', .7); A(SB[10] + .3, 'quill', .8); A(SB[10] + 1.45, 'quill', .5); A(K.abbr + .25, 'swish', .6); A(K.abbr + 1.5, 'shimmer', 1);
  A(SB[11], 'impact_soft', .8); A(SB[11] + .1, 'press', 1); A(K.roots - 1, 'whoosh', .6); A(K.roots - .7, 'roots', 1); A(K.roots + .6, 'shimmer', .8);
  A(SB[12], 'twist', 1.1);
  A(SB[13], 'paper', .7); A(K.europe, 'pop', .8); A(K.spain, 'pop', .8); A(K.spain + .2, 'waves', .5); A(K.mexico, 'pop', .8); A(K.mexico + .7, 'pop', .8);
  A(SB[14] - .1, 'whoosh', .8); A(SB[14] + .9, 'riser', 1); A(K.international - .35, 'impact', 1.3); A(K.international - .3, 'shimmer', 1);
  return c;
}

window.ready = (async () => { await document.fonts.load('80px Bebas'); await document.fonts.load('80px MontB'); await document.fonts.load('80px MontX'); await document.fonts.load('italic 40px "DejaVu Serif"'); prerender(); return true; })();
window.draw = draw; window.END = END; window.cues = cues; window.SB = SB; window.CHUNKS = CHUNKS;
window.cuesP1 = cues;
