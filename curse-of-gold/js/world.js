// THE CURSE OF GOLD — environments, props and effects
"use strict";

// ---------------- palettes ----------------
const PAL = {
  day:    { sky: ["#c9b898", "#e9d6b0", "#f6e6c4"], sun: "#fff3d0", m: ["#c4ad90", "#a08670", "#7a6250", "#5c4838"], ground: ["#c9a676", "#a8845a"], haze: "#ead8b4" },
  dawn:   { sky: ["#2e3a5a", "#9a6a72", "#f0a868", "#f8d49a"], sun: "#ffe0a0", m: ["#7a6a80", "#5e4c60", "#47364a", "#2e2230"], ground: ["#8a6a52", "#5a4436"], haze: "#e8a878" },
  sunset: { sky: ["#241e3a", "#6a3a4a", "#c8603a", "#f4b25a"], sun: "#ffd27a", m: ["#8a4a4a", "#643444", "#46243a", "#2a1626"], ground: ["#7a4a34", "#4a2a20"], haze: "#e8905a" },
  night:  { sky: ["#03050c", "#0a1222", "#16243a", "#22324a"], sun: "#dfe8ff", m: ["#1a2436", "#131b2a", "#0d1320", "#080c14"], ground: ["#151a22", "#0b0e14"], haze: "#2a3a52" },
  storm:  { sky: ["#2a2a30", "#45434a", "#6a6258", "#8a7a64"], sun: "#c8c0b0", m: ["#5a5450", "#3e3a38", "#2a2624", "#1a1716"], ground: ["#6a5a48", "#4a3e32"], haze: "#7a7266" },
  morning:{ sky: ["#8aa0b8", "#c8c4b8", "#efd8b0"], sun: "#fff0c8", m: ["#9a9aa8", "#7a7888", "#5a5664", "#3a3640"], ground: ["#8a7a62", "#6a5a46"], haze: "#d8d0c0" },
};

// ---------------- sky ----------------
function skyLayer(pal, w = 2600, h = H, opts = {}) {
  return layer("sky:" + pal + w + JSON.stringify(opts), w, h, (g) => {
    const P = PAL[pal], gr = g.createLinearGradient(0, 0, 0, h * 0.75);
    P.sky.forEach((c, i) => gr.addColorStop(i / (P.sky.length - 1), c));
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = mulberry32(opts.seed || 3);
    if (pal === "night") {
      for (let i = 0; i < 900; i++) { const a = r(); g.fillStyle = `rgba(230,235,255,${a * a * 0.9})`; const s = r() < 0.04 ? 2.2 : 1.1; g.fillRect(r() * w, r() * h * 0.7, s, s); }
      // milky band
      g.save(); g.globalAlpha = 0.07; g.translate(w * 0.5, h * 0.2); g.rotate(-0.35);
      const mb = g.createLinearGradient(0, -120, 0, 120); mb.addColorStop(0, "rgba(180,190,230,0)"); mb.addColorStop(0.5, "rgba(200,210,255,1)"); mb.addColorStop(1, "rgba(180,190,230,0)");
      g.fillStyle = mb; g.fillRect(-w, -120, w * 2, 240); g.restore();
    }
    if (opts.sun) {
      const [sx, sy, sr] = opts.sun;
      const sg = g.createRadialGradient(sx, sy, 0, sx, sy, sr * 9);
      sg.addColorStop(0, rgba(P.sun, 0.95)); sg.addColorStop(0.08, rgba(P.sun, 0.7)); sg.addColorStop(0.3, rgba(P.sun, 0.18)); sg.addColorStop(1, rgba(P.sun, 0));
      g.fillStyle = sg; g.fillRect(0, 0, w, h);
      g.fillStyle = P.sun; g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();
    }
    if (opts.moon) {
      const [mx, my, mr] = opts.moon;
      const mg = g.createRadialGradient(mx, my, 0, mx, my, mr * 7); mg.addColorStop(0, "rgba(200,215,255,0.35)"); mg.addColorStop(1, "rgba(200,215,255,0)");
      g.fillStyle = mg; g.fillRect(0, 0, w, h);
      g.fillStyle = "#e8ecf4"; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
      g.fillStyle = "rgba(150,160,180,0.35)"; [[0.3, -0.2, 0.25], [-0.3, 0.25, 0.18], [0.1, 0.4, 0.12]].forEach(([a, b, c]) => { g.beginPath(); g.arc(mx + a * mr, my + b * mr, c * mr, 0, TAU); g.fill(); });
    }
    if (opts.clouds) {
      const n = opts.clouds, col = opts.cloudColor || "#fff";
      for (let i = 0; i < n; i++) {
        const cx = r() * w, cy = h * (0.08 + r() * 0.35), cw = 200 + r() * 420;
        for (let j = 0; j < 14; j++) {
          const x = cx + (r() - 0.5) * cw, y = cy + (r() - 0.5) * cw * 0.12, rr = 30 + r() * 70;
          const cg = g.createRadialGradient(x, y, 0, x, y, rr); cg.addColorStop(0, rgba(col, opts.cloudAlpha || 0.18)); cg.addColorStop(1, rgba(col, 0));
          g.fillStyle = cg; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        }
      }
    }
  });
}

