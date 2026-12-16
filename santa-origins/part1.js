// ===== PART 1 — "Santa Was a Real Person" (4 scenes) =====
// 1 The Hook · 2 The Bishop of Myra · 3 Sinterklaas · 4 Across the Ocean (ends on a cliffhanger)
const A1 = SCN[0], A2 = SCN[1], A3 = SCN[2], A4 = SCN[3];
const Q = {
  real: wq(0, 0, 'real'), pole: wq(0, 1, 'Pole'), lived: wq(0, 1, 'lived'), turkey: wq(0, 1, 'Turkey'), back: wq(0, 2, 'back'), years: wq(0, 2, 'years'),
  myra: wq(1, 0, 'Myra'), bishop: wq(1, 0, 'bishop'), nicholas: wq(1, 0, 'Nicholas'), secret: wq(1, 1, 'secret'), gifts: wq(1, 1, 'gifts'),
  tossed: wq(1, 2, 'tossed'), gold: wq(1, 2, 'gold'), window: wq(1, 2, 'window'), landed: wq(1, 2, 'landed'), stockings: wq(1, 2, 'stockings'), fire: wq(1, 2, 'fire'),
  saint: wq(2, 0, 'saint'), spread: wq(2, 0, 'spread'), europe: wq(2, 0, 'Europe'), nl: wq(2, 1, 'Netherlands'), sinter: wq(2, 1, 'Sinterklaas'),
  december: wq(2, 2, 'December'), shoes: wq(2, 2, 'shoes'), fill: wq(2, 2, 'fill'), treats: wq(2, 2, 'treats'),
  dutch: wq(3, 0, 'Dutch'), ocean: wq(3, 0, 'ocean'), ny: wq(3, 0, 'York'), fast: wq(3, 1, 'fast'), santa: wq(3, 1, 'Santa'), nothing: wq(3, 2, 'nothing'), today: wq(3, 2, 'today'),
  red: wq(3, 3, 'red'),
};

