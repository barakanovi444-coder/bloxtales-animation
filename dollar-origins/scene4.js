// ===== SCENE 4 — "The First American Dollar" (18.6 s) =====
// Young USA on a period map -> 1792 -> Hamilton & Congress debate a money system -> the 1794 Flowing Hair silver dollar,
// which ends rotating toward camera (Scene 5 freezes on it). Local clock: 0 = start of Scene 4.
const S4o = window.FILM.scenes[3], END4 = window.FILM.scenes[4] - S4o;
const L4 = window.FILM.scene4.map(L => ({ ...L, start: L.start - S4o, end: L.end - S4o }));
const WORDS4 = L4.map(L => {
  const toks = L.text.split(/\s+/); const dur = L.end - L.start;
  const pauses = toks.map((w, i) => i === toks.length - 1 ? 0 : /[,]$/.test(w) ? .22 : /[.?!…]$/.test(w) ? .32 : 0);
  const wts = toks.map(w => SPOKEN_W[w] || (w.replace(/[^a-z0-9]/gi, '').length + 2));
  const sp = dur - pauses.reduce((a, b) => a + b, 0); const tw = wts.reduce((a, b) => a + b, 0);
  let t = L.start; return toks.map((w, i) => { const o = { w, t0: t, t1: t + wts[i] / tw * sp }; t = o.t1 + pauses[i]; return o; });
});
const w4 = (li, sub) => { const f = WORDS4[li].find(o => o.w.toLowerCase().includes(sub.toLowerCase())); return f ? f.t0 : L4[li].start; };
const Q4 = {
  nation: w4(0, 'nation'), foreign: w4(0, 'foreign'), y1792: w4(1, '1792'), hamilton: w4(2, 'Hamilton'), congress: w4(2, 'Congress'),
  debated: w4(2, 'debated'), system: w4(2, 'system'), official: w4(2, 'official'), first: w4(3, 'first'), silver: w4(3, 'silver'), struck: w4(3, 'struck'),
};
const SH4 = [0, L4[1].start - .25, L4[2].start - .2, L4[3].start - .2, END4];
const TR4 = ['zoom', 'flash', 'whip', 'zoom'];

// ---------- A: America in the late 1700s ----------
const USA1783 = [[-67, 44.8], [-69.2, 47.4], [-71.5, 45.0], [-74.7, 45.0], [-76.5, 43.6], [-79, 43.3], [-82.5, 41.7], [-83.1, 42.4], [-82.4, 45.3], [-84.5, 46.5], [-89.5, 48.0], [-95.2, 49.0],
  [-95.2, 47.3], [-93, 45], [-91.2, 43.5], [-90.6, 41.5], [-91.4, 40], [-90.2, 38.6], [-89.2, 36.6], [-90.1, 35.1], [-91.1, 33.2], [-91.6, 31.0], [-85.0, 31.0], [-84.9, 30.7], [-81.5, 30.7],
  [-80.9, 32.0], [-79.2, 33.2], [-77.0, 34.6], [-75.5, 35.3], [-76.0, 37.0], [-75.5, 38.5], [-74.9, 38.9], [-74.0, 40.5], [-72, 41], [-70, 41.7], [-70.6, 42.6], [-70.2, 43.7]];
