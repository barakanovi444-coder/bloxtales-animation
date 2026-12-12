// ===== THE FILM: one continuous documentary in 8 scenes of 15-20 s each =====
// Loaded after engine.js, scenes.js (Part 1 shots, re-timed by film_timeline.js) and scene2.js.
const F = window.FILM;
const SCN = F.scenes;                 // [s1, s2, s3, s4, s5, end]
const S2s = SCN[1], tBr = F.bridge.start - .1;
const SEG = [];
const seg = (t0, t1, fn, tr, name) => SEG.push({ t0, t1, fn, tr, name });
// Scene 1 — The Hook: $ crash + birth certificate, quill/timeline, then the time tunnel
seg(0, SB[1], t => S1(t, t), null, 'S1 hook');
seg(SB[1], tBr, t => S2(t - SB[1], t), 'whip', 'S1 symbol');
seg(tBr, S2s, t => tunnelAt(t), 'zoom', 'S1 tunnel');
// Scene 2 — The European Origin (scene2.js shots, offset onto the film clock)
for (let j = 0; j < SC2.length; j++) { const o = S2s + SHOTS[j]; seg(o, S2s + SHOTS[j + 1], t => SC2[j](t - o, t), j === 0 ? 'none' : TR2[j], 'S2 shot ' + j); }
// Scene 3 — Silver Across the Ocean (scene3.js shots, offset onto the film clock)
const S3s = SCN[2];
for (let j = 0; j < SC3.length; j++) { const o = S3s + SH3[j]; seg(o, S3s + SH3[j + 1], t => SC3[j](t - o, t), TR3[j], 'S3 shot ' + j); }
// Scene 4 — The First American Dollar (scene4.js shots, offset onto the film clock)
const S4s = SCN[3];
for (let j = 0; j < SC4.length; j++) { const o = S4s + SH4[j]; seg(o, S4s + SH4[j + 1], t => SC4[j](t - o, t), TR4[j], 'S4 shot ' + j); }
// Scene 5 — The Dollar Goes Global (scene5.js shots, offset onto the film clock)
const S5s = SCN[4];
for (let j = 0; j < SC5.length; j++) { const o = S5s + SH5[j]; seg(o, S5s + SH5[j + 1], t => SC5[j](t - o, t), TR5[j], 'S5 shot ' + j); }
// Scene 6 — The Gold Window Closes (scene6.js shots, offset onto the film clock)
const S6s = SCN[5];
for (let j = 0; j < SC6.length; j++) { const o = S6s + SH6[j]; seg(o, S6s + SH6[j + 1], t => SC6[j](t - o, t), TR6[j], 'S6 shot ' + j); }
// Scene 7 — The Mystery Symbol
seg(SB[8], SB[9], t => S9(t - SB[8], t), 'cut', 'S7 but wait');
seg(SB[9], SB[10], t => S10(t - SB[9], t), 'zoom', 'S7 mystery');
seg(SB[10], SB[11], t => S11(t - SB[10], t), 'whip', 'S7 Ps');
seg(SB[11], SB[12], t => S12(t - SB[11], t), 'flash', 'S7 roots');
// Scene 8 — The Twist
seg(SB[12], SB[13], t => S13(t - SB[12], t), 'zoom', 'S8 twist');
seg(SB[13], SB[14], t => S14(t - SB[13], t), 'flash', 'S8 journey');
seg(SB[14], END, t => S15(t - SB[14], t), 'zoom', 'S8 finale');