// ================= Scene 1 — The Hook =================
const s1b = Q.lived - .15, s1c = LS(0, 2) - .2;
seg(A1.t0, s1b, (lt, t) => {      // a snowy Christmas Eve: the Santa everyone knows... is he real?
  nightSky(t); roofs(1500, t); snow(t, 90, .9);
  const z = 1 + lt * .02; sv(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000);
  const s = pop(t, A1.t0 + .25, .6); if (s > 0) { sv(); ctx.translate(540, 1330); ctx.scale(s, s); ctx.translate(-540, -1330);
    present(250, 1380, 170, 150, '#2f7a3e', '#ffd54a', -.1); present(840, 1380, 190, 170, '#2b4a9a', '#fff', .08);
    santa(540, 1380, 1.75, { wave: 1.9 + .35 * Math.sin(t * 6), t, mouth: .3 + .3 * Math.sin(t * 8), blink: (t % 3) < .12 }); rs(); }
  rs();
  // "a REAL person?" — spotlight + question mark
  const r = pop(t, Q.real - .05, .45); if (r > 0) { pill('A REAL PERSON?', 540, 330, r, 64, '#c8332f', '#fff6e0', 'MontB', 7); sv(); ctx.globalAlpha = .9; txt('?', 860 + Math.sin(t * 4) * 8, 640, 220 * r, { font: 'MontB', fill: '#ffd54a', lw: 14 }); rs(); }
  // North Pole sign gets crossed out
  const sp = pop(t, Q.pole - .2, .45); if (sp > 0) { sv(); ctx.translate(170, 1150); ctx.rotate(-.08); ctx.scale(sp, sp); rr(-10, -60, 20, 330, 6); fs('#f4f6ff', 6); for (let i = 0; i < 6; i++) { rr(-10, -40 + i * 50, 20, 22, 0); ctx.fillStyle = '#c8332f'; ctx.fill(); } rr(-140, -150, 280, 90, 14); fs('#f4efe4', 7); txt('NORTH POLE', 0, -102, 54, { fill: '#c8332f' }); rs();
    const x = prog(t, Q.pole + .25, Q.pole + .55); if (x > 0) { sv(); ctx.translate(170, 1048); ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.strokeStyle = '#c8332f'; P(); ctx.moveTo(-130, -40); ctx.lineTo(-130 + 260 * Math.min(1, x * 2), -40 + 80 * Math.min(1, x * 2)); ctx.stroke(); if (x > .5) { P(); ctx.moveTo(130, -40); ctx.lineTo(130 - 260 * (x - .5) * 2, -40 + 80 * (x - .5) * 2); ctx.stroke(); } rs(); } }
}, 'none', 'S1 night');
seg(s1b, s1c, (lt, t) => {        // ...he lived in a sunny town in Turkey
  const V = mapView(lerp(16, 31, eio(clamp(lt / 1.8))), lerp(46, 38, eio(clamp(lt / 1.8))), lerp(24, 52, eio(clamp(lt / 1.8))));
  drawMap(V, t);
  const [mx, my] = V.p(30.0, 36.25);
  const sun = pop(t, s1b + .3, .5); if (sun > 0) { sv(); ctx.translate(mx + 330, my - 520); ctx.scale(sun, sun); rays(0, 0, 14, 180, t * .5, 'rgba(255,213,74,.55)', 1); circ(0, 0, 70); fs('#ffd54a', 7); rs(); }
  pin(mx, my, 'MYRA', pop(t, s1b + .35, .45));
  const tk = pop(t, Q.turkey - .1, .45); if (tk > 0) { const [tx, ty] = V.p(34.5, 39.6); sv(); ctx.translate(tx, ty); ctx.scale(tk, tk); txt('TURKEY', 0, 0, 96, { fill: '#c8332f', lw: 12, stroke: '#fff6e0', ls: 6 }); rs(); }
  pill('NOT THE NORTH POLE', 540, 330, pop(t, s1b + .6, .4), 52, 'rgba(10,20,40,.7)', '#fff', 'MontB', 5);
}, 'whip', 'S1 map');
seg(s1c, A1.t1, (lt, t) => {      // back 1,700 years: a time tunnel and a rolling counter
  fillAll(rg(540, 900, 50, 1300, ['#3a2a5a', '#140c26', '#05030c']));
  for (let i = 0; i < 14; i++) { const k = ((i / 14 + lt * .45) % 1); sv(); ctx.globalAlpha = (1 - k) * .8; ctx.translate(540, 900); ctx.rotate(k * 2 + lt); ctx.lineWidth = 10 * (1 - k) + 2; ctx.strokeStyle = i % 2 ? '#ffd54a' : '#8a6ad8'; P(); ctx.arc(0, 0, 40 + k * 1000, 0, TAU * .82); ctx.stroke(); rs(); }
  const e = eio(prog(t, s1c + .3, Q.years + .3)), yr = Math.round(lerp(2026, 300, e));
  sv(); glow('rgba(255,200,80,.7)', 40); txt(yr < 400 ? '300 AD' : String(yr), 540, 880, 230, { fill: '#ffd54a', lw: 18 }); noGlow(); rs();
  pill('1,700 YEARS AGO', 540, 1130, pop(t, Q.years, .45), 60, '#c8332f', '#fff6e0', 'MontB', 7);
  sv(); ctx.translate(540, 520); circ(0, 0, 120); fs('#f4efe4', 8); for (let k = 0; k < 12; k++) { sv(); ctx.rotate(k * TAU / 12); rr(-4, -108, 8, 20, 2); ctx.fillStyle = OUT; ctx.fill(); rs(); }
  sv(); ctx.rotate(-lt * 9); rr(-6, -90, 12, 90, 6); fs(OUT, 0); rs(); sv(); ctx.rotate(-lt * 2); rr(-8, -60, 16, 60, 8); fs(OUT, 0); rs(); circ(0, 0, 12); fs('#c8332f', 4); rs();
}, 'zoom', 'S1 tunnel');
cue(A1.t0 + .25, 'pop', .8); cue(A1.t0 + .3, 'shimmer', .6); cue(Q.real - .05, 'impact_soft', .9); cue(Q.pole - .2, 'pop', .6); cue(Q.pole + .25, 'scratch', .8);
cue(s1b - .1, 'whoosh', .9); cue(s1b + .35, 'stamp', .7); cue(Q.turkey - .1, 'impact', .9); cue(s1c - .1, 'whoosh', .8); cue(s1c, 'tunnel', 1); cue(s1c + 1.5, 'tunnel', .8); cue(Q.years, 'impact', 1);

