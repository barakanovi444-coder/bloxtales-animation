// ===== PART 2 — "Who Invented Santa's Red Suit?" (4 scenes) =====
// 5 The Poem (opens on the hook) · 6 The Cartoonist · 7 The Red Suit · 8 The Twist (finale)
const B1 = SCN[0], B2 = SCN[1], B3 = SCN[2], B4 = SCN[3];
const Q = {
  look: wq(0, 0, 'look'), y1823: wq(0, 1, '1823'), poem: wq(0, 1, 'poem'), visit: wq(0, 1, 'Visit'), changed: wq(0, 1, 'changed'),
  flying: wq(0, 2, 'flying'), sleigh: wq(0, 2, 'sleigh'), eight: wq(0, 2, 'eight'), reindeer: wq(0, 2, 'reindeer'), chimney: wq(0, 2, 'chimney'),
  forty: wq(1, 0, 'Forty'), nast: wq(1, 0, 'Nast'), drawing: wq(1, 0, 'drawing'), beard: wq(1, 1, 'beard'), belly: wq(1, 1, 'belly'), workshop: wq(1, 1, 'workshop'), pole: wq(1, 1, 'Pole'),
  list: wq(1, 2, 'list'), naughty: wq(1, 2, 'naughty'), nice: wq(1, 2, 'nice'),
  coca: wq(2, 0, 'Coca'), invented: wq(2, 0, 'invented'), suit: wq(2, 0, 'suit'), wait: wq(2, 1, 'wait'), red: wq(2, 1, 'red'), before: wq(2, 1, 'before'),
  y1931: wq(2, 2, '1931'), ads: wq(2, 2, 'ads'), cheerful: wq(2, 2, 'cheerful'), famous: wq(2, 2, 'famous'), world: wq(2, 2, 'world'),
  twist: wq(3, 0, 'twist'), turkey: wq(3, 1, 'Turkey'), dutch: wq(3, 1, 'Dutch'), york: wq(3, 1, 'York'), artists: wq(3, 1, 'artists'),
  christmas: wq(3, 2, 'Christmas'), whole: wq(3, 2, 'whole'), world2: wq(3, 2, 'world'),
};

