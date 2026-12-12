// ===== SCENE 6 — "The Gold Window Closes" (19.6 s) =====
// Gold bar chained to dollar bills -> 1971 -> Nixon's televised address -> the gold window slams shut ->
// the chain between the dollar and gold snaps -> bills float free of the gold -> a lone bill in the dark (Scene 7 freezes on it).
// Local clock: 0 = start of Scene 6.
const S6o = window.FILM.scenes[5], END6 = window.FILM.scenes[6] - S6o;
const L6 = window.FILM.scene6.map(L => ({ ...L, start: L.start - S6o, end: L.end - S6o }));
const WORDS6 = L6.map(L => {
  const toks = L.text.split(/\s+/); const dur = L.end - L.start;
  const pauses = toks.map((w, i) => i === toks.length - 1 ? 0 : /[,:]$/.test(w) ? .22 : /[.?!…]$/.test(w) ? .32 : 0);
  const wts = toks.map(w => SPOKEN_W[w] || (w.replace(/[^a-z0-9]/gi, '').length + 2));
  const sp = dur - pauses.reduce((a, b) => a + b, 0); const tw = wts.reduce((a, b) => a + b, 0);
  let t = L.start; return toks.map((w, i) => { const o = { w, t0: t, t1: t + wts[i] / tw * sp }; t = o.t1 + pauses[i]; return o; });
});
const w6 = (li, sub) => { const f = WORDS6[li].find(o => o.w.toLowerCase().includes(sub.toLowerCase())); return f ? f.t0 : L6[li].start; };
const Q6 = {
  y1971: w6(0, '1971'), changed: w6(0, 'changed'), nixon: w6(1, 'Nixon'), shocking: w6(1, 'shocking'), united: w6(1, 'United'), stopped: w6(1, 'stopped'),
  exchanged: w6(1, 'exchanged'), gold2: w6(1, 'gold'), longer: w6(2, 'longer'), backed: w6(2, 'backed'), gold3: w6(2, 'gold'),
  moment: w6(3, 'moment'), value: w6(3, 'value'), trust: w6(3, 'trust'), government: w6(3, 'government'), economy: w6(3, 'economy'),
};
const SH6 = [0, Q6.y1971 - .3, L6[1].start - .15, Q6.united - .2, L6[2].start - .2, L6[3].start - .2, END6];
const TR6 = ['zoom', 'flash', 'zoom', 'whip', 'flash', 'zoom'];

// ---------- shared props ----------
function goldBar(x, y, s, rot = 0, glowA = 0) {
  sv(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (glowA > 0) { sv(); ctx.globalAlpha *= glowA; ctx.fillStyle = rg(0, 0, 20, 260, ['rgba(255,210,90,.6)', 'rgba(255,210,90,0)']); circ(0, 0, 260); ctx.fill(); rs(); }
  poly([[-150, 50], [150, 50], [112, -50], [-112, -50]]); fs(lg(-150, -50, 150, 50, ['#fff3b0', '#f0c040', '#b07a14']), 8, '#5a3a0a');
  poly([[-112, -50], [112, -50], [96, -66], [-96, -66]]); fs('#fff0a0', 6, '#5a3a0a');
  txt('FINE GOLD', 0, 2, 34, { fill: '#8a5a12' }); txt('999.9', 0, 32, 22, { fill: '#8a5a12', font: 'MontB' });
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,255,255,.35)'; poly([[-90, 44], [-60, 44], [-30, -44], [-56, -44]]); ctx.fill(); rs();
  rs();
}
function chainLinks(pts, s, gt, broken = -1, gap = 0) { // a gold chain along a polyline; optionally broken at index
  const n = pts.length;
  pts.forEach(([x, y], i) => { if (i === broken) return; const dx = i < broken ? -gap : i > broken && broken >= 0 ? gap : 0; sv(); ctx.translate(x + dx, y + (broken >= 0 ? Math.abs(i - broken) * gap * .2 : 0)); ctx.rotate(i % 2 ? Math.PI / 2 : 0); ell(0, 0, 26 * s, 15 * s); ctx.lineWidth = 11 * s; ctx.strokeStyle = '#5a3a0a'; ctx.stroke(); ctx.lineWidth = 6 * s; ctx.strokeStyle = i % 2 ? '#e8b33a' : '#ffd54a'; ctx.stroke(); rs(); });
}

