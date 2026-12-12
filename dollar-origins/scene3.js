// ===== SCENE 3 — "Silver Across the Ocean" (18.2 s) =====
// Picks up from Scene 2's last image (the $ over the night sea) and follows the silver:
// Thaler -> Atlantic map -> Spanish treasure fleet -> silver mine -> Mexico City mint -> close-ups -> colonial market.
// Loaded after engine.js + scenes.js + scene2.js; drawn on a local clock (0 = start of Scene 3).
const S3o = window.FILM.scenes[2], END3 = window.FILM.scenes[3] - S3o;
const w3 = (li, sub) => wAt(5 + li, sub) - S3o;                     // word time of narration lines 6-8, local clock
const L3 = [0, 1, 2].map(i => ({ start: TLL[5 + i].start - S3o, end: TLL[5 + i].end - S3o }));
const Q3 = {
  colonies: w3(0, 'colonies'), american: w3(0, 'American'), dollars: w3(0, 'dollars'),
  spanish: w3(1, 'Spanish'), silver: w3(1, 'silver'), many: w3(1, 'many'), mexico: w3(1, 'Mexico'),
  y1792: w3(2, '1792'), united: w3(2, 'United'), own: w3(2, 'own'), using: w3(2, 'using'), model: w3(2, 'model'),
};
const SH3 = [0, L3[0].end - .1, Q3.spanish - .1, Q3.many - .1, Q3.mexico + .7, Q3.y1792 - .12, END3];
const TR3 = ['irisOpen', 'whip', 'zoom', 'whip', 'flash', 'zoom'];

