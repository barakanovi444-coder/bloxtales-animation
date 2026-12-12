// ===== SCENE 5 — "The Dollar Goes Global" (18.6 s) =====
// Scene 4's 1794 dollar shrinks onto a globe -> the dollar spreads across continents -> 1944 newsreel ->
// Bretton Woods (Mount Washington Hotel) -> the round-table agreement -> the $ at the centre of world currencies ->
// the $ sweeps across the globe (Scene 6 freezes on it). Local clock: 0 = start of Scene 5.
const S5o = window.FILM.scenes[4], END5 = window.FILM.scenes[5] - S5o;
const L5 = window.FILM.scene5.map(L => ({ ...L, start: L.start - S5o, end: L.end - S5o }));
const WORDS5 = L5.map(L => {
  const toks = L.text.split(/\s+/); const dur = L.end - L.start;
  const pauses = toks.map((w, i) => i === toks.length - 1 ? 0 : /[,]$/.test(w) ? .22 : /[.?!…]$/.test(w) ? .32 : 0);
  const wts = toks.map(w => SPOKEN_W[w] || (w.replace(/[^a-z0-9]/gi, '').length + 2));
  const sp = dur - pauses.reduce((a, b) => a + b, 0); const tw = wts.reduce((a, b) => a + b, 0);
  let t = L.start; return toks.map((w, i) => { const o = { w, t0: t, t1: t + wts[i] / tw * sp }; t = o.t1 + pauses[i]; return o; });
});
const w5 = (li, sub) => { const f = WORDS5[li].find(o => o.w.toLowerCase().includes(sub.toLowerCase())); return f ? f.t0 : L5[li].start; };
const Q5 = {
  economy: w5(0, 'economy'), more: w5(0, 'more'), national: w5(0, 'national'), y1944: w5(1, '1944'), leaders: w5(1, 'leaders'), gathered: w5(1, 'gathered'), bretton: w5(1, 'Bretton'),
  made: w5(1, 'made'), agreement: w5(1, 'agreement'), became: w5(2, 'became'), center: w5(2, 'center'), international: w5(2, 'international'), system: w5(2, 'system'),
  depend: w5(3, 'depend'), one: w5(3, 'one'), currency: w5(3, 'currency'),
};
const SH5 = [0, L5[1].start - .2, Q5.gathered - .2, Q5.made - .2, Q5.became - .15, L5[3].start - .2, END5];
const TR5 = ['none', 'flash', 'whip', 'zoom', 'flash', 'zoom'];

