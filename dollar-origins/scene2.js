// ===== SCENE 2 — "The European origin of the dollar" (15 s, standalone episode) =====
// Loaded after engine.js + scenes.js: reuses their renderer, textures, characters and caption style.
const END2 = 15.4;
const VO2 = [
  { i: 0, file: 'p_3.wav', start: 1.0, end: 5.003, text: 'The story begins over 500 years ago, in a small European town.' },
  { i: 1, file: 'p_4.wav', start: 5.55, end: 11.651, text: 'Back then, people used a silver coin called the Thaler. Its name eventually became the word “dollar.”' },
  { i: 2, file: 'p_5.wav', start: 13.25, end: 15.055, text: 'But that’s not the biggest surprise.' },
];
const WORDS2 = VO2.map(L => {
  const toks = L.text.split(/\s+/); const dur = L.end - L.start;
  const pauses = toks.map((w, i) => i === toks.length - 1 ? 0 : /[,]$/.test(w) ? .22 : /[.?!…]$/.test(w) ? .32 : /[“”"]$/.test(w) ? .1 : 0);
  const wts = toks.map(w => SPOKEN_W[w] || (w.replace(/[^a-z0-9]/gi, '').length + 2));
  const sp = dur - pauses.reduce((a, b) => a + b, 0); const tw = wts.reduce((a, b) => a + b, 0);
  let t = L.start; return toks.map((w, i) => { const o = { w, t0: t, t1: t + wts[i] / tw * sp }; t = o.t1 + pauses[i]; return o; });
});
const w2 = (li, sub) => { const f = WORDS2[li].find(o => o.w.toLowerCase().includes(sub.toLowerCase())); return f.t0; };
const Q = {
  map: 1.0, y500: w2(0, '500'), town: w2(0, 'small') - .05, europe: w2(0, 'European'),
  people: w2(1, 'people'), silver: w2(1, 'silver'), mint: w2(1, 'called') - .3, thaler: w2(1, 'Thaler'),
  hero: w2(1, 'Its') - .15, dollar: w2(1, 'dollar'), morph: VO2[1].end + .1, mystery: VO2[1].end + 1.5,
};
const SHOTS = [0, Q.map, Q.town, Q.mint, Q.hero, Q.morph, END2];
const TR2 = [null, 'flash', 'iris', 'flash', 'flash', 'none'];

// ---------- A: dive into the cracked $ (continuity from the previous scene) ----------
const CRACK = [[-30, -330], [10, -250], [-25, -180], [20, -100], [-15, -20], [30, 60], [-10, 140], [25, 230], [-5, 320]];
// time tunnel shared with the end of Scene 1: driven by FILM time so it runs on unbroken across the cut
function tunnelAt(gt) {
  const TA = window.FILM.bridge.start - .1, TB = window.FILM.scenes[1] + .62;
  const u = clamp((gt - TA) / (TB - TA)); const phase = (TB - TA) * .85 * eio(u) + Math.max(0, gt - TB) * .2;
  const year = Math.round(lerp(2026, 1519, eio(clamp(u / .9))));
  sv(); ctx.translate(540, 900); fillAll('#0b0718');
  for (let i = 14; i >= 0; i--) { const r = ((i * 110 + phase * 1400) % 1650); circ(0, 0, r); fs(i % 2 ? 'rgba(232,170,40,.85)' : '#1b1240', 10, '#0b0718'); }
  sv(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const a = R(i) * TAU + phase * .3, d = ((R(i * 3) * 900 + phase * 1800) % 1100); ctx.strokeStyle = `rgba(255,240,200,${d / 1100})`; ctx.lineWidth = 4; P(); ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d); ctx.lineTo(Math.cos(a) * (d + 120), Math.sin(a) * (d + 120)); ctx.stroke(); } rs();
  const cp = eob(clamp((gt - TA) / .45));
  sv(); ctx.scale(cp, cp); circ(0, 0, 230); fs('#f4e6c8', 12); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.fillStyle = OUT; circ(Math.cos(a) * 195, Math.sin(a) * 195, 10); ctx.fill(); }
  for (const [L, w, k] of [[150, 14, -1.3], [190, 9, -11]]) { sv(); ctx.rotate(phase * k); rr(-w / 2, -L, w, L, 4); fs(OUT, 0); rs(); }
  circ(0, 0, 16); fs('#c8332f', 5); rs();
  const land = u >= .9 ? eob(clamp((u - .9) / .06)) : 0;
  sv(); ctx.translate(0, 420); ctx.scale(1 + land * .25, 1 + land * .25); if (land > 0) glow('rgba(255,200,60,.9)', 50 * land); txt(String(year), 0, 0, 230, { fill: '#ffd54a', lw: 18, ls: 6 }); noGlow(); rs();
  rs();
}
function A2(lt, gt) {
  tunnelAt(gt);
  const wo = prog(lt, .62, 1.0); if (wo > 0) { ctx.fillStyle = `rgba(255,251,235,${wo})`; ctx.fillRect(0, 0, W, H); }
}