// ---------------- ridges ----------------
function ridgePoints(seed, w, n, amp, rough) {
  const r = mulberry32(seed); let pts = [0, 0];
  let seg = [r() * amp - amp / 2, r() * amp - amp / 2];
  let a = amp;
  for (let k = 0; k < n; k++) {
    const next = [];
    for (let i = 0; i < seg.length - 1; i++) { next.push(seg[i], (seg[i] + seg[i + 1]) / 2 + (r() - 0.5) * a); }
    next.push(seg[seg.length - 1]); seg = next; a *= rough;
  }
  return seg;
}
// mountain layer: base = y of foot line, amp = height variance. peaks: [{x, h, w}] add gaussian bumps
function ridgeLayer(key, w, h, o) {
  return layer("ridge:" + key, w, h, (g) => {
    const pts = ridgePoints(o.seed || 1, w, 8, o.amp || 200, o.rough || 0.55), n = pts.length;
    const ys = pts.map((p, i) => {
      const x = i / (n - 1) * w; let y = o.base - Math.abs(p) * 0.6 - (o.lift || 0);
      for (const pk of (o.peaks || [])) y -= pk.h * Math.exp(-Math.pow((x - pk.x) / pk.w, 2)) * (1 + 0.15 * p / (o.amp || 200));
      return y;
    });
    const path = new Path2D(); path.moveTo(0, h);
    ys.forEach((y, i) => path.lineTo(i / (n - 1) * w, y)); path.lineTo(w, h); path.closePath();
    const top = Math.min(...ys);
    const gr = g.createLinearGradient(0, top, 0, o.base + 60);
    gr.addColorStop(0, o.color); gr.addColorStop(1, o.foot || o.color);
    g.fillStyle = gr; g.fill(path);
    g.save(); g.clip(path);
    // lit faces: lighter on slopes facing the light
    const ls = o.lightSide ?? -1;
    if (o.lit) {
      g.fillStyle = o.lit;
      for (let i = 1; i < n; i++) {
        const x0 = (i - 1) / (n - 1) * w, x1 = i / (n - 1) * w, slope = (ys[i] - ys[i - 1]) * ls;
        if (slope > 0.5) { g.globalAlpha = clamp(slope / 14, 0, 0.5); g.fillRect(x0, ys[i - 1] - 2, x1 - x0 + 1, (o.base - ys[i - 1]) * 0.55); }
      }
      g.globalAlpha = 1;
    }
    // crevices / strata
    if (o.detail) {
      const r = mulberry32((o.seed || 1) * 7);
      g.strokeStyle = o.detail; g.lineWidth = o.detailW || 2;
      for (let k = 0; k < (o.detailN || 140); k++) {
        const i = Math.floor(r() * n), x = i / (n - 1) * w, y = ys[i];
        g.globalAlpha = 0.25 + r() * 0.35; g.beginPath(); g.moveTo(x, y + 4);
        let cx = x, cy = y; const len = 30 + r() * (o.base - y) * 0.6;
        for (let s = 0; s < 6; s++) { cx += (r() - 0.5) * 18 + ls * -4; cy += len / 6; g.lineTo(cx, cy); }
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    // haze at foot
    if (o.haze) { const hg = g.createLinearGradient(0, top + (o.base - top) * 0.3, 0, o.base + 40); hg.addColorStop(0, rgba(o.haze, 0)); hg.addColorStop(1, rgba(o.haze, o.hazeA ?? 0.55)); g.fillStyle = hg; g.fillRect(0, 0, w, h); }
    g.restore();
  });
}

// the infamous peak: dark, twin-horned, jagged. Drawn into any context.
function paintBlackMountain(g, cx, base, wd, ht, col, rim) {
  const r = mulberry32(666), pts = [];
  const prof = [[-1, 0], [-0.8, 0.12], [-0.66, 0.2], [-0.58, 0.36], [-0.5, 0.33], [-0.4, 0.55], [-0.34, 0.5], [-0.26, 0.78], [-0.2, 0.74], [-0.14, 0.98], [-0.1, 0.86], [-0.05, 0.9], [0.0, 0.8], [0.05, 1.0], [0.09, 0.9], [0.15, 0.74], [0.21, 0.78], [0.3, 0.56], [0.36, 0.6], [0.46, 0.4], [0.6, 0.3], [0.7, 0.18], [0.84, 0.12], [1, 0]];
  for (let i = 0; i < prof.length - 1; i++) {
    const [x0, y0] = prof[i], [x1, y1] = prof[i + 1];
    for (let k = 0; k < 5; k++) { const t = k / 5; pts.push([cx + lerp(x0, x1, t) * wd / 2, base - lerp(y0, y1, t) * ht + (k ? (r() - 0.5) * ht * 0.03 : 0)]); }
  }
  pts.push([cx + wd / 2, base]);
  const p = new Path2D(); p.moveTo(cx - wd / 2, base + 400); pts.forEach(([x, y]) => p.lineTo(x, y)); p.lineTo(cx + wd / 2, base + 400); p.closePath();
  const gr = g.createLinearGradient(0, base - ht, 0, base); gr.addColorStop(0, col); gr.addColorStop(1, mixHex(col, "#000000", 0.3));
  g.fillStyle = gr; g.fill(p);
  g.save(); g.clip(p);
  g.strokeStyle = rgba("#000000", 0.18); g.lineWidth = 2;
  for (let k = 0; k < 30; k++) { const x = cx + (r() - 0.5) * wd * 0.8, y = base - r() * ht * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 30, y + 60 + r() * 120); g.stroke(); }
  g.strokeStyle = rgba("#ffffff", 0.05); g.lineWidth = 6; for (let i = 3; i < pts.length - 3; i += 5) { const [x, y] = pts[i]; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + (x < cx ? -1 : 1) * ht * 0.12, y + ht * 0.5); g.stroke(); }
  if (rim) { g.strokeStyle = rim; g.lineWidth = 3; g.globalAlpha = 0.6; g.beginPath(); pts.slice(0, Math.floor(pts.length * 0.62)).forEach(([x, y], i) => i ? g.lineTo(x, y + 2) : g.moveTo(x, y + 2)); g.stroke(); }
  g.restore();
}

// ---------------- ground ----------------
function groundLayer(key, w, h, o) {
  return layer("ground:" + key, w, h, (g) => {
    const r = mulberry32(o.seed || 5), top = o.top;
    const gr = g.createLinearGradient(0, top, 0, h); gr.addColorStop(0, o.c1); gr.addColorStop(1, o.c2);
    g.fillStyle = gr; g.fillRect(0, top, w, h - top);
    // undulation highlights
    for (let i = 0; i < 40; i++) { const y = top + Math.pow(r(), 1.6) * (h - top), x = r() * w; g.fillStyle = rgba(o.hi || "#ffffff", 0.04); g.beginPath(); g.ellipse(x, y, 200 + r() * 400, 6 + (y - top) * 0.04, 0, 0, TAU); g.fill(); }
    // pebbles
    for (let i = 0; i < (o.pebbles ?? 900); i++) {
      const yy = Math.pow(r(), 1.3), y = top + yy * (h - top), x = r() * w, s = 1 + yy * 5 * r();
      g.fillStyle = rgba(r() < 0.5 ? "#000000" : (o.hi || "#ffffff"), 0.12 + r() * 0.12); g.beginPath(); g.ellipse(x, y, s * 1.4, s * 0.7, 0, 0, TAU); g.fill();
    }
    // scrub bushes & grass
    for (let i = 0; i < (o.scrub ?? 60); i++) {
      const yy = Math.pow(r(), 1.2), y = top + 4 + yy * (h - top), x = r() * w, s = 4 + yy * 46;
      paintScrub(g, x, y, s, o.scrubCol || "#4a4a30", r);
    }
    if (o.cacti) for (let i = 0; i < o.cacti; i++) { const yy = 0.05 + r() * 0.5, y = top + yy * (h - top), s = 40 + yy * 260; paintSaguaro(g, r() * w, y, s, o.cactusCol || "#3a4a2e", r); }
    if (o.rocks) for (let i = 0; i < o.rocks; i++) { const yy = r(), y = top + 10 + yy * (h - top), s = 10 + yy * 90; paintRock(g, r() * w, y, s, o.rockCol || "#6a5040", r); }
    if (o.trail) { g.strokeStyle = rgba(o.hi || "#ffffff", 0.08); g.lineWidth = 60; g.beginPath(); g.moveTo(w * 0.55, top); g.bezierCurveTo(w * 0.5, top + 100, w * 0.3, h - 200, w * 0.4, h + 50); g.stroke(); }
  });
}
function paintScrub(g, x, y, s, col, r) {
  g.fillStyle = "rgba(0,0,0,0.18)"; g.beginPath(); g.ellipse(x + s * 0.3, y + 1, s * 1.1, s * 0.18, 0, 0, TAU); g.fill();
  for (let k = 0; k < 7; k++) { g.fillStyle = mixHex(col, "#c8b080", r() * 0.35); g.beginPath(); g.ellipse(x + (r() - 0.5) * s * 1.3, y - s * 0.3 - r() * s * 0.4, s * (0.3 + r() * 0.35), s * (0.22 + r() * 0.25), 0, 0, TAU); g.fill(); }
  g.strokeStyle = mixHex(col, "#2a2010", 0.5); g.lineWidth = Math.max(1, s * 0.04);
  for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * s * 1.6, y - s * (0.4 + r() * 0.6)); g.stroke(); }
}
function paintSaguaro(g, x, y, s, col, r) {
  const w = s * 0.13, dk = mixHex(col, "#000000", 0.35);
  const arm = (side, at, up) => { g.beginPath(); g.moveTo(x + side * w * 0.5, y - s * at); g.lineTo(x + side * s * 0.28, y - s * at); g.lineTo(x + side * s * 0.28, y - s * (at + up)); g.stroke(); };
  g.strokeStyle = col; g.lineCap = "round"; g.lineWidth = w;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s); g.stroke();
  g.lineWidth = w * 0.75; arm(-1, 0.45 + r() * 0.1, 0.3); if (r() < 0.8) arm(1, 0.55 + r() * 0.1, 0.25);
  g.strokeStyle = dk; g.lineWidth = w * 0.12; g.beginPath(); g.moveTo(x + w * 0.2, y); g.lineTo(x + w * 0.2, y - s * 0.97); g.stroke();
}
function paintRock(g, x, y, s, col, r) {
  g.fillStyle = mixHex(col, "#000000", 0.3); g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * 0.8, y - s * 0.5); g.lineTo(x - s * 0.2, y - s * (0.7 + r() * 0.3)); g.lineTo(x + s * 0.6, y - s * 0.55); g.lineTo(x + s, y); g.closePath(); g.fill();
  g.fillStyle = mixHex(col, "#ffffff", 0.12); g.beginPath(); g.moveTo(x - s * 0.8, y - s * 0.5); g.lineTo(x - s * 0.2, y - s * 0.8); g.lineTo(x, y - s * 0.3); g.lineTo(x - s * 0.6, y - s * 0.1); g.closePath(); g.fill();
}