// ---------- A: a gold bar wrapped in dollar bills, chained together ----------
function A6(lt, gt) {
  const D = SH6[1];
  fillAll(rg(540, 900, 40, 1300, ['#4a3216', '#1e1309', '#070402']));
  sv(); ctx.globalCompositeOperation = 'lighter'; rays(540, 900, 18, 1500, gt * .1, 'rgba(255,210,110,.08)', 1); rs();
  sv(); cam(540, 940, lerp(1.25, 1.05, eo(clamp(lt / Math.max(.5, D)))));
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3 + Math.sin(gt + i) * .03; bill(540 + Math.cos(a) * 330, 940 + Math.sin(a) * 300, 330, a + Math.PI / 2 + Math.sin(gt * 1.3 + i) * .04); }
  goldBar(540, 940, 1.3, -.05, 1);
  chainLinks([...Array(9)].map((_, i) => [330 + i * 52, 1170 + Math.sin(i * .8) * 6]), 1, gt);
  for (let i = 0; i < 4; i++) sparkle(540 + Math.cos(i * 1.7 + gt) * 210, 900 + Math.sin(i * 2.1 + gt) * 80, 30 * Math.abs(Math.sin(gt * 3 + i)), 1);
  rs();
  pill('$35 = 1 OUNCE OF GOLD', 540, 1330, pop(lt, .1, .35), 44, '#ffd54a', '#3a2410', 'MontB', 5);
  banner('DOLLARS BACKED BY GOLD', 540, 230, .05, lt, '#8a5a1e', 60);
}