// ---------- the globe ----------
const XLAND = [   // continents the earlier maps never needed
  [[-81, -6], [-35, -6], [-35, -9], [-39, -15], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -41], [-66, -47], [-69, -52], [-75, -50], [-73, -40], [-71, -30], [-70, -18], [-76, -14]],
  [[9.4, -6], [40, -6], [39, -15], [35, -24], [32, -29], [27, -34], [20, -35], [18, -32], [15, -27], [12, -18], [13, -12]],
  [[30, 66], [45, 68], [60, 68], [60, 55], [50, 45], [40, 45], [36, 41.5], [30, 46], [30, 55], [25, 60.2]],
  [[45, 41], [50, 45], [60, 55], [60, 68], [80, 73], [100, 77], [130, 72], [160, 70], [179, 66], [170, 60], [160, 58], [142, 52], [135, 43], [128, 38], [122, 31], [121, 25], [110, 20], [108, 12], [104, 9], [100, 13], [98, 17], [92, 22], [88, 22], [80, 15], [77, 8], [72, 20], [67, 25], [58, 25], [52, 28], [48, 30]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -25], [151, -34], [146, -39], [140, -38], [135, -35], [129, -32], [115, -34]],
  [[130, 31], [135, 34], [140, 36], [142, 40], [141, 43], [139, 38], [133, 34]],
];
const GLAND = LAND.concat(XLAND);
const HUBS = [  // where the dollar shows up: [lon, lat, label, start offset]
  [-74, 40.7, 'NEW YORK', 0], [-0.1, 51.5, 'LONDON', .9], [2.35, 48.86, 'PARIS', 1.2], [-43.2, -22.9, 'RIO', 1.5], [31.2, 30.0, 'CAIRO', 1.8], [77.2, 28.6, 'DELHI', 2.2], [121.5, 31.2, 'SHANGHAI', 2.5], [139.7, 35.7, 'TOKYO', 2.8], [151.2, -33.9, 'SYDNEY', 3.0],
];
function globe(G, Rg, lon0, lat0, opt = {}) {
  sv(); ctx.translate(G[0], G[1]);
  ctx.fillStyle = rg(0, 0, Rg * .9, Rg * 1.35, [opt.halo || 'rgba(80,160,255,.5)', 'rgba(80,160,255,0)']); circ(0, 0, Rg * 1.35); ctx.fill();
  circ(0, 0, Rg); fs(rg(-Rg * .3, -Rg * .4, 20, Rg * 1.2, ['#6fd0ff', '#2c7fc9', '#123c78']), 10);
  sv(); circ(0, 0, Rg); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2;
  for (let la = -60; la <= 60; la += 30) { const pts = []; for (let lo = -180; lo <= 180; lo += 6) { const q = ortho(lo, la, lon0, lat0, Rg); if (q[2] > 0) pts.push([q[0], q[1]]); else if (pts.length) { poly(pts, false); ctx.stroke(); pts.length = 0; } } if (pts.length) { poly(pts, false); ctx.stroke(); } }
  GLAND.forEach(pl => { const pp = pl.map(p => ortho(p[0], p[1], lon0, lat0, Rg)); if (pp.every(q => q[2] < 0)) return; poly(pp.map(q => q[2] < 0 ? [q[0] / Math.hypot(q[0], q[1]) * Rg, q[1] / Math.hypot(q[0], q[1]) * Rg] : [q[0], q[1]])); fs(opt.land || '#7cc46a', 5, '#1a3a26'); });
  if (opt.inside) opt.inside();
  rs();
  sv(); circ(0, 0, Rg); ctx.clip(); ctx.fillStyle = rg(Rg * .5, Rg * .4, Rg * .2, Rg * 1.3, ['rgba(0,0,0,0)', 'rgba(0,0,20,.55)']); ctx.fillRect(-Rg, -Rg, Rg * 2, Rg * 2); rs();
  circ(0, 0, Rg); ctx.lineWidth = 10; ctx.strokeStyle = OUT; ctx.stroke();
  if (opt.over) opt.over();
  rs();
}
function arcPath(A, B, lon0, lat0, Rg, lift = .14) { const pts = []; for (let j = 0; j <= 40; j++) { const u = j / 40; const q = ortho(lerp(A[0], B[0], u), lerp(A[1], B[1], u), lon0, lat0, Rg * (1 + Math.sin(u * Math.PI) * lift)); pts.push([q[0], q[1], q[2]]); } return pts; }
function dollarBadge(x, y, s, a = 1) { if (s <= 0) return; sv(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); circ(0, 0, 26); fs('#2f8a4a', 5, '#0f3a1e'); txt('$', 0, 3, 40, { fill: '#fff6c0', font: 'MontB' }); rs(); }
function starfield(gt, n = 140) { for (let i = 0; i < n; i++) { ctx.fillStyle = `rgba(255,255,255,${.3 + .7 * Math.abs(Math.sin(gt + i))})`; circ(R(i) * 1080, R(i * 3) * 1920, 1 + R(i * 5) * 2.5); ctx.fill(); } }

