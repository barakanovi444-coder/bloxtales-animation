// THE CURSE OF GOLD — composed sets (vistas, buildings, camp pieces) used by the scenes
"use strict";

function drawPlx(ctx, cv, par, cam) {
  const z = 1 + (cam.z - 1) * par, dw = cv.width * z;
  let x = W / 2 + (-cv.width / 2 - cam.x * par) * z; const y = H / 2 + (-cam.y * par - H / 2) * z;
  while (x > 0) x -= dw; // tile horizontally if the camera travels past the layer
  for (; x < W; x += dw) ctx.drawImage(cv, x, y, dw, cv.height * z);
}
function withPlx(ctx, cam, par, fn) {
  const z = 1 + (cam.z - 1) * par;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2 - cam.x * par, -H / 2 - cam.y * par); fn(); ctx.restore();
}
function bmLayer(col, rim) {
  return layer("bm:" + col + rim, 1600, 1000, (g) => paintBlackMountain(g, 800, 1000, 1500, 900, col, rim));
}

// A layered landscape. o: pal, cam{x,y,z}, horizon, sun, moon, clouds, bm{x,base,w,par,col,rim}, town{x,y,s}, ground{}, key
function vista(ctx, t, o) {
  const P = PAL[o.pal], cam = o.cam || { x: 0, y: 0, z: 1 }, k = (o.key || o.pal), hz = o.horizon || 640;
  drawPlx(ctx, skyLayer(o.pal, 2800, H, { sun: o.sun, moon: o.moon, clouds: o.clouds, cloudColor: o.cloudColor, cloudAlpha: o.cloudAlpha, seed: o.skySeed }), 0.04, cam);
  if (o.liveClouds) liveClouds(ctx, t, o.liveClouds, cam);
  drawPlx(ctx, ridgeLayer(k + "far", 3600, H, { seed: (o.seed || 1), base: hz - 20, amp: 160, rough: 0.55, color: mixHex(P.m[0], P.haze, 0.25), foot: mixHex(P.m[0], P.haze, 0.6), peaks: o.farPeaks || [{ x: 900, h: 120, w: 300 }, { x: 2600, h: 160, w: 260 }], lit: o.lit && mixHex(P.haze, "#ffffff", 0.2), haze: P.haze, hazeA: 0.5 }), 0.12, cam);
  if (o.bm) withPlx(ctx, cam, o.bm.par || 0.16, () => { const c = bmLayer(o.bm.col || mixHex(P.m[3], "#000000", 0.3), o.bm.rim || ""), s = o.bm.w / 1500; ctx.drawImage(c, o.bm.x - 800 * s, o.bm.base - 1000 * s, 1600 * s, 1000 * s); });
  if (!o.noMid) drawPlx(ctx, ridgeLayer(k + "mid", 3600, H, { seed: (o.seed || 1) + 3, base: hz + 5, amp: 130, rough: 0.6, color: P.m[1], foot: mixHex(P.m[1], P.haze, 0.45), lit: o.lit && mixHex(P.m[1], "#ffe0b0", 0.35), detail: mixHex(P.m[1], "#000000", 0.35), detailN: 90, haze: P.haze, hazeA: 0.35, peaks: o.midPeaks || [] }), 0.25, cam);
  if (o.town) withPlx(ctx, cam, 0.6, () => {
    const tl = townLayer(o.pal, mixHex(P.m[3], "#000000", 0.2), o.townLit), s = o.town.s;
    ctx.drawImage(tl, o.town.x - 700 * s, o.town.y - 420 * s, 1400 * s, 420 * s);
    windmillBlades(ctx, o.town.x - 670 * s, o.town.y - 210 * s, 40 * s, t, mixHex(P.m[3], "#000000", 0.2));
  });
  drawPlx(ctx, groundLayer(k + "g", 3600, H + 900, Object.assign({ top: hz, c1: mixHex(P.ground[0], P.haze, 0.35), c2: P.ground[1], hi: P.haze, seed: (o.seed || 1) + 9, scrubCol: o.pal === "night" ? "#1a2230" : mixHex(P.m[2], "#4a4a28", 0.5), rockCol: P.ground[1] }, o.ground || {})), 1, cam);
  if (o.dust) blowingDust(ctx, t, hz - 40, H, o.dust, o.dustCol);
}
function liveClouds(ctx, t, o, cam) {
  for (let i = 0; i < (o.n || 8); i++) {
    const sp = (o.speed || 8) * (0.6 + hash1(i) * 0.8), wrap = W + 1600;
    const x = ((hash1(i + 1) * wrap + t * sp) % wrap) - 800 - cam.x * 0.06, y = (o.y0 || 60) + hash1(i + 2) * (o.y1 || 300);
    const r = 220 + hash1(i + 3) * 300;
    for (let j = 0; j < 6; j++) {
      const cx = x + (hash1(i * 7 + j) - 0.5) * r * 1.4, cy = y + (hash1(i * 5 + j) - 0.5) * r * 0.25, rr = r * (0.35 + hash1(i + j) * 0.3);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, rgba(o.col || "#2a2a30", o.a || 0.5)); g.addColorStop(1, rgba(o.col || "#2a2a30", 0));
      ctx.fillStyle = g; ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
    }
  }
}