// ---------- captions for every narration line on the film clock ----------
const FLINES = F.lines.concat([F.bridge], F.scene4, F.scene5, F.scene6).sort((a, b) => a.start - b.start);
const FWORDS = FLINES.map(L => {
  const toks = L.text.split(/\s+/); const dur = L.end - L.start;
  const pauses = toks.map((w, i) => i === toks.length - 1 ? 0 : /[,]$/.test(w) ? .22 : /[.?!…]$/.test(w) ? .32 : /[“”"]$/.test(w) ? .1 : 0);
  const wts = toks.map(w => SPOKEN_W[w] || (w.replace(/[^a-z0-9]/gi, '').length + 2));
  const sp = dur - pauses.reduce((a, b) => a + b, 0); const tw = wts.reduce((a, b) => a + b, 0);
  let t = L.start; return toks.map((w, i) => { const o = { w, t0: t, t1: t + wts[i] / tw * sp }; t = o.t1 + pauses[i]; return o; });
});
const FCHUNKS = (() => { const out = []; FWORDS.forEach((ws, li) => { let cur = []; const flush = () => { if (cur.length) out.push({ li, words: cur }); cur = []; }; ws.forEach(w => { cur.push(w); const len = cur.map(x => x.w).join(' ').length; if (cur.length >= 4 || len > 20 || /[,.?!…”]$/.test(w.w) && cur.length >= 2) flush(); }); flush(); }); out.forEach(c => c.t0 = c.words[0].t0); out.forEach((c, i) => { const nx = out[i + 1]; c.t1 = nx && nx.li === c.li ? nx.t0 : Math.min(FLINES[c.li].end + .35, nx ? nx.t0 : 999); }); return out; })();
function filmSubs(t) {
  const c = FCHUNKS.find(c => t >= c.t0 - .03 && t < c.t1); if (!c) return;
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
function segIdx(t) { for (let i = SEG.length - 1; i >= 0; i--) if (t >= SEG[i].t0) return i; return 0; }
function renderSeg(i, t, g) { withCtx(g, () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, W, H); sv(); SEG[i].fn(t); rs(); }); }
function filmDraw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  const i = segIdx(t), tr = SEG[i].tr, d = t - SEG[i].t0, TD = .38;
  renderSeg(i, t, ob);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if ((tr === 'whip' || tr === 'zoom') && d < TD && i > 0) {
    renderSeg(i - 1, t, oa); const e = eio(d / TD);
    if (tr === 'whip') { for (let k = 0; k < 4; k++) { ctx.globalAlpha = k ? .25 : 1; ctx.drawImage(OA, -e * W - k * 60 * Math.sin(e * Math.PI), 0); ctx.drawImage(OB, (1 - e) * W + k * 60 * Math.sin(e * Math.PI), 0); } ctx.globalAlpha = 1; }
    else { ctx.drawImage(OB, 0, 0); ctx.globalAlpha = 1 - e; const s = 1 + e * 1.6; ctx.drawImage(OA, W / 2 - W * s / 2, H / 2 - H * s / 2, W * s, H * s); ctx.globalAlpha = 1; }
  } else if (tr === 'iris' && d < .5 && i > 0) {
    renderSeg(i - 1, t, oa); ctx.drawImage(OA, 0, 0);
    const r = lerp(0, 1250, ei(d / .5)); sv(); P(); ctx.arc(540, 960, r, 0, TAU); ctx.clip(); ctx.drawImage(OB, 0, 0); rs();
    sv(); ctx.lineWidth = 16; ctx.strokeStyle = '#fff3d6'; P(); ctx.arc(540, 960, r, 0, TAU); ctx.stroke(); rs();
  } else if (tr === 'irisOpen' && d < .55) {   // previous scene closed on an iris to black: open on the new one
    const r = lerp(0, 1250, eo(d / .55)); sv(); P(); ctx.arc(540, 960, r, 0, TAU); ctx.clip(); ctx.drawImage(OB, 0, 0); rs();
    sv(); ctx.lineWidth = 14; ctx.strokeStyle = '#ffd54a'; P(); ctx.arc(540, 960, r, 0, TAU); ctx.stroke(); rs();
  } else ctx.drawImage(OB, 0, 0);
  if (tr === 'flash' && d < .32) { ctx.fillStyle = `rgba(255,252,240,${Math.pow(1 - d / .32, 2) * .92})`; ctx.fillRect(0, 0, W, H); }
  if (tr === 'cut' && d < .08) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = rg(540, 960, 600, 1250, ['rgba(0,0,0,0)', 'rgba(0,0,0,.42)']); ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(GRAIN[Math.floor(t * 24) % 4], 0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = lg(0, 1440, 0, 1820, ['rgba(0,0,0,0)', 'rgba(0,0,0,.35)', 'rgba(0,0,0,0)']); ctx.fillRect(0, 1440, W, 380);
  filmSubs(t);
}

// ---------- sound cues on the film clock ----------
function filmCues() {
  const keep = c => c.t < tBr || c.t >= SB[8] - .05;          // Part 1 cues belonging to the shots this film uses
  const c = window.cuesP1().filter(keep);
  const A = (t, type, vol = 1) => c.push({ t: +t.toFixed(3), type, vol });
  A(tBr - .1, 'whoosh', .9); A(tBr, 'tunnel', 1); A(tBr + 1.4, 'tunnel', .8); A(tBr + 2.8, 'tunnel', .7);
  cues2().forEach(q => A(S2s + q.t, q.type, q.vol));
  cues3().forEach(q => A(S3s + q.t, q.type, q.vol));
  cues4().forEach(q => A(S4s + q.t, q.type, q.vol));
  cues5().forEach(q => A(S5s + q.t, q.type, q.vol));
  cues6().forEach(q => A(S6s + q.t, q.type, q.vol));
  return c.sort((a, b) => a.t - b.t);
}

window.ready = (async () => { await window.ready; return true; })();
window.draw = filmDraw; window.END = END; window.SB = SCN; window.cues = filmCues; window.CHUNKS = FCHUNKS;
window.VO = FLINES.map(L => ({ file: L.file, start: L.start, end: L.end, text: L.text }));
window.SEGS = SEG.map(s => ({ t0: +s.t0.toFixed(3), t1: +s.t1.toFixed(3), name: s.name, tr: s.tr }));