// ---------- A: the coin becomes a globe; the dollar spreads ----------
function A5(lt, gt) {
  const D = SH5[1];
  fillAll(rg(540, 900, 50, 1300, ['#1c2a5a', '#0b1030', '#03040c'])); starfield(gt);
  const m = eio(prog(lt, .15, 1.1));
  const G = [540, lerp(920, 980, m)], Rg = lerp(472, 400, m);
  const lon0 = lerp(-88, 60, eio(prog(lt, .9, D))), lat0 = lerp(30, 22, eio(prog(lt, .9, D)));
  const spread = t => prog(lt, 1.2 + t, 1.7 + t);
  globe(G, Rg, lon0, lat0, {
    inside: () => {
      // green dollar light spreading out of the USA along arcs
      HUBS.slice(1).forEach(h => { const f = eo(spread(h[3])); if (f <= 0) return; const pts = arcPath(HUBS[0], h, lon0, lat0, Rg); const vis = partial(pts, f).filter(q => q[2] > 0).map(q => [q[0], q[1]]); if (vis.length > 1) { glow('#7dffa0', 18); ctx.setLineDash([16, 10]); ctx.lineDashOffset = -gt * 40; strokePts(vis, 7, '#b8ffc8'); ctx.setLineDash([]); ctx.lineDashOffset = 0; noGlow(); } });
      HUBS.forEach(h => { const f = spread(h[3]); if (f <= 0) return; const q = ortho(h[0], h[1], lon0, lat0, Rg); if (q[2] < .05) return; sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(q[0], q[1], 2, 110 * f, ['rgba(120,255,160,.55)', 'rgba(120,255,160,0)']); circ(q[0], q[1], 110 * f); ctx.fill(); rs(); });
    },
    over: () => HUBS.forEach((h, i) => { const p = pop(lt, 1.35 + h[3], .35); if (p <= 0) return; const q = ortho(h[0], h[1], lon0, lat0, Rg); if (q[2] < .15) return; dollarBadge(q[0], q[1], p * (i ? .9 : 1.2)); txt(h[2], q[0], q[1] + 44 * p, 28, { fill: '#fff', lw: 6 }); }),
  });
  // the Flowing Hair dollar from Scene 4 melts into the globe
  if (m < 1) { sv(); ctx.globalAlpha = 1 - m; dollar94(540, 920, lerp(472, 400, m), 0, gt, .9 * (1 - m)); rs(); }
  banner('THE DOLLAR GOES GLOBAL', 540, 230, .5, lt, '#2f7a4a', 62);
  pill('MORE THAN NATIONAL MONEY', 540, 360, pop(lt, Q5.more, .4), 40, '#ffd54a', '#3a2410', 'MontB', 5);
  // growth ticker: America's economy grows
  const gp = pop(lt, Q5.economy - .2, .4);
  if (gp > 0) { sv(); ctx.translate(540, 1440); ctx.scale(gp, gp); rr(-230, -60, 460, 120, 22); fs('rgba(0,0,0,.55)', 4, '#7dffa0'); const bars = [.25, .38, .5, .7, .92]; bars.forEach((b, i) => { const h = 80 * b * eo(prog(lt, Q5.economy + i * .15, Q5.economy + .4 + i * .15)); rr(-200 + i * 46, 44 - h, 32, h, 4); fs('#5fd07a', 3, '#0f3a1e'); }); txt('U.S. ECONOMY', 95, -10, 40, { fill: '#b8ffc8' }); txt('▲ GROWING', 95, 30, 30, { fill: '#7dffa0', font: 'MontB' }); rs(); }
}