// ---------------- abandoned town (silhouette set) ----------------
function townLayer(key, col, lit) {
  return layer("town:" + key, 1400, 420, (g, w, h) => {
    const r = mulberry32(42), base = h - 10;
    const bld = (x, bw, bh, front) => {
      g.fillStyle = col; g.fillRect(x, base - bh, bw, bh);
      if (front) { g.fillRect(x - 6, base - bh - front, bw + 12, front); g.fillRect(x + bw * 0.3, base - bh - front - 14, bw * 0.4, 14); }
      // broken windows / door
      g.fillStyle = "rgba(0,0,0,0.55)";
      for (let k = 0; k < 2; k++) g.fillRect(x + bw * (0.18 + k * 0.45), base - bh * 0.75, bw * 0.2, bh * 0.22);
      g.fillRect(x + bw * 0.4, base - bh * 0.38, bw * 0.2, bh * 0.38);
      // porch
      g.fillStyle = col; g.fillRect(x - 10, base - bh * 0.5, bw + 20, 5); for (let k = 0; k < 4; k++) g.fillRect(x - 8 + k * (bw + 12) / 3, base - bh * 0.5, 4, bh * 0.5);
      if (lit) { g.fillStyle = lit; g.globalAlpha = 0.35; g.fillRect(x, base - bh - (front || 0), 3, bh + (front || 0)); g.globalAlpha = 1; }
      // missing boards
      g.fillStyle = "rgba(0,0,0,0.4)"; for (let k = 0; k < 3; k++) g.fillRect(x + r() * bw, base - bh + r() * bh * 0.4, 3, 18 + r() * 20);
    };
    bld(60, 150, 130, 60); bld(240, 120, 110, 40); bld(380, 180, 150, 70); bld(600, 110, 100, 30); bld(740, 160, 140, 55); bld(940, 130, 120, 45);
    // church w/ steeple
    g.fillStyle = col; g.fillRect(1120, base - 160, 120, 160); g.beginPath(); g.moveTo(1110, base - 160); g.lineTo(1180, base - 230); g.lineTo(1250, base - 160); g.fill();
    g.fillRect(1165, base - 300, 30, 80); g.beginPath(); g.moveTo(1160, base - 300); g.lineTo(1180, base - 350); g.lineTo(1200, base - 300); g.fill();
    // water tower
    g.fillRect(1290, base - 200, 80, 60); g.beginPath(); g.moveTo(1285, base - 200); g.lineTo(1330, base - 225); g.lineTo(1375, base - 200); g.fill();
    g.strokeStyle = col; g.lineWidth = 5; [[1295, 1290], [1365, 1370]].forEach(([a, b]) => { g.beginPath(); g.moveTo(a, base - 140); g.lineTo(b, base); g.stroke(); });
    g.lineWidth = 2; g.beginPath(); g.moveTo(1293, base - 100); g.lineTo(1368, base - 40); g.moveTo(1368, base - 100); g.lineTo(1293, base - 40); g.stroke();
    // windmill tower (blades drawn live)
    g.lineWidth = 4; g.beginPath(); g.moveTo(10, base); g.lineTo(30, base - 200); g.lineTo(50, base); g.stroke();
    g.lineWidth = 2; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(10 + k * 5, base - k * 40); g.lineTo(50 - k * 5, base - k * 40); g.stroke(); }
  });
}
function windmillBlades(ctx, x, y, s, t, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.6 + Math.sin(t * 0.7) * 0.4); ctx.fillStyle = col;
  for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); if (i === 3 || i === 7) continue; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-s * 0.08, -s); ctx.lineTo(s * 0.08, -s); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

// ---------------- trees ----------------
function paintJuniper(g, x, y, s, col, r) {
  g.strokeStyle = col; g.lineWidth = s * 0.06; g.lineCap = "round";
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * s * 0.3, y - s * 0.4, x + (r() - 0.5) * s * 0.2, y - s * 0.6); g.stroke();
  g.fillStyle = col;
  for (let k = 0; k < 16; k++) { const a = r() * TAU, d = r() * s * 0.4; g.beginPath(); g.ellipse(x + Math.cos(a) * d, y - s * 0.65 + Math.sin(a) * d * 0.6, s * (0.12 + r() * 0.14), s * (0.1 + r() * 0.12), 0, 0, TAU); g.fill(); }
}
function paintPine(g, x, y, s, col, r) {
  g.fillStyle = col; g.fillRect(x - s * 0.025, y - s * 0.2, s * 0.05, s * 0.22);
  for (let k = 0; k < 7; k++) { const yy = y - s * 0.15 - k * s * 0.12, ww = s * (0.32 - k * 0.04) * (0.85 + r() * 0.3); g.beginPath(); g.moveTo(x - ww, yy); g.lineTo(x, yy - s * 0.22); g.lineTo(x + ww, yy); g.closePath(); g.fill(); }
}
function treeLine(key, w, h, base, col, o = {}) {
  return layer("trees:" + key, w, h, (g) => {
    const r = mulberry32(o.seed || 11);
    for (let i = 0; i < (o.n || 30); i++) { const x = r() * w, s = (o.min || 120) + r() * (o.var || 160); (r() < (o.pine ?? 0.5) ? paintPine : paintJuniper)(g, x, base + r() * (o.jitter || 20), s, col, r); }
  });
}