const MISS = [[-95.2, 47.3], [-93, 45], [-91.2, 43.5], [-90.6, 41.5], [-91.4, 40], [-90.2, 38.6], [-89.2, 36.6], [-90.1, 35.1], [-91.1, 33.2], [-91.6, 31.0], [-91.2, 30.4], [-90, 29.9], [-89.3, 29.1]];
const PORTS = [[-71.06, 42.36, 'BOSTON'], [-74.0, 40.71, 'NEW YORK'], [-79.93, 32.78, 'CHARLESTON'], [-76.6, 39.29, 'BALTIMORE']];
function A4(lt, gt) {
  const e = eio(prog(lt, 0, 2.6)), d = eio(prog(lt, 3.2, SH4[1]));
  const c0 = MP(-62, 36), c1 = MP(-80, 38.5), c2 = MP(-75.8, 39.6);
  const cx = lerp(lerp(c0[0], c1[0], e), c2[0], d), cy = lerp(lerp(c0[1], c1[1], e), c2[1], d), z = lerp(lerp(1.25, 2.45, e), 3.2, d);
  sv(); cam(cx, cy, z, Math.sin(lt * .7) * .012);
  fillAll('#3a2416'); for (let k = -30; k < 60; k++) { ctx.fillStyle = k % 2 ? '#4a2f1d' : '#432a1a'; ctx.fillRect(-3000, k * 110, 9000, 108); }
  ctx.drawImage(MAPC, 0, 0);
  // neighbours of the young republic
  const ink = (s, lon, lat, size, a = .55) => txt(s, mx(lon), my(lat), size, { fill: `rgba(90,58,30,${a})`, ls: 4 });
  ink('BRITISH CANADA', -84, 49.3, 26); ink('SPANISH LOUISIANA', -101, 39, 26); ink('SPANISH FLORIDA', -84, 28.6, 22);
  // the United States of 1783, inked in
  const up = prog(lt, .5, 1.4);
  if (up > 0) {
    sv(); poly(USA1783.map(p => MP(...p))); ctx.globalAlpha = up * .55; ctx.fillStyle = '#3f6fb0'; ctx.fill(); ctx.globalAlpha = up; ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 3; for (let i = -40; i < 60; i++) { P(); ctx.moveTo(mx(-100) + i * 16, my(50)); ctx.lineTo(mx(-100) + i * 16 + 300, my(28)); ctx.stroke(); }
    rs();
    sv(); ctx.globalAlpha = up; ctx.setLineDash([10, 7]); poly(USA1783.map(p => MP(...p))); ctx.lineWidth = 4; ctx.strokeStyle = '#1f3b7a'; ctx.stroke(); ctx.setLineDash([]); rs();
    strokePts(partial(MISS.map(p => MP(...p)), up), 5, '#3a7ab8');
    sv(); ctx.globalAlpha = up; ctx.translate(mx(-92.6), my(37.5)); ctx.rotate(-1.35); txt('MISSISSIPPI', 0, 0, 16, { fill: '#2a5a90', ls: 3 }); rs();
  }
  const np = pop(lt, Q4.nation - .2, .5);
  if (np > 0) { sv(); ctx.translate(mx(-85.5), my(35.2)); ctx.scale(np / z * 2.2, np / z * 2.2); txt('THE UNITED STATES', 0, 0, 40, { fill: '#fff6e0', lw: 8, stroke: '#1f3b7a', ls: 3 }); rs(); }
  // ports and the capital
  PORTS.forEach(([lo, la, nm], i) => { const p = pop(lt, 1.2 + i * .15, .35); if (p <= 0) return; const [x, y] = MP(lo, la); sv(); ctx.translate(x, y); ctx.scale(p / z * 2.2, p / z * 2.2); circ(0, 0, 7); fs('#c8332f', 3, '#5a3a1e'); txt(nm, 14, 0, 18, { fill: '#4a2a14', align: 'left' }); rs(); });
  const cp = pop(lt, 1.9, .45), PH = MP(-75.16, 39.95);
  if (cp > 0) {
    sv(); ctx.translate(PH[0], PH[1]); ctx.scale(cp / z * 2.2, cp / z * 2.2);
    sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(0, 0, 2, 50, ['rgba(255,220,120,.7)', 'rgba(255,220,120,0)']); circ(0, 0, 50); ctx.fill(); rs();
    P(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr_ = i % 2 ? 6 : 15; ctx.lineTo(Math.cos(a) * rr_, Math.sin(a) * rr_); } ctx.closePath(); fs('#ffd54a', 3, '#5a3a1e');
    rr(-10, -78, 3, 60, 1); fs('#ddd', 2); flagUS(-8, -78, 44, gt, 13);
    sv(); ctx.translate(-30, -110); ctx.font = '20px Bebas'; const w = ctx.measureText('PHILADELPHIA · THE CAPITAL').width + 20; rr(-w, -14, w, 28, 14); fs('#fff3d6', 3, '#5a3a1e'); txt('PHILADELPHIA · THE CAPITAL', -w / 2, 1, 20, { fill: '#1f3b7a', ls: 1 }); rs();
    rs();
  }
  // foreign silver pours in from the sea: Spanish pesos, Bohemian thalers, everything but American money
  const fp = prog(lt, Q4.foreign - .5, SH4[1]);
  if (fp > 0) {
    const faces = ['peso', 'thaler', 'peso', 'lion', 'peso'];
    for (let i = 0; i < 16; i++) { const k = ((lt - Q4.foreign + .5) * .9 + i / 16) % 1; if (k < 0 || i / 16 > fp * 3) continue; const port = PORTS[i % 3]; const [px, py] = MP(port[0], port[1]); const sx = px + 520 - k * 520 + Math.sin(i) * 30, sy = py + 60 - Math.sin(k * Math.PI) * 90 - k * 60; coin(sx, sy, 12, Math.sin(gt * 3 + i) * .5, faces[i % 5]); }
    const [sx, sy] = MP(-68, 38.6); miniShip(sx - fp * 60, sy, .5, -1, gt); wake(sx - fp * 60, sy, .5, -1, gt);
  }
  rs();
  ctx.fillStyle = rg(540, 960, 420, 1250, ['rgba(0,0,0,0)', 'rgba(20,10,0,.6)']); ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) cloud(((i * 470 - lt * (160 + i * 50)) % 1700 + 1700) % 1700 - 300, 520 + i * 420, 1.4 + i * .2, 'rgba(255,255,255,.45)', .7 * clamp(1 - e));
  banner('AMERICA · LATE 1700s', 540, 230, .25, lt, '#1f3b7a', 62);
  pill('PAID IN FOREIGN SILVER', 540, 360, pop(lt, Q4.foreign + .1, .4), 40, '#c42a2a', '#fff6e0', 'MontB', 5);
}