// ---------- B: 1944, newsreel style ----------
function B5(lt, gt) {
  const tY = Q5.y1944 - SH5[1];
  const fl = .92 + .08 * Math.sin(gt * 47) * Math.sin(gt * 13);
  const [sx, sy] = shk(lt, [tY + .1], 30, .55);
  sv(); cam(540 + sx, 960 + sy, lerp(1.04, 1.0, eo(clamp(lt / 1.6))));
  fillAll(rg(540, 900, 60, 1200, [`rgba(${226 * fl | 0},${205 * fl | 0},${160 * fl | 0},1)`, '#8a7450', '#2e2416']));
  // newsreel leader countdown, then the year
  const cd = clamp(tY - lt) > 0 ? Math.ceil((tY - lt) / Math.max(.2, tY / 3)) : 0;
  if (lt < tY) {
    sv(); ctx.translate(540, 900); circ(0, 0, 330); ctx.lineWidth = 10; ctx.strokeStyle = '#2a1e12'; ctx.stroke(); circ(0, 0, 270); ctx.stroke();
    strokePts([[-420, 0], [420, 0]], 6, '#2a1e12'); strokePts([[0, -420], [0, 420]], 6, '#2a1e12');
    const a = ((tY - lt) / Math.max(.2, tY / 3)) % 1 * TAU; P(); ctx.moveTo(0, 0); ctx.arc(0, 0, 330, -Math.PI / 2, -Math.PI / 2 + a); ctx.closePath(); ctx.fillStyle = 'rgba(40,28,16,.35)'; ctx.fill();
    txt(String(Math.max(1, cd)), 0, 10, 360, { fill: '#2a1e12' }); rs();
  } else {
    const sl = prog(lt, tY, tY + .2), s = lerp(3.2, 1, eo(sl)) * (1 + .015 * Math.sin(gt * 4));
    sv(); ctx.translate(540, 880); ctx.scale(s, s); ctx.globalAlpha = sl; txt('1944', 0, 0, 340, { fill: '#fff6dc', lw: 26, ls: 12, stroke: '#2a1e12', shadow: 'rgba(0,0,0,.55)' }); rs();
    const b = lt - tY - .18; if (b > 0 && b < .6) { sv(); ctx.globalAlpha = 1 - b / .6; ctx.lineWidth = 24 * (1 - b / .6); ctx.strokeStyle = '#fff6dc'; circ(540, 880, 200 + b * 1500); ctx.stroke(); rs(); }
    pill('44 ALLIED NATIONS · JULY 1944', 540, 1170, pop(lt, tY + .45, .4), 44, '#2a1e12', '#fff6dc', 'MontB', 5);
  }
  rs();
  // film frame: sprockets, scratches, dust
  ctx.fillStyle = '#120c06'; ctx.fillRect(0, 0, 90, H); ctx.fillRect(W - 90, 0, 90, H);
  for (let k = 0; k < 14; k++) { const y = ((k * 150 + gt * 900) % 2100) - 100; for (const x of [22, W - 68]) { rr(x, y, 46, 70, 10); fs('#d8c8a0', 0); } }
  for (let i = 0; i < 4; i++) { const x = 120 + R(Math.floor(gt * 24) + i * 7) * 840; ctx.fillStyle = 'rgba(40,30,20,.35)'; ctx.fillRect(x, 0, 2, H); }
  for (let i = 0; i < 14; i++) { const k = Math.floor(gt * 24) * 31 + i; circ(100 + R(k) * 880, R(k * 3) * 1920, 1 + R(k * 7) * 4); ctx.fillStyle = 'rgba(30,20,10,.5)'; ctx.fill(); }
  banner('WORLD WAR II IS STILL RAGING', 540, 230, .05, lt, '#5a3a1e', 56);
}