// ---------- B: 1971 ----------
function B6(lt, gt) {
  const tY = Q6.y1971 - SH6[1], tC = Q6.changed - SH6[1];
  const [sx, sy] = shk(lt, [tY + .08, tC + .05], 30, .55);
  sv(); cam(540 + sx, 960 + sy, lerp(1.04, 1.0, eo(clamp(lt / 2))));
  // 70s sunburst stripes in the film's palette
  fillAll('#2a140c'); const cols = ['#c8332f', '#e8742a', '#f2b23a', '#7a3a1e'];
  sv(); ctx.translate(540, 1500); for (let i = 0; i < 4; i++) { P(); ctx.arc(0, 0, 1500 - i * 170, Math.PI, TAU); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = cols[i]; ctx.fill(); } P(); ctx.arc(0, 0, 820, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = '#2a140c'; ctx.fill(); rs();
  sv(); ctx.globalCompositeOperation = 'lighter'; rays(540, 880, 18, 1500, gt * .15, `rgba(255,220,140,${.06 + .1 * prog(lt, tY, tY + .3)})`, 1); rs();
  const sl = prog(lt, tY, tY + .2);
  if (sl > 0) {
    const s = lerp(3.4, 1, eo(sl)) * (1 + .015 * Math.sin(gt * 4));
    sv(); ctx.translate(540, 860); ctx.scale(s, s); ctx.globalAlpha = sl; glow('rgba(255,180,60,.8)', 50); txt('1971', 0, 0, 340, { fill: '#ffd54a', lw: 26, ls: 12, shadow: 'rgba(0,0,0,.55)' }); noGlow(); rs();
    const b = lt - tY - .18; if (b > 0 && b < .6) { sv(); ctx.globalAlpha = 1 - b / .6; ctx.lineWidth = 26 * (1 - b / .6); ctx.strokeStyle = '#ffe9a8'; circ(540, 860, 200 + b * 1500); ctx.stroke(); rs(); }
  }
  // "everything changed": the year cracks
  const ck = prog(lt, tC, tC + .3);
  if (ck > 0) { strokePts(partial([[540, 640], [500, 760], [585, 850], [520, 960], [570, 1080]], ck), 14, '#2a140c'); strokePts(partial([[540, 640], [500, 760], [585, 850], [520, 960], [570, 1080]], ck), 5, '#fff3c0'); }
  rs();
  pill('EVERYTHING CHANGED', 540, 1180, pop(lt, tC + .1, .4), 48, '#c8332f', '#fff6e0', 'MontB', 6);
}

// ---------- C: Nixon's televised address ----------
function nixonBust(x, y, s, mouth, gt, brow = 0) {
  sv(); ctx.translate(x, y); ctx.scale(s, s);
  P(); ctx.moveTo(-230, 260); ctx.quadraticCurveTo(-220, 60, -90, 40); ctx.lineTo(90, 40); ctx.quadraticCurveTo(220, 60, 230, 260); ctx.closePath(); fs('#2a3350', 9);
  poly([[-60, 40], [60, 40], [0, 170]]); fs('#f4f1ea', 6); poly([[-16, 52], [16, 52], [24, 150], [0, 175], [-24, 150]]); fs('#8a1f24', 5);
  poly([[-60, 40], [-10, 46], [-70, 150]]); fs('#232a45', 6); poly([[60, 40], [10, 46], [70, 150]]); fs('#232a45', 6);
  rr(-30, -20, 60, 70, 10); fs(SK[1], 6);
  ell(0, -110, 112, 128); fs(SK[1], 8);
  ell(-112, -100, 18, 28); fs(SK[1], 6); ell(112, -100, 18, 28); fs(SK[1], 6);
  // dark, receding wavy hair
  P(); ctx.moveTo(-108, -120); ctx.quadraticCurveTo(-110, -230, -10, -240); ctx.quadraticCurveTo(90, -238, 108, -130); ctx.quadraticCurveTo(80, -190, 30, -178); ctx.quadraticCurveTo(0, -205, -30, -180); ctx.quadraticCurveTo(-80, -190, -108, -120); ctx.closePath(); fs('#2a1a12', 7);
  // heavy brows, eyes, the famous nose, jowls
  for (const sx_ of [-1, 1]) { P(); ctx.moveTo(sx_ * 18, -132 - brow); ctx.quadraticCurveTo(sx_ * 50, -150 - brow * 1.4, sx_ * 80, -128 - brow); ctx.lineWidth = 12; ctx.strokeStyle = '#2a1a12'; ctx.stroke(); ell(sx_ * 48, -108, 13, 15); fs('#fff', 4); circ(sx_ * 48, -106, 6); ctx.fillStyle = OUT; ctx.fill(); }
  P(); ctx.moveTo(-4, -110); ctx.quadraticCurveTo(14, -60, 30, -40); ctx.quadraticCurveTo(10, -30, -14, -40); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
  for (const sx_ of [-1, 1]) { P(); ctx.moveTo(sx_ * 70, -40); ctx.quadraticCurveTo(sx_ * 82, 0, sx_ * 52, 10); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(26,16,38,.5)'; ctx.stroke(); }
  if (mouth > .1) { ell(0, -8, 26, 5 + mouth * 12); fs('#6b1d2a', 5); } else { P(); ctx.moveTo(-26, -8); ctx.quadraticCurveTo(0, 2, 26, -8); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke(); }
  rs();
}
function C6(lt, gt) {
  const o = SH6[2], tN = Q6.nixon - o, tS = Q6.shocking - o, D = SH6[3] - o;
  const into = eio(prog(lt, 0, D * .55));                    // push from the living room into the TV screen
  sv(); cam(540, lerp(1050, 820, into), lerp(1.0, 2.15, into));
  // 1971 living room
  fillAll(lg(0, 0, 0, 1900, ['#c98a4a', '#a8683a', '#6a3a1e']));
  for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,220,160,.12)' : 'rgba(90,40,10,.12)'; ctx.fillRect(i * 100, 0, 50, 1300); }
  rr(-100, 1300, 1300, 700, 0); fs('#5a6a2a', 0);
  // wooden TV cabinet
  rr(190, 520, 700, 600, 30); fs('#7a4a24', 10); rr(230, 560, 520, 420, 60); fs('#111', 8);
  for (let i = 0; i < 3; i++) { circ(820, 620 + i * 110, 30); fs('#c9a46a', 6); }
  rr(250, 1120, 30, 120, 6); fs('#5a3a1e', 6); rr(800, 1120, 30, 120, 6); fs('#5a3a1e', 6);
  P(); ctx.moveTo(420, 520); ctx.lineTo(340, 380); ctx.moveTo(560, 520); ctx.lineTo(660, 370); ctx.lineWidth = 8; ctx.strokeStyle = '#888'; ctx.stroke();
  // the broadcast inside the screen
  sv(); rr(240, 570, 500, 400, 56); ctx.clip();
  fillAll('#1c2a4a'); rr(250, 600, 480, 360, 0); fs('#2a3f6a', 0);
  rr(600, 600, 6, 250, 2); fs('#ccc', 2); flagUS(606, 606, 110, gt, 50);
  circ(330, 690, 46); fs('#d9b45a', 6); circ(330, 690, 30); fs('#2a3f6a', 4);
  sv(); ctx.translate(480, 850); nixonBust(0, 0, .72, Math.abs(Math.sin(lt * 11)) * .7 * (lt > tN - .6 ? 1 : 0), gt, lt > tS ? 6 : 0); rs();
  rr(250, 900, 480, 70, 0); fs('#6a4a2a', 4); for (const mxp of [420, 560]) { rr(mxp - 8, 860, 16, 50, 6); fs('#333', 3); circ(mxp, 856, 14); fs('#555', 3); }
  // scan lines + flicker
  for (let y = 570; y < 970; y += 6) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(240, y, 500, 2); }
  ctx.fillStyle = `rgba(200,230,255,${.04 + .04 * Math.sin(gt * 40)})`; ctx.fillRect(240, 570, 500, 400);
  rs();
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(490, 770, 20, 520, ['rgba(160,200,255,.25)', 'rgba(160,200,255,0)']); circ(490, 770, 520); ctx.fill(); rs();
  // a family on the sofa, shocked on "shocking"
  if (into < .9) { const sh = lt > tS; ctx.globalAlpha = 1 - into; rr(80, 1500, 920, 160, 40); fs('#c8332f', 8);
    [[260, SK[0], 'tricorn'], [540, SK[2], null], [800, SK[1], 'bonnet']].forEach(([x, sk, hat], i) => person({ x, y: 1760, s: 1.1, dir: -1, coat: ['#6a3a7a', '#3a6a4a', '#7a6a2a'][i], shirt: '#eee', pants: '#433', hat: i === 2 ? 'bonnet' : undefined, hair: '#3a2a1a', skin: sk, armF: sh ? 2.6 : .5, armB: sh ? 2.4 : .3, mouth: sh ? .8 : 0, brow: sh ? 6 : 0, blink: ((gt + i) % 3) < .12 }));
    ctx.globalAlpha = 1; }
  rs();
  // lower third
  const lp = eo(prog(lt, tN - .2, tN + .3));
  if (lp > 0) { sv(); ctx.translate(lerp(-600, 0, lp), 0); rr(60, 1310, 760, 120, 10); fs('#1f3b7a', 6); rr(60, 1430, 560, 60, 8); fs('#c8332f', 5); txt('PRESIDENT RICHARD NIXON', 440, 1372, 58, { fill: '#fff6e0', ls: 3 }); txt('LIVE · AUGUST 15, 1971', 340, 1462, 34, { fill: '#fff', font: 'MontB' }); rs(); }
  pill('A SHOCKING DECISION', 540, 300, pop(lt, tS + .1, .4), 48, '#c8332f', '#fff6e0', 'MontB', 6);
}