// ---------------- fire / candle / lantern ----------------
function drawFire(ctx, x, y, s, t, intensity = 1, logs = true) {
  if (logs) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "#2a1a10"; ctx.rotate(0.25); ctx.fillRect(-s * 0.6, -s * 0.08, s * 1.2, s * 0.14); ctx.rotate(-0.5); ctx.fillRect(-s * 0.6, -s * 0.08, s * 1.2, s * 0.14);
    ctx.restore();
    // stones ring
    ctx.fillStyle = "#3a3632"; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * s * 0.75, y + Math.sin(a) * s * 0.18 + s * 0.04, s * 0.14, s * 0.09, 0, 0, TAU); ctx.fill(); }
    // embers bed
    const eb = ctx.createRadialGradient(x, y, 0, x, y, s * 0.6); eb.addColorStop(0, `rgba(255,140,40,${0.9 * intensity})`); eb.addColorStop(1, "rgba(120,20,0,0)");
    ctx.fillStyle = eb; ctx.beginPath(); ctx.ellipse(x, y, s * 0.6, s * 0.16, 0, 0, TAU); ctx.fill();
  }
  if (intensity <= 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const n = 7;
  for (let i = 0; i < n; i++) {
    const ox = (i / (n - 1) - 0.5) * s * 0.8, ph = t * (5 + i * 0.7) + i * 13;
    const fh = s * (0.7 + 0.5 * Math.sin(i * 1.7)) * intensity * (0.8 + 0.3 * noise1(ph * 0.5));
    const sw = noise1(ph * 0.35) * s * 0.18;
    const gr = ctx.createLinearGradient(0, y, 0, y - fh);
    gr.addColorStop(0, "rgba(255,200,80,0.85)"); gr.addColorStop(0.4, "rgba(255,120,30,0.6)"); gr.addColorStop(1, "rgba(200,40,0,0)");
    ctx.fillStyle = gr; ctx.beginPath();
    ctx.moveTo(x + ox - s * 0.16, y);
    ctx.quadraticCurveTo(x + ox - s * 0.18 + sw * 0.5, y - fh * 0.5, x + ox + sw, y - fh);
    ctx.quadraticCurveTo(x + ox + s * 0.18 + sw * 0.5, y - fh * 0.5, x + ox + s * 0.16, y);
    ctx.fill();
  }
  // embers
  for (let i = 0; i < 14 * intensity; i++) {
    const life = (t * 0.5 + hash1(i) ) % 1, ex = x + (hash1(i + 3) - 0.5) * s * 0.8 + noise1(t + i) * s * 0.3 * life, ey = y - life * s * 2.4;
    ctx.fillStyle = `rgba(255,${150 + 80 * hash1(i + 7)},60,${(1 - life) * 0.9})`; ctx.fillRect(ex, ey, 2.5, 2.5);
  }
  ctx.restore();
  const fl = 0.85 + 0.15 * noise1(t * 6);
  glow(ctx, x, y - s * 0.3, s * 4.5 * intensity * fl, "#ff9a40", 0.32 * intensity);
}
function drawCandle(ctx, x, y, s, t, seed = 0) {
  ctx.fillStyle = "#e8dcc0"; ctx.fillRect(x - s * 0.12, y - s, s * 0.24, s);
  ctx.fillStyle = "rgba(255,240,200,0.4)"; ctx.fillRect(x - s * 0.12, y - s, s * 0.06, s);
  ctx.fillStyle = "#5a4a3a"; ctx.beginPath(); ctx.ellipse(x, y, s * 0.3, s * 0.07, 0, 0, TAU); ctx.fill();
  const fl = noise1(t * 8 + seed * 5), fh = s * (0.42 + fl * 0.06), sw = noise1(t * 3 + seed) * s * 0.04;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(x, y - s - fh * 0.4, 0, x, y - s - fh * 0.4, fh * 0.6);
  g.addColorStop(0, "rgba(255,250,220,1)"); g.addColorStop(0.5, "rgba(255,180,60,0.8)"); g.addColorStop(1, "rgba(255,120,20,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - s * 0.07, y - s); ctx.quadraticCurveTo(x - s * 0.08, y - s - fh * 0.5, x + sw, y - s - fh); ctx.quadraticCurveTo(x + s * 0.08, y - s - fh * 0.5, x + s * 0.07, y - s); ctx.fill();
  ctx.restore();
  glow(ctx, x, y - s - fh * 0.3, s * 3.5 * (0.92 + fl * 0.08), "#ffb050", 0.28);
}
function drawLantern(ctx, x, y, s, t, on = 1) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = "#2a2018"; ctx.lineWidth = s * 0.04; ctx.beginPath(); ctx.arc(0, -s * 0.95, s * 0.22, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = "#3a2a1c"; ctx.fillRect(-s * 0.3, -s * 0.85, s * 0.6, s * 0.12); ctx.fillRect(-s * 0.34, -s * 0.08, s * 0.68, s * 0.12);
  const gl = ctx.createRadialGradient(0, -s * 0.45, 0, 0, -s * 0.45, s * 0.4);
  gl.addColorStop(0, `rgba(255,230,160,${0.95 * on})`); gl.addColorStop(1, `rgba(200,120,40,${0.4 * on})`);
  ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(0, -s * 0.45, s * 0.26, s * 0.38, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = "#2a2018"; ctx.lineWidth = s * 0.03; [-0.24, 0, 0.24].forEach(k => { ctx.beginPath(); ctx.moveTo(k * s, -s * 0.78); ctx.lineTo(k * s * 1.05, -s * 0.1); ctx.stroke(); });
  ctx.restore();
  if (on > 0) glow(ctx, x, y - s * 0.45, s * 6 * (0.95 + 0.05 * noise1(t * 5)), "#ffb860", 0.3 * on);
}

// ---------------- particles ----------------
function dustMotes(ctx, t, n, col = "255,235,200", area = [0, 0, W, H], speed = 20) {
  for (let i = 0; i < n; i++) {
    const x = area[0] + ((hash1(i) * area[2] + t * speed * (0.5 + hash1(i + 1))) % area[2]);
    const y = area[1] + ((hash1(i + 2) * area[3] + Math.sin(t * 0.5 + i) * 20) % area[3]);
    const a = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2));
    ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); ctx.arc(x, y, 1 + hash1(i + 5) * 2.2, 0, TAU); ctx.fill();
  }
}
function blowingDust(ctx, t, y0, y1, strength = 1, col = "220,190,140") {
  ctx.save();
  for (let i = 0; i < 18; i++) {
    const sp = 140 + hash1(i) * 260, x = ((hash1(i + 1) * (W + 1200) + t * sp * strength) % (W + 1200)) - 600;
    const y = lerp(y0, y1, hash1(i + 2)), r = 160 + hash1(i + 3) * 320;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${0.10 * strength})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r * 0.35, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function smokeColumn(ctx, x, y, t, s = 1, col = "120,110,100", a = 0.35) {
  for (let i = 0; i < 26; i++) {
    const life = ((t * 0.12 + i / 26) % 1), px = x + noise1(i * 3 + t * 0.2) * 20 * s + life * 120 * s, py = y - life * 420 * s, r = (10 + life * 60) * s;
    const g = ctx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${col},${a * (1 - life)})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.fillRect(px - r, py - r, r * 2, r * 2);
  }
}
function tumbleweed(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y - s - Math.abs(Math.sin(t * 3)) * s * 0.6); ctx.rotate(t * 4);
  ctx.strokeStyle = "rgba(110,80,45,0.9)"; ctx.lineWidth = 1.5;
  for (let i = 0; i < 22; i++) { const a = hash1(i) * TAU, b = hash1(i + 9) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * s, Math.sin(a) * s); ctx.quadraticCurveTo(0, 0, Math.cos(b) * s, Math.sin(b) * s); ctx.stroke(); }
  ctx.restore();
}
function grassTufts(ctx, t, y, n, col, wind = 1, seed = 1, scale = 1) {
  ctx.strokeStyle = col; ctx.lineWidth = 2 * scale;
  for (let i = 0; i < n; i++) {
    const x = hash1(i * seed) * W, h = (20 + hash1(i + 4) * 50) * scale, yy = y + hash1(i + 8) * 40 * scale;
    for (let k = 0; k < 6; k++) { const sw = (Math.sin(t * 2 + i + k) * 0.5 + 0.8) * 14 * wind * scale; ctx.beginPath(); ctx.moveTo(x + k * 3, yy); ctx.quadraticCurveTo(x + k * 3 + sw * 0.3, yy - h * 0.6, x + k * 4 - 8 + sw, yy - h); ctx.stroke(); }
  }
}