// ---------- C: Bretton Woods, delegates arrive at the Mount Washington Hotel ----------
function flagGeneric(x, y, w, t, cols, horiz = false) {
  const h = w * .66, n = 12, cw = w / n; const off = i => Math.sin(t * 5 - i * .55) * w * .05 * (i / n);
  sv(); P(); for (let i = 0; i <= n; i++) ctx.lineTo(x + i * cw, y + off(i)); for (let i = n; i >= 0; i--) ctx.lineTo(x + i * cw, y + h + off(i)); ctx.closePath(); ctx.fillStyle = cols[0]; ctx.fill(); ctx.clip();
  cols.forEach((c, k) => { if (!k) return; ctx.fillStyle = c; if (horiz) ctx.fillRect(x - 5, y - 10 + h * k / cols.length, w + 10, h / cols.length + 20); else ctx.fillRect(x + w * k / cols.length, y - 10, w / cols.length + 1, h + 30); });
  rs(); P(); for (let i = 0; i <= n; i++) ctx.lineTo(x + i * cw, y + off(i)); for (let i = n; i >= 0; i--) ctx.lineTo(x + i * cw, y + h + off(i)); ctx.closePath(); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
}
const FLAGS = [['#fff', '#c8332f'], ['#1f3b7a', '#fff', '#c8332f'], ['#c8332f', '#fff', '#2f8a4a'], ['#ffd54a', '#2f8a4a'], ['#2f8a4a', '#fff', '#ffa040'], ['#c8332f', '#ffd54a'], ['#1f3b7a', '#ffd54a']];
function C5(lt, gt) {
  const D = SH5[3] - SH5[2];
  sv(); cam(lerp(500, 580, eio(clamp(lt / D))), 980, lerp(1.12, 1.02, eo(clamp(lt / D))));
  fillAll(lg(0, 0, 0, 1100, ['#5f9fdc', '#a9d4f0', '#eaf3f0']));
  cloud(200 + lt * 18, 260, 1.2); cloud(860 - lt * 12, 380, .9);
  // the White Mountains
  poly([[-200, 820], [80, 470], [260, 600], [470, 380], [720, 610], [900, 440], [1280, 820]]); fs('#6f8fa8', 7); poly([[430, 430], [470, 380], [520, 425], [490, 440], [470, 425], [450, 445]]); fs('#fff', 4); poly([[860, 490], [900, 440], [940, 485], [915, 495], [900, 480], [880, 498]]); fs('#fff', 4);
  poly([[-200, 900], [150, 690], [400, 800], [640, 660], [900, 780], [1280, 700], [1280, 900]]); fs('#4f7a5a', 7);
  for (let i = 0; i < 18; i++) pine(-60 + i * 70 + R(i) * 30, 940 + R(i * 3) * 30, 110 + R(i * 5) * 60, i % 2 ? '#2f6b45' : '#3a7a50');
  // the Mount Washington Hotel: long white facade, red roofs, two towers
  rr(90, 760, 900, 330, 6); fs('#f4f1ea', 8);
  for (const tx of [300, 780]) { rr(tx - 60, 640, 120, 140, 4); fs('#f4f1ea', 8); P(); ctx.arc(tx, 640, 60, Math.PI, TAU); fs('#c8332f', 8); rr(tx - 4, 540, 8, 56, 2); fs('#ddd', 3); }
  poly([[70, 770], [1010, 770], [960, 700], [120, 700]]); fs('#c8332f', 8);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 12; c++) { rr(125 + c * 72, 800 + r * 88, 36, 52, 4); fs('#3a5a7a', 4); }
  rr(380, 1000, 320, 90, 6); fs('#e4ddd0', 6); P(); ctx.moveTo(360, 1000); ctx.lineTo(720, 1000); ctx.lineTo(690, 960); ctx.lineTo(390, 960); ctx.closePath(); fs('#c8332f', 6);
  // flags of the nations line the drive
  ctx.fillStyle = '#7a9a5a'; ctx.fillRect(-200, 1090, 1500, 900); strokePts([[-200, 1090], [1300, 1090]], 8, OUT);
  poly([[440, 1090], [640, 1090], [900, 1950], [180, 1950]]); fs('#d9cfb8', 7);
  for (let i = 0; i < 7; i++) { const x = 60 + i * 160; rr(x - 4, 930, 8, 200, 2); fs('#ccc', 3); if (i === 3) flagUS(x + 4, 935, 110, gt + i, 13); else flagGeneric(x + 4, 935, 110, gt + i, FLAGS[i], i % 2 === 0); }
  // delegates walking in with briefcases
  const dl = [[-140, 1.0, '#2a2a3a', SK[0], 0], [60, 1.05, '#3a3a4a', SK[2], .7], [860, .95, '#4a3a2a', SK[1], 1.4], [1100, 1.0, '#2a3a4a', SK[3], 2.1]];
  dl.forEach(([x0, s, col, sk, ph], i) => { const dir = x0 < 540 ? 1 : -1; const x = x0 + dir * lt * 150, p = gt * 7 + ph; person({ x, y: 1640 + i % 2 * 40, s: 1.25 * s, dir, coat: col, shirt: '#f4f1ea', pants: col, skin: sk, hair: '#3a2a1a', leg: Math.sin(p) * .8, bob: Math.abs(Math.sin(p)) * 6, armB: -Math.sin(p) * .4, armF: .15,
    holdFn: L => { rr(-34, L, 68, 52, 6); fs('#5a3a1e', 5); rr(-12, L - 10, 24, 14, 4); fs(null, 4); }, blink: (gt % 3 + i) % 3 < .12 }); });
  rs();
  banner('BRETTON WOODS · NEW HAMPSHIRE', 540, 230, .1, lt, '#1f3b7a', 58);
  pill('MOUNT WASHINGTON HOTEL', 540, 350, pop(lt, .45, .4), 36);
}