// ---------- D: the gold window slams shut ----------
function D6(lt, gt) {
  const o = SH6[3], tSt = Q6.stopped - o, tE = Q6.exchanged - o, D = SH6[4] - o;
  const shut = eob(prog(lt, tSt + .1, tSt + .45));
  const [sx, sy] = shk(lt, [tSt + .45], 26, .45);
  sv(); cam(540 + sx, 960 + sy, lerp(1.05, 1.12, eio(clamp(lt / D))));
  fillAll(lg(0, 0, 0, 1900, ['#d9cfb4', '#b8a888', '#6a5a40']));
  for (let i = 0; i < 6; i++) { rr(i * 200 - 40, 140, 30, 1300, 4); fs('#c9b88e', 5); }
  rr(150, 380, 780, 120, 10); fs('#1f3b7a', 8); txt('U.S. TREASURY', 540, 430, 80, { fill: '#ffd54a', ls: 8 }); txt('GOLD WINDOW', 540, 480, 36, { fill: '#fff6e0', font: 'MontB', ls: 4 });
  // the counter window: gold bars behind the bars of the grille
  rr(220, 560, 640, 520, 12); fs('#3a2a1a', 9);
  sv(); rr(240, 580, 600, 480, 8); ctx.clip(); fillAll('#4a3420'); for (let r = 0; r < 4; r++) for (let c = 0; c < 5 - (r % 2); c++) goldBar(310 + c * 130 + (r % 2) * 65, 1000 - r * 95, .45, 0, .3);
  // grille shutter rolls down
  const sh = lerp(580, 1060, shut); ctx.fillStyle = '#5a5f68'; ctx.fillRect(240, 580, 600, sh - 580); for (let y = 600; y < sh; y += 36) strokePts([[240, y], [840, y]], 6, '#3a3f47'); strokePts([[240, sh], [840, sh]], 12, OUT);
  rs();
  rr(160, 1080, 760, 70, 10); fs('#7a4a24', 8);
  // a hand pushes dollars across the counter ... and is refused
  const push = lerp(0, 1, eo(prog(lt, .1, tSt))), back = eio(prog(lt, tSt + .5, tE + .2));
  for (let i = 0; i < 3; i++) bill(lerp(1100, 640, push) + lerp(0, 500, back) - i * 30, 1110 - i * 10, 260, -.08 + i * .05);
  rr(lerp(1260, 800, push) + lerp(0, 500, back), 1080, 300, 70, 30); fs('#2a3350', 7); circ(lerp(1120, 660, push) + lerp(0, 500, back), 1115, 45); fs(SK[0], 6);
  rs();
  const cp = pop(lt, tSt + .5, .35);
  if (cp > 0) { sv(); ctx.translate(540, 810); ctx.rotate(-.1); ctx.scale(cp, cp); rr(-260, -80, 520, 160, 16); fs('#c8332f', 10, '#fff'); txt('CLOSED', 0, 6, 130, { fill: '#fff', ls: 10 }); rs(); }
  pill('NO MORE DOLLARS FOR GOLD', 540, 1330, pop(lt, tE, .4), 44, '#1f3b7a', '#fff6e0', 'MontB', 5);
}