// ---------- B: across the old map of Europe into Bohemia ----------
const BOH = [mx(12.9), my(50.4)];
function townIcon(x, y, s, gt) {
  sv(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [px, h] of [[-60, 70], [-20, 100], [30, 80], [70, 60]]) { poly([[px - 40, 20], [px, 20 - h], [px + 40, 20]]); fs('#9a8a6a', 4, '#5a3a1e'); poly([[px - 12, 20 - h + 26], [px, 20 - h], [px + 12, 20 - h + 26]]); fs('#fff8ea', 3, '#5a3a1e'); }
  for (let i = 0; i < 4; i++) { const hx = -44 + i * 28; rr(hx, 14, 22, 20, 2); fs('#f4e6c8', 3, '#5a3a1e'); poly([[hx - 4, 14], [hx + 11, 2], [hx + 26, 14]]); fs('#b8432f', 3, '#5a3a1e'); }
  rs();
}
function B2(lt, gt) {
  const e = eio(clamp((lt - .1) / 2.5));
  const start = [mx(-8), my(39)];
  let cx = lerp(start[0], BOH[0], e), cy = lerp(start[1], BOH[1], e) + Math.sin(e * Math.PI) * -40;
  let z = lerp(1.05, 2.3, e) - Math.sin(e * Math.PI) * .25;
  const punch = ei(prog(lt, 2.55, 3.05)); z *= 1 + punch * 5; cx = lerp(cx, BOH[0], punch); cy = lerp(cy, BOH[1] + 4, punch);
  sv(); cam(cx, cy + 60 / z, z, Math.sin(lt * .8) * .02);
  fillAll('#3a2416'); for (let k = -20; k < 40; k++) { ctx.fillStyle = k % 2 ? '#4a2f1d' : '#432a1a'; ctx.fillRect(-3000, k * 110, 9000, 108); }
  ctx.drawImage(MAPC, 0, 0);
  // inked route Iberia -> Bohemia
  const rt = []; for (let i = 0; i <= 40; i++) { const u = i / 40; rt.push([lerp(start[0], BOH[0], u), lerp(start[1], BOH[1], u) - Math.sin(u * Math.PI) * 120]); }
  ctx.setLineDash([16, 12]); strokePts(partial(rt, clamp(e * 1.05)), 9, '#c8332f'); ctx.setLineDash([]);
  // Bohemian mountains + town icon
  for (let i = 0; i < 7; i++) { const p = pop(lt, 1.0 + i * .07, .4); if (p <= 0) continue; const ax = BOH[0] - 90 + i * 30, ay = BOH[1] + (i % 2) * 18 - 30; sv(); ctx.translate(ax, ay); ctx.scale(p, p); poly([[-18, 14], [0, -16], [18, 14]]); fs('#a89470', 3, '#5a3a1e'); rs(); }
  const tp = pop(lt, 1.4, .5); if (tp > 0) townIcon(BOH[0], BOH[1] - 6, .32 * tp, gt);
  const lp = pop(lt, 1.7, .4); if (lp > 0) { sv(); ctx.translate(BOH[0], BOH[1] + 34); ctx.scale(lp * .55, lp * .55); rr(-150, -30, 300, 60, 30); fs('#fff3d6', 5, '#5a3a1e'); txt('BOHEMIA', 0, 3, 50, { fill: '#5b3417', ls: 4 }); rs(); }
  rs();
  // parallax clouds drifting over the paper
  for (let i = 0; i < 4; i++) cloud(((i * 420 - lt * (160 + i * 40)) % 1600 + 1600) % 1600 - 260, 260 + i * 420, 1.3 + i * .2, 'rgba(255,255,255,.55)', clamp(1 - punch * 2) * .8);
  // year stamp on "500"
  const yp = prog(lt, Q.y500 - Q.map, Q.y500 - Q.map + .25);
  if (yp > 0 && lt < 2.7) { sv(); ctx.globalAlpha = clamp((2.7 - lt) / .2); ctx.translate(540, 360); ctx.rotate(-.12); const s = lerp(2.6, 1, eo(yp)); ctx.scale(s, s); rr(-230, -90, 460, 180, 20); ctx.lineWidth = 12; ctx.strokeStyle = '#c8332f'; ctx.stroke(); txt('1519', 0, -10, 130, { fill: '#c8332f' }); txt('500+ YEARS AGO', 0, 58, 40, { fill: '#c8332f', font: 'MontB' }); rs(); }
  ctx.fillStyle = rg(540, 960, 450, 1200, ['rgba(0,0,0,0)', 'rgba(20,10,0,.6)']); ctx.fillRect(0, 0, W, H);
}