// ---------------- buildings ----------------
function cabinExteriorLayer() {
  return layer("cabinExt", 1000, 700, (g, w, h) => {
    const r = mulberry32(8);
    // logs
    for (let y = 260; y < 660; y += 36) { const lg = g.createLinearGradient(0, y, 0, y + 36); lg.addColorStop(0, "#5a3a22"); lg.addColorStop(0.5, "#3e2614"); lg.addColorStop(1, "#1a0e06"); g.fillStyle = lg; g.fillRect(120, y, 760, 36); g.fillStyle = "#4a2e18"; g.beginPath(); g.arc(120, y + 18, 18, 0, TAU); g.arc(880, y + 18, 18, 0, TAU); g.fill(); }
    // roof
    g.fillStyle = "#24160c"; g.beginPath(); g.moveTo(60, 280); g.lineTo(500, 70); g.lineTo(940, 280); g.lineTo(900, 290); g.lineTo(500, 100); g.lineTo(100, 290); g.closePath(); g.fill();
    g.fillStyle = "#3a2414"; g.beginPath(); g.moveTo(100, 290); g.lineTo(500, 100); g.lineTo(900, 290); g.closePath(); g.fill();
    for (let i = 0; i < 12; i++) { g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 3; g.beginPath(); g.moveTo(140 + i * 60, 290 - (i < 6 ? i * 32 : (11 - i) * 32)); g.lineTo(140 + i * 60, 290); g.stroke(); }
    // chimney
    g.fillStyle = "#4a4038"; g.fillRect(700, 90, 70, 140); g.fillStyle = "#2a2420"; g.fillRect(692, 82, 86, 16);
    // door & window
    g.fillStyle = "#2a1a0c"; g.fillRect(560, 420, 130, 240); g.strokeStyle = "#1a0e06"; g.lineWidth = 6; g.strokeRect(560, 420, 130, 240);
    g.fillStyle = "#ffb050"; g.fillRect(260, 400, 150, 120); g.strokeStyle = "#1a0e06"; g.lineWidth = 10; g.strokeRect(260, 400, 150, 120); g.lineWidth = 5; g.beginPath(); g.moveTo(335, 400); g.lineTo(335, 520); g.moveTo(260, 460); g.lineTo(410, 460); g.stroke();
    // porch & barrel
    g.fillStyle = "#2e1c0e"; g.fillRect(100, 650, 800, 20); g.fillStyle = "#3a2614"; g.beginPath(); g.ellipse(160, 620, 40, 50, 0, 0, TAU); g.fill();
  });
}
function saloonFacadeLayer() {
  return layer("saloonFacade", 2400, 1080, (g, w, h) => {
    // neighbours
    const bld = (x, bw, bh, col) => { g.fillStyle = col; g.fillRect(x, 900 - bh, bw, bh); g.fillRect(x - 10, 900 - bh - 60, bw + 20, 60); g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(x + 40, 900 - bh + 60, 80, 120); g.fillRect(x + bw - 120, 900 - bh + 60, 80, 120); };
    bld(0, 520, 480, "#1e1814"); bld(1840, 560, 460, "#1c1612");
    // saloon
    g.fillStyle = "#3a2618"; g.fillRect(560, 260, 1240, 640); g.fillRect(540, 160, 1280, 110);
    g.fillStyle = "#2a1a0e"; for (let y = 270; y < 900; y += 28) g.fillRect(560, y, 1240, 3);
    g.fillStyle = "#1a0e06"; g.fillRect(560, 560, 1240, 24); // balcony
    for (let x = 580; x < 1800; x += 60) g.fillRect(x, 500, 8, 60); g.fillRect(560, 496, 1240, 10);
    g.fillStyle = "#c8a050"; g.font = "bold 92px Georgia, serif"; g.textAlign = "center"; g.fillText("SALOON", 1180, 245);
    // windows (lit)
    const win = (x, y, ww, hh) => { const lg = g.createLinearGradient(0, y, 0, y + hh); lg.addColorStop(0, "#ffcf7a"); lg.addColorStop(1, "#d8802a"); g.fillStyle = lg; g.fillRect(x, y, ww, hh); g.strokeStyle = "#1a0e06"; g.lineWidth = 8; g.strokeRect(x, y, ww, hh); g.lineWidth = 4; g.beginPath(); g.moveTo(x + ww / 2, y); g.lineTo(x + ww / 2, y + hh); g.stroke(); };
    win(640, 640, 220, 200); win(1500, 640, 220, 200); win(680, 330, 160, 140); win(1080, 330, 160, 140); win(1500, 330, 160, 140);
    // doorway glow (batwing doors drawn live)
    const dg = g.createLinearGradient(0, 620, 0, 900); dg.addColorStop(0, "#ffcf7a"); dg.addColorStop(1, "#b0601a"); g.fillStyle = dg; g.fillRect(1060, 620, 220, 280);
    // boardwalk
    g.fillStyle = "#24160c"; g.fillRect(0, 900, w, 40); for (let x = 560; x < 1800; x += 200) g.fillRect(x, 560, 14, 340);
    // hitching rail
    g.fillStyle = "#2a1a0e"; g.fillRect(300, 960, 420, 12); g.fillRect(310, 960, 12, 80); g.fillRect(700, 960, 12, 80);
    // street
    const sg = g.createLinearGradient(0, 940, 0, h); sg.addColorStop(0, "#2a2018"); sg.addColorStop(1, "#14100c"); g.fillStyle = sg; g.fillRect(0, 940, w, h - 940);
  });
}
function streetDawnLayer() {
  return layer("streetDawn", 2600, 1080, (g, w, h) => {
    const r = mulberry32(19);
    const bld = (x, bw, bh, col, name) => {
      g.fillStyle = col; g.fillRect(x, 820 - bh, bw, bh); g.fillRect(x - 12, 820 - bh - 80, bw + 24, 80);
      g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(x + bw * 0.15, 820 - bh + 70, bw * 0.22, 130); g.fillRect(x + bw * 0.62, 820 - bh + 70, bw * 0.22, 130); g.fillRect(x + bw * 0.4, 820 - 200, bw * 0.2, 200);
      g.fillStyle = "rgba(255,190,120,0.18)"; g.fillRect(x + bw - 14, 820 - bh - 80, 14, bh + 80);
      if (name) { g.fillStyle = "#d8c09a"; g.font = "bold 40px Georgia, serif"; g.textAlign = "center"; g.fillText(name, x + bw / 2, 820 - bh - 28); }
      g.fillStyle = col; g.fillRect(x - 20, 820 - bh * 0.45, bw + 40, 10); for (let k = 0; k < 5; k++) g.fillRect(x - 16 + k * (bw + 32) / 4, 820 - bh * 0.45, 8, bh * 0.45);
    };
    bld(40, 420, 380, "#3a2a22", "GENERAL STORE"); bld(520, 360, 330, "#33241e", "ASSAY OFFICE"); bld(940, 460, 420, "#3e2c22", "HOTEL"); bld(1460, 380, 340, "#30221c", "LIVERY"); bld(1900, 420, 390, "#382820", "BANK");
    const sg = g.createLinearGradient(0, 820, 0, h); sg.addColorStop(0, "#8a6a52"); sg.addColorStop(1, "#4a3628"); g.fillStyle = sg; g.fillRect(0, 820, w, h - 820);
    for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(40,25,15,${r() * 0.2})`; g.beginPath(); g.ellipse(r() * w, 830 + r() * 250, 4 + r() * 10, 2 + r() * 3, 0, 0, TAU); g.fill(); }
    // wheel ruts
    g.strokeStyle = "rgba(40,25,15,0.25)"; g.lineWidth = 8; [900, 960].forEach(y => { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 10); g.stroke(); });
  });
}

// ---------------- camp pieces ----------------
function brokenWagon(g, x, y, s, col = "#4a3220") {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.08);
  g.fillStyle = col; g.fillRect(-160, -130, 320, 70); g.fillStyle = mixHex(col, "#000000", 0.3); for (let i = 0; i < 5; i++) g.fillRect(-160 + i * 70, -130, 6, 70);
  // broken bow hoops + torn canvas
  g.strokeStyle = mixHex(col, "#000000", 0.2); g.lineWidth = 6; g.beginPath(); g.arc(-90, -130, 80, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(60, -130, 80, Math.PI, Math.PI * 1.6); g.stroke();
  g.fillStyle = "rgba(200,180,140,0.75)"; g.beginPath(); g.moveTo(-170, -130); g.quadraticCurveTo(-90, -230, -10, -130); g.lineTo(-30, -150); g.lineTo(-60, -140); g.lineTo(-90, -170); g.lineTo(-130, -140); g.closePath(); g.fill();
  const wheel = (wx, wy, r, broken) => { g.strokeStyle = mixHex(col, "#000000", 0.4); g.lineWidth = 8; g.beginPath(); g.arc(wx, wy, r, broken ? 0.6 : 0, broken ? TAU - 0.4 : TAU); g.stroke(); g.lineWidth = 4; for (let k = 0; k < 10; k++) { if (broken && (k === 2 || k === 3)) continue; const a = k / 10 * TAU; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + Math.cos(a) * r, wy + Math.sin(a) * r); g.stroke(); } g.fillStyle = mixHex(col, "#000000", 0.4); g.beginPath(); g.arc(wx, wy, 10, 0, TAU); g.fill(); };
  wheel(-110, -40, 56, false); wheel(120, -10, 56, true);
  g.restore();
}
function tentShape(g, x, y, s, col = "#c8b890", torn = false, glowIn = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = mixHex(col, "#000000", 0.35); g.beginPath(); g.moveTo(-160, 0); g.lineTo(-20, -190); g.lineTo(200, -170); g.lineTo(300, 0); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.moveTo(-160, 0); g.lineTo(-20, -190); g.lineTo(110, 0); g.closePath(); g.fill();
  g.fillStyle = glowIn ? `rgba(255,170,70,${glowIn})` : "#140c08"; g.beginPath(); g.moveTo(-60, 0); g.lineTo(-20, -130); g.lineTo(30, 0); g.closePath(); g.fill();
  if (torn) { g.fillStyle = "#140c08"; g.beginPath(); g.moveTo(40, -100); g.lineTo(70, -70); g.lineTo(55, -40); g.lineTo(45, -60); g.closePath(); g.fill(); }
  g.strokeStyle = "#3a2a1a"; g.lineWidth = 3; g.beginPath(); g.moveTo(-20, -190); g.lineTo(-20, -230); g.moveTo(-160, 0); g.lineTo(-210, 10); g.moveTo(300, 0); g.lineTo(340, 10); g.stroke();
  g.restore();
}
function barrel(g, x, y, s, col = "#5a3a20", tipped = false) {
  g.save(); g.translate(x, y); if (tipped) g.rotate(Math.PI / 2);
  g.fillStyle = col; g.beginPath(); g.ellipse(0, -40 * s, 32 * s, 40 * s, 0, 0, TAU); g.fill();
  g.strokeStyle = "#2a2a28"; g.lineWidth = 4 * s; [-62, -18].forEach(yy => { g.beginPath(); g.ellipse(0, yy * s, 30 * s, 6 * s, 0, 0, TAU); g.stroke(); });
  g.restore();
}
function campDebrisLayer(pal) {
  const P = PAL[pal];
  return layer("campDebris:" + pal, 2400, 1080, (g) => {
    const r = mulberry32(55), dk = mixHex(P.ground[1], "#000000", 0.3);
    brokenWagon(g, 520, 820, 1.4, mixHex("#4a3220", P.m[3], 0.3));
    tentShape(g, 1500, 820, 1.4, mixHex("#c8b890", P.haze, 0.25), true);
    barrel(g, 900, 860, 1.3, "#4a3020"); barrel(g, 1010, 880, 1.2, "#4a3020", true);
    // bottles & pans & pick
    for (let i = 0; i < 9; i++) { g.save(); g.translate(1100 + r() * 400, 880 + r() * 80); g.rotate(r() < 0.6 ? 1.57 : 0); g.fillStyle = `rgba(${r() < 0.5 ? "40,80,40" : "90,50,20"},0.85)`; g.fillRect(-8, -40, 16, 40); g.fillRect(-3, -54, 6, 14); g.restore(); }
    g.fillStyle = "#3a3a3a"; g.beginPath(); g.ellipse(780, 900, 50, 12, 0, 0, TAU); g.fill();
    g.save(); g.translate(1950, 900); g.rotate(0.3); g.fillStyle = "#5a4028"; g.fillRect(-4, -180, 8, 180); g.fillStyle = "#4a4a4a"; g.beginPath(); g.moveTo(-70, -180); g.quadraticCurveTo(0, -210, 70, -180); g.lineTo(64, -170); g.quadraticCurveTo(0, -196, -64, -170); g.fill(); g.restore();
    // sluice box
    g.fillStyle = "#4a3220"; g.save(); g.translate(260, 930); g.rotate(-0.06); g.fillRect(-200, -30, 400, 30); g.restore();
    // fire pit
    g.fillStyle = "#2a2622"; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.ellipse(1220 + Math.cos(a) * 60, 960 + Math.sin(a) * 14, 14, 9, 0, 0, TAU); g.fill(); }
    g.fillStyle = "#1a1410"; g.beginPath(); g.ellipse(1220, 960, 46, 10, 0, 0, TAU); g.fill();
  });
}
function backpack(ctx, x, y, s, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "#5a4430"; ctx.beginPath(); ctx.roundRect(-50, -110, 100, 110, 16); ctx.fill();
  ctx.fillStyle = "#4a3624"; ctx.save(); ctx.translate(0, -110); ctx.rotate(-open * 1.2); ctx.beginPath(); ctx.roundRect(-52, -10, 104, 50, 12); ctx.fill(); ctx.restore();
  ctx.strokeStyle = "#2a1e14"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-30, -100); ctx.lineTo(-30, -20); ctx.moveTo(30, -100); ctx.lineTo(30, -20); ctx.stroke();
  ctx.fillStyle = "#3a2a1c"; ctx.fillRect(-40, -50, 80, 40);
  ctx.restore();
}
// night camp set: trees, tent (Daniel's), horses tied, logs
function nightCampBack(ctx, t, cam, pal = "night", o = {}) {
  vista(ctx, t, { pal, cam, horizon: 600, moon: pal === "night" ? [1700, 170, 46] : null, sun: o.sun, key: "camp" + pal, seed: 21, bm: o.bm, ground: { pebbles: 400, scrub: 20 }, liveClouds: o.clouds, noMid: false });
  const P = PAL[pal];
  withPlx(ctx, cam, 0.7, () => ctx.drawImage(treeLine("campTrees" + pal, 2800, 1080, 640, pal === "night" ? mixHex(P.m[3], "#000000", 0.4) : mixHex(P.m[2], P.haze, 0.35), { n: 26, min: 160, var: 200, seed: 4 }), -440, 0));
}