// ---------- B: 1792, the year slams in ----------
function calPage(x, y, s, rot, year, a = 1) {
  sv(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-230, -280, 460, 560, 18); fs('#f6ecd4', 9); rr(-230, -280, 460, 130, 18); fs('#b8332b', 9);
  txt('ANNO DOMINI', 0, -214, 52, { fill: '#fff6e0', ls: 6 }); for (const rx of [-120, 120]) { rr(rx - 12, -310, 24, 64, 10); fs('#8a8f98', 5); }
  txt(String(year), 0, 40, 200, { fill: '#2a1a12', ls: 4 }); for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(90,60,30,.25)'; ctx.fillRect(-170, 170 + i * 28, 340, 8); }
  rs();
}
function B4(lt, gt) {
  const tY = Q4.y1792 - SH4[1];
  const [sx, sy] = shk(lt, [tY + .08], 34, .6);
  sv(); cam(540 + sx, 960 + sy, lerp(1.05, 1.0, eo(clamp(lt / 2))));
  fillAll(rg(540, 900, 40, 1300, ['#2a3f6a', '#101b33', '#050a16']));
  sv(); ctx.globalCompositeOperation = 'lighter'; rays(540, 860, 18, 1600, gt * .12, `rgba(255,210,110,${.05 + .12 * prog(lt, tY, tY + .3)})`, 1); rs();
  // pages of the calendar tear away: 1789, 1790, 1791 ...
  const years = [1789, 1790, 1791]; const tear = k => .05 + k * Math.max(.18, (tY - .25) / 3.2);
  for (let k = years.length - 1; k >= -1; k--) {
    if (k === -1) { const sl = prog(lt, tY, tY + .22); if (sl <= 0) calPage(540, 860, 1, 0, 1792); continue; }
    const u = prog(lt, tear(k), tear(k) + .45); if (u >= 1) continue;
    calPage(540 + u * 700, 860 - Math.sin(u * Math.PI) * 300 - u * 200, 1 - u * .2, u * 1.4, years[k], 1 - u);
  }
  // 1792 slams in
  const sl = prog(lt, tY, tY + .22);
  if (sl > 0) {
    const s = lerp(3.4, 1, eo(sl)) * (1 + .02 * Math.sin(gt * 4));
    sv(); ctx.translate(540, 860); ctx.scale(s, s); ctx.globalAlpha = sl; glow('rgba(255,200,60,.9)', 60); txt('1792', 0, 0, 330, { fill: '#ffd54a', lw: 24, ls: 12, shadow: 'rgba(0,0,0,.5)' }); noGlow(); rs();
    const b = lt - tY - .2; if (b > 0 && b < .6) { sv(); ctx.globalAlpha = 1 - b / .6; ctx.lineWidth = 26 * (1 - b / .6); ctx.strokeStyle = '#ffe9a8'; circ(540, 860, 200 + b * 1500); ctx.stroke(); rs(); }
    for (let i = 0; i < 40; i++) { const k = ((gt * .3 + R(i)) % 1); sv(); ctx.globalAlpha = Math.sin(k * Math.PI) * .8 * sl; glow('#ff9a20', 10); circ(R(i * 3) * 1080, 1700 - k * 1500, 2 + R(i * 7) * 3); ctx.fillStyle = '#ffcf80'; ctx.fill(); noGlow(); rs(); }
  }
  rs();
  pill('APRIL 2, 1792 · THE COINAGE ACT', 540, 1180, pop(lt, tY + .55, .4), 44, '#1f3b7a', '#fff6e0', 'MontB', 5);
  banner('A NEW NATION NEEDS ITS OWN MONEY', 540, 230, .1, lt, '#c42a2a', 56);
}