// ================= Scene 2 — The Bishop of Myra =================
function myraTown(t, sh = 0) {
  fillAll(lg(0, 0, 0, H, ['#7fc8ec', '#cdeefa']));
  sv(); ctx.translate(820, 330); rays(0, 0, 14, 260, t * .3, 'rgba(255,240,170,.35)', 1); circ(0, 0, 90); fs('#ffe07a', 7); rs();
  cloud(220 + t * 10 % 200, 300, .9); cloud(700 - t * 6, 520, .7);
  waves(1060, t, '#2f8fc0', 10); waves(1110, t + 1, '#2479a8', 8);
  P(); ctx.moveTo(0, 1180); ctx.quadraticCurveTo(540, 1110, W, 1180); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); fs('#e9d29a', 7);
  for (let i = 0; i < 6; i++) { const x = 60 + i * 180 + sh, h = 150 + R(i * 4) * 120, y = 1240 + (i % 2) * 30; rr(x, y - h, 150, h, 6); fs('#fbf6ea', 6); rr(x + 50, y - 70, 46, 70, 20); fs('#3a6fa8', 5); rr(x + 20, y - h + 30, 32, 32, 4); fs('#3a6fa8', 4); if (i % 3 === 1) { P(); ctx.arc(x + 75, y - h, 50, Math.PI, 0); fs('#e0e6f0', 6); } }
  for (const px of [120, 960]) { rr(px - 12, 1060, 24, 260, 10); fs('#8a5a34', 5); for (let k = 0; k < 6; k++) { sv(); ctx.translate(px, 1060); ctx.rotate(k * 1.05 + Math.sin(t * 2 + k) * .05); ell(70, 0, 80, 20); fs('#3f9a4a', 5); rs(); } }
}
const s2b = LS(1, 1) - .2, s2c = LS(1, 2) - .2, s2d = Q.landed - .2;
seg(A2.t0, s2b, (lt, t) => {       // Myra, c. 300 AD: the bishop walks into town
  myraTown(t);
  const wx = lerp(1250, 560, eo(prog(t, A2.t0 + .1, A2.t0 + 2.2)));
  bishop(wx, 1500, 1.75, { bob: Math.abs(Math.sin(t * 7)) * 8 * (1 - prog(t, A2.t0 + 2, A2.t0 + 2.3)), arm: .3 + .5 * pop(t, Q.nicholas, .4) * (1 + .2 * Math.sin(t * 5)), blink: (t % 3.3) < .12, dir: -1 });
  pill('MYRA · ABOUT 300 AD', 540, 300, pop(t, Q.myra - .1, .45), 56, '#1d3f6b', '#fff6e0', 'MontB', 6);
  pill('BISHOP NICHOLAS', 540, 420, pop(t, Q.nicholas - .1, .45), 64, '#c8332f', '#fff6e0', 'MontB', 7);
}, 'none', 'S2 myra');
seg(s2b, s2c, (lt, t) => {          // the secret gift-giver tiptoes through the night
  nightSky(t, '#0d1838', '#2b3f6e');
  for (let i = 0; i < 5; i++) { const x = -40 + i * 240; rr(x, 1100 - (i % 2) * 60, 200, 900, 6); fs('#c9cde0', 6); rr(x + 70, 1180 - (i % 2) * 60, 50, 60, 4); fs(i === 2 ? '#ffd76a' : '#2a3354', 5); }
  rr(0, 1500, W, 420, 0); fs('#3a4470', 0);
  const x = lerp(-150, 620, prog(t, s2b, s2c - .2));
  bishop(x, 1500, 1.6, { bob: Math.abs(Math.sin(t * 5)) * 18, arm: 1.5, hold: len => goldBag(0, len + 30, 1.1), look: 2 });
  const sh = pop(t, Q.secret - .5, .4); if (sh > 0) { sv(); ctx.translate(Math.min(x + 200, 840), 640); ctx.scale(sh, sh); P(); ctx.ellipse(0, 0, 150, 76, 0, 0, TAU); ctx.moveTo(-40, 60); ctx.lineTo(-90, 120); ctx.lineTo(10, 66); fs('#fff6e0', 7); txt('SHHH…', 0, 4, 74, { font: 'MontB', fill: OUT }); rs(); }
  pill('SECRET GIFTS', 540, 330, pop(t, Q.secret - .05, .45), 64, '#c8332f', '#fff6e0', 'MontB', 7);
}, 'dissolve', 'S2 secret');
const WIN = [700, 980];
seg(s2c, s2d, (lt, t) => {          // the bag of gold flies through a poor family's window
  nightSky(t, '#0d1838', '#2b3f6e', [220, 300]);
  rr(380, 760, 620, 1200, 6); fs('#bfae96', 7); P(); ctx.moveTo(350, 770); ctx.lineTo(690, 560); ctx.lineTo(1030, 770); ctx.closePath(); fs('#8a4a32', 7);
  for (let r = 0; r < 12; r++) { sv(); ctx.globalAlpha = .2; P(); ctx.moveTo(380, 820 + r * 90); ctx.lineTo(1000, 820 + r * 90); ctx.lineWidth = 3; ctx.strokeStyle = '#6b5a44'; ctx.stroke(); rs(); }
  rr(WIN[0] - 100, WIN[1] - 100, 200, 200, 8); fs('#ffcf6a', 8); rr(WIN[0] - 4, WIN[1] - 100, 8, 200, 0); ctx.fillStyle = OUT; ctx.fill();
  rr(WIN[0] - 100, WIN[1] - 4, 200, 8, 0); ctx.fill();
  bishop(230, 1500, 1.45, { arm: lerp(.2, 2.4, eob(prog(t, Q.tossed - .35, Q.tossed + .05))), look: 3 });
  const f = prog(t, Q.tossed, Q.gold + .5);
  if (f > 0 && f < 1) { const x = lerp(380, WIN[0], f), y = lerp(1000, WIN[1], f) - Math.sin(f * Math.PI) * 360; goldBag(x, y, 1.1, f * 8); for (let k = 0; k < 5; k++) sparkle(x - k * 30, y + k * 16, 14 - k * 2, 1 - k * .18, '#ffd54a'); }
  if (f >= 1) { sv(); ctx.globalAlpha = 1 - prog(t, Q.gold + .5, Q.gold + 1); for (let k = 0; k < 10; k++) sparkle(WIN[0] + Math.cos(k) * 120, WIN[1] + Math.sin(k * 2) * 120, 16, 1, '#ffd54a'); rs(); }
  pill('BAGS OF GOLD', 540, 330, pop(t, Q.gold - .05, .45), 64, '#e3a21a', OUT, 'MontB', 7);
}, 'whip', 'S2 window');
seg(s2d, A2.t1, (lt, t) => {        // ...and land in the stockings drying by the fire
  fillAll(lg(0, 0, 0, H, ['#4a2a2a', '#2a1616'])); rr(0, 1420, W, 500, 0); fs('#5b3b26', 0);
  fireplace(540, 1500, 840, t);
  const sw = Math.sin(t * 3) * .04;
  stocking(310, 1150, 1.5, '#c8332f', sw); stocking(540, 1150, 1.5, '#2f7a3e', -sw); stocking(770, 1150, 1.5, '#2b4a9a', sw);
  const d = prog(t, s2d, Q.stockings + .1); if (d < 1) goldBag(540, lerp(420, 1200, ei(d)), 1.5, d * 3);
  const hit = Q.stockings + .1; if (t > hit) { const k = prog(t, hit, hit + .8); for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * .3; coin(540 + Math.cos(a) * 260 * k, 1200 + Math.sin(a) * 300 * k + 300 * k * k, 34, t * 6 + i, 'gold', 1); } }
  const s = pop(t, Q.fire + .2, .5); if (s > 0) pill('THE FIRST STOCKINGS?', 540, 330, s, 60, '#c8332f', '#fff6e0', 'MontB', 7);
}, 'whip', 'S2 stockings');
cue(A2.t0 + .1, 'birds', .5); cue(A2.t0 + .2, 'waves', .6); cue(A2.t0 + .4, 'steps', .6); cue(Q.myra - .1, 'pop', .6); cue(Q.nicholas - .1, 'shimmer', .8);
cue(s2b, 'steps', .5); cue(Q.secret - .5, 'pop', .5); cue(s2c - .1, 'whoosh', .7); cue(Q.tossed, 'swish', .9); cue(Q.gold + .5, 'coins', .9);
cue(s2d - .1, 'whoosh', .7); cue(s2d, 'fire', .5); cue(Q.stockings + .1, 'coins', 1.1); cue(Q.stockings + .15, 'coin_ding', .8); cue(Q.fire + .2, 'pop', .6);