// ---------- shared helpers ----------
const MP = (lon, lat) => [mx(lon), my(lat)];
function catmull(pts, n = 14) { // smooth polyline through waypoints
  const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } }
  out.push(pts[pts.length - 1]); return out;
}
function along(p, f) { const q = partial(p, clamp(f)); const a = q[q.length - 1], b = q[Math.max(0, q.length - 2)]; return [a[0], a[1], Math.atan2(a[1] - b[1], a[0] - b[0])]; }
const RT_OUT = catmull([[-6, 37.4], [-15, 29], [-35, 22], [-61, 16], [-75, 19], [-82.4, 23.1]].map(p => MP(...p)));          // Seville -> Havana
const RT_HOME = catmull([[-96.1, 19.2], [-88, 22.5], [-82.4, 23.1], [-79.6, 27.5], [-66, 35], [-45, 38.5], [-28, 38.6], [-12, 37.8], [-6, 37.4]].map(p => MP(...p))); // Veracruz -> Havana -> Seville
const RT_COL = catmull([[-82.4, 23.1], [-79.8, 28], [-78.5, 33], [-75.6, 38.5], [-74, 40.5]].map(p => MP(...p)));          // Havana -> the colonies
const COLONY_PINS = [[-71.06, 42.36, 'BOSTON'], [-74.0, 40.71, 'NEW YORK'], [-75.16, 39.95, 'PHILADELPHIA'], [-76.3, 37.0, ''], [-79.93, 32.78, 'CHARLESTON']];
function miniShip(x, y, s, dir, t, sails = '#fbf1dc') {
  sv(); ctx.translate(x, y + Math.sin(t * 3) * 2 * s); ctx.rotate(Math.sin(t * 2.2) * .06); ctx.scale(s * dir, s);
  for (const [px, h] of [[-22, 46], [2, 58], [24, 40]]) { rr(px - 2, -h, 4, h, 1); fs('#6b4226', 3); P(); ctx.moveTo(px - 14, -h + 8); ctx.quadraticCurveTo(px + 6, -h * .55, px - 14, -10); ctx.lineTo(px + 14, -10); ctx.quadraticCurveTo(px + 22, -h * .55, px + 14, -h + 8); ctx.closePath(); fs(sails, 3); ctx.fillStyle = '#c42a2a'; ctx.fillRect(px - 1.5, -h + 14, 3, h - 28); }
  P(); ctx.moveTo(-42, -10); ctx.lineTo(44, -14); ctx.quadraticCurveTo(38, 8, 28, 12); ctx.lineTo(-32, 12); ctx.quadraticCurveTo(-42, 4, -42, -10); fs('#7a4528', 4);
  rs();
}
function wake(x, y, s, dir, t) { for (let i = 0; i < 5; i++) { const k = (t * 1.6 + i / 5) % 1; sv(); ctx.globalAlpha = (1 - k) * .6; ell(x - dir * (30 + k * 70) * s, y + 10 * s, (10 + k * 26) * s, (3 + k * 4) * s); ctx.fillStyle = '#fff'; ctx.fill(); rs(); } }
function pesoCoin(x, y, r, spin, gt, glowAmt = 1) { // Spanish dollar with the same metal treatment as Scene 2's hero Thaler
  coin(x, y, r, spin, 'peso', glowAmt);
  const sx = Math.max(.04, Math.abs(Math.cos(spin)));
  sv(); ctx.translate(x, y); ctx.scale(sx, 1); circ(0, 0, r); ctx.clip();
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(spin * .7 + .4); const off = ((spin * .45 % 2) + 2) % 2 - 1;
  const g = ctx.createLinearGradient(-r, 0, r, 0); [[0, 0], [.2, 0], [.32, .3], [.4, .05], [.62, 0], [.7, .2], [.76, 0], [1, 0]].forEach(([p, a]) => g.addColorStop(clamp(p + off * .3), `rgba(235,245,255,${a})`));
  ctx.fillStyle = g; ctx.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3); rs();
  ctx.fillStyle = lg(0, -r, 0, r, ['rgba(255,190,110,.14)', 'rgba(0,0,0,0)', 'rgba(110,170,255,.18)']); ctx.fillRect(-r, -r, r * 2, r * 2);
  rs();
  sv(); ctx.translate(x, y); ctx.scale(sx, 1); glow('#fff', 25); P(); ctx.arc(0, 0, r * .985, Math.PI * 1.05, Math.PI * 1.55); ctx.lineWidth = r * .035; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke(); noGlow(); rs();
  const hot = Math.pow(Math.max(0, Math.cos(spin * 2 - .3)), 6);
  if (hot > .05) { sv(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = hot; ctx.fillStyle = lg(x - r * 2.2, 0, x + r * 2.2, 0, ['rgba(230,240,255,0)', 'rgba(230,240,255,.8)', 'rgba(230,240,255,0)']); ctx.fillRect(x - r * 2.2, y - r * .45 - 4, r * 4.4, 8); rs(); sparkle(x - r * .35 * sx, y - r * .45, 46 * hot, 1); }
}
function pill(text, x, y, s, size, bg = 'rgba(0,0,0,.5)', col = '#fff', font = 'MontB', lw = 0) {
  if (s <= 0) return; sv(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = `${size}px ${font}`; const w = ctx.measureText(text).width + size * 1.1;
  rr(-w / 2, -size * .75, w, size * 1.5, size * .75); fs(bg, lw); txt(text, 0, size * .04, size, { fill: col, font }); rs();
}

// ---------- A/B: the $ turns back into the silver Thaler, which lands on the Atlantic ----------
function nightSea(gt, a) {
  sv(); ctx.globalAlpha = a;
  fillAll(lg(0, 0, 0, 1920, ['#02040c', '#0d1a36', '#1d3358', '#0a1224']));
  circ(820, 360, 70); fs('#f2f0dc', 0);
  for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(255,255,255,${.3 + .6 * Math.abs(Math.sin(gt * 1.5 + i))})`; circ(R(i) * 1080, R(i * 3) * 1000, 1 + R(i * 5) * 2); ctx.fill(); }
  ctx.fillStyle = '#0b1830'; ctx.fillRect(0, 1180, W, 800);
  sv(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const yy = 1195 + i * 14, w = 140 - i * 4 + Math.sin(gt * 2 + i) * 20; ctx.fillStyle = 'rgba(200,215,255,.25)'; ctx.fillRect(820 - w / 2 + Math.sin(i * 2.3 + gt) * 14, yy, w, 4); } rs();
  rs();
}
function mapCam(lt) {
  const e = eio(prog(lt, .75, 2.6)), d = eio(prog(lt, 3.1, SH3[1]));
  const c0 = MP(-10, 36), c1 = MP(-47, 30.5), c2 = MP(-70, 31);
  return { cx: lerp(lerp(c0[0], c1[0], e), c2[0], d), cy: lerp(lerp(c0[1], c1[1], e), c2[1], d), z: lerp(lerp(2.4, .84, e), 1.22, d) };
}
function B3(lt, gt) {
  const C = mapCam(lt), S = (p) => [540 + (p[0] - C.cx) * C.z, 960 + (p[1] - C.cy) * C.z];
  const rev = eio(prog(lt, .62, 1.25));                       // circular reveal of the map from the coin
  const seal = MP(-6, 37.4);                                   // where the coin lands: Seville, Spain
  // --- map layer ---
  const mapLayer = () => {
    sv(); cam(C.cx, C.cy, C.z);
    fillAll('#3a2416'); for (let k = -30; k < 60; k++) { ctx.fillStyle = k % 2 ? '#4a2f1d' : '#432a1a'; ctx.fillRect(-3000, k * 110, 9000, 108); }
    ctx.drawImage(MAPC, 0, 0);
    // sea tint + animated swell lines on the Atlantic
    sv(); ctx.globalAlpha = .55; for (let i = 0; i < 26; i++) { const x0 = mx(-78) + R(i * 5) * (mx(-12) - mx(-78)), y0 = my(46) + R(i * 9) * (my(12) - my(46)); const ph = gt * 1.3 + i; P(); for (let k = 0; k < 6; k++) ctx.lineTo(x0 + k * 14, y0 + Math.sin(ph + k * 1.2) * 4); ctx.lineWidth = 3; ctx.strokeStyle = '#7a8a8a'; ctx.stroke(); } rs();
    // the Thaler's landing spot glows: Spain, where the silver story continues
    const cr = prog(lt, 1.55, 2.2); if (cr > 0) { sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(seal[0], seal[1], 4, 120, [`rgba(255,240,200,${.7 * (1 - cr * .6)})`, 'rgba(255,240,200,0)']); circ(seal[0], seal[1], 120); ctx.fill(); rs(); }
    // routes: out to the Indies, home with silver, and on to the colonies
    const r1 = eo(prog(lt, 1.35, 3.0)), r2 = eo(prog(lt, 1.7, 3.6)), r3 = eo(prog(lt, Q3.colonies - .3, Q3.colonies + .9));
    ctx.setLineDash([14, 10]); ctx.lineDashOffset = -gt * 30;
    if (r1 > 0) strokePts(partial(RT_OUT, r1), 6, 'rgba(90,58,30,.8)');
    if (r2 > 0) strokePts(partial(RT_HOME, r2), 8, '#c8332f');
    if (r3 > 0) strokePts(partial(RT_COL, r3), 8, '#2f6fb0');
    ctx.setLineDash([]); ctx.lineDashOffset = 0;
    // silver coins flowing along the home route and into the colonies
    for (let i = 0; i < 9; i++) { const f = ((gt * .16 + i / 9) % 1); if (f > r2) continue; const [x, y] = along(RT_HOME, f); coin(x, y, 11, gt * 3 + i, 'peso'); }
    for (let i = 0; i < 4; i++) { const f = ((gt * .3 + i / 4) % 1); if (f > r3) continue; const [x, y] = along(RT_COL, f); coin(x, y, 10, gt * 3 + i, 'peso'); }
    // place markers
    const lab = (lon, lat, text, t0, dx = 0, dy = 44, col = '#5b3417') => { const p = pop(lt, t0, .4); if (p <= 0) return; const [x, y] = MP(lon, lat); sv(); ctx.translate(x, y); ctx.scale(p, p); circ(0, 0, 10); fs('#c8332f', 3, '#5a3a1e'); sv(); ctx.translate(dx, dy); ctx.scale(.8 / Math.max(.8, C.z), .8 / Math.max(.8, C.z)); ctx.font = '38px Bebas'; const w = ctx.measureText(text).width + 34; rr(-w / 2, -24, w, 48, 24); fs('#fff3d6', 4, '#5a3a1e'); txt(text, 0, 2, 38, { fill: col, ls: 2 }); rs(); rs(); };
    lab(-6, 37.4, 'SEVILLE · SPAIN', 1.4, -10, -46);
    lab(-96.1, 19.2, 'NEW SPAIN (MEXICO)', 1.9, 40, 46);
    lab(-82.4, 23.1, 'HAVANA', 2.3, -60, -44);
    // the 13 colonies light up
    const cg = prog(lt, Q3.colonies - .2, Q3.colonies + .4);
    if (cg > 0) {
      const coast = [[-67, 45], [-70.5, 43], [-70, 41.7], [-74, 40.6], [-75.5, 38.5], [-76, 36.5], [-77, 34.5], [-80.8, 32], [-81.5, 31], [-84, 32], [-80, 36], [-78, 39.5], [-74.5, 42.6], [-71.5, 45]].map(p => MP(...p));
      sv(); ctx.globalAlpha = cg * (.55 + .2 * Math.sin(gt * 5)); poly(coast); ctx.fillStyle = '#2f6fb0'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1f3b7a'; ctx.stroke(); rs();
      COLONY_PINS.forEach(([lo, la, nm], i) => { const p = pop(lt, Q3.colonies - .1 + i * .1, .35); if (p <= 0) return; const [x, y] = MP(lo, la); sv(); ctx.translate(x, y); ctx.scale(p * .9, p * .9); P(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-18, -22, -16, -44, 0, -44); ctx.bezierCurveTo(16, -44, 18, -22, 0, 0); fs('#ffd54a', 3); circ(0, -30, 6); fs('#1f3b7a', 0); rs(); });
    }
    // ships under sail
    if (r1 > .05) { const [x, y, a] = along(RT_OUT, clamp((lt - 1.5) / 4.6)); const d = Math.cos(a) < 0 ? -1 : 1; wake(x, y, .62, d, gt); miniShip(x, y, .62, d, gt); }
    for (let j = 0; j < 3; j++) { const f = clamp((lt - 1.8 - j * .35) / 4.3) * .62 + .02; if (r2 < .05) continue; const [x, y, a] = along(RT_HOME, f); const d = Math.cos(a) < 0 ? -1 : 1; wake(x, y, .7, d, gt + j); miniShip(x, y, .7, d, gt + j); }
    { const f = clamp((lt - Q3.colonies) / 2.6); if (f > 0) { const [x, y, a] = along(RT_COL, f); miniShip(x, y, .55, Math.cos(a) < 0 ? -1 : 1, gt + 4); } }
    rs();
    ctx.fillStyle = rg(540, 960, 450, 1250, ['rgba(0,0,0,0)', 'rgba(20,10,0,.6)']); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 3; i++) cloud(((i * 470 - lt * (180 + i * 50)) % 1700 + 1700) % 1700 - 300, 420 + i * 470, 1.4 + i * .2, 'rgba(255,255,255,.5)', .7 * rev);
  };
  if (rev < 1) nightSea(gt, 1);
  if (rev > 0) { sv(); if (rev < 1) { P(); ctx.arc(540, 830, rev * 1300, 0, TAU); ctx.clip(); } mapLayer(); rs(); if (rev < 1) { sv(); ctx.lineWidth = 14; ctx.strokeStyle = '#e8eef6'; glow('#fff', 30); circ(540, 830, rev * 1300); ctx.stroke(); noGlow(); rs(); } }
  // the hero coin: gold $ spins edge-on and comes back as the silver Thaler, then drops onto the sea chart
  const Y = 820 + Math.sin(gt * 1.8) * 12 * (1 - rev);
  if (lt < .42) { const sx = Math.cos(eio(lt / .42) * Math.PI / 2); bigDollar(540, Y, 560, { sx: Math.max(.03, sx), glow: .8 }); }
  else {
    const land = eio(prog(lt, .9, 1.6)), sp = S(seal);
    const x = lerp(540, sp[0], land), y = lerp(Y, sp[1], land), r = lerp(250, 18, land);
    const spin = lerp(Math.PI / 2, Math.PI * 4, eo(prog(lt, .42, 1.6)));
    if (land < 1) { if (land > 0) { ell(x, y + r * 1.1, r * .9, r * .14); ctx.fillStyle = `rgba(0,0,0,${.35 * land})`; ctx.fill(); } heroCoin(x, y, r, spin, gt, 1 - land * .6); }
    const b = lt - .42; if (b < .4) { sv(); ctx.globalAlpha = clamp(1 - b / .4); ctx.lineWidth = 22 * (1 - b); ctx.strokeStyle = '#eaf4ff'; circ(540, Y, 120 + b * 1400); ctx.stroke(); rs(); }
    const ld = lt - 1.6; if (ld >= 0 && ld < .5) { sv(); ctx.globalAlpha = 1 - ld / .5; ctx.lineWidth = 8; ctx.strokeStyle = '#fff3d6'; circ(sp[0], sp[1], 20 + ld * 260); ctx.stroke(); rs(); }
  }
  // "American dollars"? Not yet: a crossed-out bill over the colonies
  const ap = pop(lt, Q3.american - .15, .45);
  if (ap > 0) {
    const [px, py] = S(MP(-74, 40.7)); const bx = clamp(px + 40, 300, 780), by = clamp(py - 330, 380, 900);
    sv(); ctx.translate(bx, by); ctx.scale(ap, ap);
    P(); ctx.moveTo(-40, 150); ctx.lineTo(px - bx, py - by - 30); ctx.lineTo(40, 150); fs('#fff', 6);
    rr(-260, -170, 520, 330, 40); fs('#fff', 8);
    bill(0, -20, 380, -.06, 1, 1); txt('U.S. DOLLAR', 0, -118, 44, { fill: '#2b5a33', font: 'MontB' });
    const xp = prog(lt, Q3.dollars - .05, Q3.dollars + .45);
    if (xp > 0) { strokePts(partial([[-190, -120], [190, 90]], clamp(xp * 2)), 30, '#d42b2b'); if (xp > .5) strokePts(partial([[190, -120], [-190, 90]], clamp(xp * 2 - 1)), 30, '#d42b2b'); }
    const np = pop(lt, Q3.dollars + .45, .35); if (np > 0) { sv(); ctx.translate(0, 120); ctx.scale(np, np); ctx.rotate(-.06); txt('NOT YET INVENTED', 0, 0, 58, { fill: '#d42b2b', lw: 10, stroke: '#fff' }); rs(); }
    rs();
  }
  banner('SILVER ACROSS THE OCEAN', 540, 230, 1.2, lt, '#1f3b7a', 62);
}

// ---------- C: the Spanish treasure fleet at sea ----------
function C3(lt, gt) {
  const D = SH3[2] - SH3[1];
  sv(); cam(540 + lt * 30, 980, lerp(1.14, 1.0, eo(clamp(lt / D))));
  fillAll(lg(0, -200, 0, 1200, ['#2f6fc4', '#6fb0e8', '#bfe3f4', '#fff0c8']));
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(860, 420, 20, 520, ['rgba(255,245,200,.9)', 'rgba(255,230,160,.25)', 'rgba(255,230,160,0)']); circ(860, 420, 520); ctx.fill(); rays(860, 420, 14, 1300, gt * .05, 'rgba(255,240,190,.08)', 1); rs();
  cloud(160 - lt * 40, 300, 1.5, '#fff'); cloud(640 - lt * 25, 520, 1.1, '#fff', .9); cloud(1100 - lt * 35, 240, 1.3, '#fff');
  // horizon + distant ships with haze
  ctx.fillStyle = '#3d7fb4'; ctx.fillRect(-300, 1000, 1700, 1000);
  sv(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const y = 1010 + R(i) * 200, w = 40 + R(i * 2) * 140; ctx.fillStyle = `rgba(255,240,200,${.4 * Math.abs(Math.sin(gt * 2 + i))})`; ctx.fillRect(860 - w / 2 + Math.sin(i * 3) * 160, y, w, 5); } rs();
  for (const [x0, s, sp] of [[120, .3, 30], [360, .36, 22]]) { const x = x0 + lt * sp; galleon(x, 1010, s, gt + x0); sv(); ctx.fillStyle = 'rgba(190,220,240,.35)'; ctx.fillRect(x - 130, 820, 260, 200); rs(); }
  waves(gt, 1040, 1, ['#3a7bb0'], 10);
  // the hero galleon ploughs toward camera-right, spray at the bow
  const gx = lerp(470, 640, eo(clamp(lt / D))), gy = 1250;
  galleon(gx, gy, .95, gt);
  for (let i = 0; i < 14; i++) { const k = (gt * 1.8 + i / 14) % 1; sv(); ctx.globalAlpha = (1 - k) * .9; circ(gx + 300 + k * 120 + R(i) * 40, gy + 40 - Math.sin(k * Math.PI) * 120 - R(i * 3) * 40, 8 + R(i * 7) * 14); fs('#fff', 3, '#cfe6f5'); rs(); }
  waves(gt * 1.2, 1300, 4, ['#2f78a8', '#2a6b98', '#215b85', '#1b4c72'], 28);
  for (let i = 0; i < 10; i++) { const x = (i * 140 + gt * 80) % 1300 - 100, y = 1330 + (i % 4) * 90; sparkle(x, y, 16 * Math.abs(Math.sin(gt * 3 + i)), .8); }
  for (let i = 0; i < 4; i++) bird(320 + i * 70 + lt * 90, 600 + Math.sin(i * 2) * 40, 1.1, gt * 9 + i);
  rs();
  // silver chest on deck reads as the cargo
  banner('THE SPANISH TREASURE FLEET', 540, 230, .15, lt, '#c42a2a', 62);
  const cp = pop(lt, .5, .4); pill('CARGO: AMERICAN SILVER', 540, 360, cp, 40);
}

// ---------- D: inside a silver mine in New Spain ----------
function pickaxe(L) { rr(-6, L - 40, 12, 190, 5); fs('#8a5a32', 4); P(); ctx.moveTo(-95, L + 150); ctx.quadraticCurveTo(0, L + 118, 95, L + 150); ctx.quadraticCurveTo(0, L + 140, -95, L + 150); ctx.lineWidth = 16; ctx.strokeStyle = '#59606b'; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#a9b3bf'; ctx.stroke(); }
function swing(t, T, off) { const u = ((t / T + off) % 1 + 1) % 1; return { arm: u < .68 ? lerp(.7, 2.9, eio(u / .68)) : lerp(2.9, .7, ei((u - .68) / .32)), hit: u < .16 ? 1 - u / .16 : 0 }; }
function D3(lt, gt) {
  const VP = [540, 820];
  const [sx, sy] = shk(lt, [.62, 1.2], 8, .3);
  sv(); cam(540 + sx, 960 + sy, lerp(1.0, 1.12, eio(clamp(lt / 2))));
  fillAll(rg(VP[0], VP[1], 30, 1400, ['#1a100a', '#3a2618', '#24170f']));
  // rock walls
  for (let i = 0; i < 70; i++) { const x = R(i * 3.1) * 1200 - 60, y = R(i * 5.7) * 2000 - 40; const d = Math.hypot(x - VP[0], y - VP[1]); if (d < 260) continue; ell(x, y, 60 + R(i) * 90, 40 + R(i * 2) * 60, R(i * 4)); fs(i % 3 ? '#4d3424' : '#5b3f2b', 4, '#24170f'); }
  // glittering silver veins
  // glittering silver ore embedded in the rock
  const veins = [[[40, 700], [150, 820], [120, 960], [230, 1100], [190, 1260]], [[1040, 640], [930, 780], [980, 900], [870, 1050], [930, 1200]], [[380, 300], [470, 380], [560, 340], [690, 420]]];
  veins.forEach((v, j) => { const pts = catmull(v, 6); pts.forEach((p, k) => { if (k % 2) return; const rr_ = 16 + R(k + j * 40) * 18; ell(p[0] + (R(k * 3 + j) - .5) * 40, p[1] + (R(k * 5 + j) - .5) * 40, rr_, rr_ * .75, R(k)); fs(k % 4 ? '#b8c2cc' : '#e4ebf2', 4, '#3a4048'); }); v.forEach((p, k) => sparkle(p[0], p[1], 24 * Math.abs(Math.sin(gt * 3 + k + j * 2)), 1)); });
  // receding timber frames
  for (let k = 5; k >= 0; k--) {
    const f = 1 / (1 + k * .62), w = 1000 * f, h = 1300 * f, bx = VP[0] - w / 2, by = VP[1] + 640 * f;
    sv(); ctx.globalAlpha = 1; const dk = k * .14; ctx.filter = `brightness(${1 - dk})`;
    rr(bx - 26 * f, by - h, 52 * f, h, 6 * f); fs('#8a5a32', 7 * f); rr(bx + w - 26 * f, by - h, 52 * f, h, 6 * f); fs('#8a5a32', 7 * f); rr(bx - 60 * f, by - h - 30 * f, w + 120 * f, 60 * f, 6 * f); fs('#9a6a3a', 7 * f);
    ctx.filter = 'none'; rs();
    if (k === 1 || k === 3) { const lx = VP[0] + (k === 1 ? -230 : 150) * f, ly = by - h + 30 * f; P(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 60 * f); ctx.lineWidth = 4; ctx.strokeStyle = OUT; ctx.stroke(); rr(lx - 20 * f, ly + 60 * f, 40 * f, 56 * f, 8 * f); fs('#e8b33a', 5 * f); const fl = .85 + .15 * Math.sin(gt * 13 + k); sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(lx, ly + 88 * f, 5, 340 * f * fl, ['rgba(255,190,90,.75)', 'rgba(255,150,60,.2)', 'rgba(255,150,60,0)']); circ(lx, ly + 88 * f, 340 * f * fl); ctx.fill(); rs(); }
  }
  // rails converging into the dark + an ore cart rolling out
  ctx.fillStyle = '#2a1c12'; poly([[VP[0] - 60, VP[1] + 120], [VP[0] + 60, VP[1] + 120], [1100, 1950], [-20, 1950]]); ctx.fill();
  for (let i = 0; i < 12; i++) { const f = 1 / (1 + (11 - i) * .35 + ((lt * 1.2) % 1) * .0); const y = VP[1] + 640 * f + 20; ctx.fillStyle = '#5a3a24'; ctx.fillRect(VP[0] - 230 * f * 1.3, y, 460 * f * 1.3, 14 * f + 2); }
  for (const s of [-1, 1]) strokePts([[VP[0] + s * 30, VP[1] + 130], [VP[0] + s * 300, 1950]], 10, '#9aa3ad');
  const cf = lerp(.32, .72, eio(clamp(lt / 2.2))), cxp = VP[0], cyp = VP[1] + 640 * cf + 10;
  sv(); ctx.translate(cxp, cyp); ctx.scale(cf * 1.5, cf * 1.5);
  for (let i = 0; i < 8; i++) { circ(-110 + i * 30, -150 - (i % 3) * 14, 26); fs(i % 2 ? '#9aa3ad' : '#d3dbe4', 4); }
  poly([[-170, -150], [170, -150], [140, -30], [-140, -30]]); fs('#6b5a4e', 7); ctx.fillStyle = '#4a3c33'; ctx.fillRect(-150, -110, 300, 12);
  for (const s of [-1, 1]) { circ(s * 100, -20, 30); fs('#2b2320', 6); }
  for (let i = 0; i < 3; i++) sparkle(-80 + i * 80, -190, 22 * Math.abs(Math.sin(gt * 4 + i)), 1);
  rs();
  // miners swing at the silver veins
  const m1 = swing(lt, .82, .1), m2 = swing(lt, .82, .55);
  person({ x: 270, y: 1540, s: 1.3, dir: -1, shirt: '#7a4a2e', pants: '#3e3a4a', hat: 'miner', skin: SK[2], mustache: '#2b1a12', armF: m1.arm, armB: .4, leg: .15, brow: 2, holdFn: pickaxe, blink: (gt % 3.1) < .12 });
  person({ x: 830, y: 1500, s: 1.2, dir: 1, shirt: '#5a6a3a', pants: '#3b3350', hat: 'miner', skin: SK[3], armF: m2.arm, armB: .4, leg: .15, brow: 1, holdFn: pickaxe, blink: (gt % 2.6) < .12 });
  for (const [m, hx, hy] of [[m1, 95, 1160], [m2, 1000, 1110]]) if (m.hit > 0) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + gt; sparkle(hx + Math.cos(a) * 70 * (1 - m.hit), hy + Math.sin(a) * 70 * (1 - m.hit), 26 * m.hit, 1, '#fff6c0'); } sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(hx, hy, 4, 160, [`rgba(255,240,190,${.8 * m.hit})`, 'rgba(255,240,190,0)']); circ(hx, hy, 160); ctx.fill(); rs(); }
  dust(gt, 40, '#e8c89a', 7, .35);
  rs();
  banner('SILVER MINES · NEW SPAIN', 540, 230, .1, lt, '#8a5a1e', 62);
  pill('POTOSÍ · ZACATECAS · GUANAJUATO', 540, 360, pop(lt, .45, .4), 34);
}

// ---------- E: the Mexico City mint strikes Spanish dollars ----------
function E3(lt, gt) {
  const D = SH3[4] - SH3[3], strikes = [.38, 1.05, 1.72].filter(s => s < D);
  const [sx, sy] = shk(lt, strikes.map(s => s + .02), 16, .3);
  sv(); cam(540 + sx, 980 + sy, lerp(1.08, 1.0, eo(clamp(lt / D))));
  fillAll(lg(0, 0, 0, 1900, ['#8a4a30', '#b8643e', '#6a3422']));
  for (let i = 0; i < 3; i++) { const ax = 90 + i * 330; P(); ctx.arc(ax + 120, 560, 120, Math.PI, TAU); ctx.lineTo(ax + 240, 1080); ctx.lineTo(ax, 1080); ctx.closePath(); fs('#5a2a1c', 8); sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(ax + 120, 440, ax + 260, 1500, ['rgba(255,220,150,.32)', 'rgba(255,220,150,0)']); poly([[ax + 40, 470], [ax + 200, 470], [ax + 420, 1600], [ax + 150, 1600]]); ctx.fill(); rs(); }
  ctx.fillStyle = '#c98a5a'; ctx.fillRect(-200, 1330, 1500, 800); strokePts([[-200, 1330], [1300, 1330]], 8, OUT);
  for (let i = 0; i < 9; i++) strokePts([[-200 + i * 180, 1330], [-360 + i * 200, 1950]], 4, 'rgba(90,40,20,.35)');
  // screw press
  const hitK = strikes.reduce((a, s) => { const d = lt - s; return d >= -.25 && d < .35 ? (d < 0 ? 1 - Math.abs(d) / .25 : Math.max(0, 1 - d / .35)) : a; }, 0);
  const ang = lt * 5.2 + Math.sin(lt * 9.6) * .3, ramY = 1010 + hitK * 130;
  rr(300, 520, 70, 830, 8); fs('#7a4528', 8); rr(710, 520, 70, 830, 8); fs('#7a4528', 8); rr(250, 480, 580, 110, 12); fs('#8a5530', 8);
  rr(515, 560, 50, ramY - 560, 6); fs('#6c737d', 6); for (let k = 0; k < 14; k++) { const y = 600 + ((k * 34 + ang * 40) % (ramY - 620)); strokePts([[515, y], [565, y + 14]], 5, '#3a4048'); }
  rr(470, ramY, 140, 60, 10); fs('#59606b', 7);
  const bx = Math.cos(ang) * 390, bd = Math.sin(ang);
  const ballFn = s => { circ(540 + s * bx, 640, 46 + s * bd * 10); fs('#3a3f47', 7); circ(540 + s * bx - 14, 626, 12); fs('rgba(255,255,255,.4)', 0); };
  if (bd < 0) ballFn(1); else ballFn(-1);
  strokePts([[540 - bx, 640], [540 + bx, 640]], 26, OUT); strokePts([[540 - bx, 640], [540 + bx, 640]], 16, '#8a8f98');
  if (bd < 0) ballFn(-1); else ballFn(1);
  rr(430, 1150, 220, 190, 10); fs('#5a5f68', 8); ell(540, 1150, 70, 18); fs('#d8e0ea', 5);
  // workers heave the bar
  const pull = Math.sin(ang);
  person({ x: 170, y: 1560, s: 1.25, dir: 1, shirt: '#e9e2cf', pants: '#5a4a3a', hat: 'cap', capCol: '#a33a2a', skin: SK[2], armF: 1.5 + pull * .4, armB: 1.3 + pull * .4, leg: pull * .3, brow: -2, mouth: .3 });
  person({ x: 910, y: 1560, s: 1.25, dir: -1, shirt: '#d9c9a8', pants: '#3b3350', hat: 'cap', capCol: '#2f5d4a', skin: SK[3], mustache: '#1a1010', armF: 1.5 - pull * .4, armB: 1.3 - pull * .4, leg: -pull * .3, brow: -2 });
  // freshly struck coins leap into the tray
  rr(600, 1440, 330, 90, 16); fs('#8a5a32', 7);
  const pile = strikes.filter(s => lt > s + .55).length;
  for (let i = 0; i < 6 + pile * 4; i++) { const row = Math.floor(i / 6); ell(645 + (i % 6) * 48 + row * 18, 1440 - row * 18, 28, 11); fs('#dfe6ee', 4); }
  strikes.forEach(s => { const u = prog(lt, s + .05, s + .6); if (u <= 0 || u >= 1) return; const x = lerp(540, 770, u), y = 1140 - Math.sin(u * Math.PI) * 360 + u * 260; coin(x, y, 46, u * 14, 'peso', .6); });
  strikes.forEach(s => { const d = lt - s; if (d < 0 || d > .3) return; sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(540, 1150, 10, 420, [`rgba(255,250,230,${1 - d / .3})`, 'rgba(255,250,230,0)']); circ(540, 1150, 420); ctx.fill(); rs(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; sparkle(540 + Math.cos(a) * (60 + d * 700), 1150 + Math.sin(a) * (30 + d * 300), 26 * (1 - d / .3), 1, '#fff3b0'); } });
  rs();
  banner('CASA DE MONEDA · MÉXICO', 540, 230, .1, lt, '#1f7a4a', 62);
}

// ---------- F: close-ups of the Spanish silver dollar ----------
function F3(lt, gt) {
  const D = SH3[5] - SH3[4];
  fillAll(rg(540, 820, 60, 1300, ['#24456a', '#0f2238', '#060d18']));
  for (let i = 0; i < 18; i++) { sv(); ctx.globalCompositeOperation = 'lighter'; const x = R(i * 3) * 1080 + Math.sin(gt * .4 + i) * 40, y = R(i * 7) * 1500 + 100; ctx.fillStyle = rg(x, y, 0, 40 + R(i) * 70, ['rgba(180,210,255,.22)', 'rgba(180,210,255,0)']); circ(x, y, 40 + R(i) * 70); ctx.fill(); rs(); }
  const pb = eio(prog(lt, .55, 1.25));                               // macro -> reveal
  // stacks of pieces of eight in the background
  if (pb > 0) { sv(); ctx.globalAlpha = pb; for (const [x, n] of [[190, 9], [900, 12], [770, 6]]) for (let k = 0; k < n; k++) { ell(x, 1330 - k * 22, 120, 34); fs(k === n - 1 ? '#e8eef5' : '#b9c3ce', 5); } rs(); }
  const r = lerp(560, 250, pb), cx = lerp(470 + lt * 80, 540, pb), cy = lerp(900, 780, pb);
  pesoCoin(cx, cy, r, -.5 + lt * 1.1, gt, .8);
  // foreground out-of-focus coins drifting past
  sv(); ctx.filter = 'blur(10px)'; for (let i = 0; i < 3; i++) { const x = ((i * 430 + lt * 520) % 1500) - 200, y = 1250 + i * 160; coin(x, y, 120 - i * 15, gt + i * 2, 'peso', 0); } ctx.filter = 'none'; rs();
  pill('THE SPANISH SILVER DOLLAR', 540, 300, pop(lt, .7, .4), 46, '#c42a2a', '#fff6e0', 'Bebas', 6);
  pill('“PIECES OF EIGHT” · 8 REALES', 540, 1150, pop(lt, 1.0, .4), 38);
}

// ---------- G: a colonial market trades in Spanish silver; 1792 the U.S. copies it ----------
const SCALE_X = 540;
function G3(lt, gt) {
  const tU = Q3.united - SH3[5], tUse = Q3.using - SH3[5], tM = Q3.model - SH3[5], D = END3 - SH3[5];
  const [sx, sy] = shk(lt, [.3], 26, .5);
  sv(); cam(lerp(600, 540, eio(clamp(lt / 3))) + sx, lerp(1000, 1060, eio(clamp(lt / 4))) + sy, lerp(1.06, 1.16, eio(clamp(lt / D))));
  ctx.drawImage(STREET, 0, 0);
  cloud(200 + lt * 14, 320, 1, '#fff'); cloud(900 - lt * 10, 240, .8, '#fff');
  // passers-by behind the stall
  for (let i = 0; i < 3; i++) { const ph = gt * 7 + i * 2, x = ((i * 520 + lt * 110 * (i % 2 ? -1 : 1)) % 1500 + 1500) % 1500 - 200; person({ x, y: 1330, s: .8, dir: i % 2 ? -1 : 1, coat: ['#7a3a5a', '#3a6a4a', '#6a5a3a'][i], shirt: '#eee', pants: '#433', hat: i === 1 ? 'bonnet' : 'tricorn', dress: i === 1 ? '#9a6a8a' : undefined, skin: SK[i], leg: Math.sin(ph) * .8, bob: Math.abs(Math.sin(ph)) * 5, armB: -Math.sin(ph) * .4, armF: Math.sin(ph) * .4 }); }
  // stall: crates of tobacco and tea, the counter with a brass balance
  rr(120, 1180, 840, 70, 8); fs('#8a5a32', 8); ctx.fillStyle = '#6b4226'; ctx.fillRect(140, 1250, 800, 330); ctx.strokeStyle = OUT; ctx.lineWidth = 8; ctx.strokeRect(140, 1250, 800, 330);
  rr(150, 1050, 150, 130, 6); fs('#b8864e', 6); txt('TOBACCO', 225, 1115, 34, { fill: '#4a2a14' });
  rr(790, 1060, 140, 120, 6); fs('#c9a46a', 6); txt('TEA', 860, 1120, 40, { fill: '#4a2a14' });
  const coins1 = [.75, 1.6, 2.4].filter(t => lt > t + .45).length, tilt = clamp(coins1 / 3) * .16 - .05 + Math.sin(gt * 3) * .01;
  rr(SCALE_X - 10, 990, 20, 190, 4); fs('#c9952e', 5); rr(SCALE_X - 50, 1165, 100, 20, 6); fs('#c9952e', 5);
  sv(); ctx.translate(SCALE_X, 1000); ctx.rotate(tilt); rr(-160, -8, 320, 16, 6); fs('#e0b040', 5); rs();
  for (const s of [-1, 1]) { const px = SCALE_X + s * 150 * Math.cos(tilt), py = 1000 + s * 150 * Math.sin(tilt); strokePts([[px, py], [px - 40, py + 90]], 3, OUT); strokePts([[px, py], [px + 40, py + 90]], 3, OUT); ell(px, py + 92, 62, 14); fs('#e0b040', 5); if (s === 1) for (let k = 0; k < coins1; k++) { ell(px, py + 82 - k * 9, 30, 9); fs('#dfe6ee', 3); } else { rr(px - 34, py + 40, 68, 46, 6); fs('#b8864e', 4); } }
  // the buyer pays in Spanish silver, the merchant weighs it
  const hold = prog(lt, tU - .2, tU + .25);
  const payArm = [.75, 1.6, 2.4].reduce((a, t) => { const d = lt - t; return d > -.25 && d < .3 ? lerp(.6, 1.45, Math.sin(clamp((d + .25) / .55) * Math.PI)) : a; }, .6);
  person({ x: 300, y: 1620, s: 1.45, dir: 1, coat: '#2f5d9a', shirt: '#f1eadb', pants: '#e9dfc6', hat: 'tricorn', skin: SK[0], armF: lerp(payArm, 2.75, eo(hold)), armB: .15, blink: (gt % 3.3) < .12, mouth: hold > .5 ? .4 : 0, brow: 1,
    holdFn: L => coin(0, L + 26, lerp(24, 40, hold), Math.sin(gt * 2) * .3, 'peso', 0) });
  person({ x: 800, y: 1620, s: 1.45, dir: -1, coat: '#7a2a2a', shirt: '#f4ecd8', pants: '#3b3350', hat: 'cap', capCol: '#3a2a1a', skin: SK[1], mustache: '#5a3a1e', armF: .9 + Math.sin(gt * 2) * .1, armB: .3, mouth: lt > 2.2 ? .5 : 0, brow: lt > 2.2 ? 4 : 0, blink: (gt % 2.8) < .12 });
  [.75, 1.6, 2.4].forEach(t => { const u = prog(lt, t, t + .45); if (u <= 0 || u >= 1) return; const x = lerp(420, SCALE_X + 150, u), y = lerp(1060, 1080, u) - Math.sin(u * Math.PI) * 220; coin(x, y, 22, u * 12, 'peso', .5); });
  rs();
  // 1792 stamp
  const sp = prog(lt, .1, .4), small = eio(prog(lt, 1.4, 1.9));
  if (sp > 0) { const s = lerp(3.2, 1, eo(sp)) * lerp(1, .42, small); sv(); ctx.translate(lerp(540, 880, small), lerp(560, 360, small)); ctx.rotate(-.06 * small); ctx.scale(s, s); ctx.globalAlpha = sp; glow('rgba(255,200,60,.8)', 40); txt('1792', 0, 0, 300, { fill: '#ffd54a', lw: 22, ls: 10, shadow: 'rgba(0,0,0,.5)' }); noGlow(); rs(); }
  banner('COLONIAL AMERICA', lerp(540, 380, small), 230, .9, lt, '#1f3b7a', 62);
  // the model: Spanish dollar -> traced -> the new U.S. dollar
  const pv = eio(prog(lt, tU + .2, tU + .7));
  if (pv > 0) {
    sv(); ctx.globalAlpha = pv * .82; rr(40, 470, 1000, 520, 40); fs('#0e1f38', 0); ctx.strokeStyle = 'rgba(160,210,255,.25)'; ctx.lineWidth = 2; for (let x = 70; x < 1040; x += 50) { P(); ctx.moveTo(x, 480); ctx.lineTo(x, 980); ctx.stroke(); } rs();
    const lx = 280, rx = 800, cy = 720, r = 165;
    sv(); ctx.translate(lx, cy); ctx.scale(pv, pv); pesoCoin(0, 0, r, Math.sin(gt) * .15, gt, .6); rs();
    txt('SPANISH DOLLAR', lx, 925, 44, { fill: '#cfe8ff', ls: 3 });
    const sc = prog(lt, tUse - .1, tUse + .6); if (sc > 0 && sc < 1) { const x = lerp(lx - r, lx + r, sc); sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lg(x - 34, 0, x + 34, 0, ['rgba(80,220,255,0)', 'rgba(150,240,255,.85)', 'rgba(80,220,255,0)']); ctx.fillRect(x - 34, cy - r - 10, 68, r * 2 + 20); rs(); }
    const ar = eo(prog(lt, tUse + .3, tUse + .8)); if (ar > 0) { ctx.setLineDash([18, 12]); strokePts(partial([[lx + r + 20, cy], [rx - r - 30, cy]], ar), 9, '#9fe6ff'); ctx.setLineDash([]); if (ar > .95) { poly([[rx - r - 40, cy - 22], [rx - r - 6, cy], [rx - r - 40, cy + 22]]); fs('#9fe6ff', 0); } }
    const tr = prog(lt, tUse + .6, tM + .1); if (tr > 0) { ctx.strokeStyle = '#9fe6ff'; ctx.lineWidth = 8; glow('#66d9ff', 20); P(); ctx.arc(rx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * tr); ctx.stroke(); noGlow(); }
    const nc = prog(lt, tM - .05, tM + .45); if (nc > 0) { const e = eob(nc); coin(rx, cy, r * e, (1 - nc) * 6 + Math.sin(gt * 1.1) * .15, 'usd', e); if (nc < 1) { ctx.fillStyle = `rgba(200,240,255,${1 - nc})`; circ(rx, cy, r * 1.3); ctx.fill(); } }
    if (nc > 0) txt('U.S. DOLLAR', rx, 925, 44, { fill: '#ffd54a', ls: 3 });
    pill('USED AS THE MODEL', 540, 520, pop(lt, tM + .1, .4), 40, '#ffd54a', '#3a2410', 'MontB');
    if (nc >= 1) for (let i = 0; i < 5; i++) sparkle(rx + Math.cos(i * 1.3 + gt * 2) * 200, cy + Math.sin(i * 1.3 + gt * 2) * 200, 26 * Math.abs(Math.sin(gt * 4 + i)), 1);
  }
}

const SC3 = [B3, C3, D3, E3, F3, G3];
function cues3() {
  const c = []; const A = (t, type, vol = 1) => c.push({ t: +t.toFixed(3), type, vol });
  A(.05, 'shimmer', .6); A(.4, 'flip', .8); A(.5, 'transform', .7); A(.65, 'whoosh', .8); A(.75, 'paper', .8); A(1.6, 'stamp', .7);
  A(1.4, 'quill', .5); [1.4, 1.9, 2.3].forEach(t => A(t + .05, 'pop', .5)); A(1.8, 'waves', .5);
  A(Q3.colonies - .1, 'pop', .7); A(Q3.colonies + .2, 'pop', .5); A(Q3.colonies + .4, 'pop', .5);
  A(Q3.american - .15, 'pop', .8); A(Q3.dollars - .05, 'buzzer', .7);
  A(SH3[1] - .15, 'whoosh', .9); A(SH3[1], 'waves', 1); A(SH3[1] + .2, 'creak', .8); A(SH3[1] + .4, 'birds', .5);
  A(SH3[2] - .15, 'whoosh', .7); A(SH3[2], 'impact_soft', .6);
  for (const [T, off] of [[.82, .1], [.82, .55]]) for (let k = -1; k < 4; k++) { const t = SH3[2] + (k - off + 1) * T; if (t > SH3[2] + .05 && t < SH3[3] - .05) A(t, 'pickaxe', .6); }
  A(SH3[2] + .2, 'cart', .6);
  A(SH3[3] - .15, 'whoosh', .8); A(SH3[3] + .1, 'creak', .6);
  [.38, 1.05, 1.72].forEach(s => { if (SH3[3] + s < SH3[4] - .05) { A(SH3[3] + s, 'stamp_metal', 1.1); A(SH3[3] + s + .5, 'coin_ding', .6); } });
  A(SH3[4], 'shimmer', .9); A(SH3[4] + .1, 'coin_spin', .7); A(SH3[4] + .7, 'pop', .5);
  A(SH3[5] - .15, 'whoosh', .7); A(SH3[5] + .3, 'impact', 1.1); A(SH3[5] + .2, 'crowd', .6);
  [.75, 1.6, 2.4].forEach(t => A(SH3[5] + t + .45, 'coin_ding', .7));
  A(Q3.united, 'shimmer', .7); A(Q3.using - .1, 'scan', .7); A(Q3.using + .6, 'scan', .5); A(Q3.model, 'shimmer', 1); A(Q3.model + .1, 'pop', .6);
  return c.sort((a, b) => a.t - b.t);
}
window.FREEZE3 = () => G3(END3 - SH3[5] - .01, S3o + END3 - .01);