// ---------- globe (orthographic) ----------
function globe(cx, cy, r, rot, t, o = {}) {
  sv(); ctx.fillStyle = rg(cx, cy, r * .9, r * 1.35, ['rgba(120,180,255,.35)', 'rgba(120,180,255,0)']); circ(cx, cy, r * 1.35); ctx.fill(); rs();
  circ(cx, cy, r); fs(rg(cx - r * .3, cy - r * .3, r * .1, r * 1.1, ['#3a8ccc', '#1b5a94', '#0f3a66']), 8);
  sv(); circ(cx, cy, r); ctx.clip();
  const tilt = .35, pr = (lon, lat) => { const l = (lon + rot) * Math.PI / 180, p = lat * Math.PI / 180; const x = Math.cos(p) * Math.sin(l), y0 = Math.sin(p), z0 = Math.cos(p) * Math.cos(l); const y = y0 * Math.cos(tilt) - z0 * Math.sin(tilt), z = y0 * Math.sin(tilt) + z0 * Math.cos(tilt); return [cx + x * r, cy - y * r, z]; };
  for (const poly0 of LAND.concat(XL, typeof XLAND2 !== 'undefined' ? XLAND2 : [])) { const pts = poly0.map(([lo, la]) => pr(lo, la)); if (pts.filter(p => p[2] > 0).length < pts.length * .6) continue; P(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); fs(o.land || '#e9d9a6', 5); }
  if (o.pins) o.pins.forEach(([lo, la, a, fn]) => { const [x, y, z] = pr(lo, la); if (z > .15 && a > 0) fn(x, y, a); });
  ctx.fillStyle = rg(cx + r * .4, cy + r * .4, r * .2, r * 1.2, ['rgba(0,0,0,0)', 'rgba(0,10,30,.45)']); ctx.fillRect(cx - r, cy - r, r * 2, r * 2); rs();
  sv(); ctx.globalAlpha = .35; ell(cx - r * .35, cy - r * .45, r * .3, r * .14, -.6); ctx.fillStyle = '#fff'; ctx.fill(); rs();
  circ(cx, cy, r); fs(null, 8);
}
const XLAND2 = [  // continents the maps above never show (Americas south, Africa south, Asia, Australia) — for the finale globe
  [[-81, -6], [-35, -6], [-35, -9], [-39, -15], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -41], [-66, -47], [-69, -52], [-75, -50], [-73, -40], [-71, -30], [-70, -18], [-76, -14]],
  [[9.4, -6], [40, -6], [39, -15], [35, -24], [32, -29], [27, -34], [20, -35], [18, -32], [15, -27], [12, -18], [13, -12]],
  [[45, 41], [50, 45], [60, 55], [60, 68], [80, 73], [100, 77], [130, 72], [160, 70], [179, 66], [170, 60], [160, 58], [142, 52], [135, 43], [128, 38], [122, 31], [121, 25], [110, 20], [108, 12], [104, 9], [100, 13], [98, 17], [92, 22], [88, 22], [80, 15], [77, 8], [72, 20], [67, 25], [58, 25], [52, 28], [48, 30]],
  [[30, 66], [45, 68], [60, 68], [60, 55], [50, 45], [40, 45], [36, 41.5], [30, 46], [30, 55], [25, 60.2]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -25], [151, -34], [146, -39], [140, -38], [135, -35], [129, -32], [115, -34]],
];
function redSuit(cx, cy, s) {   // the empty red suit on its hanger (Part 1's last image)
  sv(); ctx.translate(cx, cy); ctx.scale(s, s);
  P(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(26, -96, 0, -110); ctx.lineWidth = 10; ctx.strokeStyle = '#c0c4cc'; ctx.stroke(); P(); ctx.moveTo(-200, 30); ctx.lineTo(0, -60); ctx.lineTo(200, 30); ctx.lineWidth = 14; ctx.strokeStyle = '#8a5a34'; ctx.stroke();
  P(); ctx.moveTo(-190, 30); ctx.quadraticCurveTo(0, -40, 190, 30); ctx.lineTo(240, 500); ctx.quadraticCurveTo(0, 540, -240, 500); ctx.closePath(); fs('#d0312d', 8);
  rr(-250, 440, 500, 70, 30); fs('#fbf7f0', 7); rr(-18, 0, 36, 460, 14); fs('#fbf7f0', 5); rr(-245, 300, 490, 56, 8); fs('#241a1a', 6); rr(-40, 290, 80, 76, 10); fs('#ffd54a', 6);
  for (const sx of [-1, 1]) { sv(); ctx.scale(sx, 1); P(); ctx.moveTo(180, 30); ctx.quadraticCurveTo(290, 100, 300, 380); ctx.lineTo(230, 390); ctx.quadraticCurveTo(220, 180, 170, 120); ctx.closePath(); fs('#d0312d', 7); rr(220, 360, 90, 44, 18); fs('#fbf7f0', 6); rs(); }
  rs();
}
function reindeer(x, y, s, t, ph) { sv(); ctx.translate(x, y); ctx.scale(s, s); const g = Math.sin(t * 9 + ph);
  for (const [lx, a] of [[-40, g], [-20, -g], [40, -g], [60, g]]) { sv(); ctx.translate(lx, 10); ctx.rotate(a * .5); rr(-6, 0, 12, 60, 6); fs('#7a4a2a', 4); rs(); }
  ell(10, 0, 70, 30); fs('#8a5a34', 6); P(); ctx.moveTo(60, -10); ctx.lineTo(90, -60); ctx.lineTo(120, -50); ctx.lineTo(96, -20); ctx.closePath(); fs('#8a5a34', 5);
  P(); ctx.moveTo(92, -60); ctx.lineTo(80, -100); ctx.moveTo(84, -84); ctx.lineTo(66, -94); ctx.moveTo(100, -58); ctx.lineTo(112, -98); ctx.moveTo(108, -82); ctx.lineTo(126, -92); ctx.lineWidth = 6; ctx.strokeStyle = '#3a2414'; ctx.stroke();
  circ(122, -48, 6); ctx.fillStyle = OUT; ctx.fill(); rs(); }
function sleighTeam(x, y, s, t, nshow = 8) {   // a sleigh and eight reindeer, flying to the right
  sv(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 8; i++) { const col = i % 2, row = Math.floor(i / 2); if (i >= nshow) continue; const rx = 200 + row * 150, ry = (col ? 40 : -30) + Math.sin(t * 4 + row) * 8; if (i % 2 === 0) { P(); ctx.moveTo(120, 0); ctx.lineTo(rx, ry); ctx.lineWidth = 3; ctx.strokeStyle = '#c8a060'; ctx.stroke(); } reindeer(rx, ry, .7, t, i); }
  P(); ctx.moveTo(-140, -60); ctx.lineTo(80, -60); ctx.quadraticCurveTo(130, -60, 120, 10); ctx.lineTo(-120, 10); ctx.quadraticCurveTo(-170, -10, -140, -60); fs('#c8332f', 7);
  P(); ctx.moveTo(-160, 40); ctx.lineTo(130, 40); ctx.quadraticCurveTo(170, 40, 160, 0); ctx.lineWidth = 9; ctx.strokeStyle = '#ffd54a'; ctx.stroke();
  present(-80, -56, 60, 50, '#2f7a3e'); santa(10, -20, .3, { style: 'elf', t });
  rs();
}
function vintageCard(x, y, w, rot, year, t, k) {   // an old Christmas card showing a red-suited Santa
  sv(); ctx.translate(x, y); ctx.rotate(rot);
  rr(-w / 2, -w * .7, w, w * 1.4, 10); fs('#f1e3c2', 8); rr(-w / 2 + 18, -w * .7 + 18, w - 36, w * 1.4 - 110, 6); fs(['#2f5a3a', '#3a3a6a', '#5a2a2a'][k], 5);
  sv(); P(); ctx.rect(-w / 2 + 18, -w * .7 + 18, w - 36, w * 1.4 - 110); ctx.clip(); snow(t + k, 12, .6, k * 7); santa(0, w * .45, w / 560, { t, wave: .6 }); rs();
  txt(year, 0, w * .7 - 48, w * .2, { fill: '#7a3a1a', ls: 3 }); rs();
}
function sodaBottle(x, y, s, rot = 0) {   // a generic soda bottle (no brand)
  sv(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  P(); ctx.moveTo(-18, -260); ctx.lineTo(18, -260); ctx.lineTo(22, -170); ctx.quadraticCurveTo(60, -120, 52, -40); ctx.quadraticCurveTo(44, 0, 56, 60); ctx.quadraticCurveTo(60, 110, 0, 114); ctx.quadraticCurveTo(-60, 110, -56, 60); ctx.quadraticCurveTo(-44, 0, -52, -40); ctx.quadraticCurveTo(-60, -120, -22, -170); ctx.closePath(); fs('#5a2e1a', 7);
  rr(-24, -282, 48, 26, 6); fs('#c8332f', 5); rr(-56, -20, 112, 60, 6); fs('#c8332f', 5); txt('SODA', 0, 12, 40, { fill: '#fff6e0' });
  sv(); ctx.globalAlpha = .35; rr(-34, -130, 14, 220, 7); ctx.fillStyle = '#fff'; ctx.fill(); rs(); rs();
}

// ================= Scene 5 — The Poem (opens on the hook) =================
const s5b = LS(0, 1) - .2, s5c = LS(0, 2) - .2, s5d = Q.chimney - .45;
seg(B1.t0, s5b, (lt, t) => {      // HOOK: the empty red suit and three Santas — which one is the real look?
  fillAll('#07070d');
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(540, 0, 540, 1400, ['rgba(255,240,200,.28)', 'rgba(255,240,200,.05)']); P(); ctx.moveTo(420, 0); ctx.lineTo(660, 0); ctx.lineTo(920, 1400); ctx.lineTo(160, 1400); ctx.closePath(); ctx.fill(); rs();
  const z = 1 + lt * .05; redSuit(540, 520, .8 * z);
  pill('PART 2', 540, 230, pop(t, B1.t0 + .15, .4), 64, '#c8332f', '#fff6e0', 'MontB', 7);
  const k = pop(t, Q.look - .3, .45); if (k > 0) { [[200, 1350, 0], [540, 1390, 1], [880, 1350, 2]].forEach(([x, y, i]) => { sv(); ctx.translate(x, y); ctx.scale(k, k); ctx.filter = 'brightness(0) invert(.9)'; ctx.globalAlpha = .9; i === 1 ? santa(0, 0, .75, { t }) : i === 0 ? bishop(0, 0, .65, { staff: false }) : santa(0, 0, .65, { style: 'nast' }); ctx.filter = 'none'; rs(); txt('?', x, y - 470 + Math.sin(t * 3 + i) * 10, 120 * k, { font: 'MontB', fill: '#ffd54a', lw: 10 }); }); }
}, 'none', 'S5 hook');
seg(s5b, s5c, (lt, t) => {          // 1823: a quill writes "A Visit from St. Nicholas"
  fillAll(rg(540, 900, 100, 1300, ['#5a3a22', '#2a180c']));
  sv(); ctx.translate(540, 980); ctx.rotate(-.03); rr(-420, -560, 840, 1100, 14); fs('#f4e6c4', 9);
  for (let i = 0; i < 12; i++) { sv(); ctx.globalAlpha = .18; P(); ctx.moveTo(-360, -260 + i * 62); ctx.lineTo(360, -260 + i * 62); ctx.lineWidth = 3; ctx.strokeStyle = '#7a5a3a'; ctx.stroke(); rs(); }
  const w = prog(t, Q.poem - .1, Q.changed - .2), T1 = 'A VISIT FROM', T2 = 'ST. NICHOLAS';
  const n1 = Math.floor(clamp(w * 2) * T1.length), n2 = Math.floor(clamp(w * 2 - 1) * T2.length);
  txt(T1.slice(0, n1), 0, -380, 90, { fill: '#3a2414', ls: 4 }); txt(T2.slice(0, n2), 0, -270, 110, { fill: '#8a1a1a', ls: 4 });
  for (let i = 0; i < 6; i++) { const f = clamp((w - .5) * 2 - i * .12); if (f > 0) { sv(); ctx.globalAlpha = .55; rr(-340, -150 + i * 62, 680 * f * (.6 + R(i) * .4), 10, 5); ctx.fillStyle = '#3a2414'; ctx.fill(); rs(); } }
  const qx = n2 > 0 ? -240 + n2 * 44 : -260 + n1 * 36, qy = n2 > 0 ? -280 : -390; rs();
  if (w > 0 && w < 1) { sv(); ctx.translate(540 + qx, 980 + qy + Math.sin(t * 30) * 6); ctx.rotate(-.6); P(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -200, 140, -330); ctx.quadraticCurveTo(30, -160, 0, 0); fs('#fbf7f0', 5); rs(); }
  bigYear('1823', 540, 520 + 980 - 480, t - Q.y1823 + .1);
  const s = pop(t, Q.changed - .05, .45); if (s > 0) { sv(); ctx.translate(540, 1270); ctx.rotate(-.08); ctx.scale(s, s); rr(-360, -70, 720, 140, 16); fs('#c8332f', 9); txt('CHANGED EVERYTHING', 0, 6, 84, { fill: '#fff' }); rs(); }
}, 'zoom', 'S5 poem');
seg(s5c, s5d, (lt, t) => {          // a flying sleigh and eight reindeer cross the moon
  nightSky(t, '#0a1230', '#25407a', [560, 780]); roofs(1560, t); snow(t, 50, .6);
  const x = lerp(-1100, 1100, prog(t, s5c, s5d + .2)), y = 760 - Math.sin(prog(t, s5c, s5d + .2) * Math.PI) * 140;
  sleighTeam(x, y, 1.35, t, 8);
  for (let k = 0; k < 12; k++) sparkle(x - 160 - k * 50, y + 20 + Math.sin(k + t * 5) * 10, 12 - k * .8, 1 - k / 12, '#ffd54a');
  pill('FLYING SLEIGH', 540, 300, pop(t, Q.sleigh - .1, .4), 60, '#c8332f', '#fff6e0', 'MontB', 7);
  const e = pop(t, Q.eight - .1, .45); if (e > 0) { sv(); ctx.translate(540, 1200); ctx.scale(e, e); circ(0, 0, 110); fs('#ffd54a', 9); txt('8', 0, 8, 160, { fill: OUT }); rs(); txt('REINDEER', 540, 1360, 80 * e, { fill: '#fff6e0', lw: 10 }); }
}, 'whip', 'S5 sleigh');
seg(s5d, B1.t1, (lt, t) => {        // ...and down the chimney
  nightSky(t, '#0a1230', '#25407a', [860, 300]); snow(t, 40, .6);
  rr(0, 1200, W, 800, 0); fs('#3a2a3a', 0); P(); ctx.moveTo(-40, 1300); ctx.lineTo(540, 1000); ctx.lineTo(1120, 1300); ctx.lineTo(1120, H); ctx.lineTo(-40, H); ctx.closePath(); fs('#3a2a3a', 8);
  P(); ctx.moveTo(-40, 1300); ctx.lineTo(540, 1000); ctx.lineTo(1120, 1300); ctx.lineTo(1120, 1340); ctx.lineTo(540, 1050); ctx.lineTo(-40, 1340); ctx.closePath(); fs('#f4f6ff', 6);
  const dn = ei(prog(t, s5d + .5, B1.t1 - .6));
  sv(); P(); ctx.rect(0, 0, W, 760); ctx.clip(); santa(560, 760 + dn * 560 - 60, 1.0, { style: 'elf', t, wave: 2.4, mouth: .6 }); rs();
  rr(400, 760, 300, 420, 6); fs('#9a3a2e', 8); for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) { sv(); ctx.globalAlpha = .3; rr(410 + c * 72 + (r % 2) * 30, 790 + r * 56, 60, 44, 3); ctx.strokeStyle = '#4a1a12'; ctx.lineWidth = 3; ctx.stroke(); rs(); }
  rr(380, 730, 340, 60, 8); fs('#7a2a20', 8); ell(550, 742, 150, 20); fs('#f4f6ff', 5);
  if (dn > .6) for (let k = 0; k < 8; k++) { const f = prog(t, B1.t1 - 1.2 + k * .05, B1.t1 - .2); sv(); ctx.globalAlpha = (1 - f) * .7; circ(550 + Math.cos(k) * 120 * f, 720 - f * 200 - k * 10, 30 + f * 50); ctx.fillStyle = '#555'; ctx.fill(); rs(); }
  pill('DOWN THE CHIMNEY!', 540, 300, pop(t, Q.chimney - .05, .4), 60, '#2f7a3e', '#fff6e0', 'MontB', 7);
}, 'whip', 'S5 chimney');
cue(B1.t0 + .15, 'pop', .7); cue(B1.t0, 'drone_hit', .6); cue(Q.look - .3, 'impact_soft', .9); for (let k = 0; k < 3; k++) cue(Q.look - .2 + k * .12, 'pop', .4);
cue(s5b - .1, 'whoosh', .8); cue(Q.poem - .1, 'quill', 1); cue(Q.poem + 1, 'quill', .8); cue(Q.y1823 - .1, 'impact', 1.1); cue(Q.changed - .05, 'stamp', 1.1);
cue(s5c - .1, 'whoosh', .9); cue(s5c + .2, 'shimmer', 1); cue(Q.eight - .1, 'coin_ding', .8); cue(s5d - .1, 'whoosh', .8); cue(s5d + .5, 'swish', .8); cue(B1.t1 - 1.1, 'impact_soft', .6);

// ================= Scene 6 — The Cartoonist =================
const s6b = LS(1, 1) - .2, s6c = Q.workshop - .2, s6d = LS(1, 2) - .2;
seg(B2.t0, s6b, (lt, t) => {        // an 1860s drawing desk: the pen draws Santa line by line
  fillAll(rg(300, 400, 50, 1400, ['#6a4a2a', '#2a1a0e'])); rr(0, 1300, W, 620, 0); fs('#5b3b22', 0);
  sv(); ctx.translate(540, 900); ctx.rotate(.02); rr(-400, -560, 800, 1060, 10); fs('#f4ecd8', 9); rs();
  txt('HARPER\'S WEEKLY', 540, 420, 64, { fill: '#2a1a0e', ls: 6 }); sv(); ctx.globalAlpha = .6; rr(170, 460, 740, 6, 3); ctx.fillStyle = '#2a1a0e'; ctx.fill(); rs();
  const rv = prog(t, B2.t0 + .5, s6b - .3);
  sv(); P(); ctx.rect(0, 480, W, 900 * rv); ctx.clip(); ctx.filter = 'grayscale(1) contrast(1.4)'; santa(540, 1340, 1.6, { style: 'nast', t, mouth: .2 }); ctx.filter = 'none'; rs();
  if (rv > 0 && rv < 1) { const py = 480 + 900 * rv, px = 540 + Math.sin(t * 22) * 260; sv(); ctx.translate(px, py); ctx.rotate(-.5); rr(-10, -300, 20, 300, 6); fs('#2a1a0e', 5); P(); ctx.moveTo(-10, 0); ctx.lineTo(0, 30); ctx.lineTo(10, 0); fs('#c0c4cc', 4); rs(); }
  pill('THOMAS NAST · 1860s', 540, 260, pop(t, Q.nast - .1, .45), 58, '#c8332f', '#fff6e0', 'MontB', 7);
  const f = pop(t, Q.forty - .1, .4); if (f > 0) pill('+40 YEARS', 860, 1420, f, 50, '#1d3f6b', '#fff', 'MontB', 5);
}, 'zoom', 'S6 desk');
seg(s6b, s6c, (lt, t) => {          // the beard and the belly
  fillAll(rg(540, 900, 100, 1300, ['#f4ecd8', '#cdbb94']));
  santa(540, 1450, 2.2, { style: 'nast', t, mouth: .2 + .2 * Math.sin(t * 6), blink: (t % 3) < .12 });
  const a = pop(t, Q.beard - .1, .45), b = pop(t, Q.belly - .1, .45);
  if (a > 0) { strokePts([[860, 520], [660, 720]], 9 * a, OUT); pill('BIG WHITE BEARD', 760, 460, a, 52, '#fff6e0', OUT, 'MontB', 6); }
  if (b > 0) { strokePts([[240, 1180], [400, 1080]], 9 * b, OUT); pill('ROUND BELLY', 260, 1250, b, 52, '#c8332f', '#fff6e0', 'MontB', 6); }
}, 'whip', 'S6 beard');
seg(s6c, s6d, (lt, t) => {          // the workshop at the North Pole
  fillAll(lg(0, 0, 0, H, ['#7a4a2a', '#4a2a16']));
  rr(150, 260, 780, 520, 16); fs('#bfe2ff', 9); sv(); P(); ctx.rect(150, 260, 780, 520); ctx.clip(); fillAll(lg(0, 260, 0, 780, ['#1d3a6a', '#6a9ad0'])); snow(t, 40, .9, 5); for (let i = 0; i < 4; i++) pine(220 + i * 220, 780, 260 + R(i) * 80, '#2f6b45'); rs();
  rr(536, 260, 8, 520, 0); ctx.fillStyle = OUT; ctx.fill();
  const sg = pop(t, Q.pole - .2, .4); if (sg > 0) { sv(); ctx.translate(540, 860); ctx.rotate(-.05); ctx.scale(sg, sg); rr(-260, -60, 520, 120, 16); fs('#c8332f', 8); txt('NORTH POLE', 0, 6, 86, { fill: '#fff6e0', ls: 4 }); rs(); }
  rr(0, 1180, W, 100, 6); fs('#8a5a34', 8); rr(0, 1280, W, 700, 0); fs('#3a2414', 0);
  const toys = [(x, y) => present(x, y, 110, 90, '#2f7a3e'), (x, y) => { rr(x - 50, y - 120, 100, 120, 8); fs('#e3a21a', 6); circ(x, y - 160, 40); fs('#e3a21a', 6); circ(x - 14, y - 166, 6); ctx.fillStyle = OUT; ctx.fill(); circ(x + 14, y - 166, 6); ctx.fill(); }, (x, y) => { rr(x - 70, y - 60, 140, 50, 10); fs('#2b4a9a', 6); circ(x - 40, y - 10, 18); fs('#333', 5); circ(x + 40, y - 10, 18); fs('#333', 5); }, (x, y) => { rr(x - 20, y - 140, 40, 140, 6); fs('#c8332f', 6); circ(x, y - 160, 30); fs(SKIN, 6); rr(x - 34, y - 200, 68, 24, 6); fs('#2b4a9a', 5); }];
  santa(540, 1200, 1.15, { style: 'nast', t, wave: .5 + Math.max(0, Math.sin(t * 10)) * .8, mouth: .3, blink: (t % 3) < .1 });
  rr(0, 1180, W, 100, 6); fs('#8a5a34', 8);
  for (let i = 0; i < 6; i++) { const x = ((i * 220 - lt * 160) % 1320 + 1320) % 1320 - 120; toys[i % 4](x, 1180); }
  const hm = Math.max(0, Math.sin(t * 10)); sv(); ctx.translate(880, 1100); ctx.rotate(-1 + hm * .8); rr(-8, -150, 16, 150, 6); fs('#8a5a34', 5); rr(-40, -170, 80, 40, 6); fs('#777', 5); rs();
  pill('THE WORKSHOP', 540, 160, pop(t, s6c + .1, .4), 56, '#2f7a3e', '#fff6e0', 'MontB', 6);
}, 'whip', 'S6 workshop');
const NAMES = [['EMMA', 1], ['LEO', 0], ['MIA', 1], ['NOAH', 1], ['LUCAS', 0], ['ZOE', 1]];
seg(s6d, B2.t1, (lt, t) => {        // the naughty-or-nice list unrolls
  fillAll(rg(540, 900, 100, 1300, ['#2a3a6a', '#0d1426']));
  const u = eo(prog(t, s6d, s6d + .8)), h = 1080 * u;
  rr(170, 260, 740, h, 10); fs('#f4e6c4', 8); rr(150, 230, 780, 60, 30); fs('#d8c49a', 8); rr(150, 230 + h, 780, 60, 30); fs('#d8c49a', 8);
  sv(); P(); ctx.rect(170, 290, 740, h - 20); ctx.clip();
  txt('NAUGHTY', 370, 380, 80, { fill: '#c8332f' }); txt('NICE', 720, 380, 80, { fill: '#2f7a3e' }); rr(538, 340, 4, 900, 0); ctx.fillStyle = '#7a5a3a'; ctx.fill();
  NAMES.forEach(([n, good], i) => { const y = 500 + i * 120, a = prog(t, s6d + .5 + i * .2, s6d + .8 + i * .2); if (a <= 0) return; sv(); ctx.globalAlpha = a; txt(n, 300, y, 64, { fill: '#3a2414' }); rs();
    const c = pop(t, (good ? Q.nice : Q.naughty) - .15 + i * .06, .35); if (c > 0) { sv(); ctx.translate(good ? 720 : 470, y); ctx.scale(c, c); if (good) { P(); ctx.moveTo(-30, 0); ctx.lineTo(-8, 24); ctx.lineTo(36, -30); ctx.lineWidth = 14; ctx.strokeStyle = '#2f7a3e'; ctx.lineCap = 'round'; ctx.stroke(); } else { P(); ctx.moveTo(-26, -26); ctx.lineTo(26, 26); ctx.moveTo(26, -26); ctx.lineTo(-26, 26); ctx.lineWidth = 14; ctx.strokeStyle = '#c8332f'; ctx.lineCap = 'round'; ctx.stroke(); } rs(); } });
  rs();
}, 'zoom', 'S6 list');
cue(B2.t0, 'paper', .7); cue(Q.forty - .1, 'pop', .5); cue(Q.nast - .1, 'stamp', .9); for (let k = 0; k < 8; k++) cue(B2.t0 + .5 + k * .5, 'scratch', .35);
cue(s6b - .1, 'whoosh', .8); cue(Q.beard - .1, 'pop', .8); cue(Q.belly - .1, 'pop', .8); cue(s6c - .1, 'whoosh', .8); for (let k = 0; k < 4; k++) cue(s6c + .2 + k * .63, 'anvil_small', .4); cue(Q.pole - .2, 'impact_soft', .8);
cue(s6d - .1, 'whoosh', .7); cue(s6d, 'paper', 1); cue(Q.naughty - .15, 'buzzer', .5); cue(Q.nice - .15, 'coin_ding', .8);

// ================= Scene 7 — The Red Suit =================
const s7b = LS(2, 1) - .2, s7c = LS(2, 2) - .2, s7d = Q.famous - .25;
seg(B3.t0, s7b, (lt, t) => {        // the popular belief: a soda company invented the red suit?
  fillAll(rg(540, 800, 100, 1300, ['#e8483e', '#8a1418'])); rays(540, 820, 20, 1300, t * .3, 'rgba(255,255,255,.08)', 1);
  santa(380, 1420, 1.55, { t, wave: .6, mouth: .4, hold: len => sodaBottle(0, len - 40, .6, .2) });
  sodaBottle(830, 1250, 1.3, .08 * Math.sin(t * 2));
  const m = pop(t, Q.invented - .1, .45); if (m > 0) { sv(); ctx.translate(540, 360); ctx.rotate(-.06); ctx.scale(m, m); rr(-300, -90, 600, 180, 20); fs('#fff6e0', 10); txt('INVENTED BY', 0, -30, 54, { fill: OUT }); txt('A SODA AD?', 0, 40, 78, { fill: '#c8332f' }); rs(); }
}, 'flash', 'S7 belief');
seg(s7b, s7c, (lt, t) => {          // BUT WAIT: old cards already show Santa in red
  fillAll(rg(540, 900, 100, 1300, ['#3a2a4a', '#120c1a']));
  const w = pop(t, s7b + .1, .35); if (w > 0 && t < Q.red) { sv(); ctx.translate(540, 900); ctx.scale(w, w); txt('BUT WAIT…', 0, 0, 170, { fill: '#ffd54a', lw: 16 }); rs(); }
  const cs = [[260, 900, -.14, 'ca. 1880'], [540, 860, .03, 'ca. 1900'], [820, 900, .14, 'ca. 1920']];
  cs.forEach(([x, y, r, yr], k) => { const s = pop(t, Q.red - .2 + k * .22, .45); if (s <= 0) return; sv(); ctx.translate(x, y + 120); ctx.scale(s, s); vintageCard(0, 0, 300, r, yr, t, k); rs(); });
  const b = pop(t, Q.before - .1, .45); if (b > 0) { sv(); ctx.translate(540, 1340); ctx.rotate(-.05); ctx.scale(b, b); rr(-330, -70, 660, 140, 16); fs('#c8332f', 9); txt('RED LONG BEFORE 1931', 0, 6, 70, { fill: '#fff' }); rs(); }
}, 'cut', 'S7 but wait');
seg(s7c, s7d, (lt, t) => {          // 1931: the ads with the cheerful red Santa
  fillAll(lg(0, 0, 0, H, ['#8fd0f0', '#e8f6ff'])); cloud(200, 300, 1); cloud(860, 420, .8);
  rr(0, 1350, W, 600, 0); fs('#7ab05a', 7);
  rr(500, 1000, 30, 400, 0); fs('#6b4226', 5); rr(120, 560, 840, 500, 14); fs('#fff6e0', 10); rr(140, 580, 800, 460, 8); fs('#c8332f', 6);
  rays(540, 840, 18, 600, t * .4, 'rgba(255,255,255,.12)', 1);
  sv(); P(); ctx.rect(140, 580, 800, 460); ctx.clip(); santa(400, 1080, 1.05, { t, wave: 2.2 + .3 * Math.sin(t * 5), mouth: .7, blink: (t % 3) < .1 }); sodaBottle(760, 980, .9, .1); rs();
  bigYear('1931', 540, 360, t - Q.y1931 + .05);
  pill('CHEERFUL · JOLLY · RED', 540, 1180, pop(t, Q.cheerful - .1, .45), 52, '#2f7a3e', '#fff6e0', 'MontB', 6);
}, 'whip', 'S7 1931');
seg(s7d, B3.t1, (lt, t) => {        // ...famous all around the world
  fillAll(rg(540, 900, 50, 1300, ['#1d2a5a', '#070b1a'])); for (let i = 0; i < 60; i++) { sv(); ctx.globalAlpha = .6; circ(R(i) * W, R(i * 3) * H, 2 + R(i * 5) * 2); ctx.fillStyle = '#fff'; ctx.fill(); rs(); }
  const PINS = [[-74, 40.7], [-0.1, 51.5], [2.35, 48.85], [-46.6, -23.5], [139.7, 35.7], [151.2, -33.9], [28, -26], [77.2, 28.6], [-99.1, 19.4], [37.6, 55.7], [116.4, 39.9], [13.4, 52.5]];
  globe(540, 900, 400, -lt * 40 + 40, t, { pins: PINS.map(([lo, la], i) => [lo, la, pop(t, s7d + .2 + i * .1, .35), (x, y, a) => { sv(); ctx.translate(x, y); ctx.scale(a * .14, a * .14); santa(0, 0, 1, { t }); rs(); }]) });
  const s = pop(t, Q.world - .1, .45); if (s > 0) { sv(); ctx.translate(540, 1430); ctx.rotate(-.04); ctx.scale(s, s); rr(-300, -70, 600, 140, 16); fs('#ffd54a', 9); txt('WORLD FAMOUS', 0, 6, 86, { fill: OUT }); rs(); }
}, 'zoom', 'S7 world');
cue(B3.t0, 'pop', .8); cue(B3.t0 + .1, 'shimmer', .6); cue(Q.invented - .1, 'stamp', 1); cue(s7b - .05, 'scratch', 1.2); cue(s7b + .1, 'impact', 1.1);
for (let k = 0; k < 3; k++) cue(Q.red - .2 + k * .22, 'paper', .7); cue(Q.before - .1, 'stamp', 1); cue(s7c - .1, 'whoosh', .8); cue(Q.y1931 - .05, 'impact', 1.1); cue(Q.cheerful - .1, 'pop', .6);
cue(s7d - .1, 'whoosh', .8); for (let k = 0; k < 12; k++) cue(s7d + .2 + k * .1, 'pop', .28); cue(Q.world - .1, 'shimmer', 1);

// ================= Scene 8 — The Twist (finale) =================
const s8b = LS(3, 1) - .2, s8c = LS(3, 2) - .2;
seg(B4.t0, s8b, (lt, t) => {        // the twist: a swirling vortex
  fillAll(rg(540, 900, 30, 1300, ['#5a2a8a', '#1a0a2e', '#05030c']));
  for (let i = 0; i < 10; i++) { sv(); ctx.translate(540, 900); ctx.rotate(lt * (1.5 + i * .2) + i); ctx.lineWidth = 26 - i * 2; ctx.strokeStyle = i % 2 ? '#ffd54a' : '#c8332f'; ctx.globalAlpha = .6; P(); ctx.arc(0, 0, 80 + i * 70, 0, TAU * .6); ctx.stroke(); rs(); }
  pill('THE TWIST', 540, 900, pop(t, Q.twist - .2, .45), 90, '#fff6e0', '#c8332f', 'MontB', 9);
}, 'zoom', 'S8 twist');
const STOPS = [[30.0, 36.25, 'TURKEY'], [4.9, 52.4, 'NETHERLANDS'], [-74, 40.7, 'NEW YORK']];
seg(s8b, s8c, (lt, t) => {          // the journey: Turkey -> the Netherlands -> New York -> American artists
  const V = mapView(-22, 46, 9); drawMap(V, t);
  const pts = catmull([[30, 36.25], [18, 40], [8, 47], [4.9, 52.4], [-10, 50], [-35, 45], [-55, 42], [-74, 40.7]].map(p => V.p(...p)));
  const f = prog(t, Q.turkey - .2, Q.york + .2); sv(); ctx.setLineDash([24, 14]); strokePts(partial(pts, f), 10, '#c8332f'); ctx.setLineDash([]); rs();
  const tt = [Q.turkey, Q.dutch, Q.york];
  STOPS.forEach(([lo, la, nm], i) => { const [x, y] = V.p(lo, la); pin(x, y, nm, pop(t, tt[i] - .15, .45), ['#c8332f', '#e26a1a', '#2b4a9a'][i], 30, [-90, -170, 110][i]);
    const ic = pop(t, tt[i] + .1, .45); if (ic > 0) { sv(); ctx.translate(x + [-40, 40, 60][i], y + [330, 300, 320][i]); ctx.scale(ic * .45, ic * .45); i === 0 ? bishop(0, 0, 1, { staff: false }) : i === 1 ? (horse(0, 0, .6, t), bishop(-10, -150, .55, { robe: '#c4252e', mitre: '#c4252e', beard: '#fbfbf6', long: true, staff: false })) : ship(0, -60, 1.3, -1, t, '#fbf1dc', true); rs(); } });
  const a = pop(t, Q.artists - .2, .45); if (a > 0) { const [x, y] = V.p(-74, 40.7); sv(); ctx.translate(x + 170, y - 330); ctx.scale(a, a); circ(0, 0, 110); fs('#fff6e0', 8); sv(); ctx.rotate(-.6); rr(-10, -70, 20, 120, 6); fs('#2a1a0e', 4); P(); ctx.moveTo(-10, 50); ctx.lineTo(0, 80); ctx.lineTo(10, 50); fs('#c0c4cc', 4); rs(); rs(); pill('ARTISTS', x + 170, y - 180, a, 46, '#2f7a3e', '#fff6e0', 'MontB', 5); }
}, 'whip', 'S8 journey');
seg(s8c, B4.t1, (lt, t) => {        // made by the whole world: Santa over the spinning globe, title card
  fillAll(rg(540, 900, 50, 1400, ['#2a3a7a', '#0a1030', '#05060f'])); snow(t, 60, .7);
  rays(540, 1050, 24, 1300, t * .25, 'rgba(255,213,74,.08)', 1);
  const g = eo(prog(t, s8c, s8c + .8));
  globe(540, 1150 + (1 - g) * 400, 360, -lt * 30, t, { pins: [[30, 36.25], [4.9, 52.4], [-74, 40.7], [-0.1, 51.5], [139.7, 35.7], [-46.6, -23.5], [77.2, 28.6], [151.2, -33.9], [28, -26]].map(([lo, la], i) => [lo, la, pop(t, Q.whole - .4 + i * .08, .35), (x, y, a) => { circ(x, y, 14 * a); fs('#ffd54a', 4); sparkle(x, y - 26, 12 * a, 1, '#fff'); }]) });
  const s = pop(t, s8c + .2, .6); if (s > 0) { sv(); ctx.translate(540, 840); ctx.scale(s, s); santa(0, 0, 1.15, { t, wave: 2.3 + .3 * Math.sin(t * 5), mouth: .5 + .3 * Math.sin(t * 7), blink: (t % 3) < .1 }); rs(); }
  const c = clamp((t - (B4.t1 - 2.4)) / .5); if (c > 0) { sv(); ctx.globalAlpha = c * .55; fillAll('#05070d'); rs(); const sc = pop(t, B4.t1 - 2.3, .5); sv(); ctx.translate(540, 760); ctx.scale(sc, sc); glow('rgba(255,190,60,.7)', 40); txt('SANTA CLAUS', 0, -70, 150, { fill: '#ffd54a', lw: 14, ls: 6 }); noGlow(); txt('A WORLD STORY', 0, 70, 90, { fill: '#fff6e0', lw: 10, ls: 8 }); rs(); }
}, 'zoom', 'S8 finale');
cue(B4.t0 - .1, 'riser', .8); cue(B4.t0, 'twist', 1); cue(Q.twist - .2, 'impact', 1); cue(s8b - .1, 'whoosh', .9);
cue(Q.turkey - .15, 'stamp', .8); cue(Q.dutch - .15, 'stamp', .8); cue(Q.york - .15, 'stamp', .8); cue(Q.artists - .2, 'quill', .8);
cue(s8c - .1, 'whoosh', .9); cue(s8c + .2, 'shimmer', 1); for (let k = 0; k < 9; k++) cue(Q.whole - .4 + k * .08, 'pop', .3); cue(B4.t1 - 2.3, 'impact', 1.2); cue(B4.t1 - 2.2, 'shimmer', 1);
window.PARTINFO = { part: 2, finale: B4.t1 - 2.4 };