// ---------- E: the link between the dollar and gold breaks ----------
function E6(lt, gt) {
  const o = SH6[4], tB = Q6.backed - o;
  const snap = prog(lt, tB - .1, tB + .7), sn = eo(snap);
  const [sx, sy] = shk(lt, [tB - .1], 34, .5);
  sv(); cam(540 + sx, 960 + sy, 1);
  fillAll(rg(540, 900, 40, 1300, ['#2a2a3a', '#12121c', '#050508']));
  // the dollar (top) and gold (bottom), chained ... until the chain snaps
  const billY = lerp(620, 460, sn), goldY = lerp(1250, 1480, sn * sn);
  bill(540, billY + Math.sin(gt * 1.5) * 8, 560, lerp(0, -.08, sn));
  goldBar(540, goldY, 1.15, lerp(0, .25, sn), 1 - sn * .5);
  const pts = [...Array(10)].map((_, i) => [540 + Math.sin(i * 1.2 + gt * 2) * 6 * (1 - sn), lerp(billY + 130, goldY - 80, i / 9)]);
  chainLinks(pts, 1.1, gt, snap > 0 ? 5 : -1, sn * 120);
  if (snap > 0 && snap < .5) { const k = snap / .5; sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(540, pts[5][1], 5, 380, [`rgba(255,240,190,${1 - k})`, 'rgba(255,240,190,0)']); circ(540, pts[5][1], 380); ctx.fill(); rs(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; sparkle(540 + Math.cos(a) * (40 + k * 400), pts[5][1] + Math.sin(a) * (40 + k * 300), 30 * (1 - k), 1, '#fff3b0'); } }
  rs();
  const np = pop(lt, tB + .3, .4); if (np > 0) { sv(); ctx.translate(540, 960); ctx.rotate(-.06); ctx.scale(np, np); rr(-400, -70, 800, 140, 16); fs('#c8332f', 9, '#fff'); txt('NO LONGER BACKED BY GOLD', 0, 6, 74, { fill: '#fff', ls: 4 }); rs(); }
  banner('THE END OF THE GOLD STANDARD', 540, 230, .05, lt, '#5a3a1e', 56);
}