// ---------------- paper props ----------------
function parchment(g, w, h, seed, base = "#d9c39a") {
  const r = mulberry32(seed), p = new Path2D(); const n = 40;
  const edge = (x0, y0, x1, y1) => { for (let i = 0; i <= n; i++) { const t = i / n; p.lineTo(lerp(x0, x1, t) + (r() - 0.5) * 10, lerp(y0, y1, t) + (r() - 0.5) * 10); } };
  p.moveTo(8, 8); edge(8, 8, w - 8, 8); edge(w - 8, 8, w - 8, h - 8); edge(w - 8, h - 8, 8, h - 8); edge(8, h - 8, 8, 8); p.closePath();
  g.fillStyle = base; g.fill(p);
  g.save(); g.clip(p);
  for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h, rr = 30 + r() * 140; const gg = g.createRadialGradient(x, y, 0, x, y, rr); gg.addColorStop(0, `rgba(120,80,30,${0.05 + r() * 0.08})`); gg.addColorStop(1, "rgba(120,80,30,0)"); g.fillStyle = gg; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  const eg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.65); eg.addColorStop(0, "rgba(90,50,10,0)"); eg.addColorStop(1, "rgba(70,35,8,0.6)");
  g.fillStyle = eg; g.fillRect(0, 0, w, h);
  // folds
  g.strokeStyle = "rgba(80,50,20,0.25)"; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2 + 6, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2 - 4); g.stroke();
  g.restore();
  return p;
}
// The treasure map. variant "father" (aged) or "camp" (fresh ink, unfinished)
function mapLayer(variant) {
  return layer("map:" + variant, 1200, 800, (g, w, h) => {
    const fresh = variant === "camp";
    parchment(g, w, h, fresh ? 21 : 20, fresh ? "#e2d1ad" : "#d4bb8c");
    const ink = fresh ? "#2a1c12" : "#4a3018";
    g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = "round";
    const done = fresh ? 0.72 : 1; // unfinished: right-hand part missing
    g.save(); if (fresh) { g.beginPath(); g.rect(0, 0, w * done, h); g.clip(); }
    // river
    g.lineWidth = 4; g.beginPath(); g.moveTo(60, 120); g.bezierCurveTo(260, 200, 200, 420, 420, 480); g.bezierCurveTo(600, 530, 640, 700, 800, 760); g.stroke();
    g.lineWidth = 1.5; g.beginPath(); g.moveTo(70, 132); g.bezierCurveTo(268, 214, 210, 432, 428, 494); g.stroke();
    // mountain glyphs
    const mtn = (x, y, s) => { g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y - s * 1.2); g.lineTo(x + s, y); g.stroke(); g.lineWidth = 1; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(x + k * s / 5, y - s * 1.2 + k * s * 1.2 / 5); g.lineTo(x + k * s / 5 - 6, y); g.stroke(); } };
    [[520, 220, 34], [580, 200, 40], [640, 230, 30], [700, 190, 44], [300, 620, 28], [350, 640, 24], [760, 330, 30], [820, 300, 36], [900, 320, 30], [960, 280, 40], [1020, 320, 30]].forEach(a => mtn(...a));
    // trail
    g.setLineDash([10, 10]); g.lineWidth = 3; g.beginPath(); g.moveTo(140, 700); g.bezierCurveTo(300, 560, 420, 600, 520, 420); g.bezierCurveTo(600, 320, 760, 420, 860, 380); g.bezierCurveTo(940, 340, 1000, 420, 1040, 470); g.stroke(); g.setLineDash([]);
    // town square
    g.lineWidth = 2; g.strokeRect(120, 690, 30, 24); g.font = `italic 26px ${HAND_FONT}`; g.fillText("Rattlesnake Gulch", 60, 750);
    g.fillText("Dry Creek", 250, 330); g.fillText("Dead Man's Pass", 560, 300); g.fillText("Old Camp", 470, 470);
    g.beginPath(); g.arc(520, 440, 10, 0, TAU); g.stroke();
    // compass
    g.save(); g.translate(1060, 140); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 50, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(0, -70); g.lineTo(10, 0); g.lineTo(0, 70); g.lineTo(-10, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-70, 0); g.lineTo(0, 8); g.lineTo(70, 0); g.lineTo(0, -8); g.closePath(); g.stroke();
    g.font = `bold 28px Georgia, serif`; g.textAlign = "center"; g.fillText("N", 0, -78); g.restore();
    g.restore();
    // Black Mountain (drawn on both, marked red on father's)
    g.save(); if (fresh) { g.beginPath(); g.rect(0, 0, w * done, h); g.clip(); }
    g.lineWidth = 4; g.beginPath(); g.moveTo(880, 560); g.lineTo(930, 470); g.lineTo(950, 500); g.lineTo(975, 440); g.lineTo(1030, 560); g.stroke();
    g.font = `italic 30px ${HAND_FONT}`; g.textAlign = "center"; g.fillText("Black Mountain", 955, 600);
    g.restore();
    if (fresh) {
      // half-finished pencil construction lines
      g.strokeStyle = "rgba(60,50,40,0.35)"; g.lineWidth = 1; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(w * done, 380); g.lineTo(1050, 470); g.stroke(); g.setLineDash([]);
    }
  });
}
function mapRedMark(ctx, mx, my, s, p) {
  // hand-drawn red circle + X over Black Mountain (map space position given)
  ctx.save(); ctx.strokeStyle = "rgba(150,10,10,0.9)"; ctx.lineWidth = 5 * s; ctx.lineCap = "round";
  const a = clamp(p * 1.2);
  ctx.beginPath(); ctx.ellipse(mx, my, 95 * s, 70 * s, -0.1, -1.2, -1.2 + a * TAU * 1.05); ctx.stroke();
  const b = clamp(p * 2 - 1);
  if (b > 0) { ctx.beginPath(); ctx.moveTo(mx - 22 * s, my - 22 * s); ctx.lineTo(mx - 22 * s + 44 * s * b, my - 22 * s + 44 * s * b); ctx.stroke(); }
  if (b > 0.5) { const c = (b - 0.5) * 2; ctx.beginPath(); ctx.moveTo(mx + 22 * s, my - 22 * s); ctx.lineTo(mx + 22 * s - 44 * s * c, my - 22 * s + 44 * s * c); ctx.stroke(); }
  ctx.restore();
}
// handwritten note on torn paper. text lines appear progressively (reveal 0..1)
function drawNote(ctx, x, y, w, h, lines, reveal = 1, rot = 0, opts = {}) {
  const key = "note:" + w + "x" + h + (opts.seed || 0);
  const paper = layer(key, w, h, (g) => parchment(g, w, h, opts.seed || 33, opts.paper || "#e0d0ac"));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  ctx.drawImage(paper, -w / 2, -h / 2); ctx.shadowColor = "transparent";
  ctx.fillStyle = opts.ink || "#2a1408"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const fs = opts.size || 54; ctx.font = `${opts.weight || "600"} ${fs}px ${opts.font || BLOCK_HAND}`;
  const total = lines.join("").length; let shown = Math.floor(total * reveal);
  lines.forEach((ln, i) => {
    const part = ln.slice(0, Math.max(0, shown)); shown -= ln.length;
    if (part) ctx.fillText(part, 0, -h / 2 + h * (i + 1) / (lines.length + 1));
  });
  ctx.restore();
}
// procedural journal spread
function journalLayer(page) {
  return layer("journal:" + page, 1500, 950, (g, w, h) => {
    // leather cover edge
    g.fillStyle = "#3a2010"; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill();
    g.fillStyle = "rgba(255,200,150,0.06)"; for (let i = 0; i < 300; i++) g.fillRect(hash1(i) * w, hash1(i + 1) * h, 3, 2);
    const pg = makeCanvas(700, 880), pgc = pg.getContext("2d");
    for (const side of [0, 1]) {
      pgc.clearRect(0, 0, 700, 880); parchment(pgc, 700, 880, 50 + page * 2 + side, "#dcc9a2");
      g.drawImage(pg, 40 + side * 720, 35);
    }
    g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(w / 2 - 6, 35, 12, 880);
    const gg = g.createLinearGradient(w / 2 - 80, 0, w / 2 + 80, 0); gg.addColorStop(0, "rgba(0,0,0,0)"); gg.addColorStop(0.5, "rgba(60,30,10,0.35)"); gg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gg; g.fillRect(w / 2 - 80, 35, 160, 880);
    g.fillStyle = "#3a2414"; g.font = `34px ${HAND_FONT}`; g.textAlign = "left";
    const r = mulberry32(page + 100);
    const notes = [
      ["May 3rd, 1870", "Followed the dry creek north", "three days. Quartz in the rock.", "Colour in every pan.", "", "The Apache call it the", "mountain that eats men."],
      ["June 11th, 1870", "Found the old Spanish trail.", "Cross carved in the stone", "below the twin peaks.", "", "Water is scarce. Horse lame.", "I will not turn back."],
      ["Aug. 2nd, 1870", "Someone has been in my camp.", "Tracks — a man in heavy boots.", "", "I am being watched.", "", "Black Mountain is near."],
    ][page % 3];
    notes.forEach((ln, i) => g.fillText(ln, 90, 120 + i * 62 + r() * 4));
    // sketches on right page: Black Mountain
    g.save(); g.translate(1100, 500); g.strokeStyle = "#3a2414"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-260, 120); g.lineTo(-150, 0); g.lineTo(-110, 30); g.lineTo(-40, -150); g.lineTo(0, -110); g.lineTo(40, -170); g.lineTo(130, 0); g.lineTo(260, 120); g.stroke();
    g.lineWidth = 1.2; for (let i = 0; i < 40; i++) { const x = -200 + r() * 400, y = -100 + r() * 200; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 12, y + 20); g.stroke(); }
    if (page % 3 === 1) { g.lineWidth = 4; g.beginPath(); g.moveTo(-20, -40); g.lineTo(20, 0); g.moveTo(20, -40); g.lineTo(-20, 0); g.stroke(); }
    if (page % 3 === 2) { g.lineWidth = 2; g.beginPath(); g.arc(0, 220, 60, 0, TAU); g.stroke(); g.font = `28px ${HAND_FONT}`; g.textAlign = "center"; g.fillText("the mine entrance?", 0, 320); }
    g.font = `30px ${HAND_FONT}`; g.textAlign = "center"; g.fillText(["Black Mountain — east face", "the twin peaks", "Sketch from the ridge"][page % 3], 0, -260);
    g.restore();
  });
}
function lastPageLayer() {
  return layer("lastpage", 1500, 950, (g, w, h) => {
    const base = journalLayer(5); // reuse cover/pages look
    g.drawImage(base, 0, 0);
    // blank out the text areas with fresh parchment
    const pg = makeCanvas(700, 880), pgc = pg.getContext("2d");
    parchment(pgc, 700, 880, 77, "#dcc9a2"); g.drawImage(pg, 40, 35);
    parchment(pgc, 700, 880, 78, "#d8c49c"); g.drawImage(pg, 760, 35);
    g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(w / 2 - 6, 35, 12, 880);
    // water stains
    g.fillStyle = "rgba(90,60,20,0.12)"; g.beginPath(); g.arc(1300, 760, 90, 0, TAU); g.fill();
  });
}