// ---------- D: around the big table, a historic agreement ----------
const SEATS = [['U.S.A.', '#2a2a3a', SK[0]], ['U.K.', '#3a3a4a', SK[0]], ['FRANCE', '#2a3a4a', SK[1]], ['CHINA', '#2a2a2a', SK[1]], ['INDIA', '#3a3020', SK[2]], ['BRAZIL', '#2a3a2a', SK[2]], ['U.S.S.R.', '#3a2a2a', SK[0]], ['MEXICO', '#2a2a3a', SK[2]]];
function D5(lt, gt) {
  const o = SH5[3], tA = Q5.agreement - o, D = SH5[4] - o;
  sv(); cam(540, lerp(1000, 960, eio(clamp(lt / D))), lerp(1.08, 1.0, eio(clamp(lt / D))));
  fillAll(lg(0, 0, 0, 1500, ['#7a5a3a', '#a07a50', '#5a3a22']));
  for (let i = 0; i < 8; i++) { rr(i * 150 - 20, 160, 110, 520, 6); fs('#c9a46a', 5); }
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(540, 500, 20, 900, ['rgba(255,230,170,.3)', 'rgba(255,230,170,0)']); circ(540, 500, 900); ctx.fill(); rs();
  for (let i = 0; i < 5; i++) { const x = 140 + i * 200; rr(x - 3, 300, 6, 300, 2); fs('#ccc', 3); if (i === 2) flagUS(x + 3, 305, 100, gt + i, 13); else flagGeneric(x + 3, 305, 100, gt + i, FLAGS[(i + 1) % 7], i % 2 === 0); }
  // back row of delegates, the round table, front row seen from behind
  const back = [0, 1, 2, 3, 4], front = [5, 6, 7];
  const ex = Math.sin(lt * 5);
  back.forEach((k, i) => { const x = 160 + i * 190, talk = (Math.floor(lt * 1.6) % 5) === i; person({ x, y: 1150, s: .95, dir: i < 2 ? 1 : -1, coat: SEATS[k][1], shirt: '#f4f1ea', pants: '#222', skin: SEATS[k][2], hair: i % 2 ? '#2a1a12' : '#8a8a8a', armF: talk ? 1.3 + ex * .3 : .8, armB: .3, mouth: talk ? Math.abs(Math.sin(lt * 10)) * .6 : 0, brow: talk ? 3 : 0, blink: ((gt + i) % 3.2) < .12 }); });
  ell(540, 1180, 520, 190); fs('#5a3a22', 9); ell(540, 1165, 500, 175); fs('#2f5a3a', 6);
  back.forEach((k, i) => { const x = 160 + i * 190; sv(); ctx.translate(x * .9 + 54, 1070 + Math.abs(i - 2) * 18); rr(-58, -20, 116, 40, 6); fs('#f6ecd4', 4); txt(SEATS[k][0], 0, 2, 28, { fill: '#2a1a12' }); rs(); });
  for (let i = 0; i < 6; i++) { sv(); ctx.translate(300 + i * 95, 1180 + Math.sin(i) * 30); ctx.rotate((R(i) - .5) * .5); rr(-40, -26, 80, 52, 3); fs('#fff', 3); rs(); }
  // the agreement in the middle: pens sign, then the seal
  const doc = eo(prog(lt, .2, .7));
  sv(); ctx.translate(540, 1170); ctx.scale(doc, doc); rr(-150, -70, 300, 140, 6); fs('#f6ecd4', 6); txt('ARTICLES OF AGREEMENT', 0, -36, 26, { fill: '#2a1a12' }); for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(60,40,20,.3)'; ctx.fillRect(-110, -10 + i * 20, 220 - i * 40, 6); }
  const sg = prog(lt, .6, tA); P(); for (let i = 0; i <= 30 * sg; i++) ctx.lineTo(-100 + i * 4, 50 + Math.sin(i * 1.3) * 8); ctx.lineWidth = 3; ctx.strokeStyle = '#1f3b7a'; ctx.stroke(); rs();
  front.forEach((k, i) => { const x = 250 + i * 290; person({ x, y: 1700, s: 1.35, dir: i === 1 ? 1 : (i ? -1 : 1), coat: SEATS[k][1], shirt: '#f4f1ea', pants: '#222', skin: SEATS[k][2], hair: '#3a2a1a', armF: lt > tA ? 2.5 : .9 + .2 * Math.sin(lt * 3 + i), armB: .3, mouth: lt > tA ? .6 : 0, brow: lt > tA ? 4 : 0, blink: ((gt + i * 1.3) % 2.9) < .12 }); });
  rs();
  const sp = prog(lt, tA + .05, tA + .3);
  if (sp > 0) { const s = lerp(3, 1, eo(sp)); sv(); ctx.translate(540, 760); ctx.scale(s, s); ctx.rotate(-.12); ctx.globalAlpha = sp; P(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rr_ = i % 2 ? 150 : 170; ctx.lineTo(Math.cos(a) * rr_, Math.sin(a) * rr_); } ctx.closePath(); fs('#c9952e', 8); circ(0, 0, 118); fs('#ffd54a', 5, '#8a5a12'); txt('HISTORIC', 0, -26, 50, { fill: '#5a3a12' }); txt('AGREEMENT', 0, 26, 50, { fill: '#5a3a12' }); rs(); }
  banner('THE BRETTON WOODS CONFERENCE', 540, 230, .05, lt, '#1f3b7a', 58);
}