// ================= Scene 3 — Sinterklaas =================
const s3b = Q.spread - .2, s3c = LS(2, 1) - .2, s3d = LS(2, 2) - .2;
seg(A3.t0, s3b, (lt, t) => {       // Nicholas becomes a saint: a stained-glass halo portrait
  fillAll(rg(540, 900, 60, 1200, ['#3a2a6a', '#140c2a']));
  rays(540, 860, 24, 1200, t * .2, 'rgba(255,213,74,.08)', 1);
  const g = pop(t, A3.t0 + .1, .6) * 1.25; sv(); ctx.translate(540, 820); ctx.scale(g, g);
  P(); ctx.moveTo(-330, 520); ctx.lineTo(-330, -260); ctx.arc(0, -260, 330, Math.PI, 0); ctx.lineTo(330, 520); ctx.closePath(); fs('#1d3f6b', 14);
  sv(); ctx.clip(); const cols = ['#c8332f', '#2f7a3e', '#e3a21a', '#2b4a9a', '#8a4ad0']; for (let i = 0; i < 16; i++) { P(); ctx.moveTo(0, -100); ctx.arc(0, -100, 900, i / 16 * TAU, (i + 1) / 16 * TAU); ctx.closePath(); ctx.fillStyle = cols[i % 5]; ctx.globalAlpha = .35; ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); } rs();
  const h = pop(t, Q.saint - .1, .5); if (h > 0) { sv(); glow('rgba(255,220,120,.9)', 60); ctx.lineWidth = 22 * h; ctx.strokeStyle = '#ffd54a'; P(); ctx.arc(0, -170, 150, 0, TAU); ctx.stroke(); noGlow(); rs(); }
  bishop(0, 420, 1.15, { blink: (t % 3) < .1, staff: true, arm: .6 });
  rs();
  pill('SAINT NICHOLAS', 540, 300, pop(t, Q.saint - .05, .45), 66, '#e3a21a', OUT, 'MontB', 7);
}, 'zoom', 'S3 saint');
seg(s3b, s3c, (lt, t) => {          // his story spreads across Europe
  const V = mapView(14, 47, 32); drawMap(V, t);
  const [mx, my] = V.p(30.0, 36.25); pin(mx, my, 'MYRA', 1, '#c8332f', 34);
  const CITIES = [[12.5, 41.9], [16.9, 41.1], [23.7, 38], [4.9, 52.4], [2.35, 48.85], [13.4, 52.5], [-3.7, 40.4], [16.4, 48.2], [10, 53.5], [21, 52.2], [-0.1, 51.5], [18, 59.3], [30.5, 50.4], [14.4, 50.1]];
  CITIES.forEach(([lo, la], i) => { const [x, y] = V.p(lo, la), d = Math.hypot(lo - 30, la - 36.25); const tt = s3b + .25 + d * .07;
    if (t > tt) { const k = prog(t, tt, tt + .8); strokePts(partial([[mx, my - 60], [x, y]], k), 6, 'rgba(255,213,74,.75)'); if (k >= 1) { const p = pop(t, tt + .8, .3); circ(x, y, 18 * p); fs('#ffd54a', 5); sparkle(x, y - 30, 12 * p, .8, '#fff'); } } });
  pill('ALL ACROSS EUROPE', 540, 300, pop(t, Q.europe - .1, .45), 60, '#1d3f6b', '#fff6e0', 'MontB', 6);
}, 'whip', 'S3 spread');
function dutchStreet(t) {
  nightSky(t, '#0b1530', '#2a3f78', [860, 300]);
  const C = ['#8a3a2e', '#6b4a2e', '#3a5a7a', '#7a2e3a', '#4a6a3a', '#8a5a2e'];
  for (let i = 0; i < 6; i++) { const x = -20 + i * 185, h = 520 + R(i * 2) * 160, y = 1420, col = C[i];
    P(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); for (let k = 0; k < 4; k++) { ctx.lineTo(x + 20 + k * 20, y - h - k * 30); ctx.lineTo(x + 40 + k * 20, y - h - k * 30); } ctx.lineTo(x + 185 - 40 - 3 * 20 + 60, y - h - 90); for (let k = 3; k >= 0; k--) { ctx.lineTo(x + 185 - 20 - k * 20, y - h - k * 30); ctx.lineTo(x + 185 - 40 - k * 20 + 20, y - h - k * 30); } ctx.lineTo(x + 185, y - h); ctx.lineTo(x + 185, y); ctx.closePath(); fs(col, 7);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { rr(x + 32 + c * 70, y - h + 60 + r * 150, 50, 80, 4); fs(R(i * 9 + r * 3 + c) > .4 ? '#ffd76a' : '#1d2540', 5); } }
  rr(0, 1420, W, 120, 0); fs('#24406a', 6); waves(1450, t, '#2a5a8a', 6); rr(0, 1540, W, 400, 0); fs('#4a4a5a', 6);
}
seg(s3c, s3d, (lt, t) => {          // the Netherlands: Sinterklaas rides a white horse over the rooftops
  dutchStreet(t); snow(t, 50, .7);
  const x = lerp(-250, 1300, prog(t, s3c - .2, s3d + .3)), y = 760 + Math.sin(t * 3) * 10;
  horse(x, y + 200, 1.0, t, { walk: true, saddle: true });
  bishop(x - 10, y - 10, .98, { robe: '#c4252e', mitre: '#c4252e', beard: '#fbfbf6', long: true, staff: true, arm: .9 + .3 * Math.sin(t * 5) });
  pill('THE NETHERLANDS', 540, 280, pop(t, Q.nl - .1, .45), 56, '#e26a1a', '#fff6e0', 'MontB', 6);
  const s = pop(t, Q.sinter - .05, .5); if (s > 0) { sv(); ctx.translate(540, 1170); ctx.rotate(-.04); ctx.scale(s, s); rr(-380, -80, 760, 160, 24); fs('#c8332f', 9); txt('SINTERKLAAS', 0, 8, 120, { fill: '#fff6e0', ls: 6 }); rs(); }
}, 'zoom', 'S3 sinterklaas');
seg(s3d, A3.t1, (lt, t) => {        // shoes by the fire, with a carrot for the horse... filled with treats
  fillAll(lg(0, 0, 0, H, ['#4a2a2a', '#2a1616'])); rr(0, 1360, W, 560, 0); fs('#6b4226', 0);
  for (let i = 0; i < 10; i++) { sv(); ctx.globalAlpha = .2; P(); ctx.moveTo(0, 1380 + i * 56); ctx.lineTo(W, 1380 + i * 56); ctx.lineWidth = 3; ctx.strokeStyle = '#2b1a10'; ctx.stroke(); rs(); }
  fireplace(540, 1330, 760, t);
  const cal = pop(t, Q.december - .15, .45); if (cal > 0) { sv(); ctx.translate(850, 560); ctx.rotate(.06); ctx.scale(cal, cal); rr(-120, -140, 240, 280, 14); fs('#fff6e0', 7); rr(-120, -140, 240, 70, 14); fs('#c8332f', 7); txt('DECEMBER', 0, -104, 44, { fill: '#fff' }); txt('5', 0, 30, 150, { fill: OUT }); rs(); }
  const xs = [200, 420, 660, 880];
  xs.forEach((x, i) => { const s = pop(t, Q.shoes - .2 + i * .12, .4); if (s <= 0) return; sv(); ctx.translate(x, 1470); ctx.scale(s, s); ctx.translate(-x, -1470); shoe(x, 1470, 1.6, ['#c08a4a', '#8a5a2e', '#d8b070', '#a0603a'][i]); if (i % 2 === 0) carrot(x + 10, 1340, 1.4, .9); rs();
    const f = pop(t, Q.treats - .3 + i * .1, .4); if (f > 0) { sv(); ctx.translate(x - 30, 1390); ctx.scale(f * 1.4, f * 1.4); i % 2 ? candy(0, -10, 1, .2) : (coin(-10, 0, 26, t * 2, 'gold', .6), present(30, 14, 54, 46, '#2f7a3e', '#ffd54a', .2)); rs(); } });
  for (let k = 0; k < 2; k++) { const peek = eo(prog(t, s3d + .4 + k * .3, s3d + 1 + k * .3)); kid(90 + k * 900, 1180 + (1 - peek) * 500, 1.05, { dir: k ? -1 : 1, shirt: k ? '#c8332f' : '#2f7a3e', dress: k ? '#c8332f' : undefined, look: 3, mouth: .4 }); }
  pill('TREATS!', 540, 330, pop(t, Q.treats, .45), 70, '#2f7a3e', '#fff6e0', 'MontB', 7);
}, 'whip', 'S3 shoes');
cue(A3.t0, 'shimmer', .8); cue(Q.saint - .1, 'impact_soft', 1); cue(s3b - .1, 'whoosh', .7); for (let k = 0; k < 6; k++) cue(s3b + .5 + k * .25, 'pop', .35);
cue(s3c - .1, 'whoosh', .8); for (let k = 0; k < 8; k++) cue(s3c + .2 + k * .45, 'steps', .35); cue(Q.sinter - .05, 'impact', .9);
cue(s3d - .1, 'whoosh', .7); cue(s3d, 'fire', .5); cue(Q.december - .15, 'paper', .7); for (let i = 0; i < 4; i++) { cue(Q.shoes - .2 + i * .12, 'pop', .4); cue(Q.treats - .3 + i * .1, 'coin_ding', .45); }