// ---------- F: bills float free; a lone bill in the dark ----------
function F6(lt, gt) {
  const o = SH6[5], D = END6 - o, tT = Q6.trust - o, tG = Q6.government - o, tEc = Q6.economy - o;
  const close = eio(prog(lt, tT - .6, D - .1));
  fillAll(rg(540, 900, 30, 1300, ['#1a2420', '#0a0f0c', '#020403']));
  sv(); cam(540, lerp(960, 900, close), lerp(1.0, 2.05, close));
  // gold sinks away below
  for (let i = 0; i < 5; i++) goldBar(220 + i * 160 + Math.sin(i) * 30, 1500 + lt * (90 + i * 20) + i * 40, .55, Math.sin(i * 2) * .3 + lt * .05 * (i % 2 ? 1 : -1), .2);
  // bills drift upward, weightless, on their own
  for (let i = 0; i < 14; i++) { if (i === 6) continue; const x = R(i * 3) * 1000 + 40 + Math.sin(gt * .7 + i) * 40, y = 1300 - ((lt * (60 + R(i) * 50) + R(i * 7) * 1100) % 1300), r = Math.sin(gt * .9 + i) * .4; bill(x, y, 200 + R(i * 5) * 120, r, 1, .85 * (1 - close)); }
  // the hero bill, centre: it fills the frame by the end
  bill(540, 900 + Math.sin(gt * 1.3) * 10 * (1 - close), 460, Math.sin(gt * .8) * .05 * (1 - close));
  rs();
  sv(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg(540, 900, 50, 900, ['rgba(140,220,160,.12)', 'rgba(140,220,160,0)']); circ(540, 900, 900); ctx.fill(); rs();
  ctx.fillStyle = rg(540, 900, 380, 1100, ['rgba(0,0,0,0)', 'rgba(0,0,0,.75)']); ctx.fillRect(0, 0, W, H);
  // what backs it now
  const tp = pop(lt, tT - .05, .4);
  if (tp > 0) { sv(); ctx.translate(540, 360); ctx.scale(tp, tp); glow('rgba(255,215,90,.8)', 40); txt('TRUST', 0, 0, 190, { fill: '#ffd54a', lw: 18, ls: 14, shadow: 'rgba(0,0,0,.6)' }); noGlow(); rs(); }
  pill('IN THE U.S. GOVERNMENT', 540, 1360, pop(lt, tG - .05, .35), 42, '#1f3b7a', '#fff6e0', 'MontB', 5);
  pill('AND THE ECONOMY', 540, 1450, pop(lt, tEc - .05, .35), 42, '#2f7a4a', '#fff6e0', 'MontB', 5);
}

const SC6 = [A6, B6, C6, D6, E6, F6];
function cues6() {
  const c = []; const A = (t, type, vol = 1) => c.push({ t: +t.toFixed(3), type, vol });
  A(.05, 'shimmer', .8); A(.1, 'coins', .6); A(.15, 'pop', .5);
  A(Q6.y1971 - .9, 'riser_short', .9); A(Q6.y1971 + .05, 'impact', 1.3); A(Q6.y1971 + .1, 'stamp', .7); A(Q6.changed, 'crack', 1); A(Q6.changed + .15, 'pop', .6);
  A(SH6[2] - .1, 'whoosh', .7); A(SH6[2] + .1, 'rattle', .4); A(Q6.nixon - .2, 'swish', .6); A(Q6.shocking, 'drone_hit', .9); A(Q6.shocking + .1, 'pop', .6);
  A(SH6[3] - .1, 'whoosh', .8); A(SH6[3] + .2, 'paper', .5); A(Q6.stopped + .35, 'press', 1); A(Q6.stopped + .45, 'impact', 1.1); A(Q6.stopped + .55, 'buzzer', .7); A(Q6.exchanged, 'pop', .5);
  A(SH6[4] - .1, 'whoosh', .7); A(SH6[4] + .1, 'rattle', .6); A(Q6.backed - .1, 'crack', 1.2); A(Q6.backed - .05, 'impact', 1.2); A(Q6.backed + .3, 'pop', .6); A(Q6.backed + .8, 'anvil', .6);
  A(SH6[5] - .1, 'whoosh', .6); A(SH6[5] + .2, 'paper', .5); A(Q6.trust - .05, 'shimmer', 1); A(Q6.government - .05, 'pop', .6); A(Q6.economy - .05, 'pop', .6); A(END6 - .5, 'heartbeat', .8);
  return c.sort((a, b) => a.t - b.t);
}
window.FREEZE6 = () => F6(END6 - SH6[5] - .01, S6o + END6 - .01);