// old photograph: James as a boy beside his father (procedural)
function boyPhotoLayer() {
  return layer("boyphoto", 600, 760, (g, w, h) => {
    g.fillStyle = "#e8dcc4"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#6a5638"; g.fillRect(30, 30, w - 60, h - 130);
    const bg = g.createRadialGradient(w / 2, 280, 40, w / 2, 300, 400); bg.addColorStop(0, "#a89070"); bg.addColorStop(1, "#4a3a26");
    g.fillStyle = bg; g.fillRect(30, 30, w - 60, h - 130);
    const sep = { skin: "#b89a78", hair: "#3a2a1c", beard: "#3a2a1c", hat: "#2e2418", hatBand: "#4a3a28", hatType: "cowboy", jacket: "#3e3020", jacketDark: "#2e2418", jacketLen: 0.45, shirt: "#c8b490", pants: "#3a2e22", boots: "#221a12", belt: "#221a12", beardType: "short", height: 1, build: 1.05 };
    const boy = { ...sep, height: 0.55, build: 0.8, beardType: "none", hatType: "cowboy", hat: "#5a4a34", jacket: "#5a4a34", jacketLen: 0.2, hair: "#4a3420" };
    drawFigure(g, sep, 250, 630, 520, { pose: POSE.stand(0.5), noShadow: true });
    drawFigure(g, boy, 400, 630, 520, { pose: POSE.stand(1.2), f: -1, noShadow: true });
    g.font = `italic 26px ${HAND_FONT}`; g.fillStyle = "#4a3a28"; g.textAlign = "center"; g.fillText("Samuel & little James — 1865", w / 2, h - 50);
    // age it
    const r = mulberry32(5);
    g.globalCompositeOperation = "multiply"; g.fillStyle = "#c8a878"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over";
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,250,230,${r() * 0.25})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
    g.strokeStyle = "rgba(255,250,235,0.35)"; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 500); g.lineTo(200, 470); g.lineTo(330, 520); g.stroke();
    const eg = g.createRadialGradient(w / 2, h / 2, 150, w / 2, h / 2, 520); eg.addColorStop(0, "rgba(60,30,10,0)"); eg.addColorStop(1, "rgba(60,30,10,0.55)"); g.fillStyle = eg; g.fillRect(0, 0, w, h);
  });
}
function sepiaPortrait(ctx, x, y, w, rot, shake) {
  const im = IMG.father_portrait; if (!im) return;
  const h = w * 1.18;
  const card = layer("portraitCard" + w, w + 60, h + 120, (g, cw, ch) => {
    g.fillStyle = "#e6d8bc"; g.fillRect(0, 0, cw, ch);
    g.save(); g.beginPath(); g.rect(30, 30, w, h); g.clip();
    const s = Math.max(w / (im.width * 0.62), h / im.height); // crop on the man
    g.drawImage(im, 30 - im.width * 0.17 * s, 30, im.width * s, im.height * s);
    g.globalCompositeOperation = "saturation"; g.fillStyle = "#808080"; g.fillRect(30, 30, w, h);
    g.globalCompositeOperation = "multiply"; g.fillStyle = "#e0c090"; g.fillRect(30, 30, w, h);
    g.globalCompositeOperation = "source-over";
    const eg = g.createRadialGradient(30 + w / 2, 30 + h / 2, w * 0.3, 30 + w / 2, 30 + h / 2, w * 0.85); eg.addColorStop(0, "rgba(60,30,10,0)"); eg.addColorStop(1, "rgba(60,30,10,0.6)"); g.fillStyle = eg; g.fillRect(30, 30, w, h);
    g.restore();
    g.font = `italic ${Math.round(w * 0.06)}px ${HAND_FONT}`; g.fillStyle = "#4a3a28"; g.textAlign = "center"; g.fillText("S. Carter", cw / 2, ch - 40);
    const r = mulberry32(9); for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(90,60,20,${r() * 0.15})`; g.fillRect(r() * cw, r() * ch, 2, 2); }
  });
  ctx.save(); ctx.translate(x + Math.sin(shake * 37) * shake * 3, y + Math.cos(shake * 29) * shake * 3); ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
  ctx.drawImage(card, -card.width / 2, -card.height / 2); ctx.restore();
}

// binocular mask
function binocularMask(ctx) {
  // proper union mask: paint black outside both circles
  const m = binocularMask.c || (binocularMask.c = (() => { const c = makeCanvas(W, H), g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "destination-out"; for (const dx of [-300, 300]) { const gr = g.createRadialGradient(W / 2 + dx, H / 2, 380, W / 2 + dx, H / 2, 480); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.beginPath(); g.arc(W / 2 + dx, H / 2, 480, 0, TAU); g.fill(); } return c; })());
  ctx.drawImage(m, 0, 0);
}

// footprints along a path of points
function footprints(ctx, pts, n, col = "rgba(40,25,15,0.45)", scale = 1, reveal = 1) {
  ctx.fillStyle = col;
  for (let i = 0; i < n * reveal; i++) {
    const t = i / n, k = t * (pts.length - 1), j = Math.min(Math.floor(k), pts.length - 2), f = k - j;
    const x = lerp(pts[j][0], pts[j + 1][0], f), y = lerp(pts[j][1], pts[j + 1][1], f);
    const s = lerp(pts[j][2] || 1, pts[j + 1][2] || 1, f) * scale;
    const ang = Math.atan2(pts[j + 1][1] - pts[j][1], pts[j + 1][0] - pts[j][0]);
    const side = i % 2 ? 1 : -1;
    ctx.save(); ctx.translate(x + Math.cos(ang + Math.PI / 2) * side * 9 * s, y + Math.sin(ang + Math.PI / 2) * side * 9 * s); ctx.rotate(ang);
    ctx.beginPath(); ctx.ellipse(0, 0, 13 * s, 5.5 * s, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(-16 * s, 0, 5 * s, 4.5 * s, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

// ---------------- interiors ----------------
function cabinInteriorLayer() {
  return layer("cabin", 2400, 1300, (g, w, h) => {
    const r = mulberry32(77);
    // log wall
    for (let y = 0; y < h; y += 64) {
      const lg = g.createLinearGradient(0, y, 0, y + 64); lg.addColorStop(0, "#4a2e1a"); lg.addColorStop(0.35, "#6a4428"); lg.addColorStop(0.8, "#3e2614"); lg.addColorStop(1, "#1e1008");
      g.fillStyle = lg; g.fillRect(0, y, w, 64);
      g.strokeStyle = "rgba(20,10,4,0.4)"; g.lineWidth = 1.5;
      for (let k = 0; k < 20; k++) { const x = r() * w; g.beginPath(); g.moveTo(x, y + 18 + r() * 20); g.lineTo(x + 60 + r() * 200, y + 18 + r() * 24); g.stroke(); }
      for (let k = 0; k < 2; k++) { g.fillStyle = "rgba(30,15,5,0.6)"; g.beginPath(); g.ellipse(r() * w, y + 32, 9, 7, 0, 0, TAU); g.fill(); }
      g.fillStyle = "rgba(200,180,150,0.10)"; g.fillRect(0, y + 60, w, 4); // chinking
    }
    // corner posts
    g.fillStyle = "#2a1a0e"; g.fillRect(0, 0, 40, h); g.fillRect(w - 40, 0, 40, h);
    // window (dusk) left-centre
    const wx = 1450, wy = 260, ww = 300, wh = 330;
    const sk = g.createLinearGradient(0, wy, 0, wy + wh); sk.addColorStop(0, "#3a3050"); sk.addColorStop(0.6, "#c87a48"); sk.addColorStop(1, "#f0b060");
    g.fillStyle = sk; g.fillRect(wx, wy, ww, wh);
    g.fillStyle = "#2a1c22"; g.beginPath(); g.moveTo(wx, wy + wh); g.lineTo(wx, wy + wh * 0.7); g.lineTo(wx + 80, wy + wh * 0.62); g.lineTo(wx + 170, wy + wh * 0.72); g.lineTo(wx + ww, wy + wh * 0.6); g.lineTo(wx + ww, wy + wh); g.fill();
    g.strokeStyle = "#24160c"; g.lineWidth = 16; g.strokeRect(wx, wy, ww, wh); g.lineWidth = 8; g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.moveTo(wx, wy + wh / 2); g.lineTo(wx + ww, wy + wh / 2); g.stroke();
    g.fillStyle = "#3a2414"; g.fillRect(wx - 30, wy + wh + 6, ww + 60, 22);
    // door frame at right
    g.fillStyle = "#120a05"; g.fillRect(1960, 300, 300, 760);
    g.strokeStyle = "#2a1a0e"; g.lineWidth = 26; g.strokeRect(1960, 300, 300, 760);
    // shelf with bottles & tins
    g.fillStyle = "#2e1c0e"; g.fillRect(150, 380, 520, 18);
    for (let i = 0; i < 9; i++) { const bx = 175 + i * 55; const bh = 60 + r() * 50; g.fillStyle = ["#2a4a2a", "#4a2a10", "#1e2e3e", "#6a5a3a"][i % 4]; g.globalAlpha = 0.85; g.fillRect(bx, 380 - bh, 26, bh); g.fillRect(bx + 8, 380 - bh - 22, 10, 22); g.globalAlpha = 1; g.fillStyle = "rgba(255,220,160,0.25)"; g.fillRect(bx + 4, 380 - bh + 6, 4, bh - 12); }
    // pinned maps
    for (let i = 0; i < 3; i++) { g.save(); g.translate(820 + i * 190, 300 + (i % 2) * 60); g.rotate((r() - 0.5) * 0.15); const m = mapLayer("father"); g.globalAlpha = 0.85; g.drawImage(m, 0, 0, 160, 110); g.globalAlpha = 1; g.fillStyle = "#888"; g.beginPath(); g.arc(80, 6, 4, 0, TAU); g.fill(); g.restore(); }
    // tools leaning on wall
    g.save(); g.translate(260, 1080); g.rotate(-0.22); g.fillStyle = "#6a4a2a"; g.fillRect(-6, -520, 12, 520); g.fillStyle = "#5a5a5a"; g.beginPath(); g.moveTo(-110, -520); g.quadraticCurveTo(0, -560, 110, -520); g.lineTo(100, -505); g.quadraticCurveTo(0, -540, -100, -505); g.fill(); g.restore();
    g.save(); g.translate(360, 1080); g.rotate(-0.12); g.fillStyle = "#7a5a3a"; g.fillRect(-5, -480, 10, 440); g.fillStyle = "#4a4a48"; g.beginPath(); g.moveTo(-34, -60); g.lineTo(34, -60); g.lineTo(28, 20); g.quadraticCurveTo(0, 40, -28, 20); g.fill(); g.restore();
    // sacks & crates
    g.fillStyle = "#6a5a40"; g.beginPath(); g.ellipse(560, 1060, 90, 80, 0, Math.PI, 0); g.fill(); g.fillStyle = "#3a2a18"; g.fillRect(1680, 900, 200, 160); g.strokeStyle = "#24160a"; g.lineWidth = 6; g.strokeRect(1680, 900, 200, 160); g.beginPath(); g.moveTo(1680, 900); g.lineTo(1880, 1060); g.stroke();
    // floor
    const fg = g.createLinearGradient(0, 1060, 0, h); fg.addColorStop(0, "#2e1c0e"); fg.addColorStop(1, "#160c06"); g.fillStyle = fg; g.fillRect(0, 1060, w, h - 1060);
    g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 2; for (let x = -400; x < w; x += 120) { g.beginPath(); g.moveTo(x + 400, 1060); g.lineTo(x, h); g.stroke(); }
    // empty bottles on floor
    for (let i = 0; i < 5; i++) { g.save(); g.translate(700 + i * 70 + r() * 30, 1100 + r() * 40); g.rotate(i % 2 ? 1.5 : 0); g.fillStyle = "rgba(40,70,40,0.8)"; g.fillRect(-12, -60, 24, 60); g.fillRect(-5, -80, 10, 20); g.restore(); }
  });
}
// table seen from the front (cabin) with clutter
function cabinTableLayer() {
  return layer("cabinTable", 1600, 420, (g, w, h) => {
    const top = g.createLinearGradient(0, 0, 0, 70); top.addColorStop(0, "#7a5230"); top.addColorStop(1, "#5a3a20");
    g.fillStyle = top; g.beginPath(); g.moveTo(60, 0); g.lineTo(w - 60, 0); g.lineTo(w, 70); g.lineTo(0, 70); g.closePath(); g.fill();
    g.fillStyle = "#3a2412"; g.fillRect(0, 70, w, 40); g.fillStyle = "#2a1a0c"; g.fillRect(40, 110, 40, h - 110); g.fillRect(w - 80, 110, 40, h - 110);
    g.strokeStyle = "rgba(30,15,5,0.4)"; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(60 + i * 260, 0); g.lineTo(i * 270, 70); g.stroke(); }
    // clutter: maps, pan, scale, bottles
    const m = mapLayer("father"); g.save(); g.transform(1, 0, -0.5, 0.25, 360, 8); g.globalAlpha = 0.9; g.drawImage(m, 0, 0, 320, 210); g.restore();
    g.fillStyle = "#4a4440"; g.beginPath(); g.ellipse(1100, 34, 90, 20, 0, 0, TAU); g.fill(); g.fillStyle = "#2a2622"; g.beginPath(); g.ellipse(1100, 30, 70, 14, 0, 0, TAU); g.fill();
    g.fillStyle = "rgba(40,70,40,0.85)"; g.fillRect(1290, -70, 30, 90); g.fillRect(1298, -100, 14, 30); g.fillStyle = "rgba(255,230,180,0.3)"; g.fillRect(1294, -60, 5, 70);
    g.fillStyle = "rgba(90,50,20,0.9)"; g.fillRect(1360, -40, 26, 60); g.fillRect(1366, -60, 14, 20);
    // pick head
    g.fillStyle = "#555"; g.beginPath(); g.moveTo(200, 20); g.quadraticCurveTo(270, -8, 340, 20); g.lineTo(330, 28); g.quadraticCurveTo(270, 8, 210, 28); g.fill();
  });
}
function saloonLayer() {
  return layer("saloon", 3200, 1300, (g, w, h) => {
    const r = mulberry32(31);
    // wallpaper + wainscot
    const wp = g.createLinearGradient(0, 0, 0, 700); wp.addColorStop(0, "#3a1c14"); wp.addColorStop(1, "#5a2c1c"); g.fillStyle = wp; g.fillRect(0, 0, w, 760);
    g.fillStyle = "rgba(200,150,80,0.07)"; for (let x = 0; x < w; x += 60) for (let y = 20; y < 700; y += 80) { g.beginPath(); g.ellipse(x + (y / 80 % 2) * 30, y, 10, 18, 0, 0, TAU); g.fill(); }
    g.fillStyle = "#2e180c"; g.fillRect(0, 700, w, 420); g.fillStyle = "#24120a"; for (let x = 20; x < w; x += 180) g.fillRect(x, 740, 150, 340);
    // back bar: shelves, mirror
    g.fillStyle = "#2a160a"; g.fillRect(200, 140, 1100, 560);
    const mg = g.createLinearGradient(260, 200, 1240, 520); mg.addColorStop(0, "#6a5a48"); mg.addColorStop(0.5, "#9a8a70"); mg.addColorStop(1, "#4a3e32"); g.fillStyle = mg; g.fillRect(500, 200, 500, 300); g.strokeStyle = "#a08040"; g.lineWidth = 10; g.strokeRect(500, 200, 500, 300);
    for (let s = 0; s < 3; s++) { const sy = 260 + s * 140; g.fillStyle = "#3a200e"; g.fillRect(220, sy, 260, 12); g.fillRect(1020, sy, 260, 12);
      for (let i = 0; i < 8; i++) for (const bx0 of [230, 1030]) { const bx = bx0 + i * 31, bh = 50 + r() * 40; g.fillStyle = ["#3a5a2a", "#6a3a10", "#8a6a2a", "#2a3a4a", "#5a1a1a"][Math.floor(r() * 5)]; g.fillRect(bx, sy - bh, 22, bh); g.fillRect(bx + 7, sy - bh - 18, 8, 18); g.fillStyle = "rgba(255,220,150,0.3)"; g.fillRect(bx + 3, sy - bh + 5, 3, bh - 10); } }
    // sign
    g.fillStyle = "#1e1008"; g.fillRect(560, 60, 380, 70); g.fillStyle = "#c8a050"; g.font = "bold 44px Georgia, serif"; g.textAlign = "center"; g.fillText("THE GOLDEN SPUR", 750, 110);
    // bar counter
    const bc = g.createLinearGradient(0, 760, 0, 1060); bc.addColorStop(0, "#6a3e1e"); bc.addColorStop(1, "#2a160a"); g.fillStyle = bc; g.fillRect(120, 760, 1300, 320);
    g.fillStyle = "#8a5a2a"; g.fillRect(100, 740, 1340, 30); g.fillStyle = "#a08040"; g.fillRect(120, 1040, 1300, 10);
    for (let x = 160; x < 1400; x += 170) { g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 4; g.strokeRect(x, 800, 140, 210); }
    // piano at right
    g.fillStyle = "#1e120a"; g.fillRect(1900, 560, 420, 380); g.fillStyle = "#e8e0d0"; g.fillRect(1920, 700, 380, 34); g.fillStyle = "#111"; for (let k = 0; k < 26; k++) if (k % 7 !== 2 && k % 7 !== 6) g.fillRect(1934 + k * 14.5, 700, 8, 20);
    g.fillStyle = "#2a1a10"; g.fillRect(1900, 520, 420, 50);
    // stairs on far right
    g.fillStyle = "#24140a"; for (let i = 0; i < 10; i++) g.fillRect(2780 + i * 22, 1000 - i * 70, 300, 22);
    // floor
    const fg = g.createLinearGradient(0, 1080, 0, h); fg.addColorStop(0, "#3a2210"); fg.addColorStop(1, "#1a0e06"); g.fillStyle = fg; g.fillRect(0, 1080, w, h - 1080);
    g.fillStyle = "rgba(0,0,0,0.25)"; for (let x = 0; x < w; x += 90) g.fillRect(x, 1080, 3, h);
  });
}
function hangingLamp(ctx, x, y, s, t) {
  ctx.strokeStyle = "#1a1008"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - s); ctx.stroke();
  drawLantern(ctx, x, y, s, t, 1);
}
// table seen from above (for inserts): wooden surface
function tableTopLayer(key, tint = "#5a3a20") {
  return layer("tabletop:" + key, W + 400, H + 300, (g, w, h) => {
    const r = mulberry32(13);
    for (let y = 0; y < h; y += 150) {
      const bg = g.createLinearGradient(0, y, 0, y + 150); bg.addColorStop(0, mixHex(tint, "#000000", 0.1)); bg.addColorStop(0.5, mixHex(tint, "#ffffff", 0.05)); bg.addColorStop(1, mixHex(tint, "#000000", 0.25));
      g.fillStyle = bg; g.fillRect(0, y, w, 150);
      g.strokeStyle = "rgba(20,10,4,0.35)"; g.lineWidth = 1.4;
      for (let k = 0; k < 26; k++) { const yy = y + r() * 150; g.beginPath(); g.moveTo(0, yy); for (let x = 0; x < w; x += 80) g.lineTo(x, yy + Math.sin(x * 0.01 + k) * 4); g.stroke(); }
      g.fillStyle = "rgba(0,0,0,0.6)"; g.fillRect(0, y + 147, w, 3);
    }
    for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(30,15,5,${0.1 + r() * 0.15})`; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 60, 10 + r() * 30, r() * 3, 0, TAU); g.fill(); }
  });
}
function packageLayer() {
  return layer("package", 700, 520, (g, w, h) => {
    g.fillStyle = "#8a6a44"; g.beginPath(); g.roundRect(20, 20, w - 40, h - 40, 14); g.fill();
    const r = mulberry32(3); for (let i = 0; i < 80; i++) { g.strokeStyle = `rgba(60,40,20,${r() * 0.25})`; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 120, y + (r() - 0.5) * 60); g.stroke(); }
    g.fillStyle = "rgba(255,240,210,0.08)"; g.fillRect(20, 20, w - 40, 60);
    g.fillStyle = "rgba(50,30,15,0.5)"; for (let i = 0; i < 40; i++) g.fillRect(r() * w, r() * h, 10 + r() * 30, 2);
    g.font = `40px ${HAND_FONT}`; g.fillStyle = "#2a1a0c"; g.textAlign = "center"; g.fillText("James Carter", w / 2, 160); g.font = `28px ${HAND_FONT}`; g.fillText("Rattlesnake Gulch", w / 2, 205);
  });
}
function drawTwine(ctx, cx, cy, w, h, undone) {
  ctx.strokeStyle = "#c8b080"; ctx.lineWidth = 6;
  if (undone < 1) {
    ctx.globalAlpha = 1 - undone; ctx.beginPath(); ctx.moveTo(cx - w / 2, cy); ctx.lineTo(cx + w / 2, cy); ctx.moveTo(cx, cy - h / 2); ctx.lineTo(cx, cy + h / 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx - 20, cy - 10, 26, 14, -0.5, 0, TAU); ctx.ellipse(cx + 20, cy - 10, 26, 14, 0.5, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  }
  if (undone > 0) { ctx.beginPath(); ctx.moveTo(cx - w / 2 - 40, cy + 60 * undone); ctx.quadraticCurveTo(cx, cy + 120 * undone, cx + w / 2 + 50, cy + 40 * undone); ctx.stroke(); }
}