// ---------- C: the busy mining town ----------
function miner(o) { // walking miner with basket of silver ore on his back
  const ph = o.ph;
  sv(); ctx.translate(o.x, o.y - Math.abs(Math.sin(ph)) * 6 * o.s); ctx.scale(o.s * o.dir, o.s);
  rr(-95, -230, 70, 110, 12); fs('#a07a4a', 6); for (let i = 0; i < 3; i++) { ctx.strokeStyle = '#7a5a32'; ctx.lineWidth = 4; P(); ctx.moveTo(-95, -200 + i * 30); ctx.lineTo(-25, -200 + i * 30); ctx.stroke(); }
  for (let i = 0; i < 5; i++) { circ(-80 + i * 13, -238 - (i % 2) * 10, 14); fs(i % 2 ? '#8d96a3' : '#b9c2cc', 4); }
  sparkle(-60, -250, 12 * Math.abs(Math.sin(ph * .5 + o.x)), 1);
  rs();
  person({ x: o.x, y: o.y, s: o.s, dir: o.dir, leg: Math.sin(ph) * .8, bob: Math.abs(Math.sin(ph)) * 6 * o.s, shirt: o.shirt || '#7a4a2e', pants: '#3e3a4a', hat: 'miner', armB: .6, armF: -.6 - Math.sin(ph) * .2, skin: o.skin || SK[1], mustache: o.mus, blink: (o.ph % 7) < .3 });
}
function barrowMiner(x, y, s, ph) {
  person({ x, y, s, dir: -1, leg: Math.sin(ph) * .8, bob: Math.abs(Math.sin(ph)) * 5, shirt: '#5a6a3a', pants: '#3b3350', hat: 'miner', armF: .75, armB: .75, skin: SK[2] });
  sv(); ctx.translate(x - 150 * s, y); ctx.scale(s, s);
  P(); ctx.moveTo(-20, -150); ctx.lineTo(80, -150); ctx.stroke();
  poly([[-160, -170], [20, -170], [-10, -90], [-140, -90]]); fs('#8a5a32', 7);
  for (let i = 0; i < 7; i++) { circ(-140 + i * 24, -182 - (i % 3) * 8, 17); fs(i % 2 ? '#9aa3ad' : '#c3ccd6', 4); }
  sv(); ctx.translate(-150, -55); ctx.rotate(-ph * .5); circ(0, 0, 36); fs('#6b4226', 7); for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 4); ctx.fillStyle = OUT; ctx.fillRect(-3, -34, 6, 68); } rs();
  P(); ctx.moveTo(0, -120); ctx.lineTo(80, -150); ctx.lineWidth = 10; ctx.strokeStyle = '#6b4226'; ctx.stroke();
  for (let i = 0; i < 2; i++) sparkle(-120 + i * 60, -200, 14 * Math.abs(Math.sin(ph * .7 + i)), 1);
  rs();
}
function handPos(x, y, s, dir, a) { return [x + dir * s * (14 + Math.sin(a) * 100), y + s * (-188 + Math.cos(a) * 100)]; }
function C2(lt, gt) {
  const D = Q.mint - Q.town;                       // shot length
  const exT = Q.silver - Q.town;                  // coin changes hands on "silver"
  const zoomIn = ei(prog(lt, exT + .1, D));       // push into the coin
  let camX = lerp(380, 1280, eio(clamp(lt / (exT + .1)))), camY = lerp(1060, 1180, clamp(lt / D));
  let z = lerp(1.08, 1.0, eo(clamp(lt / 1.5)));
  // customer / merchant / coin
  const cX = 1150, mX = 1450, cs = 1.15;
  const give = eo(prog(lt, exT - .7, exT - .2));
  const aC = lerp(.2, 1.35, give), aM = lerp(.3, 1.3, eo(prog(lt, exT - .4, exT)));
  const hC = handPos(cX, 1560, cs, 1, aC), hM = handPos(mX, 1560, cs, -1, aM);
  const pass = eio(prog(lt, exT - .15, exT + .25));
  const coinP = [lerp(hC[0], hM[0], pass), lerp(hC[1], hM[1], pass) - Math.sin(pass * Math.PI) * 60];
  camX = lerp(camX, coinP[0], zoomIn); camY = lerp(camY, coinP[1], zoomIn); z *= 1 + zoomIn * 2.6;
  const par = f => (camX - 540) * (1 - f);       // parallax offset for a layer
  sv(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-camX, -camY);
  fillAll(lg(0, 300, 0, 1400, ['#6ea7e0', '#b6dbf2', '#ffe8c2']));
  sv(); ctx.translate(par(.15), 0); circ(1300, 520, 95); fs('#fff4c4', 7, '#e89b3a'); cloud(600 + lt * 30, 420, 1.2); cloud(1500 - lt * 20, 330, .9); rs();
  // far mountains (slow layer)
  sv(); ctx.translate(par(.3), 0);
  poly([[-400, 1150], [-100, 720], [150, 900], [450, 650], [760, 920], [1050, 700], [1400, 940], [1700, 760], [2200, 1150]]); fs('#93a9d4', 7);
  for (const [px, py] of [[450, 650], [1050, 700], [1700, 760]]) { poly([[px - 70, py + 80], [px, py], [px + 70, py + 80], [px + 30, py + 60], [px, py + 85], [px - 30, py + 60]]); fs('#fff', 5); }
  rs();
  // mine hill with headframe + cart
  sv(); ctx.translate(par(.6), 0);
  P(); ctx.moveTo(-500, 1300); ctx.quadraticCurveTo(100, 880, 700, 1120); ctx.quadraticCurveTo(1200, 980, 2400, 1250); ctx.lineTo(2400, 2000); ctx.lineTo(-500, 2000); fs('#6f9a5a', 7);
  for (let i = 0; i < 22; i++) pine(-300 + i * 120 + R(i) * 40, 1090 + Math.sin(i * .8) * 60, 110 + R(i * 3) * 50, '#2f6b45');
  P(); ctx.arc(200, 1190, 85, Math.PI, TAU); ctx.lineTo(285, 1215); ctx.lineTo(115, 1215); fs('#24160f', 7);
  ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 16; P(); ctx.moveTo(115, 1218); ctx.lineTo(115, 1120); ctx.lineTo(285, 1120); ctx.lineTo(285, 1218); ctx.stroke();
  P(); ctx.moveTo(130, 1120); ctx.lineTo(200, 960); ctx.lineTo(270, 1120); ctx.moveTo(160, 1040); ctx.lineTo(240, 1040); ctx.lineWidth = 12; ctx.stroke(); circ(200, 960, 26); fs('#8a5a32', 6);
  const cartX = 200 + ((lt * 140) % 420); ctx.fillStyle = '#5a4a3a'; ctx.fillRect(100, 1222, 600, 8); rr(cartX - 46, 1175, 92, 44, 6); fs('#5a5a66', 6); ell(cartX, 1172, 40, 16); fs('#c9cfd8', 5); sparkle(cartX + 10, 1160, 14 * Math.abs(Math.sin(gt * 4)), 1);
  for (const dx of [-26, 26]) { sv(); ctx.translate(cartX + dx, 1222); ctx.rotate(lt * 6); circ(0, 0, 12); fs('#333', 4); ctx.fillStyle = '#999'; ctx.fillRect(-2, -10, 4, 20); rs(); }
  rs();
  // houses along the street (mid layer), tiny background villagers
  sv(); ctx.translate(par(.85), 0);
  [[-120, 1420, 220, 240, '#b8432f'], [150, 1420, 200, 280, '#9e3a2a'], [620, 1420, 210, 250, '#8f3b2b'], [880, 1420, 230, 300, '#b8432f'], [1600, 1420, 220, 260, '#9e3a2a'], [1860, 1420, 210, 240, '#a8402f']].forEach((h, k) => townHouse(h[0], h[1], h[2], h[3], h[4], gt, k + 3));
  // church
  rr(1180, 1000, 120, 420, 4); fs('#f4e6c8', 7); P(); ctx.moveTo(1166, 1000); ctx.bezierCurveTo(1166, 930, 1240, 940, 1240, 860); ctx.bezierCurveTo(1240, 940, 1314, 930, 1314, 1000); ctx.closePath(); fs('#3f8a74', 7); rr(1236, 800, 8, 60, 2); fs('#e8c35a', 4); rr(1222, 818, 36, 8, 2); fs('#e8c35a', 4);
  circ(1240, 1080, 30); fs('#fff', 6); P(); ctx.moveTo(1240, 1080); ctx.lineTo(1240, 1058); ctx.moveTo(1240, 1080); ctx.lineTo(1256, 1088); ctx.lineWidth = 5; ctx.strokeStyle = OUT; ctx.stroke();
  for (let i = 0; i < 4; i++) { const ph = gt * 7 + i * 2; const vx = ((i * 520 + gt * (60 + i * 20) * (i % 2 ? 1 : -1)) % 2200 + 2200) % 2200 - 200; person({ x: vx, y: 1430, s: .5, dir: i % 2 ? 1 : -1, leg: Math.sin(ph) * .8, bob: Math.abs(Math.sin(ph)) * 3, shirt: ['#8a4a6a', '#4a6a8a', '#7a6a3a', '#6a3a3a'][i], pants: '#3b3350', hat: i % 2 ? 'cap' : undefined, hair: '#5a3a24', armB: -Math.sin(ph) * .5, armF: Math.sin(ph) * .5 }); }
  rs();
  // street
  ctx.fillStyle = '#9d8a74'; ctx.fillRect(-600, 1420, 3200, 800); ctx.strokeStyle = OUT; ctx.lineWidth = 7; P(); ctx.moveTo(-600, 1420); ctx.lineTo(2600, 1420); ctx.stroke();
  for (let r = 0; r < 9; r++) for (let c = 0; c < 30; c++) { ell(-500 + c * 90 + (r % 2) * 45, 1450 + r * 42, 40, 15); fs(r % 3 ? '#b3a18a' : '#a8957d', 3, 'rgba(60,40,30,.6)'); }
  // blacksmith + forge
  const bsX = 620, per = .7, u = (lt % per) / per;
  rr(380, 1180, 200, 240, 10); fs('#7a4c36', 7); P(); ctx.arc(480, 1300, 62, Math.PI, TAU); ctx.lineTo(542, 1330); ctx.lineTo(418, 1330); fs(rg(480, 1310, 5, 80, ['#fff4a0', '#ff8a20', '#9a2a10']), 6);
  rr(400, 1080, 60, 100, 4); fs('#6b4a3a', 6);
  for (let i = 0; i < 4; i++) { const ph = ((gt * .6 + i / 4) % 1); sv(); ctx.globalAlpha = (1 - ph) * .6; circ(430 + ph * 40, 1060 - ph * 260, 16 + ph * 34); fs('#d8d4e0', 0); rs(); }
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .35 + .1 * Math.sin(gt * 19); ctx.fillStyle = rg(480, 1300, 0, 380, ['rgba(255,140,40,.8)', 'rgba(255,120,30,0)']); circ(480, 1300, 380); ctx.fill(); rs();
  poly([[bsX + 40, 1410], [bsX + 190, 1410], [bsX + 175, 1430], [bsX + 150, 1440], [bsX + 150, 1500], [bsX + 200, 1530], [bsX + 30, 1530], [bsX + 80, 1500], [bsX + 80, 1440], [bsX + 20, 1425]]); fs('#4a4f5c', 7);
  rr(bsX + 70, 1392, 90, 18, 6); fs('#ffb040', 5); // glowing bar
  const aB = u < .62 ? lerp(1.05, 2.8, eo(u / .62)) : u < .74 ? lerp(2.8, 1.05, ei((u - .62) / .12)) : 1.05;
  person({ x: bsX, y: 1560, s: 1.2, dir: 1, shirt: '#c9b48e', pants: '#4a3b30', apron: '#5b3a24', hat: 'cap', capCol: '#3e2e24', mustache: '#3a2418', skin: SK[1], armF: aB, armB: .5, brow: 2, mouth: u > .7 && u < .85 ? .5 : 0,
    holdFn: L => { rr(-7, L - 10, 14, 80, 5); fs('#8a5a32', 4); rr(-26, L + 64, 52, 30, 6); fs('#6e7685', 5); } });
  const strikeAge = (u - .74) * per; if (strikeAge >= 0 && strikeAge < .35) for (let i = 0; i < 12; i++) { const an = -Math.PI / 2 + (R(i + Math.floor(lt / per) * 7) - .5) * 2.6, v = 380 + R(i * 3) * 400, d = strikeAge; sv(); ctx.globalAlpha = 1 - d / .35; glow('#ffb000', 14); circ(bsX + 140 + Math.cos(an) * v * d, 1395 + Math.sin(an) * v * d + 900 * d * d, 5); ctx.fillStyle = '#fff2a0'; ctx.fill(); noGlow(); rs(); }
  // miners
  miner({ x: -60 + lt * 210, y: 1600, s: 1.05, dir: 1, ph: lt * 8.5, shirt: '#7a4a2e', mus: '#4a2e1c' });
  miner({ x: 900 - lt * 60 + 160, y: 1660, s: 1.15, dir: -1, ph: lt * 8 + 1, shirt: '#4a5a7a', skin: SK[0] });
  barrowMiner(1880 - lt * 160, 1640, 1.1, lt * 8);
  // merchant stall
  poly([[1250, 1100], [1700, 1100], [1740, 1190], [1210, 1190]]); fs('#fff', 7); sv(); poly([[1250, 1100], [1700, 1100], [1740, 1190], [1210, 1190]]); ctx.clip(); for (let i = 0; i < 9; i++) { ctx.fillStyle = '#2f5d9a'; poly([[1250 + i * 56, 1100], [1278 + i * 56, 1100], [1272 + i * 62, 1190], [1240 + i * 62, 1190]]); ctx.fill(); } rs();
  for (let i = 0; i < 10; i++) { P(); ctx.arc(1236 + i * 53, 1190, 26, 0, Math.PI); fs(i % 2 ? '#2f5d9a' : '#f2c84b', 6); }
  rr(1256, 1190, 14, 300, 3); fs('#6b4226', 5); rr(1690, 1190, 14, 300, 3); fs('#6b4226', 5);
  person({ x: mX, y: 1560, s: cs, dir: -1, shirt: '#8a3a4a', pants: '#3b3350', hat: 'cap', capCol: '#2f4e6e', skin: SK[0], mustache: '#6b4a2e', armF: aM, armB: .2, mouth: lt > exT ? .6 : 0, brow: lt > exT ? 4 : 0, blink: (gt % 2.9) < .12 });
  rr(1300, 1380, 380, 150, 8); fs('#a0703f', 7);
  for (let i = 0; i < 3; i++) { rr(1320 + i * 70, 1330, 60, 50, 6); fs(['#c84a3a', '#3a7a5a', '#e0b84a'][i], 5); }
  ell(1600, 1355, 36, 28); fs('#b9803f', 5); ell(1600, 1332, 22, 8); fs('#8a5a2a', 4);
  person({ x: cX, y: 1560, s: cs, dir: 1, coat: '#6a4a8a', shirt: '#efe4cc', pants: '#4a3b30', hat: 'cap', capCol: '#8a2a2a', skin: SK[0], armF: aC, armB: .1, blink: (gt % 3.4) < .12, look: 3 });
  // the silver coin changing hands
  if (lt > exT - .7) { coin(coinP[0], coinP[1], 20 + zoomIn * 6, gt * 3, 'thaler', 1); sparkle(coinP[0] + 22, coinP[1] - 22, 20 * Math.abs(Math.sin(gt * 5)), 1); }
  // foreground props (fast layer)
  sv(); ctx.translate(-(camX - 540) * .25, 0); ell(-30, 1930, 110, 140); fs('#8a5a32', 8); ell(-30, 1800, 100, 26); fs('#6b4226', 6); ell(2000, 1880, 120, 140); fs('#7a4a2a', 8); rs();
  rs();
  banner('A MINING TOWN · 1519', 540, 250, .35, lt, '#c8332f', 62);
  const pp = pop(lt, Q.people - Q.town, .4); if (pp > 0 && lt < D - .3) { sv(); ctx.globalAlpha = clamp((D - .3 - lt) / .2); ctx.translate(540, 360); ctx.scale(pp, pp); txt('SILVER EVERYWHERE', 0, 0, 64, { fill: '#fff', lw: 12, ls: 3 }); rs(); }
}

