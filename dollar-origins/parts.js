// ===== THE TWO PARTS: the 8-scene film cut into two videos of 4 scenes each (≤ 1:30 apiece) =====
// Loaded after film.js. window.PART = 1 or 2 (set by part1.html / part2.html). Times below are on the film clock.
//  Part 1 = Scenes 1-4. Hook: "What if I told you…" (Scene 1) -> rising: Thaler, Spanish silver, 1792 ->
//           ending: a cliffhanger closes Scene 4 ("But that was only the beginning." + TO BE CONTINUED card).
//  Part 2 = Scenes 5-8. Hook: a cold open on Scene 5 ("How did the dollar conquer the world?") -> rising:
//           Bretton Woods, 1971, the mystery symbol -> ending: the twist (Scene 8, the film's own finale).
// Every other frame is drawn exactly as in the full film.
const PT = window.PART, FPS_P = 30, S5N_ = SCN[4];
const P1 = { end: 2087 / FPS_P, card: S5N_ - .93, vo: { file: 'pt1_end.wav', start: S5N_ - .85, text: 'But that was only the beginning.' } };
const P2 = { t0: 2017 / FPS_P }; P2.hook = S5N_ - P2.t0;               // the cold open, 1.32 s; Scene 5 then runs as in the film
P2.vo = { file: 'pt2_hook.wav', start: P2.t0 + .05, text: 'How did the dollar conquer the world?' };
P1.vo.end = P1.vo.start + 1.333; P2.vo.end = P2.vo.start + 1.499;

// subtitles for the two new lines (same karaoke style as the film)
const subLine = L => {
  const toks = L.text.split(/\s+/), wts = toks.map(w => w.replace(/[^a-z0-9]/gi, '').length + 2), tw = wts.reduce((a, b) => a + b, 0);
  let t = L.start; const words = toks.map((w, i) => { const o = { w, t0: t, t1: t + wts[i] / tw * (L.end - L.start) }; t = o.t1; return o; });
  const half = Math.ceil(words.length / 2), cs = [words.slice(0, half), words.slice(half)].map(ws => ({ li: -1, words: ws, t0: ws[0].t0 }));
  cs[0].t1 = cs[1].t0; cs[1].t1 = L.end + .35; return cs;
};
const subsOrig = filmSubs; let noSubs = false;
filmSubs = t => { if (!noSubs) subsOrig(t); };
const partVO = PT === 1 ? P1.vo : P2.vo;
// drop captions from the other part (Scene 5's first line in Part 1, Scene 4's last line in Part 2)
for (let i = FCHUNKS.length - 1; i >= 0; i--) if (PT === 1 ? FCHUNKS[i].t0 >= S5N_ - .05 : FCHUNKS[i].t0 < S5N_ - .05) FCHUNKS.splice(i, 1);
FCHUNKS.push(...subLine(partVO)); FCHUNKS.sort((a, b) => a.t0 - b.t0);

// ---------- Part 1 ending: TO BE CONTINUED ----------
function part1Card(t) {
  const lt = t - P1.card; if (lt < 0) return;
  sv(); ctx.globalAlpha = .7 * eo(clamp(lt / .45)); fillAll('#05070d'); rs();
  sv(); ctx.globalAlpha = clamp(lt / .5); rays(540, 840, 18, 1300, lt * .25, 'rgba(255,213,74,.07)', 1); rs();
  const s = pop(lt, .05, .45);
  if (s > 0) { sv(); ctx.translate(540, 700); ctx.scale(s, s); glow('rgba(255,190,60,.7)', 40); txt('TO BE', 0, -95, 150, { fill: '#ffd54a', lw: 14, ls: 8 }); txt('CONTINUED…', 0, 50, 150, { fill: '#ffd54a', lw: 14, ls: 8 }); noGlow(); rs(); }
  pill('PART 2  ▶', 540, 930, pop(lt, .35, .4), 64, '#c8332f', '#fff6e0', 'MontB', 7);
  [['1944', 330], ['1971', 540], ['$ ?', 750]].forEach(([s2, x], k) => pill(s2, x, 1110, pop(lt, .7 + k * .18, .35), 54, 'rgba(255,255,255,.12)', '#fff', 'MontB', 4));
  const a = clamp((lt - 1.2) / .5); if (a > 0) { sv(); ctx.globalAlpha = a; txt('THE DOLLAR CONQUERS THE WORLD', 540, 1250, 52, { fill: '#e8dcc0', ls: 4 }); rs(); }
}

// ---------- Part 2 cold open (the hook) ----------
const HOOKCUR = ['£', '¥', 'Fr', 'kr', 'ƒ', 'Rs'];
function part2Hook(t) {
  const lt = t - P2.t0;
  fillAll(rg(540, 900, 50, 1300, ['#1d2b4a', '#0a1020', '#03050a']));
  rays(540, 900, 22, 1400, lt * .4, 'rgba(255,213,74,.10)', 1);
  // world currencies get pulled toward the dollar
  HOOKCUR.forEach((c, k) => {
    const a0 = k / HOOKCUR.length * TAU + lt * .9, r = lerp(620, 330, eio(clamp(lt / 1.3)));
    sv(); ctx.globalAlpha = .85; txt(c, 540 + Math.cos(a0) * r, 900 + Math.sin(a0) * r * .9, 96, { font: 'MontB', fill: '#cfd8e8', lw: 10 }); rs();
  });
  const s = pop(lt, .04, .4), ring = clamp((lt - .1) / .6);
  if (ring > 0 && ring < 1) { sv(); ctx.globalAlpha = 1 - ring; ctx.lineWidth = 18; ctx.strokeStyle = '#ffd54a'; P(); ctx.arc(540, 900, 120 + ring * 700, 0, TAU); ctx.stroke(); rs(); }
  if (s > 0) bigDollar(540, 900, 520 * s * (1 + .04 * lt), { glow: 1 });
  pill('PART 2', 540, 330, pop(lt, .15, .35), 64, '#c8332f', '#fff6e0', 'MontB', 7);
}

if (PT === 1) {
  window.END = P1.end;
  window.draw = t => {
    const hold = t >= S5N_ - 1 / 60;
    noSubs = true; filmDraw(hold ? S5N_ - 1 / 60 : t); noSubs = false;
    part1Card(t); subsOrig(t);
  };
} else {
  const i5 = SEG.findIndex(s => s.name === 'S5 shot 0');
  SEG.splice(i5, 0, { t0: P2.t0, t1: S5N_, fn: part2Hook, tr: 'none', name: 'P2 hook' });
  SEG[i5 + 1].tr = 'zoom';
  window.END = END - P2.t0;
  window.draw = u => filmDraw(P2.t0 + u);           // part clock u = 0 at the cold open
}
window.PARTINFO = PT === 1 ? { part: 1, end: P1.end, card: P1.card, vo: P1.vo, s5: S5N_ }
  : { part: 2, t0: P2.t0, hook: P2.hook, vo: P2.vo, end: END - P2.t0, s5: S5N_ };