// ================= Scene 4 — Across the Ocean =================
const s4b = LS(3, 1) - .2, s4c = LS(3, 2) - .2, s4d = LS(3, 3) - .2;
const RT = (V) => catmull([[4.9, 52.4], [-2, 50.5], [-15, 48], [-35, 45], [-55, 42.5], [-74, 40.7]].map(p => V.p(...p)));
seg(A4.t0, s4b, (lt, t) => {        // Dutch settlers sail Sinterklaas to New York
  const V = mapView(-35, 46, 11.6); drawMap(V, t);
  const rt = RT(V), f = prog(t, Q.dutch - .3, Q.ny + .2);
  sv(); ctx.setLineDash([22, 16]); strokePts(partial(rt, f), 8, '#fff6e0'); ctx.setLineDash([]); rs();
  const [nx, ny] = V.p(4.9, 52.4); pin(nx, ny, 'NETHERLANDS', pop(t, A4.t0 + .2, .4), '#e26a1a', 32, -150);
  const [yx, yy] = V.p(-74, 40.7); pin(yx, yy, 'NEW YORK', pop(t, Q.ny - .1, .45), '#2b4a9a', 40, 110);
  const [x, y] = along(rt, f); ship(x, y - 10, .75, -1, t, '#fbf1dc', true);
  const ic = pop(t, Q.dutch + .3, .4); if (ic > 0) { sv(); ctx.translate(x, y - 260); ctx.scale(ic * .5, ic * .5); bishop(0, 0, 1, { robe: '#c4252e', mitre: '#c4252e', beard: '#fbfbf6', long: true, staff: false }); rs(); }
  pill('ACROSS THE ATLANTIC', 540, 300, pop(t, Q.ocean - .1, .45), 56, '#1d3f6b', '#fff6e0', 'MontB', 6);
}, 'zoom', 'S4 voyage');
seg(s4b, s4c, (lt, t) => {          // SINTERKLAAS said fast... SANTA CLAUS
  fillAll(rg(540, 900, 50, 1200, ['#c8332f', '#7a1418']));
  rays(540, 900, 20, 1300, t * .6, 'rgba(255,255,255,.08)', 1);
  const A = 'SINTERKLAAS', B = 'SANTA CLAUS', m = eio(prog(t, Q.santa - .35, Q.santa + .1)), sp = prog(t, Q.fast - .2, Q.santa - .3);
  const jit = sp * (1 - m) * 10;
  ctx.font = '170px Bebas'; const wa = ctx.measureText(A).width, wb = ctx.measureText(B).width;
  for (let i = 0; i < 11; i++) {
    const ca = A[i], cb = B[i], xa = 540 - wa / 2 + ctx.measureText(A.slice(0, i)).width + ctx.measureText(ca).width / 2, xb = 540 - wb / 2 + ctx.measureText(B.slice(0, i)).width + ctx.measureText(cb).width / 2;
    const x = lerp(xa, xb, m) + Math.sin(t * 40 + i) * jit, y = 860 + Math.cos(t * 37 + i * 2) * jit - Math.sin(m * Math.PI) * 60 * Math.sin(i);
    const ch = m < .5 ? ca : cb; sv(); ctx.translate(x, y); const sc = 1 + Math.sin(m * Math.PI) * .25; ctx.scale(sc, sc); txt(ch, 0, 0, 170, { fill: m < .5 ? '#fff6e0' : '#ffd54a', lw: 14 }); rs();
    ctx.font = '170px Bebas';
  }
  if (sp > 0 && m < 1) for (let k = 0; k < 6; k++) { sv(); ctx.globalAlpha = .5 * (1 - m); rr(60 + R(k * 3 + Math.floor(t * 12)) * 300, 700 + k * 60, 200 + R(k) * 300, 8, 4); ctx.fillStyle = '#fff'; ctx.fill(); rs(); }
  pill('SAY IT FAST…', 540, 360, pop(t, Q.fast - .3, .4), 60, 'rgba(0,0,0,.45)', '#fff', 'MontB', 0);
  if (m >= 1) for (let k = 0; k < 8; k++) sparkle(540 + Math.cos(k * .8) * 460, 860 + Math.sin(k * 1.7) * 150, 18 * pop(t, Q.santa + .1, .4), 1, '#fff');
}, 'whip', 'S4 name');
seg(s4c, s4d, (lt, t) => {          // ...but he looked nothing like today's Santa
  fillAll(lg(0, 0, 0, H, ['#1d2a4a', '#0d1426']));
  rr(0, 0, 540, H, 0); ctx.fillStyle = 'rgba(255,213,74,.06)'; ctx.fill();
  bishop(270, 1380, 1.3, { robe: '#c4252e', mitre: '#c4252e', beard: '#fbfbf6', long: true, blink: (t % 3) < .1 });
  pill('THEN', 270, 420, pop(t, s4c + .2, .4), 60, '#e3a21a', OUT, 'MontB', 6);
  const r = pop(t, Q.today - .2, .5); if (r > 0) { sv(); ctx.globalAlpha = r; ctx.filter = 'brightness(0)'; santa(810, 1380, 1.25, { wave: .3, t }); ctx.filter = 'none'; rs(); txt('?', 810, 880, 240 * r, { font: 'MontB', fill: '#ffd54a', lw: 14 }); pill('TODAY', 810, 420, r, 60, '#c8332f', '#fff6e0', 'MontB', 6); }
  const ne = pop(t, Q.nothing - .1, .45); if (ne > 0) { sv(); ctx.translate(540, 1150); ctx.scale(ne, ne); circ(0, 0, 80); fs('#fff6e0', 8); txt('≠', 0, 8, 130, { font: 'MontB', fill: '#c8332f' }); rs(); }
}, 'zoom', 'S4 then-now');
seg(s4d, A4.t1, (lt, t) => {        // so who gave him the red suit? (spotlight on an empty red suit)
  fillAll('#07070d');
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(540, 0, 540, 1400, ['rgba(255,240,200,.28)', 'rgba(255,240,200,.05)']); P(); ctx.moveTo(420, 0); ctx.lineTo(660, 0); ctx.lineTo(920, 1400); ctx.lineTo(160, 1400); ctx.closePath(); ctx.fill(); rs();
  ell(540, 1400, 380, 50); ctx.fillStyle = 'rgba(255,240,200,.12)'; ctx.fill();
  const sway = Math.sin(t * 1.6) * .04, z = 1 + lt * .03; sv(); ctx.translate(540, 520); ctx.scale(z, z); ctx.rotate(sway);
  P(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(26, -96, 0, -110); ctx.lineWidth = 10; ctx.strokeStyle = '#c0c4cc'; ctx.stroke(); P(); ctx.moveTo(-200, 30); ctx.lineTo(0, -60); ctx.lineTo(200, 30); ctx.lineWidth = 14; ctx.strokeStyle = '#8a5a34'; ctx.stroke();
  P(); ctx.moveTo(-190, 30); ctx.quadraticCurveTo(0, -40, 190, 30); ctx.lineTo(240, 500); ctx.quadraticCurveTo(0, 540, -240, 500); ctx.closePath(); fs('#d0312d', 8);
  rr(-250, 440, 500, 70, 30); fs('#fbf7f0', 7); rr(-18, 0, 36, 460, 14); fs('#fbf7f0', 5); rr(-245, 300, 490, 56, 8); fs('#241a1a', 6); rr(-40, 290, 80, 76, 10); fs('#ffd54a', 6);
  for (const sx of [-1, 1]) { sv(); ctx.scale(sx, 1); P(); ctx.moveTo(180, 30); ctx.quadraticCurveTo(290, 100, 300, 380); ctx.lineTo(230, 390); ctx.quadraticCurveTo(220, 180, 170, 120); ctx.closePath(); fs('#d0312d', 7); rr(220, 360, 90, 44, 18); fs('#fbf7f0', 6); rs(); }
  rs();
  const q = pop(t, Q.red - .3, .5); if (q > 0) for (let k = 0; k < 3; k++) { sv(); ctx.translate([200, 880, 820][k], [460, 380, 1080][k] + Math.sin(t * 3 + k) * 12); ctx.rotate([-.2, .2, .15][k]); txt('?', 0, 0, [150, 200, 120][k] * q, { font: 'MontB', fill: '#ffd54a', lw: 12 }); rs(); }
}, 'flash', 'S4 red suit');
cue(A4.t0, 'waves', .8); cue(A4.t0 + .2, 'pop', .5); cue(Q.dutch, 'creak', .7); cue(Q.ny - .1, 'stamp', .9); cue(s4b - .1, 'whoosh', .9);
cue(Q.fast - .2, 'rattle', .7); cue(Q.santa - .35, 'riser_short', .8); cue(Q.santa + .05, 'impact', 1.1); cue(Q.santa + .1, 'shimmer', .9);
cue(s4c - .1, 'whoosh', .8); cue(Q.today - .2, 'drone_hit', .7); cue(Q.nothing - .1, 'stamp', .8); cue(s4d, 'impact', 1); cue(s4d + .1, 'drone_hit', .8); cue(Q.red - .3, 'heartbeat', .8);

// ---------- Part 1 ending card: TO BE CONTINUED ----------
const CARD1 = LE(3, 3) + .25;
OVERLAY = t => {
  const lt = t - CARD1; if (lt < 0) return;
  sv(); ctx.globalAlpha = .72 * eo(clamp(lt / .45)); fillAll('#05070d'); rs();
  sv(); ctx.globalAlpha = clamp(lt / .5); rays(540, 840, 18, 1300, lt * .25, 'rgba(255,213,74,.07)', 1); rs();
  const s = pop(lt, .05, .45);
  if (s > 0) { sv(); ctx.translate(540, 700); ctx.scale(s, s); glow('rgba(255,190,60,.7)', 40); txt('TO BE', 0, -95, 150, { fill: '#ffd54a', lw: 14, ls: 8 }); txt('CONTINUED…', 0, 50, 150, { fill: '#ffd54a', lw: 14, ls: 8 }); noGlow(); rs(); }
  pill('PART 2  ▶', 540, 930, pop(lt, .35, .4), 64, '#c8332f', '#fff6e0', 'MontB', 7);
  [['1823', 330], ['1860s', 540], ['1931', 750]].forEach(([s2, x], k) => pill(s2, x, 1110, pop(lt, .7 + k * .18, .35), 54, 'rgba(255,255,255,.12)', '#fff', 'MontB', 4));
  const a = clamp((lt - 1.2) / .5); if (a > 0) { sv(); ctx.globalAlpha = a; txt('WHO GAVE SANTA HIS RED SUIT?', 540, 1250, 54, { fill: '#e8dcc0', ls: 4 }); rs(); }
};
cue(CARD1, 'impact', 1); cue(CARD1 + .35, 'pop', .7); for (let k = 0; k < 3; k++) cue(CARD1 + .7 + k * .18, 'pop', .4);
window.PARTINFO = { part: 1, card: CARD1 };