// ---------- D: inside the mint — pour, cool, strike ----------
function D2(lt, gt) {
  const sT = Q.thaler - Q.mint;                 // hammer lands on "Thaler"
  const pourA = prog(lt, .0, .3), pourB = prog(lt, .15, .62), cool = prog(lt, .6, .95);
  const tilt = eo(pourA) * 1.15 * (1 - eio(prog(lt, .62, .9)));
  const [sx, sy] = shk(lt, [sT], 26, .45);
  const push = eio(prog(lt, sT + .15, Q.hero - Q.mint));
  sv(); cam(lerp(lerp(520, 650, eio(prog(lt, .3, sT - .2))), 640, push) + sx, lerp(lerp(1080, 1130, eio(prog(lt, .3, sT))), 1290, push) + sy, lerp(1.15, 1.25, clamp(lt / sT)) * (1 + push * 1.6));
  ctx.drawImage(WALL, 0, 0);
  const flick = .85 + .15 * Math.sin(gt * 23) * Math.sin(gt * 7.3);
  // furnace at left
  P(); ctx.moveTo(-60, 1360); ctx.lineTo(-60, 960); ctx.arc(130, 960, 190, Math.PI, TAU); ctx.lineTo(320, 1360); fs('#7a4c36', 8);
  P(); ctx.moveTo(20, 1360); ctx.lineTo(20, 1060); ctx.arc(130, 1060, 110, Math.PI, TAU); ctx.lineTo(240, 1360); fs(rg(130, 1260, 20, 260, ['#fff6b0', '#ff9a2a', '#b32a10']), 7);
  for (let i = 0; i < 7; i++) { const fh = 110 + 60 * Math.sin(gt * 9 + i * 1.7); P(); ctx.moveTo(35 + i * 29, 1360); ctx.quadraticCurveTo(45 + i * 29, 1360 - fh, 60 + i * 29, 1360 - fh * 1.3); ctx.quadraticCurveTo(65 + i * 29, 1360 - fh * .5, 80 + i * 29, 1360); fs(i % 2 ? '#ffd23a' : '#ff7a1a', 0); }
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .4 * flick; ctx.fillStyle = rg(130, 1200, 0, 900, ['rgba(255,140,40,.8)', 'rgba(255,120,30,0)']); ctx.fillRect(-500, 0, 2500, 2400); rs();
  // anvil with round blank mould on the die
  poly([[540, 1300], [760, 1300], [740, 1330], [700, 1340], [700, 1420], [770, 1460], [520, 1460], [590, 1420], [590, 1340], [510, 1320]]); fs('#4a4f5c', 8);
  ell(645, 1292, 70, 18); fs('#2b2f38', 6);
  const fill = clamp((lt - .3) / .32);
  const hot = 1 - cool;
  if (fill > 0) { sv(); ell(645, 1290, 58 * Math.sqrt(fill), 13 * Math.sqrt(fill)); ctx.fillStyle = hot > .02 ? `rgb(${lerp(215, 255, hot)},${lerp(222, 170, hot)},${lerp(232, 60, hot)})` : '#dfe6ee'; ctx.fill(); if (hot > .1) { glow('#ff9a20', 40 * hot); ctx.fill(); noGlow(); } rs(); }
  if (cool > 0 && cool < 1) for (let i = 0; i < 5; i++) { const ph = (cool * 1.6 + i / 5) % 1; sv(); ctx.globalAlpha = (1 - ph) * .55 * (1 - cool * .6); circ(620 + i * 12 + Math.sin(ph * 6 + i) * 18, 1280 - ph * 200, 14 + ph * 30); fs('#eef0f6', 0); rs(); }
  // stamped design revealed by a ring-wipe on impact
  const rev = eo(prog(lt, sT, sT + .35));
  if (rev > 0) { sv(); ctx.translate(645, 1290); ctx.scale(1, .23); circ(0, 0, 58 * rev); ctx.clip(); coin(0, 0, 58, 0, 'thaler'); rs(); }
  // crucible on a chain, tilting to pour
  const pv = [470, 850];
  sv(); ctx.translate(pv[0], pv[1]); rr(-4, -900, 8, 900, 3); fs('#3a3a44', 3); ctx.rotate(tilt);
  P(); ctx.moveTo(-80, 40); ctx.lineTo(80, 40); ctx.lineTo(60, 170); ctx.quadraticCurveTo(0, 190, -60, 170); ctx.closePath(); fs('#3e3f48', 8);
  ell(0, 40, 80, 18); fs(rg(0, 40, 5, 80, ['#fff8d0', '#ffb030', '#d0501a']), 6);
  P(); ctx.moveTo(-80, 40); ctx.lineTo(0, -10); ctx.lineTo(80, 40); ctx.lineWidth = 6; ctx.strokeStyle = '#3a3a44'; ctx.stroke();
  rs();
  // molten stream from the lip to the mould
  if (pourB > 0 && pourB < 1) {
    const lip = [pv[0] + Math.cos(tilt) * 80 - Math.sin(tilt) * 40, pv[1] + Math.sin(tilt) * 80 + Math.cos(tilt) * 40];
    const len = clamp(pourB * 4); const tgt = [645, 1290];
    const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20 * len; pts.push([lerp(lip[0], tgt[0], u) + Math.sin(u * 9 + gt * 20) * 4, lerp(lip[1], tgt[1], u * u * .6 + u * .4)]); }
    const wdt = 22 * (1 - Math.max(0, pourB - .8) * 5);
    glow('#ff9a20', 40); strokePts(pts, wdt + 8, '#ff7a1a'); noGlow(); strokePts(pts, wdt, '#ffe9a0'); strokePts(pts, wdt * .35, '#fff');
    for (let i = 0; i < 8; i++) { const a = R(i + Math.floor(gt * 20)) * Math.PI, v = R(i * 5) * 60; sv(); glow('#ffb000', 12); circ(645 + Math.cos(a) * v, 1285 - Math.sin(a) * v * .8, 5); ctx.fillStyle = '#fff2a0'; ctx.fill(); noGlow(); rs(); }
  }
  // the minter (Scene 1 character) raises and drops the hammer on "Thaler"
  const raise = eo(prog(lt, sT - .5, sT - .08)), drop = ei(prog(lt, sT - .08, sT));
  const a = lt < sT - .08 ? lerp(.9, 2.9, raise) : lerp(2.9, 1.12, drop);
  person({ x: 980, y: 1480, s: 1.5, dir: -1, shirt: '#d8c9a8', pants: '#4a3b30', apron: '#7b5233', hat: 'cap', capCol: '#5b4636', mustache: '#5b3a24', skin: SK[1], armF: a, armB: .3, brow: lt > sT - .5 && lt < sT + .3 ? -4 : 2, mouth: lt > sT - .1 && lt < sT + .4 ? .7 : 0, blink: (gt % 3.1) < .12,
    holdFn: L => { rr(-7, L - 10, 14, 95, 5); fs('#8a5a32', 4); rr(-30, L + 78, 60, 34, 6); fs('#6e7685', 5); } });
  // impact sparks + flash
  const d = lt - sT; if (d > 0 && d < .6) { for (let i = 0; i < 22; i++) { const an = -Math.PI / 2 + (R(i * 1.7) - .5) * 2.8, v = 500 + R(i * 3) * 700; sv(); ctx.globalAlpha = 1 - d / .6; glow('#ffb000', 16); circ(645 + Math.cos(an) * v * d, 1285 + Math.sin(an) * v * d + 1300 * d * d, 6); ctx.fillStyle = '#fff2a0'; ctx.fill(); noGlow(); rs(); } sv(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(1 - d * 4); ctx.fillStyle = rg(645, 1285, 0, 320, ['rgba(255,245,200,1)', 'rgba(255,200,80,0)']); circ(645, 1285, 320); ctx.fill(); rs(); }
  rs();
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .06; dust(gt, 30, '#ffcf80', 4, 1); rs();
  banner('THE MINT', 540, 250, .15, lt, '#7a2a1a', 62);
  const tp = pop(lt, sT + .05, .35); if (tp > 0) { sv(); ctx.translate(540, 380); ctx.scale(tp, tp); ctx.rotate(-.05); txt('STAMPED!', 0, 0, 120, { fill: '#ffd54a', lw: 14, ls: 4 }); rs(); }
}