// ---------- E: the dollar at the centre of the system ----------
const CURR = [['£', 'POUND'], ['Fr', 'FRANC'], ['¥', 'YUAN'], ['Rs', 'RUPEE'], ['ƒ', 'GUILDER'], ['Cr$', 'CRUZEIRO'], ['kr', 'KRONE'], ['Rbl', 'RUBLE']];
function E5(lt, gt) {
  const o = SH5[4], tC = Q5.center - o, tI = Q5.international - o;
  fillAll(rg(540, 860, 40, 1300, ['#1f4a3a', '#0c2219', '#030a07'])); starfield(gt, 80);
  sv(); ctx.globalCompositeOperation = 'lighter'; rays(540, 820, 20, 1600, gt * .12, 'rgba(255,215,110,.1)', 1); rs();
  const C = [540, 820];
  // gold behind the dollar: $35 an ounce
  const gp = pop(lt, tI - .2, .45);
  if (gp > 0) { sv(); ctx.translate(540, 1270); ctx.scale(gp, gp); for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++) { const x = (c - (3 - r) / 2) * 130, y = -r * 52; poly([[x - 60, y + 20], [x + 60, y + 20], [x + 44, y - 26], [x - 44, y - 26]]); fs(lg(x - 60, y - 26, x + 60, y + 20, ['#fff0a0', '#e0a830', '#a8741a']), 5, '#5a3a0a'); } rs(); pill('$35 = 1 OUNCE OF GOLD', 540, 1390, gp, 40, '#ffd54a', '#3a2410', 'MontB', 5); }
  // world currencies in orbit, then pegged to the dollar
  const ring = eo(prog(lt, .1, .9)), peg = eo(prog(lt, tC - .1, tC + .5));
  CURR.forEach(([sym, nm], i) => {
    const a = i / CURR.length * TAU + gt * .35 - Math.PI / 2, rr_ = lerp(700, 360, ring) * lerp(1, .95, peg);
    const x = C[0] + Math.cos(a) * rr_, y = C[1] + Math.sin(a) * rr_ * .9;
    if (peg > 0) { sv(); ctx.globalAlpha = peg; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -gt * 50; strokePts([[x, y], [C[0] + (x - C[0]) * .45, C[1] + (y - C[1]) * .45]], 6, '#ffe9a0'); ctx.setLineDash([]); rs(); }
    sv(); ctx.translate(x, y); const s = .9 + .06 * Math.sin(gt * 3 + i); ctx.scale(s, s);
    circ(0, 0, 70); fs(lg(-70, -70, 70, 70, ['#eef3f8', '#aab6c4']), 7); circ(0, 0, 58); ctx.lineWidth = 4; ctx.strokeStyle = '#7a8898'; ctx.stroke();
    txt(sym, 0, 4, sym.length > 2 ? 44 : sym.length > 1 ? 54 : 74, { fill: '#2a3440', font: 'MontB, "DejaVu Sans"' }); txt(nm, 0, 98, 30, { fill: '#fff', lw: 6 }); rs();
  });
  // the giant dollar sign at the centre
  const dp = eob(prog(lt, .05, .55)), pulse = 1 + .04 * Math.sin(gt * 4) + .1 * Math.exp(-Math.max(0, lt - tC) * 5) * (lt > tC ? 1 : 0);
  if (dp > 0) bigDollar(C[0], C[1], 520 * dp * pulse, { glow: 1, shine: (gt * .5) % 1.6 });
  banner('THE CENTER OF THE SYSTEM', 540, 230, tC - .3, lt, '#2f7a4a', 62);
}