// ---------- C: Hamilton and Congress debate a money system ----------
function speech(x, y, s, text, tail, col = '#fff') {
  if (s <= 0) return; sv(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = '44px MontB'; const w = ctx.measureText(text).width + 70;
  P(); ctx.moveTo(tail * 30, 40); ctx.lineTo(tail * 70, 100); ctx.lineTo(tail * 70 - tail * 10, 40); fs(col, 6);
  rr(-w / 2, -50, w, 100, 50); fs(col, 7); txt(text, 0, 2, 44, { fill: '#2a1a12', font: 'MontB' }); rs();
}
function C4(lt, gt) {
  const o = SH4[2], tH = Q4.hamilton - o, tD = Q4.debated - o, tS = Q4.system - o, tO = Q4.official - o, D = SH4[3] - o;
  sv(); cam(lerp(520, 560, eio(clamp(lt / D))), lerp(1000, 1030, eio(clamp(lt / D))), lerp(1.0, 1.1, eio(clamp(lt / D))));
  // Congress Hall: cream walls, tall arched windows, light shafts
  fillAll(lg(0, 0, 0, 1400, ['#d9d2b4', '#e8e1c4', '#c9b98e']));
  for (let i = 0; i < 3; i++) { const wx = 140 + i * 330; rr(wx, 360, 170, 520, 8); fs('#bfe0f2', 8); P(); ctx.arc(wx + 85, 360, 85, Math.PI, TAU); fs('#bfe0f2', 8); for (let k = 1; k < 4; k++) strokePts([[wx, 360 + k * 130], [wx + 170, 360 + k * 130]], 5, '#f4f1ea'); strokePts([[wx + 85, 280], [wx + 85, 880]], 5, '#f4f1ea');
    sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(wx, 300, wx + 300, 1500, ['rgba(255,240,200,.28)', 'rgba(255,240,200,0)']); poly([[wx, 300], [wx + 170, 300], [wx + 460, 1500], [wx + 200, 1500]]); ctx.fill(); rs(); }
  rr(-200, 900, 1500, 30, 4); fs('#a98a5a', 6); ctx.fillStyle = '#8a6a44'; ctx.fillRect(-200, 930, 1500, 1100);
  for (let i = 0; i < 9; i++) strokePts([[-200 + i * 180, 930], [-420 + i * 220, 2000]], 4, 'rgba(60,40,20,.3)');
  rr(470, 120, 10, 230, 3); fs('#ddd', 4); flagUS(480, 130, 170, gt, 13);
  // seated delegates behind the table
  const nod = k => Math.sin(gt * 2.2 + k) * .12;
  person({ x: 600, y: 1385, s: 1.0, dir: -1, coat: '#3a4a3a', shirt: '#f4ecd8', pants: '#333', hat: 'wig', skin: SK[0], armF: 1.1 + nod(1), armB: .4, blink: (gt % 3.1) < .12, brow: lt > tS ? -3 : 0, mouth: lt > tS && lt < tS + .8 ? .4 : 0 });
  person({ x: 790, y: 1385, s: 1.0, dir: -1, coat: '#6a2a2a', shirt: '#f4ecd8', pants: '#333', hat: 'wig', wigCol: '#d9d2c4', skin: SK[1], armF: .8, armB: .3, blink: (gt % 2.7) < .12, brow: 2, mouth: lt > tD + 1.2 && lt < tD + 2 ? .5 : 0 });
  person({ x: 960, y: 1385, s: 1.0, dir: -1, coat: '#2a2a3a', shirt: '#f4ecd8', pants: '#333', hat: 'tricorn', skin: SK[0], armF: lt > tO ? 2.4 : .7, armB: .3, blink: (gt % 3.6) < .12, mouth: lt > tO ? .6 : 0, brow: lt > tO ? 4 : 0 });
  // the table with papers, inkwell and quill
  rr(380, 1250, 760, 60, 8); fs('#2f5a3a', 8); ctx.fillStyle = '#244a2e'; ctx.fillRect(390, 1310, 740, 300); ctx.strokeStyle = OUT; ctx.lineWidth = 8; ctx.strokeRect(390, 1310, 740, 300);
  for (let i = 0; i < 4; i++) { sv(); ctx.translate(500 + i * 150, 1262); ctx.rotate((R(i) - .5) * .3); rr(-50, -14, 100, 28, 3); fs('#f6ecd4', 4); rs(); }
  rr(880, 1218, 50, 40, 8); fs('#2a2a3a', 5); sv(); ctx.translate(905, 1218); ctx.rotate(-.5); P(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -80, 10, -150); ctx.quadraticCurveTo(-10, -80, 0, 0); fs('#fff', 4); rs();
  // Hamilton stands and makes his case
  const g = Math.sin(lt * 4.2);
  const scrollUp = eo(prog(lt, tO - .45, tO + .05));
  person({ x: 250, y: 1640, s: 1.45, dir: 1, coat: '#2f4f86', shirt: '#f4ecd8', pants: '#e9dfc6', hat: 'wig', skin: SK[0], armF: lerp(1.2 + g * .45, 2.7, scrollUp), armB: .3 + Math.max(0, g) * .3, mouth: Math.abs(Math.sin(lt * 9)) * .6 * (lt < tO + .6 ? 1 : 0), blink: (gt % 3.3) < .12, brow: 2,
    holdFn: scrollUp > .1 ? L => { sv(); ctx.translate(0, L + 20); ctx.rotate(.2); rr(-26, -60, 52, 120, 8); fs('#f6ecd4', 5); ell(0, -60, 30, 10); fs('#e6d9b8', 4); ell(0, 60, 30, 10); fs('#e6d9b8', 4); rs(); } : null });
  rs();
  // debate bubbles (what the Coinage Act settled)
  speech(430, 640, pop(lt, tD - .1, .35) * (lt < tO - .3 ? 1 : clamp(1 - (lt - tO + .3) / .2)), 'A NATIONAL MINT!', -1);
  speech(760, 820, pop(lt, tD + .9, .35) * (lt < tO - .3 ? 1 : clamp(1 - (lt - tO + .3) / .2)), 'DOLLARS & CENTS!', 1, '#fff3c4');
  speech(520, 1000, pop(lt, tS + .2, .35) * (lt < tO - .3 ? 1 : clamp(1 - (lt - tO + .3) / .2)), 'SILVER + GOLD!', -1);
  const np = pop(lt, tH - .1, .4); if (np > 0 && lt < tO - .3) pill('ALEXANDER HAMILTON · TREASURY', 330, 1150, np, 30, '#1f3b7a', '#fff6e0', 'MontB', 4);
  // "...and made the dollar official": the Act unrolls and is sealed
  const ap = eio(prog(lt, tO - .35, tO + .25));
  if (ap > 0) {
    sv(); ctx.translate(540, lerp(1500, 760, ap)); ctx.rotate(lerp(.3, -.03, ap)); ctx.scale(lerp(.4, 1, ap), lerp(.4, 1, ap));
    rr(-330, -330, 660, 640, 14); fs('#f6ecd4', 9); for (const yy of [-340, 320]) { rr(-360, yy - 22, 720, 44, 22); fs('#e2d2a8', 7); }
    txt('THE COINAGE ACT', 0, -250, 70, { fill: '#2a1a12', ls: 4 }); txt('of 1792', 0, -190, 40, { fill: '#5a3a1e', font: 'MontB' });
    txt('The DOLLAR shall be', 0, -90, 46, { fill: '#2a1a12', font: 'MontB' }); txt('the money of account', 0, -36, 46, { fill: '#2a1a12', font: 'MontB' }); txt('of the United States', 0, 18, 46, { fill: '#2a1a12', font: 'MontB' });
    for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(90,60,30,.3)'; ctx.fillRect(-250, 90 + i * 34, 500 - i * 80, 10); }
    const sp = prog(lt, tO + .15, tO + .4); if (sp > 0) { const s = lerp(2.6, 1, eo(sp)); sv(); ctx.translate(190, 210); ctx.scale(s, s); ctx.rotate(-.2); ctx.globalAlpha = sp; P(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, rr_ = i % 2 ? 78 : 92; ctx.lineTo(Math.cos(a) * rr_, Math.sin(a) * rr_); } ctx.closePath(); fs('#b8231f', 6); circ(0, 0, 58); fs('#d43a2f', 4, '#8a1a14'); txt('OFFICIAL', 0, 4, 34, { fill: '#fff3e0', ls: 2 }); rs(); }
    rs();
  }
  banner('CONGRESS HALL · PHILADELPHIA', 540, 230, .1, lt, '#1f3b7a', 58);
}

// ---------- D: the first American silver dollar, rotating toward camera ----------
function dollar94(x, y, r, spin, gt, glowAmt = 1) {
  const face = Math.cos(spin) >= 0 ? 'liberty' : 'eagle94';
  coin(x, y, r, spin, face, glowAmt);
  const sx = Math.max(.04, Math.abs(Math.cos(spin)));
  sv(); ctx.translate(x, y); ctx.scale(sx, 1); circ(0, 0, r); ctx.clip();
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(spin * .7 + .4); const off = ((spin * .45 % 2) + 2) % 2 - 1;
  const g = ctx.createLinearGradient(-r, 0, r, 0); [[0, 0], [.2, 0], [.32, .32], [.4, .05], [.62, 0], [.7, .22], [.76, 0], [1, 0]].forEach(([p, a]) => g.addColorStop(clamp(p + off * .3), `rgba(240,246,255,${a})`));
  ctx.fillStyle = g; ctx.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3); rs();
  ctx.fillStyle = lg(0, -r, 0, r, ['rgba(255,220,160,.12)', 'rgba(0,0,0,0)', 'rgba(110,160,255,.2)']); ctx.fillRect(-r, -r, r * 2, r * 2);
  rs();
  sv(); ctx.translate(x, y); ctx.scale(sx, 1); glow('#fff', 25); P(); ctx.arc(0, 0, r * .985, Math.PI * 1.05, Math.PI * 1.55); ctx.lineWidth = r * .035; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke(); noGlow(); rs();
  const hot = Math.pow(Math.max(0, Math.cos(spin * 2 - .3)), 6);
  if (hot > .05) { sv(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = hot; ctx.fillStyle = lg(x - r * 2.2, 0, x + r * 2.2, 0, ['rgba(235,242,255,0)', 'rgba(235,242,255,.85)', 'rgba(235,242,255,0)']); ctx.fillRect(x - r * 2.2, y - r * .45 - 4, r * 4.4, 8); rs(); sparkle(x - r * .35 * sx, y - r * .45, 50 * hot, 1); }
}
function D4(lt, gt) {
  const o = SH4[3], tF = Q4.first - o, tS = Q4.struck - o, D = END4 - o;
  fillAll(rg(540, 820, 40, 1300, ['#1f3354', '#0c1628', '#03060d']));
  // spotlight cone + drifting haze
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(540, 0, 540, 1400, ['rgba(220,235,255,.22)', 'rgba(220,235,255,.04)']); poly([[440, -20], [640, -20], [1000, 1400], [80, 1400]]); ctx.fill(); rs();
  for (let i = 0; i < 7; i++) { ell(((i * 330 + gt * 30) % 1700) - 300, 1150 + (i % 3) * 110, 460, 70); ctx.fillStyle = 'rgba(160,180,220,.08)'; ctx.fill(); }
  // the 1794 date sweeps in on "two years later"
  const yp = pop(lt, .05, .45);
  if (yp > 0 && lt < tF + .2) { sv(); ctx.globalAlpha = clamp((tF + .2 - lt) / .25); ctx.translate(540, 820); ctx.scale(yp, yp); txt('1794', 0, 0, 260, { fill: 'rgba(220,235,255,.9)', lw: 16, ls: 14 }); txt('+2 YEARS', 0, 170, 60, { fill: '#9fc8ff', font: 'MontB' }); rs(); }
  // the coin rises out of the dark, is struck, then turns toward the camera
  const rise = eo(prog(lt, tF - .35, tF + .45));
  if (rise > 0) {
    const fin = eio(prog(lt, tF + .6, D - .05));
    const r = lerp(150, 270, rise) * lerp(1, 1.75, fin) + (lt > tS ? 0 : 0);
    const y = lerp(1250, 800, rise) + lerp(0, 120, fin) + Math.sin(gt * 1.6) * 8 * (1 - fin);
    const spin = -TAU * 3 * (1 - eo(prog(lt, tF - .35, D - .05)));   // three slowing turns as it comes toward camera, ending face-on
    ell(540, y + r * 1.15, r * .85, r * .1); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fill();
    dollar94(540, y, r, spin, gt, .9);
    const b = lt - tS; if (b > 0 && b < .45) { sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(230,240,255,${.8 * (1 - b / .45)})`; ctx.fillRect(0, 0, W, H); rs(); sv(); ctx.globalAlpha = 1 - b / .45; ctx.lineWidth = 24; ctx.strokeStyle = '#eaf4ff'; circ(540, y, r + b * 900); ctx.stroke(); rs(); }
    if (lt > tS) for (let i = 0; i < 6; i++) sparkle(540 + Math.cos(i * 1.1 + gt) * r * 1.25, y + Math.sin(i * 1.7 + gt) * r * 1.2, 30 * Math.abs(Math.sin(gt * 3 + i)), 1);
  }
  pill('THE FLOWING HAIR DOLLAR · 1794', 540, 300, pop(lt, tF + .3, .4), 44, '#c42a2a', '#fff6e0', 'MontB', 5);
  pill('FIRST U.S. SILVER DOLLAR · PHILADELPHIA MINT', 540, 400, pop(lt, tS + .2, .4), 30);
}

const SC4 = [A4, B4, C4, D4];
function cues4() {
  const c = []; const A = (t, type, vol = 1) => c.push({ t: +t.toFixed(3), type, vol });
  A(.05, 'whoosh', .7); A(.15, 'paper', .9); A(.5, 'quill', .6); A(Q4.nation - .2, 'pop', .7); [1.2, 1.35, 1.5, 1.65].forEach(t => A(t, 'pop', .4)); A(1.9, 'shimmer', .6);
  A(Q4.foreign - .4, 'waves', .5); A(Q4.foreign - .2, 'coins', .7); A(Q4.foreign + .1, 'pop', .6);
  const o1 = SH4[1], tY = Q4.y1792; [0, 1, 2].forEach(k => A(o1 + .05 + k * Math.max(.18, (tY - o1 - .25) / 3.2), 'paper', .7));
  A(tY - 1.0, 'riser_short', .9); A(tY + .05, 'impact', 1.3); A(tY + .1, 'stamp', .8); A(tY + .6, 'pop', .6);
  A(SH4[2] - .1, 'whoosh', .8); A(SH4[2], 'crowd', .7); A(SH4[2] + .3, 'steps', .4); A(Q4.hamilton, 'pop', .5);
  A(Q4.debated - .1, 'pop', .6); A(Q4.debated + .9, 'pop', .6); A(Q4.system + .2, 'pop', .6); A(Q4.debated + .5, 'crowd', .5);
  A(Q4.official - .35, 'paper', .9); A(Q4.official + .2, 'stamp', 1.2); A(Q4.official + .25, 'shimmer', .6);
  A(SH4[3] - .1, 'whoosh', .7); A(SH4[3] + .1, 'drone_hit', .6); A(Q4.first - .35, 'riser_short', .6); A(Q4.first, 'shimmer', .8);
  A(Q4.struck, 'stamp_metal', 1.3); A(Q4.struck + .05, 'impact', .9); A(Q4.struck + .5, 'coin_spin', .8); A(END4 - .35, 'shimmer', .9);
  return c.sort((a, b) => a.t - b.t);
}
window.FREEZE4 = () => D4(END4 - SH4[3] - .01, S4o + END4 - .01);