// ---------- E: the hero Thaler, realistic metal ----------
function heroCoin(x, y, r, spin, gt, glowAmt = 1) {
  const face = Math.cos(spin) >= 0 ? 'thaler' : 'lion';
  coin(x, y, r, spin, face, glowAmt);
  const sx = Math.max(.04, Math.abs(Math.cos(spin)));
  sv(); ctx.translate(x, y); ctx.scale(sx, 1); circ(0, 0, r); ctx.clip();
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(spin * .7 + .4);
  const off = ((spin * .45 % 2) + 2) % 2 - 1;
  const g = ctx.createLinearGradient(-r, 0, r, 0);
  [[0, 0], [.2, .0], [.32, .32], [.4, .05], [.62, 0], [.7, .22], [.76, 0], [1, 0]].forEach(([p, a]) => g.addColorStop(clamp(p + off * .3), `rgba(255,236,200,${a})`));
  ctx.fillStyle = g; ctx.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3); rs();
  // cool sky reflection on the lower half + warm fire bounce on the top
  ctx.fillStyle = lg(0, -r, 0, r, ['rgba(255,170,80,.18)', 'rgba(0,0,0,0)', 'rgba(120,170,255,.16)']); ctx.fillRect(-r, -r, r * 2, r * 2);
  rs();
  // rim specular + lens streak
  sv(); ctx.translate(x, y); ctx.scale(sx, 1); glow('#fff', 25); P(); ctx.arc(0, 0, r * .985, Math.PI * 1.05, Math.PI * 1.55); ctx.lineWidth = r * .035; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke(); noGlow(); rs();
  const hot = Math.pow(Math.max(0, Math.cos(spin * 2 - .3)), 6);
  if (hot > .05) { sv(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = hot; ctx.fillStyle = lg(x - r * 2.2, 0, x + r * 2.2, 0, ['rgba(255,240,210,0)', 'rgba(255,240,210,.8)', 'rgba(255,240,210,0)']); ctx.fillRect(x - r * 2.2, y - r * .45 - 4, r * 4.4, 8); rs(); sparkle(x - r * .35 * sx, y - r * .45, 46 * hot, 1); }
}
function E2(lt, gt) {
  const D = Q.morph - Q.hero, tDol = Q.dollar - Q.hero;
  fillAll(rg(540, 760, 50, 1300, ['#6b4224', '#2b170f', '#0e0604']));
  sv(); ctx.globalCompositeOperation = 'lighter'; rays(540, 760, 16, 1400, gt * .08, 'rgba(255,210,120,.07)', 1); rs();
  for (let i = 0; i < 40; i++) { const ph = (gt * .25 + R(i)) % 1; sv(); ctx.globalAlpha = Math.sin(ph * Math.PI) * .8; glow('#ff9a20', 10); circ(R(i * 3) * 1080 + Math.sin(gt + i) * 30, 1900 - ph * 1900, 2 + R(i * 7) * 3); ctx.fillStyle = '#ffcf80'; ctx.fill(); noGlow(); rs(); }
  const fly = eio(clamp(lt / .7));
  const r = lerp(60, 250, fly) + lt * 14, y = lerp(1180, 760, fly) + Math.sin(gt * 1.6) * 10;
  const spin = (tDol + .2 - lt) * 1.35;
  ell(540, 1080 + (1 - fly) * 100, r * .9, r * .12); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  heroCoin(540, y, r, spin, gt, .9);
  // engraved name: THALER -> DOLLAR on the word "dollar"
  const flipT = tDol - .05; const k = lt < flipT ? 0 : 1; const d = lt - (k ? flipT : .35);
  const sY = d < 0 ? 0 : d < .25 ? eob(clamp(d / .25)) : 1;
  if (sY > 0) { sv(); ctx.translate(540, 1240); ctx.scale(1 + (k ? .07 * Math.sin(clamp(d * 3) * Math.PI) : 0), sY); if (k) glow('rgba(255,200,60,.9)', 50); txt(k ? 'DOLLAR' : 'THALER', 0, 0, 220, { fill: k ? '#ffd54a' : '#dfe6ee', lw: 18, ls: 10, shadow: 'rgba(0,0,0,.5)' }); noGlow(); rs(); }
  const lp = pop(lt, .55, .4); if (lp > 0) { sv(); ctx.translate(540, 1385); ctx.scale(lp, lp); rr(-260, -34, 520, 68, 34); fs('rgba(0,0,0,.45)', 0); txt(k ? 'THALER → DAALER → DOLLAR' : 'SILVER · BOHEMIA · 1519', 0, 2, 40, { fill: '#fff', font: 'MontB' }); rs(); }
  if (k) for (let i = 0; i < 6; i++) sparkle(540 + Math.cos(i + gt) * 330, 1240 + Math.sin(i * 2 + gt) * 110, 30 * Math.abs(Math.sin(gt * 3 + i)), 1);
}