// ---------- F: the dollar sweeps across the globe ----------
function F5(lt, gt) {
  const o = SH5[5], D = END5 - o, tD = Q5.depend - o;
  fillAll(rg(540, 900, 50, 1300, ['#1c2a5a', '#0b1030', '#03040c'])); starfield(gt);
  const lon0 = lerp(-60, 10, eio(clamp(lt / D))), lat0 = 20, G = [540, 1050], Rg = 400;
  const wave = eio(prog(lt, .3, D - .2));
  globe(G, Rg, lon0, lat0, {
    land: '#7cc46a',
    inside: () => {
      // a green-gold tide spreading out from America over every continent
      const us = ortho(-95, 38, lon0, lat0, Rg); const rr_ = wave * Rg * 2.6;
      sv(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = rg(us[0], us[1], rr_ * .5, rr_ + 1, ['rgba(255,215,90,.55)', 'rgba(255,215,90,.25)', 'rgba(255,215,90,0)']); circ(us[0], us[1], rr_ + 1); ctx.fill(); rs();
      HUBS.forEach((h, i) => { const q = ortho(h[0], h[1], lon0, lat0, Rg); if (q[2] < .1) return; const dd = Math.hypot(q[0] - us[0], q[1] - us[1]); if (dd > rr_ * .8) return; dollarBadge(q[0], q[1], .75); });
    },
  });
  // the giant $ rises behind the globe and expands until it embraces it
  const up = eo(prog(lt, 0, 1.2)), grow = eio(prog(lt, tD - .4, D - .05));
  const size = lerp(380, 980, grow), y = lerp(1250, 720, up) + lerp(0, 260, grow);
  sv(); ctx.globalAlpha = lerp(1, .86, grow);
  bigDollar(540, y, size, { glow: 1, shine: (gt * .5) % 1.6 }); rs();
  sv(); ctx.globalCompositeOperation = 'lighter'; rays(540, 1050, 22, 1700, gt * .15, `rgba(255,215,110,${.08 + .12 * grow})`, 1); rs();
  pill('ONE CURRENCY FOR THE WORLD', 540, 360, pop(lt, tD + .1, .4), 42, '#ffd54a', '#3a2410', 'MontB', 5);
}

const SC5 = [A5, B5, C5, D5, E5, F5];
function cues5() {
  const c = []; const A = (t, type, vol = 1) => c.push({ t: +t.toFixed(3), type, vol });
  A(.1, 'transform', .8); A(.6, 'shimmer', .7); HUBS.forEach(h => A(1.35 + h[3], 'pop', h[3] ? .45 : .7)); A(Q5.economy, 'coins', .5); A(Q5.more, 'pop', .6);
  const s1 = SH5[1], tY = Q5.y1944; A(s1, 'drone_hit', .6); for (let k = 0; k < 3; k++) A(s1 + k * Math.max(.2, (tY - s1) / 3), 'flip', .5); A(s1, 'rattle', .5); A(tY - .8, 'riser_short', .9); A(tY + .05, 'impact', 1.3); A(tY + .1, 'stamp', .7); A(tY + .5, 'pop', .5);
  A(SH5[2] - .1, 'whoosh', .8); A(SH5[2], 'birds', .5); A(SH5[2] + .1, 'steps', .6); A(SH5[2] + .4, 'pop', .4);
  A(SH5[3] - .1, 'whoosh', .7); A(SH5[3], 'crowd', .7); A(SH5[3] + .3, 'paper', .7); A(SH5[3] + .7, 'quill', .7); A(Q5.agreement, 'stamp', 1.2); A(Q5.agreement + .1, 'shimmer', .7);
  A(SH5[4] - .1, 'whoosh', .8); A(SH5[4] + .1, 'impact_soft', .9); A(SH5[4] + .3, 'shimmer', .8); A(Q5.center, 'impact', 1.1); A(Q5.center + .1, 'coins', .7); A(Q5.international, 'coin_ding', .8);
  A(SH5[5] - .1, 'whoosh', .8); A(SH5[5] + .2, 'riser', .9); A(Q5.depend, 'shimmer', 1); A(END5 - .4, 'impact', 1);
  return c.sort((a, b) => a.t - b.t);
}
window.FREEZE5 = () => F5(END5 - SH5[5] - .01, S5o + END5 - .01);