// ---------- F: coin -> $ morph, then the mysterious hook ----------
function F2(lt, gt) {
  const mys = Q.mystery - Q.morph, D = END2 - Q.morph;
  const toNight = eio(prog(lt, mys - .3, mys + .6));
  fillAll(rg(540, 760, 50, 1300, ['#6b4224', '#2b170f', '#0e0604']));
  if (toNight > 0) {
    sv(); ctx.globalAlpha = toNight;
    fillAll(lg(0, 0, 0, 1920, ['#02040c', '#0d1a36', '#1d3358', '#0a1224']));
    circ(820, 360, 70); fs('#f2f0dc', 0); sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(820, 360, 60, 320, ['rgba(220,230,255,.35)', 'rgba(220,230,255,0)']); circ(820, 360, 320); ctx.fill(); rs();
    for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(255,255,255,${.3 + .6 * Math.abs(Math.sin(gt * 1.5 + i))})`; circ(R(i) * 1080, R(i * 3) * 1000, 1 + R(i * 5) * 2); ctx.fill(); }
    // sea, moon path, and a galleon silhouette slipping through the fog: where is this coin going next?
    ctx.fillStyle = '#0b1830'; ctx.fillRect(0, 1180, W, 800);
    sv(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const yy = 1195 + i * 14, w = 140 - i * 4 + Math.sin(gt * 2 + i) * 20; ctx.fillStyle = 'rgba(200,215,255,.25)'; ctx.fillRect(820 - w / 2 + Math.sin(i * 2.3 + gt) * 14, yy, w, 4); } rs();
    sv(); ctx.filter = 'brightness(0)'; ctx.globalAlpha = .85 * toNight; galleon(lerp(1250, 760, clamp((lt - mys) / 1.9)), 1180, .55, gt); ctx.filter = 'none'; rs();
    for (let i = 0; i < 6; i++) { ell(((i * 330 + gt * 40) % 1700) - 300, 1150 + (i % 3) * 70, 420, 60); ctx.fillStyle = 'rgba(160,180,220,.12)'; ctx.fill(); }
    rs();
  }
  // morph
  const edge = eio(prog(lt, 0, .5)); const grow = eob(prog(lt, .5, .95)); const goldA = prog(lt, .95, 1.4);
  const Y = lerp(760, 820, toNight) + Math.sin(gt * 1.8) * 12;
  if (lt < .5) heroCoin(540, 760, 250 + (Q.morph - Q.hero) * 14, Math.PI * 2 * 0 + edge * (Math.PI / 2 + Math.PI * 4), gt, 1);
  else {
    const s = lerp(1, .88, toNight);
    if (goldA < 1) bigDollar(540, Y, 640 * s, { sx: grow, sy: 1, silver: true, glow: .7 });
    if (goldA > 0) { sv(); ctx.globalAlpha = goldA; bigDollar(540, Y, 640 * s, { sx: grow, glow: 1 - toNight * .3 + .3 * Math.sin(gt * 3) * toNight, shine: ((lt - .9) * .6) % 1.6 }); rs(); }
    const b = lt - .5; if (b < .5) { sv(); ctx.globalAlpha = clamp(1 - b / .5); ctx.lineWidth = 26 * (1 - b); ctx.strokeStyle = '#eaf4ff'; circ(540, 760, 120 + b * 1500); ctx.stroke(); rs(); ctx.fillStyle = `rgba(255,255,255,${clamp(.85 - b * 2.2)})`; ctx.fillRect(0, 0, W, H); }
    if (goldA > 0 && goldA < 1) { sv(); ctx.globalCompositeOperation = 'lighter'; rays(540, Y, 16, 1500, gt * .3, `rgba(255,215,110,${.22 * Math.sin(goldA * Math.PI)})`, 1); rs(); }
  }
  // cliffhanger text
  const q = pop(lt, mys + .45, .45);
  if (q > 0) { sv(); ctx.translate(540, 300); ctx.scale(q * (1 + .06 * Math.sin(gt * 6)), q * (1 + .06 * Math.sin(gt * 6))); ctx.rotate(Math.sin(gt * 2) * .06); txt('?', 0, 0, 300, { fill: '#ffd54a', lw: 18, font: 'MontB' }); rs(); }
  // iris close on the $
  const ir = prog(lt, D - .65, D - .02);
  if (ir > 0) { sv(); ctx.fillStyle = '#000'; P(); ctx.rect(0, 0, W, H); ctx.arc(540, Y, lerp(1300, 0, eio(ir)), 0, TAU, true); ctx.fill('evenodd'); rs(); }
}

const SC2 = [A2, B2, C2, D2, E2, F2];

// ---------- captions (same look as the main film) ----------
const CHUNKS2 = (() => { const out = []; WORDS2.forEach((ws, li) => { let cur = []; const flush = () => { if (cur.length) out.push({ li, words: cur }); cur = []; }; ws.forEach(w => { cur.push(w); const len = cur.map(x => x.w).join(' ').length; if (cur.length >= 4 || len > 20 || /[,.?!…”]$/.test(w.w) && cur.length >= 2) flush(); }); flush(); }); out.forEach(c => c.t0 = c.words[0].t0); out.forEach((c, i) => { const nx = out[i + 1]; c.t1 = nx && nx.li === c.li ? nx.t0 : Math.min(VO2[c.li].end + .35, nx ? nx.t0 : 999); }); return out; })();
function subtitles2(t) {
  const c = CHUNKS2.find(c => t >= c.t0 - .03 && t < c.t1); if (!c) return;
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

// ---------- compositing ----------
function shotIdx(t) { for (let i = SHOTS.length - 2; i >= 0; i--) if (t >= SHOTS[i]) return i; return 0; }
function renderShot(i, t, g) { withCtx(g, () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, W, H); sv(); SC2[i](t - SHOTS[i], t); rs(); }); }
function draw2(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const i = shotIdx(t), tr = TR2[i], d = t - SHOTS[i];
  renderShot(i, t, ob);
  if (tr === 'iris' && d < .5) {
    renderShot(i - 1, t, oa); ctx.drawImage(OA, 0, 0);
    const r = lerp(0, 1250, ei(d / .5)); sv(); P(); ctx.arc(540, 960, r, 0, TAU); ctx.clip(); ctx.drawImage(OB, 0, 0); rs();
    sv(); ctx.lineWidth = 16; ctx.strokeStyle = '#fff3d6'; P(); ctx.arc(540, 960, r, 0, TAU); ctx.stroke(); rs();
  } else ctx.drawImage(OB, 0, 0);
  if (tr === 'flash' && d < .3) { ctx.fillStyle = `rgba(255,252,240,${Math.pow(1 - d / .3, 2) * .9})`; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = rg(540, 960, 600, 1250, ['rgba(0,0,0,0)', 'rgba(0,0,0,.42)']); ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(GRAIN[Math.floor(t * 24) % 4], 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = lg(0, 1440, 0, 1820, ['rgba(0,0,0,0)', 'rgba(0,0,0,.35)', 'rgba(0,0,0,0)']); ctx.fillRect(0, 1440, W, 380);
  subtitles2(t);
}

// ---------- sound cues ----------
function cues2() {
  const c = []; const A = (t, type, vol = 1) => c.push({ t: +t.toFixed(3), type, vol });
  A(.35, 'riser', .6); A(.6, 'impact_soft', .8); A(.95, 'whoosh', 1); A(1.0, 'paper', .8);
  A(1.6, 'quill', .4); A(2.45, 'pop', .6); A(Q.y500, 'stamp', 1); A(2.95, 'whoosh', .9);
  A(Q.town - .1, 'whoosh', .7); A(Q.town, 'crowd', .8); A(Q.town, 'birds', .5); A(Q.town, 'cart', .5);
  for (let k = 0; k < 6; k++) { const st = Q.town + k * .7 + .74 * .7; if (st < Q.mint - .1) A(st, 'anvil_small', .55); }
  for (let k = 0; k < 4; k++) A(Q.town + .3 + k * .8, 'pickaxe', .45);
  A(Q.town + .2, 'steps', .4); A(Q.silver - .15, 'coin_ding', .9);
  A(Q.mint - .25, 'whoosh', .7); A(Q.mint, 'fire', .9); A(Q.mint + .1, 'pour', 1); A(Q.mint + .65, 'sizzle', .9);
  A(Q.thaler - .5, 'swish', .6); A(Q.thaler, 'stamp_metal', 1.3); A(Q.thaler + .05, 'shimmer', .7);
  A(Q.hero - .1, 'whoosh', .7); A(Q.hero + .1, 'coin_spin', .6); A(Q.dollar - .05, 'flip', .8); A(Q.dollar, 'shimmer', .9);
  A(Q.morph, 'transform', 1.1); A(Q.morph + .5, 'impact', 1); A(Q.morph + .95, 'shimmer', .8);
  A(Q.mystery - .2, 'drone_hit', .9); A(Q.mystery, 'waves', .5); A(Q.mystery + .45, 'pop', .5); A(END2 - .8, 'heartbeat', .9);
  return c;
}

window.ready = (async () => { await window.ready; return true; })();
window.draw = draw2; window.END = END2; window.cues = cues2; window.SB = SHOTS; window.CHUNKS = CHUNKS2; window.VO = VO2;
