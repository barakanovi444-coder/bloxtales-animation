// THE CURSE OF GOLD — Part 1: The Lost Map. Scene-by-scene script, staging, dialogue and sound cues.
"use strict";

const SCENES = [];
const NOW = { scene: null, t: 0 };
const WPS = 2.55; // spoken words per second used for timing/subtitles
function lineDur(text) { return Math.max(1.3, text.split(/\s+/).length / WPS + 0.45 + (text.match(/…|\.\.\./g) || []).length * 0.45); }
function talking(who) {
  const sc = NOW.scene; if (!sc) return 0;
  for (const L of sc.lines) if (L.who === who && NOW.t >= L.t && NOW.t < L.t + lineDur(L.text) - 0.25) return 1;
  return 0;
}
function scene(o) { o.lines = o.lines || []; o.sfx = o.sfx || []; SCENES.push(o); }

// ---------- shared shot builders ----------
const CAM0 = { x: 0, y: 0, z: 1 };
function camLerp(a, b, p) { const e = ease(p); return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: lerp(a.z, b.z, e) }; }

// close-up of a character over a soft background
function closeUp(ctx, who, t, p, o) {
  if (o.bg) ctx.drawImage(blurLayer(o.bgKey, o.bg, 12), 0, 0);
  if (o.bgLive) o.bgLive(ctx, t);
  const push = lerp(o.z0 || 1, o.z1 || 1.08, ease(p));
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);
  drawFace(ctx, who, o.x || W / 2, o.y || 520, o.s || 300, { t: t + (o.seed || 0), talk: talking(who), turn: o.turn ?? 0.25, expr: typeof o.expr === "function" ? o.expr(t) : o.expr, look: typeof o.look === "function" ? o.look(t) : o.look, light: o.light, dark: o.dark, blink: o.blink ? o.blink(t) : undefined, tilt: o.tilt });
  if (o.fg) o.fg(ctx, t);
  ctx.restore();
  if (o.post) o.post(ctx, t);
}
function warmGrade(ctx, t, a = 0.25) { grade(ctx, "#ff9a40", a, "soft-light"); }
function nightGrade(ctx, a = 0.35) { grade(ctx, "#2a4a8a", a, "soft-light"); }

// cabin interior wide with James at the table
function cabinWide(ctx, t, cam, o = {}) {
  ctx.save(); camera(ctx, cam.z, cam.x, cam.y);
  ctx.drawImage(cabinInteriorLayer(), -240, -110);
  // light through window
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const bg = ctx.createLinearGradient(1210, 150, 900, 900); bg.addColorStop(0, "rgba(255,160,80,0.18)"); bg.addColorStop(1, "rgba(255,160,80,0)"); ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(1210, 150); ctx.lineTo(1510, 150); ctx.lineTo(1300, 1000); ctx.lineTo(700, 1000); ctx.closePath(); ctx.fill(); ctx.restore();
  if (o.door !== undefined) drawCabinDoor(ctx, o.door, t, o);
  if (o.beforeTable) o.beforeTable(ctx, t);
  if (!o.noJames) drawFigure(ctx, "james", o.jx ?? 960, 930, 640, { pose: o.pose || POSE.sitTable(t), f: o.jf || 1, rim: "rgba(255,170,80,0.5)", rimSide: -1 });
  if (!o.noTable) {
    ctx.drawImage(cabinTableLayer(), 260, 640, 1280, 420);
    drawCandle(ctx, 420, 650, 70, t, 1); drawCandle(ctx, 1400, 650, 60, t, 2);
    if (o.onTable) o.onTable(ctx, t);
  }
  if (o.after) o.after(ctx, t);
  ctx.restore();
  const lights = [{ x: W / 2 + (420 - cam.x) * cam.z, y: H / 2 + (600 - cam.y) * cam.z, r: 900 * cam.z }, { x: W / 2 + (1400 - cam.x) * cam.z, y: H / 2 + (600 - cam.y) * cam.z, r: 700 * cam.z }, { x: W / 2 + (1360 - cam.x) * cam.z, y: H / 2 + (300 - cam.y) * cam.z, r: 500 * cam.z, a: 0.7 }];
  if (o.doorLight) lights.push({ x: W / 2 + (2080 - cam.x) * cam.z, y: H / 2 + (650 - cam.y) * cam.z, r: 900 * cam.z * o.doorLight, a: o.doorLight });
  darkness(ctx, o.dark ?? 0.72, lights);
  warmGrade(ctx, t, 0.3);
}
function drawCabinDoor(ctx, open, t, o) {
  // door frame in layer at x 1720..2020 (layer offset -240), y 190..950
  const x0 = 1720, y0 = 190, w = 300, h = 760;
  if (open > 0) {
    // outside dusk view
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    const sk = ctx.createLinearGradient(0, y0, 0, y0 + h); sk.addColorStop(0, "#2a2848"); sk.addColorStop(0.55, "#b8643c"); sk.addColorStop(0.62, "#e8a050"); sk.addColorStop(0.63, "#3a2a26"); sk.addColorStop(1, "#2a1e18");
    ctx.fillStyle = sk; ctx.fillRect(x0, y0, w, h);
    if (o.outside) o.outside(ctx, t);
    ctx.restore();
  }
  // door panel swinging inward (towards camera-left)
  const pw = w * Math.cos(open * 1.35);
  ctx.fillStyle = "#3a2412"; ctx.fillRect(x0, y0, Math.max(pw, 0), h);
  if (pw < w - 2) { ctx.fillStyle = "#24160a"; ctx.fillRect(x0 - (w - pw) * 0.25, y0 - 6, (w - pw) * 0.25 + 1, h + 12); }
  ctx.strokeStyle = "rgba(0,0,0,0.45)"; ctx.lineWidth = 3; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x0 + pw * i / 5, y0); ctx.lineTo(x0 + pw * i / 5, y0 + h); ctx.stroke(); }
  ctx.fillStyle = "#1a1a1a"; ctx.fillRect(x0 + 8, y0 + 120, Math.max(pw - 16, 0), 14); ctx.fillRect(x0 + 8, y0 + h - 140, Math.max(pw - 16, 0), 14);
  ctx.fillStyle = "#8a7a5a"; ctx.beginPath(); ctx.arc(x0 + pw - 30, y0 + h / 2, 7, 0, TAU); ctx.fill();
}
function cabinBg(g) { g.save(); g.translate(-200, -60); g.drawImage(cabinInteriorLayer(), 0, 0); g.restore(); g.fillStyle = "rgba(10,5,3,0.55)"; g.fillRect(0, 0, W, H); const gg = g.createRadialGradient(400, 700, 0, 400, 700, 900); gg.addColorStop(0, "rgba(255,150,60,0.35)"); gg.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = gg; g.fillRect(0, 0, W, H); }
function candleBokeh(ctx, t, pts) { for (const [x, y, r] of pts) glow(ctx, x, y, r * (0.95 + 0.05 * noise1(t * 6 + x)), "#ffb050", 0.35); }

// top-down table insert
function tableTop(ctx, t, cam, tint, key) {
  ctx.save(); camera(ctx, cam.z, cam.x, cam.y); ctx.drawImage(tableTopLayer(key || "a", tint), -200, -150); ctx.restore();
}

// ================= SCENE 1 — THE LEGEND (60s) =================
scene({
  id: 1, title: "The Legend", dur: 60,
  lines: [
    { t: 4.0, who: "N", text: "In 1890, thousands of men traveled west in search of gold." },
    { t: 15.6, who: "N", text: "Some became rich." },
    { t: 21.4, who: "N", text: "Others disappeared forever." },
    { t: 27.6, who: "N", text: "But there was one legend that nobody dared to investigate…" },
    { t: 33.8, who: "N", text: "The legend of Black Mountain." },
    { t: 38.8, who: "N", text: "They said the mountain contained more gold than anyone could imagine." },
    { t: 44.8, who: "N", text: "But every man who searched for it vanished." },
  ],
  sfx: [
    ["bed", 0, 50, "wind", 0.55], ["bed", 0, 50, "drone", 0.5], ["bed", 2, 50, "theme", 0.55],
    [27.5, "thunder", 0.5], [34, "sting", 0.6], [38, "paper", 0.6], [44.5, "sting", 0.45], [52.4, "boom", 1.0], ["bed", 52, 60, "titleMusic", 0.7],
  ],
  draw(ctx, t) {
    shots(ctx, t, [
      [15.5, (ctx, lt, p) => { // aerial over the desert toward the abandoned town
        const cam = { x: lerp(-200, 330, ease(p)), y: lerp(-70, 80, ease(p)), z: lerp(1.0, 2.1, ease(p)) };
        vista(ctx, lt, { pal: "day", cam, horizon: 610, sun: [1800, 260, 50], lit: true, town: { x: 1290, y: 620, s: 0.22 }, ground: { scrub: 140, rocks: 30, trail: true }, dust: 0.8, bm: { x: 1650, base: 600, w: 520, col: "#4a3a34" } });
        grassTufts(ctx, lt, 1000, 18, "rgba(120,96,60,0.9)", 1.2, 3, 1.3);
        letterText(ctx, "THE AMERICAN WEST — 1890", W / 2, 140, 40, { alpha: smooth(1, 3, lt) * (1 - smooth(9, 11, lt)), color: "#f8ecd0", spacing: 14, shadow: "rgba(0,0,0,0.8)", weight: "400" });
        grade(ctx, "#ffb060", 0.18, "soft-light");
      }],
      [6, (ctx, lt, p) => { kenBurns(ctx, IMG.engraving, p, { x: 0.35, y: 0.5, z: 1.05 }, { x: 0.55, y: 0.45, z: 1.2 }, "sepia"); }],
      [6, (ctx, lt, p) => { kenBurns(ctx, IMG.lantern_night, p, { x: 0.5, y: 0.35, z: 1.0 }, { x: 0.55, y: 0.55, z: 1.25 }); tone(ctx, "cold", 0.3); }],
      [10.5, (ctx, lt, p) => { // abandoned street, Black Mountain looming
        const cam = { x: lerp(-60, 60, p), y: lerp(40, -40, ease(p)), z: lerp(1.15, 1.0, ease(p)) };
        vista(ctx, lt, { pal: "storm", cam, horizon: 760, clouds: 10, cloudColor: "#3a3a40", cloudAlpha: 0.35, liveClouds: { n: 7, col: "#2a2a2e", a: 0.45, speed: 14 }, bm: { x: 960, base: 760, w: 1500, par: 0.2, col: "#151214", rim: "rgba(200,190,170,0.5)" }, ground: { scrub: 40 }, noMid: true });
        withPlx(ctx, cam, 0.8, () => { const tl = townLayer("street", "#1a1512", "#a89070"); ctx.drawImage(tl, -100, 560, 2100, 630); });
        tumbleweed(ctx, -200 + lt * 230, 1010, 40, lt);
        blowingDust(ctx, lt, 700, 1080, 1.1, "180,160,130");
        if (lt > 0 && lt < 0.25) fadeBlack(ctx, -0); // nothing
        const fl = (lt > 0.4 && lt < 0.55) ? 0.5 : 0; if (fl) { ctx.fillStyle = `rgba(220,230,255,${fl})`; ctx.fillRect(0, 0, W, H); }
      }],
      [13, (ctx, lt, p) => { // the old map with the mountain marked in red
        kenBurns(ctx, IMG.map_lantern, p, { x: 0.45, y: 0.5, z: 1.05 }, { x: 0.7, y: 0.55, z: 1.6 });
        // red mark over the far right of the map
        const e = ease(p), z = lerp(1.05, 1.6, e);
        const mx = lerp(1350, 1300, e), my = lerp(640, 600, e);
        mapRedMark(ctx, mx, my, z * 0.9, clamp((lt - 1) / 3));
        if (lt > 4) letterText(ctx, "Black Mountain", mx, my + 110 * z, 44 * z, { font: HAND_FONT, color: "rgba(120,10,10,0.9)", alpha: smooth(4, 6, lt), weight: "400" });
        glow(ctx, 860, 120, 500, "#ffb050", 0.15 + 0.05 * noise1(lt * 5));
      }],
      [2, (ctx) => { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); }, "b"],
      [7, (ctx, lt) => { // TITLE
        ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
        const a = smooth(0.1, 1.2, lt) * (1 - smooth(6.2, 7, lt));
        glow(ctx, W / 2, H / 2, 900, "#c07020", 0.25 * a);
        ctx.save(); ctx.globalAlpha = a; const s = 1 + lt * 0.012; ctx.translate(W / 2, H / 2); ctx.scale(s, s);
        ctx.font = "700 150px Georgia, 'Times New Roman', serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "18px";
        const gg = ctx.createLinearGradient(0, -80, 0, 80); gg.addColorStop(0, "#fff0b0"); gg.addColorStop(0.45, "#e0a830"); gg.addColorStop(0.55, "#a86a10"); gg.addColorStop(1, "#f0c860");
        ctx.shadowColor = "rgba(255,170,40,0.6)"; ctx.shadowBlur = 40; ctx.fillStyle = gg; ctx.fillText("THE CURSE OF GOLD", 0, -20);
        ctx.shadowBlur = 0; ctx.font = "400 44px Georgia, serif"; if (ctx.letterSpacing !== undefined) ctx.letterSpacing = "16px"; ctx.fillStyle = "#d8c8a8"; ctx.fillText("PART 1 — THE LOST MAP", 0, 110);
        ctx.restore();
        // gold dust drifting
        for (let i = 0; i < 60; i++) { const x = hash1(i) * W, y = (hash1(i + 3) * H - lt * 30 * (0.5 + hash1(i + 1))) % H; ctx.fillStyle = `rgba(255,210,120,${a * 0.6 * hash1(i + 9)})`; ctx.fillRect(x, (y + H) % H, 2, 2); }
      }],
    ], 1.0);
  },
});

// ================= SCENE 2 — THE MAN WHO NEVER GAVE UP (90s) =================
function duskBg(g) { vista(g, 0, { pal: "sunset", cam: { x: 0, y: -60, z: 1 }, horizon: 760, sun: [600, 700, 60], key: "msg" }); }
function tentBg(g) { g.fillStyle = "#4a2c1c"; g.fillRect(0, 0, W, H); const gg = g.createRadialGradient(1500, 700, 0, 1500, 700, 900); gg.addColorStop(0, "#c07030"); gg.addColorStop(1, "#2a1810"); g.fillStyle = gg; g.fillRect(0, 0, W, H); }
function stormBg(g) { stormVista(g, 0, { x: 0, y: -100, z: 1 }); }
const OUTSIDE_DUSK = (ctx) => { const tl = townLayer("dusk", "#2a1c18"); ctx.drawImage(tl, 1700, 640, 500, 150); };
scene({
  id: 2, title: "The Man Who Never Gave Up", dur: 90,
  lines: [
    { t: 31.5, who: "J", text: "Twenty years… Twenty years of searching, and this is all I have to show for it." },
    { t: 62.6, who: "M", text: "Are you James Carter?" },
    { t: 66.6, who: "J", text: "Who wants to know?" },
    { t: 70.8, who: "M", text: "This belonged to your father." },
  ],
  sfx: [
    ["bed", 0, 10, "wind", 0.45], ["bed", 8, 90, "roomtone", 0.4], ["bed", 8, 90, "candle", 0.25], ["bed", 0, 46, "melancholy", 0.45],
    [39.3, "clink", 0.9], [39.75, "clink", 0.45], [40.1, "clink", 0.2],
    [48.6, "knock", 1], [49.2, "knock", 1], [49.8, "knock", 1], [48.6, "sting", 0.3],
    [53, "chair", 0.6], ["steps", 54, 58.6, 0.55, 0.6], [59.2, "doorOpen", 0.9], ["bed", 59, 84, "wind", 0.35], ["bed", 59, 90, "tension", 0.35],
    [77, "paper", 0.5], ["steps", 79, 83, 0.35, 0.55], [84.6, "doorClose", 0.8],
  ],
  draw(ctx, t) {
    shots(ctx, t, [
      [10, (ctx, lt, p) => { // exterior establishing
        const cam = camLerp({ x: -120, y: 0, z: 1.0 }, { x: 40, y: 30, z: 1.25 }, p);
        vista(ctx, lt, { pal: "sunset", cam, horizon: 700, sun: [1900, 560, 60], lit: true, key: "s2ext", seed: 7, ground: { scrub: 80, rocks: 20 } });
        withPlx(ctx, cam, 1, () => { ctx.drawImage(cabinExteriorLayer(), 560, 290, 900, 630); smokeColumn(ctx, 1260, 380, lt, 0.8, "90,80,80", 0.3); });
        glow(ctx, W / 2 + (900 - W / 2 - cam.x) * cam.z, H / 2 + (700 - H / 2 - cam.y) * cam.z, 260 * cam.z, "#ffa040", 0.4);
        grassTufts(ctx, lt, 1010, 14, "rgba(60,30,20,0.95)", 1.4, 5, 1.5);
        vignette(ctx, 0.7);
      }],
      [14, (ctx, lt, p) => cabinWide(ctx, lt, camLerp({ x: 920, y: 600, z: 1.2 }, { x: 980, y: 620, z: 1.45 }, p), { pose: blendPose(POSE.sitTable(lt), POSE.sit(lt), smooth(6, 9, lt) * (1 - smooth(11, 13, lt))) })],
      [7, (ctx, lt, p) => { // hand with gold
        ctx.drawImage(blurLayer("cabinBg", cabinBg, 12), 0, 0); candleBokeh(ctx, lt, [[300, 500, 260], [1600, 420, 200]]);
        const s = lerp(380, 420, ease(p)); drawPalm(ctx, 980, 640 + Math.sin(lt * 1.2) * 6, s, CAST.james.skin, 0, (g) => drawNugget(g, 0, 0, 40, lt + 0.9));
        darkness(ctx, 0.35, [{ x: 700, y: 500, r: 1100 }]); warmGrade(ctx, lt, 0.3);
      }],
      [7.5, (ctx, lt, p) => closeUp(ctx, "james", lt, p, { bgKey: "cabinBg", bg: cabinBg, bgLive: (c, tt) => candleBokeh(c, tt, [[300, 500, 260], [1700, 380, 160]]), s: 330, x: 1020, y: 560, turn: -0.2, expr: "sad", look: { x: 0.2, y: 0.8 }, light: { side: -1, color: "#ffb060", amt: 0.7 } })],
      [6, (ctx, lt, p) => { // gold thrown onto the table
        tableTop(ctx, lt, { x: 1000, y: 560, z: 1.1 }, "#5a3a20", "cabin");
        const m = mapLayer("father"); ctx.save(); ctx.translate(500, 300); ctx.rotate(-0.12); ctx.drawImage(m, -300, -200, 600, 400); ctx.restore();
        const ft = clamp((lt - 0.6) / 1.1), y = lerp(-80, 560, Math.min(1, ft * 1.25)) - Math.abs(Math.sin(clamp(ft * 1.25 - 1) * 9)) * 60 * (1 - ft);
        drawNugget(ctx, lerp(1500, 1120, ft), y, lerp(70, 44, ft), lt);
        drawCandle(ctx, 1600, 260, 70, lt, 3);
        darkness(ctx, 0.5, [{ x: 1500, y: 300, r: 1200 }]); warmGrade(ctx, lt, 0.3); vignette(ctx, 0.6);
      }],
      [8, (ctx, lt, p) => closeUp(ctx, "james", lt + 20, p, { bgKey: "cabinBg", bg: cabinBg, bgLive: (c, tt) => candleBokeh(c, tt, [[300, 500, 260]]), s: 340, x: 900, y: 560, turn: lt > 4.6 ? 0.55 : -0.1, expr: lt > 4.6 ? "suspicious" : "sad", look: lt > 4.6 ? { x: 1, y: 0 } : { x: -0.2, y: 0.6 }, light: { side: -1, color: "#ffb060", amt: 0.7 } })],
      [10, (ctx, lt, p) => { // walk to the door, open it
        const walk = clamp((lt - 1.5) / 5), jx = lerp(960, 1610, walk);
        const pose = lt < 1.5 ? blendPose(POSE.sitTable(lt), POSE.stand(lt), smooth(0.2, 1.4, lt)) : walk < 1 ? POSE.walk(lt * 0.9) : POSE.stand(lt);
        const open = smooth(6.8, 8.5, lt);
        cabinWide(ctx, lt, camLerp({ x: 1060, y: 560, z: 1.0 }, { x: 1500, y: 560, z: 1.1 }, smooth(1, 8, lt)), { jx, pose, door: open, doorLight: open, dark: 0.6, outside: (c, tt) => { OUTSIDE_DUSK(c); if (open > 0.3) drawFigure(c, "messenger", 1880, 950, 520, { f: -1, dark: 0.75, pose: POSE.stand(tt), rim: "rgba(255,170,90,0.7)", rimSide: 1 }); } });
      }],
      [4, (ctx, lt, p) => closeUp(ctx, "messenger", lt, p, { bgKey: "dusk", bg: duskBg, s: 300, x: 900, y: 560, turn: -0.35, light: { side: 1, color: "#ff9040", amt: 0.8 }, dark: 0.1, expr: "worry" })],
      [4, (ctx, lt, p) => closeUp(ctx, "james", lt + 40, p, { bgKey: "cabinBg", bg: cabinBg, s: 320, x: 1000, y: 560, turn: 0.4, expr: "suspicious", look: { x: 0.6, y: 0 }, light: { side: 1, color: "#ffa050", amt: 0.8 } })],
      [6, (ctx, lt, p) => closeUp(ctx, "messenger", lt + 5, p, { bgKey: "dusk", bg: duskBg, s: 310, x: 900, y: 560, turn: -0.35, light: { side: 1, color: "#ff9040", amt: 0.8 }, dark: 0.1, expr: "sad" })],
      [7, (ctx, lt, p) => { // package handed over, messenger leaves
        const leave = smooth(2.2, 7, lt);
        cabinWide(ctx, lt, { x: 1520, y: 560, z: 1.15 }, { jx: 1610, pose: POSE.stand(lt), door: 1, doorLight: 1, dark: 0.55, noTable: false,
          outside: (c, tt) => { OUTSIDE_DUSK(c); const mx = lerp(1860, 2140, leave); drawFigure(c, "messenger", mx, lerp(950, 900, leave), lerp(520, 420, leave), { f: leave > 0.02 ? 1 : -1, dark: 0.75, pose: leave > 0.02 ? POSE.walk(tt * 0.8) : POSE.stand(tt), rim: "rgba(255,170,90,0.7)", rimSide: 1 }); },
          after: (c) => { const k = smooth(0, 1.6, lt); c.fillStyle = "#7a5a34"; c.fillRect(lerp(1760, 1650, k), lerp(640, 620, k), 90, 66); c.strokeStyle = "#c8b080"; c.lineWidth = 3; c.strokeRect(lerp(1760, 1650, k) + 40, lerp(640, 620, k), 0.1, 66); } });
      }],
      [7, (ctx, lt, p) => { // door closes, James alone with the package
        const open = 1 - smooth(0.5, 2.0, lt);
        cabinWide(ctx, lt, camLerp({ x: 1500, y: 560, z: 1.15 }, { x: 1400, y: 560, z: 1.3 }, p), { jx: 1610, jf: -1, pose: POSE.stand(lt), door: open, doorLight: open, dark: 0.66, outside: OUTSIDE_DUSK,
          after: (c) => { c.fillStyle = "#7a5a34"; c.fillRect(1530, 620, 90, 66); } });
        fadeBlack(ctx, smooth(5.5, 7, lt));
      }],
    ]);
  },
});

// ================= SCENE 3 — HIS FATHER'S SECRET (90s) =================
function journalTopDown(ctx, x, y, s, rot, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  ctx.fillStyle = "#4a2a14"; ctx.beginPath(); ctx.roundRect(-170, -230, 340, 460, 18); ctx.fill(); ctx.shadowColor = "transparent";
  ctx.fillStyle = "rgba(255,210,160,0.08)"; ctx.fillRect(-150, -210, 300, 420);
  ctx.strokeStyle = "#2a160a"; ctx.lineWidth = 4; ctx.strokeRect(-150, -210, 300, 420);
  ctx.fillStyle = "#2a1608"; ctx.fillRect(-170, -20, 340, 40); ctx.fillStyle = "#8a7a5a"; ctx.fillRect(110, -14, 26, 28);
  ctx.font = `italic 30px ${HAND_FONT}`; ctx.fillStyle = "rgba(220,190,140,0.6)"; ctx.textAlign = "center"; ctx.fillText("S. C.", 0, -110);
  ctx.restore();
}
function foldedMap(ctx, x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 25; ctx.drawImage(mapLayer("father"), -300 * s, -200 * s, 600 * s, 400 * s); ctx.restore(); }
scene({
  id: 3, title: "His Father's Secret", dur: 90,
  lines: [
    { t: 24.6, who: "J", text: "Father… Where have you been?" },
    { t: 31.0, who: "N", text: "James had not seen his father since he was a child." },
    { t: 36.4, who: "N", text: "Samuel Carter disappeared without explanation." },
    { t: 41.8, who: "N", text: "Everyone believed he was dead." },
    { t: 77.5, who: "J", text: "You're alive… I know you are." },
  ],
  sfx: [
    ["bed", 0, 90, "roomtone", 0.4], ["bed", 0, 90, "candle", 0.25], ["bed", 0, 58, "mystery", 0.5],
    [6.5, "twine", 0.7], [9, "twine", 0.5], [12.4, "paper", 0.9], [14, "paper", 0.5], [22.2, "paper", 0.4], ["bed", 22, 30, "heartbeat", 0.5],
    [30.2, "bookOpen", 0.7], [48.3, "pageTurn", 0.6], [51.6, "pageTurn", 0.6], [54.9, "pageTurn", 0.6], [58.2, "pageTurn", 0.7],
    [60, "sting", 0.8], ["bed", 59, 90, "tension", 0.45], [78, "riser", 0.3],
  ],
  draw(ctx, t) {
    shots(ctx, t, [
      [6, (ctx, lt, p) => cabinWide(ctx, lt, camLerp({ x: 960, y: 580, z: 1.2 }, { x: 960, y: 620, z: 1.45 }, p), { onTable: (c) => { c.fillStyle = "#7a5a34"; c.fillRect(880, 600, 150, 56); c.fillStyle = "#6a4a2a"; c.fillRect(880, 600, 150, 14); c.strokeStyle = "#c8b080"; c.lineWidth = 3; c.beginPath(); c.moveTo(955, 600); c.lineTo(955, 656); c.stroke(); } })],
      [6, (ctx, lt, p) => { // untie twine (top-down)
        tableTop(ctx, lt, camLerp({ x: 960, y: 560, z: 1.2 }, { x: 960, y: 560, z: 1.3 }, p), "#5a3a20", "cabin");
        ctx.save(); ctx.translate(W / 2, H / 2 + 20); ctx.rotate(-0.05); ctx.drawImage(packageLayer(), -350, -260); drawTwine(ctx, 0, 0, 660, 480, smooth(0.5, 5, lt)); ctx.restore();
        drawCandle(ctx, 1640, 300, 80, lt, 3); darkness(ctx, 0.45, [{ x: 1500, y: 350, r: 1300 }]); warmGrade(ctx, lt, 0.3); vignette(ctx, 0.65);
      }],
      [10, (ctx, lt, p) => { // contents revealed
        tableTop(ctx, lt, camLerp({ x: 960, y: 560, z: 1.0 }, { x: 960, y: 560, z: 1.12 }, p), "#5a3a20", "cabin");
        const e = smooth(0.3, 3, lt);
        ctx.save(); ctx.globalAlpha = 1 - e * 0.4; ctx.fillStyle = "#7a5a34"; ctx.translate(W / 2, H / 2); ctx.beginPath(); ctx.moveTo(-500, -320); ctx.lineTo(500, -320); ctx.lineTo(560, 340); ctx.lineTo(-560, 340); ctx.closePath(); ctx.fill(); ctx.restore();
        foldedMap(ctx, lerp(960, 1340, e), lerp(560, 640, e), 0.62, lerp(0, 0.12, e));
        sepiaPortrait(ctx, lerp(960, 560, e), lerp(560, 600, e), 300, lerp(0, -0.1, e), 0);
        journalTopDown(ctx, 960, lerp(560, 470, e), 0.9, 0.03, 0);
        drawCandle(ctx, 1700, 230, 80, lt, 3); darkness(ctx, 0.45, [{ x: 1500, y: 300, r: 1400 }]); warmGrade(ctx, lt, 0.3); vignette(ctx, 0.6);
      }],
      [8, (ctx, lt, p) => { // the photograph — hands shaking
        tableTop(ctx, lt, { x: 960, y: 560, z: 1.6 }, "#3a2412", "cabinDark"); ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.fillRect(0, 0, W, H);
        const z = lerp(1.25, 1.45, ease(p)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
        sepiaPortrait(ctx, W / 2, H / 2 + 20, 460, -0.04, 0.6 + 0.4 * Math.sin(lt * 0.7));
        ctx.restore(); candleBokeh(ctx, lt, [[200, 200, 300]]); warmGrade(ctx, lt, 0.25); vignette(ctx, 0.75);
      }],
      [10, (ctx, lt, p) => { kenBurns(ctx, IMG.journal, p, { x: 0.35, y: 0.55, z: 1.15 }, { x: 0.6, y: 0.6, z: 1.45 }); grade(ctx, "#ff9a40", 0.2); vignette(ctx, 0.6); }],
      [8, (ctx, lt, p) => { kenBurns(ctx, IMG.notebook_hat, p, { x: 0.3, y: 0.5, z: 1.2 }, { x: 0.3, y: 0.45, z: 1.55 }); grade(ctx, "#ff9a40", 0.2); vignette(ctx, 0.65); }],
      [10, (ctx, lt, p) => { // flipping through sketches of Black Mountain
        tableTop(ctx, lt, { x: 960, y: 560, z: 1.2 }, "#3a2412", "cabinDark");
        const page = Math.min(2, Math.floor(lt / 3.3)), within = (lt % 3.3) / 3.3;
        const z = 1.0 + within * 0.05; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.rotate(-0.02);
        ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 40; ctx.drawImage(journalLayer(page), -750, -475); ctx.shadowColor = "transparent";
        if (within < 0.12 && lt > 1) { const f = within / 0.12; ctx.fillStyle = "#d8c49c"; ctx.fillRect(lerp(0, -720, f), -440, 720 * (1 - f) * 0.9, 880); }
        ctx.restore(); drawCandle(ctx, 1780, 1000, 70, lt, 1); darkness(ctx, 0.35, [{ x: 1700, y: 900, r: 1500 }]); warmGrade(ctx, lt, 0.3); vignette(ctx, 0.65);
      }],
      [14, (ctx, lt, p) => { // the last page
        tableTop(ctx, lt, { x: 960, y: 560, z: 1.2 }, "#3a2412", "cabinDark");
        const z = lerp(1.0, 1.32, ease(p)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(380 * ease(p) * z * 0.75, 0);
        ctx.drawImage(lastPageLayer(), -750, -475);
        const lines = ["BLACK MOUNTAIN.", "THE GOLD IS REAL.", "BUT DO NOT", "TRUST ANYONE."];
        const total = lines.join("").length, shown = Math.floor(total * smooth(1.2, 8.5, lt)); let k = shown;
        ctx.fillStyle = "#2a0c04"; ctx.font = `700 64px ${BLOCK_HAND}`; ctx.textAlign = "center";
        lines.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, k)); k -= ln.length; ctx.fillText(part, -380, -250 + i * 150 + (i > 1 ? 40 : 0)); });
        if (lt > 9) { ctx.strokeStyle = `rgba(120,10,0,${smooth(9, 10.5, lt) * 0.8})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-600, 260); ctx.lineTo(-160, 250); ctx.stroke(); }
        ctx.restore(); drawCandle(ctx, 1780, 1000, 70, lt, 1); darkness(ctx, 0.35, [{ x: 1700, y: 900, r: 1500 }]); warmGrade(ctx, lt, 0.3); vignette(ctx, 0.7);
      }],
      [12, (ctx, lt, p) => closeUp(ctx, "james", lt + 60, p, { bgKey: "cabinBg", bg: cabinBg, bgLive: (c, tt) => candleBokeh(c, tt, [[300, 500, 260], [1700, 360, 150]]), s: 350, x: 960, y: 560, z0: 1.0, z1: 1.18, turn: 0.05, expr: (tt) => tt < 7 ? "shock" : "determined", look: (tt) => tt < 7 ? { x: 0, y: 0.7 } : { x: 0.1, y: -0.1 }, light: { side: -1, color: "#ffb060", amt: 0.75 } })],
      [6, (ctx, lt, p) => { cabinWide(ctx, lt, camLerp({ x: 960, y: 600, z: 1.3 }, { x: 960, y: 560, z: 1.05 }, p), { pose: POSE.sitTable(lt) }); fadeBlack(ctx, smooth(4, 6, lt)); }],
    ]);
  },
});

// ================= SCENE 4 — AN UNEXPECTED PARTNER (90s) =================
const SALOON_CROWD = [
  // [who, x, y, h, f, kind]
  ["cowboyA", 380, 1060, 560, 1, "drink"], ["cowboyB", 520, 1060, 540, -1, "argue"], ["cowboyC", 640, 1060, 560, -1, "argue2"],
  ["cowboyB", 980, 1060, 520, 1, "drink"], ["cowboyC", 1130, 1060, 540, -1, "lean"], ["cowboyA", 1440, 1100, 540, 1, "sitcards"], ["cowboyC", 1760, 1100, 540, -1, "sitcards"],
];
function crowdPose(kind, t, i) {
  switch (kind) {
    case "drink": { const d = Math.max(0, Math.sin(t * 0.6 + i)) ** 6; return Object.assign(POSE.stand(t + i), { shF: lerp(0.4, 2.3, d), elF: lerp(0.6, 2.2, d), head: -d * 0.25 }); }
    case "argue": return Object.assign(POSE.stand(t), { shF: 1.2 + Math.sin(t * 5) * 0.4, elF: 0.4, lean: 0.12 + Math.sin(t * 2) * 0.05 });
    case "argue2": return Object.assign(POSE.stand(t), { shF: 0.9 + Math.sin(t * 3 + 1) * 0.5, elF: 0.8, shB: 0.6, elB: 1.2 });
    case "lean": return POSE.leanTable(t + i);
    case "sitcards": return Object.assign(POSE.sitTable(t + i), { shF: 1.1 + Math.sin(t * 1.4 + i) * 0.1 });
  }
  return POSE.stand(t);
}
function saloonWide(ctx, t, cam, o = {}) {
  ctx.save(); camera(ctx, cam.z, cam.x, cam.y);
  ctx.drawImage(saloonLayer(), -340, -110);
  SALOON_CROWD.forEach(([who, x, y, h, f, kind], i) => drawFigure(ctx, who, x - 340, y - 110, h, { f, pose: crowdPose(kind, t, i), dark: 0.35, rim: "rgba(255,170,80,0.35)" }));
  // card table (back)
  ctx.fillStyle = "#3a2210"; ctx.beginPath(); ctx.ellipse(1260, 950, 170, 40, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#2a5a3a"; ctx.beginPath(); ctx.ellipse(1260, 942, 155, 32, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "#eee"; for (let i = 0; i < 5; i++) ctx.fillRect(1200 + i * 26, 935, 16, 10);
  // Daniel's table in the corner (front)
  if (!o.noDaniel) {
    drawFigure(ctx, "daniel", o.dx ?? 2280, 1180, 640, { f: -1, pose: o.dpose || Object.assign(POSE.sitTable(t), { head: 0.2 }), dark: 0.15, rim: "rgba(255,180,90,0.5)", rimSide: 1 });
    ctx.fillStyle = "#4a2a14"; ctx.fillRect(1940, 1060, 300, 30); ctx.fillStyle = "#2a160a"; ctx.fillRect(1970, 1090, 24, 160); ctx.fillRect(2190, 1090, 24, 160);
    ctx.fillStyle = "rgba(200,140,60,0.8)"; ctx.fillRect(2080, 1020, 22, 40); ctx.fillStyle = "rgba(60,40,20,0.9)"; ctx.fillRect(2120, 970, 26, 90); ctx.fillRect(2127, 945, 12, 25);
  }
  if (o.james) o.james(ctx, t);
  for (const [lx, ly] of [[500, 380], [1100, 380], [1700, 380], [2250, 420]]) hangingLamp(ctx, lx, ly, 70, t + lx);
  ctx.restore();
  dustMotes(ctx, t, 50, "255,210,150", [0, 0, W, H], 8);
  warmGrade(ctx, t, 0.35); vignette(ctx, 0.6);
}
function saloonBg(g) { saloonWide(g, 0, { x: 1100, y: 560, z: 1.3 }, { noDaniel: true }); }
function glassProp(ctx, x, y, s, fill = 0.4) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = "rgba(200,220,230,0.25)"; ctx.fillRect(-30, -70, 60, 70); ctx.fillStyle = `rgba(190,120,40,0.75)`; ctx.fillRect(-28, -70 * fill, 56, 70 * fill); ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 3; ctx.strokeRect(-30, -70, 60, 70); ctx.restore(); }
scene({
  id: 4, title: "An Unexpected Partner", dur: 90,
  lines: [
    { t: 25.3, who: "J", text: "I need your help." },
    { t: 29.3, who: "D", text: "That usually means trouble." },
    { t: 33.4, who: "J", text: "I found my father's map." },
    { t: 39.6, who: "D", text: "Which map?" },
    { t: 48.4, who: "D", text: "Black Mountain?" },
    { t: 52.4, who: "J", text: "Have you heard of it?" },
    { t: 56.4, who: "D", text: "Everyone has heard of it. Nobody who went there ever came back." },
    { t: 64.4, who: "J", text: "Then we'll be the first." },
    { t: 73.2, who: "D", text: "When do we leave?" },
  ],
  sfx: [
    ["bed", 0, 9, "night", 0.4], ["bed", 0, 9, "pianoMuffled", 0.4], ["bed", 8, 90, "crowd", 0.5], ["bed", 8, 90, "piano", 0.42],
    ["steps", 2, 8.5, 0.5, 0.5], [8.4, "batwing", 0.7], ["steps", 22, 25, 0.5, 0.5], [37.2, "glass", 0.6], [42.5, "paper", 0.9], [44, "paper", 0.5],
    [48.6, "sting", 0.5], ["bed", 44, 76, "tension", 0.35], [60, "laugh", 0.4], [76, "glass", 0.5],
  ],
  draw(ctx, t) {
    const dJames = (x, pose, f = 1) => (c, tt) => drawFigure(c, "james", x, 1180, 600, { f, pose, dark: 0.12, rim: "rgba(255,180,90,0.5)", rimSide: -1 });
    shots(ctx, t, [
      [9, (ctx, lt, p) => { // night street, James walks into the saloon
        const cam = camLerp({ x: 300, y: 0, z: 1 }, { x: 440, y: 40, z: 1.12 }, p);
        drawPlx(ctx, skyLayer("night", 2800, H, { moon: [300, 150, 40], seed: 5 }), 0.05, cam);
        withPlx(ctx, cam, 1, () => {
          ctx.drawImage(saloonFacadeLayer(), -240, 0);
          drawHorse(ctx, "daniel", 280, 1060, 340, lt * 0.1, 0, 1, 0.55);
          const jx = lerp(-200, 940, smooth(0, 7.6, lt));
          if (lt < 8.4) drawFigure(ctx, "james", jx, 1000, 430, { pose: POSE.walk(lt * 0.9), dark: 0.55, rim: "rgba(255,180,90,0.6)" });
          const sw = lt > 7.8 ? Math.sin((lt - 7.8) * 9) * Math.exp(-(lt - 7.8) * 2) : 0;
          ctx.fillStyle = "#3a2210"; ctx.fillRect(820, 650, 110 * Math.cos(sw), 150); ctx.fillRect(1040 - 110 * Math.cos(sw), 650, 110 * Math.cos(sw), 150);
        });
        glow(ctx, W / 2 + (930 - 440) * cam.z, 760, 500, "#ffb050", 0.25); nightGrade(ctx, 0.4); vignette(ctx, 0.7);
      }],
      [13, (ctx, lt, p) => saloonWide(ctx, lt, camLerp({ x: 700, y: 560, z: 1.05 }, { x: 1700, y: 600, z: 1.12 }, p))],
      [7, (ctx, lt, p) => { const w = smooth(0, 3, lt); saloonWide(ctx, lt, camLerp({ x: 1800, y: 680, z: 1.2 }, { x: 1900, y: 700, z: 1.3 }, p), { james: dJames(lerp(1500, 1720, w), w < 1 ? POSE.walk(lt) : POSE.stand(lt)) }); }],
      [4, (ctx, lt, p) => closeUp(ctx, "daniel", lt, p, { bgKey: "saloonBg", bg: saloonBg, s: 300, x: 1000, y: 580, turn: -0.4, expr: "suspicious", look: { x: -0.5, y: -0.3 }, light: { side: 1, color: "#ffa850", amt: 0.6 }, fg: (c, tt) => glassProp(c, 1240, 830, 1.6, 0.4) })],
      [4, (ctx, lt, p) => closeUp(ctx, "james", lt, p, { bgKey: "saloonBg", bg: saloonBg, s: 300, x: 900, y: 580, turn: 0.35, expr: "determined", look: { x: 0.4, y: 0.3 }, light: { side: -1, color: "#ffa850", amt: 0.6 } })],
      [5, (ctx, lt, p) => { const lift = lt < 1.4 ? smooth(0, 1.2, lt) : 1 - smooth(1.6, 2.6, lt); closeUp(ctx, "daniel", lt + 9, p, { bgKey: "saloonBg", bg: saloonBg, s: 300, x: 1000, y: 580, turn: -0.4, expr: lt > 1.6 ? "worry" : "neutral", look: { x: -0.4, y: -0.2 }, light: { side: 1, color: "#ffa850", amt: 0.6 }, fg: (c) => glassProp(c, lerp(1240, 1080, lift), lerp(830, 640, lift), 1.6, 0.4) }); }],
      [10, (ctx, lt, p) => { // map unrolled on the saloon table
        tableTop(ctx, lt, { x: 960, y: 560, z: 1.05 }, "#4a2810", "saloon");
        const u = smooth(0.4, 3, lt), m = mapLayer("father");
        ctx.save(); ctx.translate(W / 2, H / 2 + 20); ctx.rotate(0.03); ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 30;
        ctx.drawImage(m, 0, 0, 1200 * u + 1, 800, -600, -400, 1200 * u + 1, 800);
        ctx.shadowColor = "transparent"; ctx.fillStyle = "#cbb488"; ctx.beginPath(); ctx.ellipse(-600 + 1200 * u, 0, 30, 400, 0, 0, TAU); ctx.fill();
        ctx.restore();
        glassProp(ctx, 300, 300, 1.3, 0.3); glassProp(ctx, 1640, 900, 1.3, 0.6);
        if (lt > 5.5) { const z = smooth(5.5, 9, lt); ctx.save(); ctx.globalAlpha = z * 0.6; mapRedMark(ctx, W / 2 + 355, H / 2 + 120, 1, 1); ctx.restore(); }
        glow(ctx, 960, -100, 900, "#ffb050", 0.2); warmGrade(ctx, lt, 0.3); vignette(ctx, 0.7);
      }],
      [4, (ctx, lt, p) => closeUp(ctx, "james", lt + 4, p, { bgKey: "saloonBg", bg: saloonBg, s: 300, x: 900, y: 580, turn: 0.35, expr: "neutral", look: { x: 0.4, y: 0.2 }, light: { side: -1, color: "#ffa850", amt: 0.6 } })],
      [8, (ctx, lt, p) => closeUp(ctx, "daniel", lt + 20, p, { bgKey: "saloonBg", bg: saloonBg, s: 310, x: 1000, y: 580, z1: 1.15, turn: -0.4, expr: "worry", look: (tt) => tt < 4 ? { x: -0.1, y: 0.6 } : { x: -0.5, y: -0.2 }, light: { side: 1, color: "#ffa850", amt: 0.6 } })],
      [4, (ctx, lt, p) => closeUp(ctx, "james", lt + 8, p, { bgKey: "saloonBg", bg: saloonBg, s: 310, x: 900, y: 580, z1: 1.12, turn: 0.35, expr: "determined", look: { x: 0.4, y: 0.2 }, light: { side: -1, color: "#ffa850", amt: 0.6 } })],
      [8, (ctx, lt, p) => closeUp(ctx, "daniel", lt + 40, p, { bgKey: "saloonBg", bg: saloonBg, s: 300, x: 1000, y: 580, z0: 1.0, z1: 1.2, turn: -0.4, expr: (tt) => tt < 4.5 ? "suspicious" : "neutral", look: { x: -0.5, y: -0.25 }, light: { side: 1, color: "#ffa850", amt: 0.6 } })],
      [14, (ctx, lt, p) => { saloonWide(ctx, lt, camLerp({ x: 2000, y: 720, z: 1.35 }, { x: 1600, y: 600, z: 1.05 }, p), { james: (c, tt) => { drawFigure(c, "james", 1760, 1180, 610, { f: 1, pose: POSE.sitTable(tt), dark: 0.12, rim: "rgba(255,180,90,0.5)" }); } }); fadeBlack(ctx, smooth(12, 14, lt)); }],
    ]);
  },
});

// ================= SCENE 5 — THE JOURNEY BEGINS (90s) =================
scene({
  id: 5, title: "The Journey Begins", dur: 90,
  lines: [
    { t: 15.6, who: "N", text: "Two men. One map. And a fortune waiting somewhere beyond the mountains." },
    { t: 51.4, who: "D", text: "What if your father was wrong?" },
    { t: 55.8, who: "J", text: "He wasn't." },
    { t: 59.6, who: "D", text: "And what if he found something worse than gold?" },
  ],
  sfx: [
    ["bed", 0, 14, "morning", 0.5], [2, "snort", 0.6], [5, "buckle", 0.5], [8.5, "rifleCock", 0.7], [11, "whinny", 0.5],
    ["bed", 13, 76, "adventure", 0.55], ["bed", 14, 90, "wind", 0.35], ["bed", 14, 50, "hooves", 0.6], ["bed", 50, 76, "hoovesWalk", 0.5], ["bed", 76, 90, "hoovesWalk", 0.4], ["bed", 66, 90, "tension", 0.3], [88, "rockfall", 0.4],
  ],
  draw(ctx, t) {
    shots(ctx, t, [
      [14, (ctx, lt, p) => { // preparing at dawn in town
        const cam = camLerp({ x: 0, y: 0, z: 1.05 }, { x: 120, y: 20, z: 1.12 }, p);
        drawPlx(ctx, skyLayer("dawn", 2800, H, { sun: [1500, 760, 60], clouds: 8, cloudColor: "#f0a070", cloudAlpha: 0.2 }), 0.05, cam);
        withPlx(ctx, cam, 1, () => {
          ctx.drawImage(streetDawnLayer(), -340, 0);
          drawHorse(ctx, "james", 600, 1010, 430, lt * 0.15, 0, 1, 0.1); drawHorse(ctx, "daniel", 1250, 1020, 450, lt * 0.15 + 0.5, 0, -1, 0.1);
          const load = Math.max(0, Math.sin(lt * 1.3)) ** 2;
          drawFigure(ctx, "james", 420, 1030, 520, { f: 1, pose: Object.assign(POSE.stand(lt), { shF: lerp(0.6, 2.2, load), elF: lerp(0.4, 1.4, load), shB: lerp(0.5, 2.1, load), elB: lerp(0.5, 1.3, load) }), dark: 0.1, rim: "rgba(255,200,140,0.6)" });
          drawFigure(ctx, "daniel", 1480, 1040, 540, { f: -1, pose: lt > 7 && lt < 11 ? POSE.aim() : POSE.stand(lt), rifle: lt > 7 && lt < 11 ? "hand" : "back", dark: 0.1, rim: "rgba(255,200,140,0.6)", rimSide: 1 });
          // canteens & supplies
          ctx.fillStyle = "#5a5a52"; ctx.beginPath(); ctx.arc(830, 1000, 26, 0, TAU); ctx.fill(); ctx.fillStyle = "#6a4a2a"; ctx.fillRect(900, 960, 90, 70); ctx.fillRect(1000, 980, 70, 50);
        });
        grade(ctx, "#ff9a60", 0.25); vignette(ctx, 0.6);
      }],
      [10, (ctx, lt, p) => { // leaving at sunrise
        const cam = { x: lerp(-40, 60, p), y: 40, z: 1 };
        vista(ctx, lt, { pal: "dawn", cam, horizon: 760, sun: [1380, 700, 70], key: "sunrise", seed: 31, ground: { scrub: 60 } });
        withPlx(ctx, cam, 1, () => {
          const x = lerp(200, 1100, p);
          drawRider(ctx, "daniel", "daniel", x - 220, 900, 260, lt * 0.55, 1, 1, 0.85);
          drawRider(ctx, "james", "james", x, 910, 270, lt * 0.55 + 0.3, 1, 1, 0.85);
        });
        glow(ctx, 1420, 660, 700, "#ffc070", 0.3); vignette(ctx, 0.6);
      }],
      [14, (ctx, lt, p) => { // saguaro desert, tracking
        const cam = { x: lt * 160, y: 0, z: 1 };
        vista(ctx, lt, { pal: "day", cam, horizon: 640, sun: [1700, 200, 46], lit: true, key: "saguaro", seed: 41, ground: { cacti: 26, scrub: 120, rocks: 20 }, dust: 0.4 });
        const rx = 760, ry = 900;
        drawRider(ctx, "daniel", "daniel", rx - 280, ry - 20, 300, lt * 1.2, 2, 1, 0, { rim: "rgba(255,240,200,0.6)" });
        drawRider(ctx, "james", "james", rx + 120, ry, 320, lt * 1.2 + 0.4, 2, 1, 0, { rim: "rgba(255,240,200,0.6)" });
        // foreground cacti whizzing past
        const fgc = layer("fgCacti", 4400, H, (g) => { const r = mulberry32(3); for (let i = 0; i < 3; i++) paintSaguaro(g, 400 + i * 1450 + r() * 200, 1200, 900 + r() * 200, "#202a18", r); });
        ctx.drawImage(fgc, -((lt * 520) % 2200), 0); ctx.drawImage(fgc, 4400 - ((lt * 520) % 2200), 0);
        blowingDust(ctx, lt, 820, 1000, 0.6);
        grade(ctx, "#ffb060", 0.18); vignette(ctx, 0.55);
      }],
      [12, (ctx, lt, p) => { // red rock canyon
        const cam = camLerp({ x: -100, y: -40, z: 1.1 }, { x: 120, y: 0, z: 1.0 }, p);
        vista(ctx, lt, { pal: "day", cam, horizon: 760, sun: [1000, 90, 40], key: "canyon", seed: 51, ground: { c1: "#b0704a", c2: "#7a4a30", scrub: 30, rocks: 30 }, noMid: true });
        drawPlx(ctx, ridgeLayer("canyonL", 2400, H, { seed: 61, base: 980, amp: 120, rough: 0.5, color: "#a0583a", foot: "#5a2e1e", peaks: [{ x: 300, h: 760, w: 520 }, { x: 900, h: 600, w: 300 }], lit: "#e09060", detail: "#4a2014", detailN: 260, lightSide: 1 }), 0.6, { x: cam.x + 500, y: cam.y, z: cam.z });
        drawPlx(ctx, ridgeLayer("canyonR", 2400, H, { seed: 62, base: 980, amp: 120, rough: 0.5, color: "#8a4a30", foot: "#4a2414", peaks: [{ x: 2000, h: 700, w: 420 }, { x: 1500, h: 520, w: 300 }], lit: "#d08050", detail: "#3a1810", detailN: 260 }), 0.6, { x: cam.x - 500, y: cam.y, z: cam.z });
        withPlx(ctx, cam, 1, () => { const x = lerp(700, 1180, p); drawRider(ctx, "daniel", "daniel", x - 150, 880, 150, lt * 0.55, 1, 1, 0.1); drawRider(ctx, "james", "james", x, 885, 155, lt * 0.55 + 0.3, 1, 1, 0.1); });
        blowingDust(ctx, lt, 700, 1000, 0.5, "220,160,120"); grade(ctx, "#ff9050", 0.2); vignette(ctx, 0.6);
      }],
      [16, (ctx, lt, p) => { // riding side by side — talk
        const cam = { x: lt * 60, y: 20, z: 1.15 };
        vista(ctx, lt, { pal: "day", cam, horizon: 700, sun: [400, 160, 46], lit: true, key: "talk", seed: 71, ground: { scrub: 90, rocks: 30 }, bm: { x: 1500, base: 690, w: 360, col: "#3a302c" } });
        const ph = lt * 0.6;
        drawRider(ctx, "daniel", "daniel", 700, 1000, 460, ph + 0.5, 1, 1, 0, { rim: "rgba(255,240,200,0.5)" });
        drawRider(ctx, "james", "james", 1250, 1040, 480, ph, 1, 1, 0, { rim: "rgba(255,240,200,0.5)" });
        grade(ctx, "#ffb060", 0.2); vignette(ctx, 0.55);
      }],
      [10, (ctx, lt, p) => closeUp(ctx, "james", lt + 70, p, { bgKey: "rideBg", bg: (g) => vista(g, 0, { pal: "day", cam: { x: 0, y: -120, z: 1 }, horizon: 760, sun: [400, 160, 46], key: "talk", seed: 71, bm: { x: 1500, base: 750, w: 360, col: "#3a302c" } }), s: 320, x: 960, y: 560 + Math.sin(lt * 4) * 6, turn: 0.15, expr: "worry", look: { x: 0.3, y: -0.1 }, light: { side: -1, color: "#ffe0a0", amt: 0.4 }, tilt: Math.sin(lt * 2) * 0.01, post: (c, tt) => blowingDust(c, tt, 300, 1080, 0.5) })],
      [14, (ctx, lt, p) => { // dangerous mountain trail
        const cam = camLerp({ x: 0, y: 60, z: 1.0 }, { x: 160, y: 0, z: 1.08 }, p);
        vista(ctx, lt, { pal: "sunset", cam, horizon: 640, sun: [1650, 560, 50], lit: true, key: "trail", seed: 81, bm: { x: 1200, base: 640, w: 700, col: "#1a1216", rim: "rgba(255,150,90,0.6)" }, ground: { c1: "#4a2a2a", c2: "#2a1414", scrub: 10 } });
        // the ledge: cliff face below the trail
        const ledge = layer("ledge", 3000, H + 400, (g) => {
          const pts = ridgePoints(91, 3000, 7, 30, 0.5), r = mulberry32(93);
          // shelf
          g.fillStyle = "#5a3428"; g.beginPath(); g.moveTo(0, 860); pts.forEach((v, i) => g.lineTo(i / (pts.length - 1) * 3000, 770 + v * 0.4)); g.lineTo(3000, 860); g.fill();
          g.fillStyle = "rgba(255,170,110,0.25)"; g.beginPath(); pts.forEach((v, i) => g.lineTo(i / (pts.length - 1) * 3000, 770 + v * 0.4)); pts.slice().reverse().forEach((v, i) => g.lineTo((pts.length - 1 - i) / (pts.length - 1) * 3000, 782 + v * 0.4)); g.fill();
          // sheer drop with jagged edge
          const cf = g.createLinearGradient(0, 850, 0, H + 400); cf.addColorStop(0, "#3a2018"); cf.addColorStop(0.5, "#24120e"); cf.addColorStop(1, "rgba(90,40,40,0.2)");
          g.fillStyle = cf; g.beginPath(); g.moveTo(0, 850); for (let x = 0; x <= 3000; x += 40) g.lineTo(x, 850 + r() * 30); g.lineTo(3000, H + 400); g.lineTo(0, H + 400); g.fill();
          g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 3; for (let i = 0; i < 60; i++) { let x = r() * 3000, y = 880 + r() * 60; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 40; y += 30 + r() * 50; g.lineTo(x, y); } g.stroke(); }
          for (let i = 0; i < 40; i++) paintRock(g, r() * 3000, 785, 10 + r() * 22, "#4a2a20", r);
        });
        drawPlx(ctx, ledge, 1, cam);
        withPlx(ctx, cam, 1, () => { const x = lerp(500, 1300, p); drawRider(ctx, "james", "james", x, 770, 170, lt * 0.4, 1, 1, 0.6, { rim: "rgba(255,150,90,0.7)" }); drawRider(ctx, "daniel", "daniel", x - 260, 772, 175, lt * 0.4 + 0.3, 1, 1, 0.6, { rim: "rgba(255,150,90,0.7)" }); });
        grade(ctx, "#ff7a40", 0.2); vignette(ctx, 0.65); fadeBlack(ctx, smooth(12.5, 14, lt));
      }],
    ]);
  },
});

// ================= SCENE 6 — THE ABANDONED CAMP (90s) =================
function campSet(ctx, t, cam, o = {}) {
  vista(ctx, t, { pal: "sunset", cam, horizon: 690, sun: [1500, 650, 56], lit: true, key: "camp6", seed: 101, ground: { scrub: 50, rocks: 30 }, bm: { x: 2100, base: 680, w: 520, col: "#1a1216", rim: "rgba(255,150,90,0.5)" } });
  withPlx(ctx, cam, 1, () => {
    ctx.drawImage(campDebrisLayer("sunset"), -240, 0);
    smokeColumn(ctx, 980, 950, t, 0.9, "120,110,110", 0.3);
    if (o.actors) o.actors(ctx, t);
  });
  grade(ctx, "#ff8040", 0.22); vignette(ctx, 0.6);
}
scene({
  id: 6, title: "The Abandoned Camp", dur: 90,
  lines: [
    { t: 17.6, who: "J", text: "Someone was here." },
    { t: 25.8, who: "D", text: "Recently." },
    { t: 82.4, who: "D", text: "We're not alone." },
  ],
  sfx: [
    ["bed", 0, 90, "wind", 0.45], ["bed", 0, 44, "mystery", 0.45], ["bed", 0, 10, "hoovesWalk", 0.4], [9, "snort", 0.5], [12.5, "dismount", 0.6], ["steps", 13, 17, 0.45, 0.55],
    [20, "creak", 0.4], [33, "canvas", 0.5], ["steps", 33, 37, 0.4, 0.5], [44.5, "paper", 0.8], [52, "paper", 0.5],
    [55, "sting", 0.9], ["bed", 54, 90, "tension", 0.5], ["bed", 56, 64, "heartbeat", 0.45], [72.3, "woodFall", 1], [72.3, "sting", 0.6], [80.2, "rifleCock", 0.9],
  ],
  draw(ctx, t) {
    shots(ctx, t, [
      [10, (ctx, lt, p) => { // smoke spotted in the distance
        const cam = camLerp({ x: 0, y: 0, z: 1 }, { x: 80, y: 0, z: 1.1 }, p);
        vista(ctx, lt, { pal: "sunset", cam, horizon: 700, sun: [1500, 660, 56], lit: true, key: "camp6far", seed: 102, ground: { scrub: 70, rocks: 20 } });
        withPlx(ctx, cam, 0.35, () => smokeColumn(ctx, 1500, 700, lt, 0.5, "90,80,80", 0.4));
        withPlx(ctx, cam, 1, () => { const halt = smooth(0, 6, lt); drawRider(ctx, "james", "james", lerp(200, 560, halt), 1030, 420, lt * 0.5 * (1 - halt) + 0.1, halt < 0.98 ? 1 : 0, 1, 0.5, { rim: "rgba(255,150,90,0.7)" }); drawRider(ctx, "daniel", "daniel", lerp(-100, 260, halt), 1000, 400, lt * 0.5 * (1 - halt) + 0.6, halt < 0.98 ? 1 : 0, 1, 0.55, { rim: "rgba(255,150,90,0.7)" }); });
        grade(ctx, "#ff8040", 0.22); vignette(ctx, 0.6);
      }],
      [12, (ctx, lt, p) => campSet(ctx, lt, camLerp({ x: 0, y: 20, z: 1.0 }, { x: 140, y: 40, z: 1.12 }, p), { actors: (c, tt) => {
        drawHorse(c, "james", 180, 1030, 380, tt * 0.1, 0, 1, 0.35); drawHorse(c, "daniel", -40, 1010, 370, tt * 0.1, 0, 1, 0.4);
        const w = smooth(2.5, 7, tt); drawFigure(c, "james", lerp(420, 760, w), 1040, 440, { pose: w > 0 && w < 1 ? POSE.walk(tt * 0.8) : POSE.stand(tt), dark: 0.35, rim: "rgba(255,150,90,0.7)" });
        drawFigure(c, "daniel", lerp(300, 560, smooth(4, 9, tt)), 1020, 460, { pose: tt > 4 && tt < 9 ? POSE.walk(tt * 0.8) : POSE.stand(tt), dark: 0.4, rim: "rgba(255,150,90,0.7)" });
      } })],
      [10, (ctx, lt, p) => campSet(ctx, lt, camLerp({ x: 420, y: 260, z: 1.6 }, { x: 460, y: 280, z: 1.75 }, p), { actors: (c, tt) => {
        drawFigure(c, "daniel", 1120, 990, 430, { f: 1, pose: POSE.crouch(tt), dark: 0.3, rim: "rgba(255,150,90,0.8)" });
        drawFigure(c, "james", 820, 1000, 420, { f: 1, pose: POSE.stand(tt), dark: 0.35, rim: "rgba(255,150,90,0.8)" });
        c.fillStyle = "rgba(255,90,20,0.8)"; for (let i = 0; i < 6; i++) c.fillRect(1205 + hash1(i) * 40, 955 + hash1(i + 3) * 8, 3, 3);
      } })],
      [12, (ctx, lt, p) => { // inside the tent
        ctx.fillStyle = "#2a1a12"; ctx.fillRect(0, 0, W, H);
        const cam = camLerp({ x: 960, y: 560, z: 1.0 }, { x: 960, y: 600, z: 1.15 }, p);
        ctx.save(); camera(ctx, cam.z, cam.x, cam.y);
        const cv = ctx.createLinearGradient(0, 0, 0, H); cv.addColorStop(0, "#5a3a24"); cv.addColorStop(1, "#3a2418"); ctx.fillStyle = cv;
        ctx.beginPath(); ctx.moveTo(-200, 1100); ctx.lineTo(960, -60); ctx.lineTo(2120, 1100); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,140,60,0.25)"; ctx.beginPath(); ctx.moveTo(760, 1100); ctx.lineTo(960, 300); ctx.lineTo(1160, 1100); ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = 3; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(960, -60); ctx.lineTo(-200 + i * 260, 1100); ctx.stroke(); }
        ctx.fillStyle = "#4a2a18"; ctx.fillRect(560, 760, 800, 40); ctx.fillStyle = "#2a160c"; ctx.fillRect(590, 800, 30, 260); ctx.fillRect(1300, 800, 30, 260);
        ctx.save(); ctx.transform(1, 0, -0.35, 0.3, 700, 740); ctx.drawImage(mapLayer("camp"), 0, 0, 380, 250); ctx.restore();
        drawLantern(ctx, 1240, 760, 90, lt, 0.4);
        const e = smooth(1, 6, lt);
        drawFigure(ctx, "james", lerp(1500, 1440, e), 1090, 620, { f: -1, pose: POSE.leanTable(lt), dark: 0.45, rim: "rgba(255,150,90,0.6)" });
        drawFigure(ctx, "daniel", lerp(500, 420, e), 1100, 650, { f: 1, pose: POSE.stand(lt), dark: 0.5, rim: "rgba(255,150,90,0.6)" });
        ctx.restore(); darkness(ctx, 0.5, [{ x: 960, y: 500, r: 900 }]); warmGrade(ctx, lt, 0.3); vignette(ctx, 0.7);
      }],
      [18, (ctx, lt, p) => { // compare the two maps
        tableTop(ctx, lt, { x: 960, y: 560, z: 1.0 }, "#5a4030", "camp");
        const slide = smooth(0.5, 4, lt), over = smooth(9, 12, lt);
        const zoom = lerp(1, 1.12, smooth(3, 14, lt));
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
        ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 30;
        const cx = lerp(lerp(560, 120, slide), 560, over), fx = lerp(lerp(2100, 1000, slide), 560, over), my = 290;
        ctx.drawImage(mapLayer("camp"), cx, my, 800, 533);
        ctx.globalAlpha = lerp(1, 0.5, over);
        ctx.drawImage(mapLayer("father"), fx, my + Math.sin(lt) * 2 * (1 - over), 800, 533);
        ctx.restore();
        if (lt > 12 && lt < 13.2) { ctx.fillStyle = `rgba(255,240,200,${(1 - (lt - 12) / 1.2) * 0.5})`; ctx.fillRect(0, 0, W, H); }
        glow(ctx, 1600, 120, 800, "#ffb060", 0.15); warmGrade(ctx, lt, 0.3); vignette(ctx, 0.7);
      }],
      [5, (ctx, lt, p) => closeUp(ctx, "james", lt + 90, p, { bgKey: "tentBg", bg: tentBg, s: 330, x: 900, y: 560, turn: -0.15, expr: "shock", look: { x: 0, y: 0.7 }, light: { side: 1, color: "#ffa050", amt: 0.7 } })],
      [5, (ctx, lt, p) => closeUp(ctx, "daniel", lt + 90, p, { bgKey: "tentBg", bg: tentBg, s: 330, x: 1000, y: 560, turn: 0.2, expr: "worry", look: { x: 0.6, y: 0.1 }, light: { side: 1, color: "#ffa050", amt: 0.7 } })],
      [8, (ctx, lt, p) => { // something falls outside
        campSet(ctx, lt, camLerp({ x: 300, y: 100, z: 1.3 }, { x: 320, y: 110, z: 1.35 }, p), { actors: (c, tt) => {
          const f = clamp((tt - 0.3) / 0.5); c.save(); c.translate(420, lerp(820, 960, f * f)); c.rotate(f * 1.4); c.fillStyle = "#5a3a20"; c.fillRect(-90, -12, 180, 24); c.restore();
          if (tt > 0.8) blowingDust(c, tt * 3, 930, 980, clamp(1 - (tt - 0.8)) * 1.5);
          const turn = tt > 1.0; drawFigure(c, "james", 1660, 1000, 470, { f: turn ? -1 : 1, pose: POSE.stand(tt), dark: 0.35, rim: "rgba(255,150,90,0.7)" });
          drawFigure(c, "daniel", 1440, 1010, 490, { f: turn ? -1 : 1, pose: POSE.stand(tt), dark: 0.4, rim: "rgba(255,150,90,0.7)" });
        } });
      }],
      [10, (ctx, lt, p) => { // rifle raised
        campSet(ctx, lt, camLerp({ x: 520, y: 260, z: 1.9 }, { x: 480, y: 280, z: 2.1 }, p), { actors: (c, tt) => {
          drawFigure(c, "james", 1660, 1000, 470, { f: -1, pose: POSE.stand(tt), dark: 0.35, rim: "rgba(255,150,90,0.7)" });
          drawFigure(c, "daniel", 1440, 1010, 490, { f: -1, pose: tt > 0.3 ? POSE.aim() : POSE.stand(tt), rifle: tt > 0.3 ? "hand" : "back", dark: 0.4, rim: "rgba(255,150,90,0.7)" });
        } });
        fadeBlack(ctx, smooth(8.5, 10, lt));
      }],
    ]);
  },
});

// ================= SCENE 7 — SOMEONE IS WATCHING (90s) =================
function campfireSet(ctx, t, cam, o = {}) {
  nightCampBack(ctx, t, cam, "night", { bm: { x: 1500, base: 600, w: 600, col: "#06080e", par: 0.16 }, clouds: { n: 6, col: "#0a0e18", a: 0.6, speed: 18, y0: 80, y1: 250 } });
  withPlx(ctx, cam, 1, () => {
    tentShape(ctx, 1560, 930, 1.1, "#4a4a48", false, o.tentGlow || 0);
    drawHorse(ctx, "james", 260, 930, 300, t * 0.12, 0, 1, 0.7); drawHorse(ctx, "daniel", 80, 920, 290, t * 0.12 + 0.3, 0, 1, 0.75);
    ctx.fillStyle = "#1a120c"; ctx.fillRect(760, 960, 120, 26); ctx.fillRect(1060, 965, 130, 26); // logs
    if (o.actors) o.actors(ctx, t);
    drawFire(ctx, 970, 990, 70, t, o.fire ?? 1);
  });
  const fx = W / 2 + (970 - W / 2 - cam.x) * cam.z, fy = H / 2 + (960 - H / 2 - cam.y) * cam.z;
  darkness(ctx, o.dark ?? 0.62, [{ x: fx, y: fy, r: 900 * cam.z * (o.fire ?? 1) * (0.95 + 0.05 * noise1(t * 6)) }, { x: W * 0.85, y: 150, r: 500, a: 0.5 }]);
  if (o.post) o.post(ctx, t);
  nightGrade(ctx, 0.35); vignette(ctx, 0.75);
}
const FIRELIGHT = { side: 1, color: "#ff9a40", amt: 0.9 };
function nightFaceBg(g) {
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#05070e"); bg.addColorStop(0.6, "#0a0e18"); bg.addColorStop(1, "#140c0a"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const r = mulberry32(2); for (let i = 0; i < 9; i++) paintJuniper(g, r() * W, 700 + r() * 80, 600 + r() * 400, "#020308", r);
  const gg = g.createRadialGradient(1550, 1000, 0, 1550, 1000, 800); gg.addColorStop(0, "rgba(255,120,40,0.55)"); gg.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { const x = 1200 + r() * 700, y = 700 + r() * 380, rr = 10 + r() * 30; const eg = g.createRadialGradient(x, y, 0, x, y, rr); eg.addColorStop(0, "rgba(255,170,80,0.7)"); eg.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = eg; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
}
function fireFlicker(c, tt) { glow(c, 1600, 950, 900 * (0.9 + 0.1 * noise1(tt * 7)), "#ff8030", 0.2); }
scene({
  id: 7, title: "Someone Is Watching", dur: 90,
  lines: [
    { t: 25.4, who: "J", text: "Did you hear that?" },
    { t: 29.2, who: "D", text: "Probably just an animal." },
    { t: 73.6, who: "J", text: "Someone is following us." },
  ],
  sfx: [
    ["bed", 0, 90, "fire", 0.6], ["bed", 0, 90, "night", 0.5], ["bed", 0, 90, "wind", [[0, 0.3], [30, 0.6], [60, 0.75], [90, 0.5]]], ["bed", 0, 24, "campGuitar", 0.35],
    [18.3, "whinny", 0.8], [18.3, "sting", 0.35], ["bed", 24, 90, "tension", 0.5], [33, "standUp", 0.5], ["steps", 34, 47, 0.4, 0.65], [44, "twig", 0.6],
    [53.8, "sting", 1.0], ["bed", 50, 60, "heartbeat", 0.6], [57.5, "owl", 0.4], ["steps", 61, 70, 0.4, 0.6], [80, "riser", 0.35],
  ],
  draw(ctx, t) {
    shots(ctx, t, [
      [12, (ctx, lt, p) => campfireSet(ctx, lt, camLerp({ x: 0, y: 0, z: 1.0 }, { x: 30, y: 60, z: 1.15 }, p), { actors: (c, tt) => {
        drawFigure(c, "james", 820, 975, 400, { f: 1, pose: POSE.sit(tt), dark: 0.25, rim: "rgba(255,150,60,0.8)", rimSide: 1 });
        drawFigure(c, "daniel", 1130, 980, 420, { f: -1, pose: POSE.sit(tt + 2), dark: 0.25, rim: "rgba(255,150,60,0.8)", rimSide: -1 });
      } })],
      [12, (ctx, lt, p) => campfireSet(ctx, lt, camLerp({ x: 0, y: 250, z: 1.7 }, { x: 0, y: 265, z: 1.85 }, p), { actors: (c, tt) => {
        const startle = tt > 6.3 ? 1 : 0;
        drawFigure(c, "james", 820, 975, 400, { f: 1, pose: Object.assign(POSE.sit(tt), { head: startle ? -0.25 : 0.05 }), dark: 0.2, rim: "rgba(255,150,60,0.9)", rimSide: 1 });
        drawFigure(c, "daniel", 1130, 980, 420, { f: -1, pose: POSE.sit(tt + 2), dark: 0.2, rim: "rgba(255,150,60,0.9)", rimSide: -1 });
      } })],
      [4, (ctx, lt, p) => closeUp(ctx, "james", lt + 110, p, { bgKey: "nightFace", bg: nightFaceBg, bgLive: fireFlicker, s: 320, x: 860, y: 560, turn: -0.35, expr: "suspicious", look: { x: -1, y: 0 }, light: FIRELIGHT, dark: 0.15 })],
      [4, (ctx, lt, p) => closeUp(ctx, "daniel", lt + 110, p, { bgKey: "nightFace", bg: nightFaceBg, bgLive: fireFlicker, s: 320, x: 1060, y: 560, turn: -0.2, expr: "neutral", look: { x: -0.2, y: 0.4 }, light: { side: -1, color: "#ff9a40", amt: 0.9 }, dark: 0.15 })],
      [16, (ctx, lt, p) => campfireSet(ctx, lt, camLerp({ x: 0, y: 40, z: 1.05 }, { x: -380, y: 60, z: 1.12 }, p), { actors: (c, tt) => {
        const w = smooth(1.5, 15, tt), x = lerp(820, 80, w);
        drawFigure(c, "james", x, 975 - w * 10, 400, { f: -1, pose: tt < 1.5 ? blendPose(POSE.sit(tt), POSE.stand(tt), smooth(0, 1.4, tt)) : POSE.walk(tt * 0.6), dark: lerp(0.25, 0.8, w), rim: w < 0.6 ? "rgba(255,150,60,0.8)" : null, rimSide: 1 });
        drawFigure(c, "daniel", 1130, 980, 420, { f: -1, pose: Object.assign(POSE.sit(tt + 2), { head: -0.1 }), dark: 0.25, rim: "rgba(255,150,60,0.8)", rimSide: -1 });
      } })],
      [6, (ctx, lt, p) => { // POV: figure among trees
        const cam = camLerp({ x: -300, y: 40, z: 1.4 }, { x: -320, y: 40, z: 1.55 }, p);
        nightCampBack(ctx, lt, cam, "night", { clouds: { n: 6, col: "#0a0e18", a: 0.6, speed: 18, y0: 80, y1: 250 } });
        withPlx(ctx, cam, 0.85, () => { glow(ctx, 520, 600, 420, "#8aa0d0", 0.22); drawFigure(ctx, "stranger", 520, 690, 230, { f: 1, pose: POSE.stand(lt), dark: 0.92, noShadow: true, rim: "rgba(160,180,230,0.5)" }); });
        const fg = layer("fgTrees", 2600, H, (g) => { const r = mulberry32(17); for (const x of [180, 520, 2080, 2420]) paintPine(g, x, 1250, 1100 + r() * 200, "#020306", r); });
        drawPlx(ctx, fg, 1.3, cam);
        darkness(ctx, 0.55, [{ x: W * 0.85, y: 150, r: 700, a: 0.6 }, { x: W / 2, y: H / 2, r: 600, a: 0.3 }]); nightGrade(ctx, 0.5); vignette(ctx, 0.85);
      }],
      [2, (ctx, lt, p) => closeUp(ctx, "james", lt + 130, p, { bgKey: "nightDark", bg: (g) => { g.fillStyle = "#04060c"; g.fillRect(0, 0, W, H); }, s: 520, x: 960, y: 700, turn: 0, expr: "shock", look: { x: 0, y: 0 }, blink: (tt) => (tt > 0.8 && tt < 1.05) ? 1 : 0, light: { side: 1, color: "#3a5a9a", amt: 0.6 }, dark: 0.45 })],
      [4, (ctx, lt, p) => { const cam = { x: -320, y: 40, z: 1.55 }; nightCampBack(ctx, lt, cam, "night", { clouds: { n: 6, col: "#0a0e18", a: 0.6, speed: 18, y0: 80, y1: 250 } }); withPlx(ctx, cam, 0.85, () => glow(ctx, 520, 600, 420, "#8aa0d0", 0.22)); drawPlx(ctx, layer("fgTrees", 2600, H, () => { }), 1.3, cam); darkness(ctx, 0.55, [{ x: W * 0.85, y: 150, r: 700, a: 0.6 }, { x: W / 2, y: H / 2, r: 600, a: 0.3 }]); nightGrade(ctx, 0.5); vignette(ctx, 0.85); }],
      [12, (ctx, lt, p) => campfireSet(ctx, lt, camLerp({ x: -380, y: 60, z: 1.12 }, { x: 0, y: 60, z: 1.1 }, p), { actors: (c, tt) => {
        const w = smooth(0.5, 10, tt), x = lerp(60, 800, w);
        drawFigure(c, "james", x, 965 + w * 10, 400, { f: 1, pose: w < 1 ? POSE.walk(tt * 0.6) : POSE.stand(tt), dark: lerp(0.8, 0.25, w), rim: w > 0.4 ? "rgba(255,150,60,0.8)" : null, rimSide: 1 });
        drawFigure(c, "daniel", 1130, 980, 420, { f: -1, pose: Object.assign(POSE.sit(tt + 2), { head: -0.1 }), dark: 0.25, rim: "rgba(255,150,60,0.8)", rimSide: -1 });
      } })],
      [5, (ctx, lt, p) => closeUp(ctx, "james", lt + 150, p, { bgKey: "nightFace", bg: nightFaceBg, bgLive: fireFlicker, s: 330, x: 880, y: 560, turn: 0.3, expr: "determined", look: { x: 0.7, y: 0 }, light: FIRELIGHT, dark: 0.15 })],
      [13, (ctx, lt, p) => { closeUp(ctx, "daniel", lt + 150, p, { bgKey: "nightFace", bg: nightFaceBg, bgLive: fireFlicker, s: 330, x: 1000, y: 560, z0: 1.0, z1: 1.2, turn: -0.3, expr: "worry", look: (tt) => tt < 3 ? { x: -0.6, y: 0 } : tt < 8 ? { x: 0.3, y: 0.7 } : { x: 0.9, y: 0.1 }, light: { side: -1, color: "#ff9a40", amt: 0.9 }, dark: 0.15 }); fadeBlack(ctx, smooth(11, 13, lt)); }],
    ]);
  },
});

// ================= SCENE 8 — THE MISSING JOURNAL (90s) =================
function morningCamp(ctx, t, cam, o = {}) {
  nightCampBack(ctx, t, cam, "morning", { sun: [300, 520, 50] });
  withPlx(ctx, cam, 1, () => {
    tentShape(ctx, 1560, 930, 1.1, "#8a8a80", false);
    drawHorse(ctx, "james", 260, 930, 300, t * 0.12, 0, 1, 0.1); drawHorse(ctx, "daniel", 80, 920, 290, t * 0.12 + 0.3, 0, 1, 0.12);
    ctx.fillStyle = "#3a2a1c"; ctx.fillRect(760, 960, 120, 26); ctx.fillRect(1060, 965, 130, 26);
    drawFire(ctx, 970, 990, 70, t, 0.03); smokeColumn(ctx, 970, 980, t, 0.6, "200,200,200", 0.25);
    if (o.prints) footprints(ctx, [[1000, 1010, 1.2], [1400, 1040, 1.3], [1900, 990, 1.1], [2300, 900, 0.8]], 30, "rgba(60,45,30,0.5)", 1, o.prints);
    if (o.actors) o.actors(ctx, t);
  });
  // mist
  ctx.save(); for (let i = 0; i < 8; i++) { const x = ((hash1(i) * 2600 + t * 12) % 2600) - 400, y = 700 + hash1(i + 1) * 200; const g = ctx.createRadialGradient(x, y, 0, x, y, 500); g.addColorStop(0, "rgba(230,230,235,0.22)"); g.addColorStop(1, "rgba(230,230,235,0)"); ctx.fillStyle = g; ctx.fillRect(x - 500, y - 500, 1000, 1000); } ctx.restore();
  grade(ctx, "#c8d8f0", 0.2); vignette(ctx, 0.55);
}
function morningBg(g) { morningCamp(g, 0, { x: 300, y: 0, z: 1.1 }); }
scene({
  id: 8, title: "The Missing Journal", dur: 90,
  lines: [
    { t: 26.4, who: "J", text: "Daniel! Wake up!" },
    { t: 29.8, who: "D", text: "What happened?" },
    { t: 32.8, who: "J", text: "The journal. It's gone!" },
    { t: 82.4, who: "J", text: "Whoever wrote this knows my father." },
  ],
  sfx: [
    ["bed", 0, 90, "morning", 0.45], ["bed", 0, 90, "wind", 0.25], ["bed", 0, 20, "melancholy", 0.3], [5, "blanket", 0.5], [11, "rummage", 0.7], [14, "rummage", 0.7], [17, "rummage", 0.5],
    [19.5, "sting", 0.7], ["bed", 20, 90, "tension", 0.5], ["steps", 20, 26, 0.6, 0.4], [30, "canvas", 0.5], ["steps", 51, 60, 0.5, 0.55], [60.5, "paper", 0.7], [62, "sting", 0.6], ["bed", 62, 80, "heartbeat", 0.35], [80.5, "riser", 0.4],
  ],
  draw(ctx, t) {
    shots(ctx, t, [
      [10, (ctx, lt, p) => morningCamp(ctx, lt, camLerp({ x: -100, y: 140, z: 1.3 }, { x: -60, y: 160, z: 1.4 }, p), { actors: (c, tt) => {
        if (tt < 5) drawFigure(c, "james", 800, 1000, 400, { pose: POSE.lie(), f: -1 }); else drawFigure(c, "james", 760, 1000, 400, { f: 1, pose: POSE.sit(tt), rim: "rgba(255,240,210,0.6)" });
        backpack(c, 600, 1010, 0.9, 0);
      } })],
      [10, (ctx, lt, p) => morningCamp(ctx, lt, camLerp({ x: -300, y: 260, z: 1.9 }, { x: -280, y: 260, z: 2.0 }, p), { actors: (c, tt) => {
        drawFigure(c, "james", 470, 1010, 400, { f: 1, pose: Object.assign(POSE.crouch(tt), { shF: 1.3 + Math.sin(tt * 6) * 0.3, elF: 0.6 + Math.sin(tt * 5) * 0.3 }), rim: "rgba(255,240,210,0.6)" });
        backpack(c, 620, 1010, 0.9, 0.9);
      } })],
      [6, (ctx, lt, p) => morningCamp(ctx, lt, camLerp({ x: 0, y: 100, z: 1.2 }, { x: 60, y: 100, z: 1.25 }, p), { actors: (c, tt) => {
        const x = 700 + Math.sin(tt * 1.4) * 300; drawFigure(c, "james", x, 1010, 420, { f: Math.cos(tt * 1.4) > 0 ? 1 : -1, pose: POSE.walk(tt * 1.4), rim: "rgba(255,240,210,0.6)" });
        backpack(c, 620, 1010, 0.9, 0.9);
      } })],
      [3.4, (ctx, lt, p) => closeUp(ctx, "james", lt + 170, p, { bgKey: "morningBg", bg: morningBg, s: 330, x: 900, y: 560, turn: 0.4, expr: "shock", look: { x: 0.8, y: 0 }, light: { side: -1, color: "#fff0d0", amt: 0.4 } })],
      [3, (ctx, lt, p) => closeUp(ctx, "daniel", lt + 170, p, { bgKey: "morningBg", bg: morningBg, s: 330, x: 1000, y: 580, turn: -0.3, expr: "worry", look: { x: -0.6, y: 0 }, light: { side: 1, color: "#fff0d0", amt: 0.4 } })],
      [5.6, (ctx, lt, p) => closeUp(ctx, "james", lt + 180, p, { bgKey: "morningBg", bg: morningBg, s: 330, x: 900, y: 560, turn: 0.35, expr: "worry", look: { x: 0.6, y: 0.1 }, light: { side: -1, color: "#fff0d0", amt: 0.4 } })],
      [12, (ctx, lt, p) => morningCamp(ctx, lt, camLerp({ x: 120, y: 120, z: 1.2 }, { x: 520, y: 140, z: 1.3 }, p), { prints: smooth(1, 8, lt), actors: (c, tt) => {
        drawFigure(c, "daniel", 1350, 960, 450, { f: tt < 5 ? -1 : 1, pose: POSE.stand(tt), rim: "rgba(255,240,210,0.6)" });
        drawFigure(c, "james", 1150, 980, 430, { f: 1, pose: tt > 6 ? Object.assign(POSE.stand(tt), { shF: 1.6, elF: 0 }) : POSE.stand(tt), rim: "rgba(255,240,210,0.6)" });
      } })],
      [12, (ctx, lt, p) => { // follows the prints to a rock
        const cam = { x: lerp(500, 1100, ease(p)), y: 120, z: 1.25 };
        morningCamp(ctx, lt, cam, { prints: 1, actors: (c, tt) => {
          paintRock(c, 2300, 930, 120, "#6a6058", mulberry32(4));
          const w = smooth(0, 9, tt); drawFigure(c, "james", lerp(1300, 2180, w), lerp(1000, 940, w), 430, { f: 1, pose: w < 1 ? POSE.walk(tt * 0.8) : POSE.crouch(tt), rim: "rgba(255,240,210,0.6)" });
          const fl = Math.sin(tt * 9) * 0.15; c.save(); c.translate(2260, 900); c.rotate(-0.3 + fl); c.fillStyle = "#e0d0ac"; c.fillRect(-30, -20, 60, 40); c.restore();
        } });
      }],
      [18, (ctx, lt, p) => { // the note
        ctx.drawImage(blurLayer("morningBg", morningBg, 14), 0, 0);
        const scan = lt < 9 ? 0 : (lt - 9) / 9;
        const z = lerp(1.0, 1.12, ease(p)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2 + Math.sin(scan * Math.PI * 2) * 30, -H / 2 + Math.sin(scan * Math.PI) * -20);
        drawNote(ctx, W / 2, H / 2, 1200, 760, ["YOUR FATHER", "FOUND THE GOLD.", "AND IT TOOK", "EVERYTHING FROM HIM."], smooth(0.8, 6.5, lt), -0.03, { seed: 61, size: 78, ink: "#1a0804" });
        ctx.restore(); grade(ctx, "#ffe0b0", 0.12); vignette(ctx, 0.6);
      }],
      [10, (ctx, lt, p) => { closeUp(ctx, "james", lt + 200, p, { bgKey: "morningBg", bg: morningBg, s: 340, x: 960, y: 560, z0: 1.0, z1: 1.15, turn: 0.1, expr: (tt) => tt < 2 ? "shock" : "determined", look: (tt) => tt < 2 ? { x: 0, y: 0.8 } : { x: 0.3, y: -0.1 }, light: { side: -1, color: "#fff0d0", amt: 0.4 } }); fadeBlack(ctx, smooth(8.5, 10, lt)); }],
    ]);
  },
});

// ================= SCENE 9 — THE FINAL REVELATION (90s) =================
function stormVista(ctx, t, cam, o = {}) {
  vista(ctx, t, { pal: "storm", cam, horizon: 700, key: "storm9", seed: 141, liveClouds: { n: 10, col: "#18181e", a: 0.55, speed: 22, y0: 0, y1: 380 }, bm: { x: o.bmx ?? 1100, base: 700, w: o.bmw || 1100, col: "#120f12", rim: "rgba(160,150,140,0.4)", par: 0.18 }, ground: { scrub: 60, rocks: 40 }, dust: 0.5, dustCol: "150,140,120" });
  const fl = o.flash || 0; if (fl > 0) { ctx.fillStyle = `rgba(220,225,255,${fl})`; ctx.fillRect(0, 0, W, H); }
}
function hillSet(ctx, t, cam, man) {
  stormVista(ctx, t, cam, { bmw: 900, bmx: -900 });
  const hill = layer("hill9", 3200, H, (g) => { const pts = ridgePoints(151, 3200, 7, 80, 0.5); g.fillStyle = "#2a2420"; g.beginPath(); g.moveTo(0, H); pts.forEach((v, i) => { const x = i / (pts.length - 1) * 3200; g.lineTo(x, 620 - 220 * Math.exp(-Math.pow((x - 1700) / 500, 2)) + v * 0.4); }); g.lineTo(3200, H); g.fill(); paintRock(g, 1880, 430, 70, "#3a3430", mulberry32(9)); });
  drawPlx(ctx, hill, 0.5, cam);
  if (man) withPlx(ctx, cam, 0.5, () => man(ctx, t));
  const rocks = layer("hill9rocks", 3200, H, (g) => { paintRock(g, 1920, 420, 60, "#2e2824", mulberry32(3)); });
  drawPlx(ctx, rocks, 0.5, cam);
}
scene({
  id: 9, title: "The Final Revelation", dur: 90,
  lines: [
    { t: 55.4, who: "J", text: "That's impossible…" },
    { t: 58.8, who: "D", text: "What is it?" },
    { t: 61.8, who: "J", text: "He knows who I am." },
  ],
  sfx: [
    ["bed", 0, 90, "wind", 0.6], ["bed", 0, 90, "stormRumble", 0.45], ["bed", 0, 14, "hoovesWalk", 0.45], ["bed", 0, 30, "drone", 0.5],
    [9.1, "thunder", 1.0], [14.5, "snort", 0.5], [24.5, "leather", 0.5], ["bed", 30, 74, "tension", 0.55], [38.5, "sting", 0.7], [46, "sting", 1.0], ["bed", 46, 56, "heartbeat", 0.6],
    [66, "thunder", 0.7], [73, "stone", 0.4], [80, "sting", 0.6], ["bed", 76, 90, "mystery", 0.4],
  ],
  draw(ctx, t) {
    const strangerOnHill = (raise, hide = 0) => (c, tt) => {
      const x = 1700 + hide * 200; if (hide >= 1) return;
      drawFigure(c, "stranger", x, 428, 60, { f: hide > 0 ? 1 : -1, pose: hide > 0 ? POSE.walk(tt * 0.8) : raise > 0 ? blendPose(POSE.stand(tt), POSE.raiseHand(tt), raise) : POSE.stand(tt), dark: 0.85, noShadow: true });
    };
    shots(ctx, t, [
      [14, (ctx, lt, p) => { const cam = camLerp({ x: 0, y: 40, z: 1.0 }, { x: 60, y: 0, z: 1.12 }, p); stormVista(ctx, lt, cam, { flash: (lt > 9 && lt < 9.15) || (lt > 9.3 && lt < 9.4) ? 0.6 : 0 });
        withPlx(ctx, cam, 1, () => { drawRider(ctx, "daniel", "daniel", lerp(500, 820, p) - 260, 1010, 330, lt * 0.5 + 0.4, 1, 1, 0.45); drawRider(ctx, "james", "james", lerp(500, 820, p), 1030, 340, lt * 0.5, 1, 1, 0.45); });
        grade(ctx, "#5a6a8a", 0.3); vignette(ctx, 0.65); }],
      [10, (ctx, lt, p) => { hillSet(ctx, lt, camLerp({ x: -100, y: 0, z: 1.0 }, { x: 0, y: -20, z: 1.08 }, p), strangerOnHill(0)); withPlx(ctx, { x: 0, y: 0, z: 1 }, 1, () => drawRider(ctx, "james", "james", 420, 1100, 420, 0.2, 0, 1, 0.6)); grade(ctx, "#5a6a8a", 0.3); vignette(ctx, 0.65); }],
      [6, (ctx, lt, p) => { const cam = { x: 200, y: 200, z: 1.5 }; stormVista(ctx, lt, cam, {}); withPlx(ctx, cam, 1, () => { drawHorse(ctx, "james", 860, 1040, 420, lt * 0.1, 0, 1, 0.4); drawFigure(ctx, "james", 1060, 1050, 460, { f: 1, pose: blendPose(POSE.stand(lt), POSE.binoculars(), smooth(0.5, 2.5, lt)), dark: 0.35, prop: (c, hx, hy, u) => { if (lt > 2) { c.fillStyle = "#1a1a1a"; c.fillRect(hx - 2 * u, hy - 3 * u, 8 * u, 5 * u); } } }); }); grade(ctx, "#5a6a8a", 0.3); vignette(ctx, 0.65); }],
      [16, (ctx, lt, p) => { // through the binoculars
        const zl = lerp(5, 9, smooth(8, 15, lt)), z = 1 + (zl - 1) / 0.5;
        const cam = { x: 1480 + Math.sin(lt * 1.3) * 10, y: -300 + Math.cos(lt * 1.1) * 8, z };
        hillSet(ctx, lt, cam, (c, tt) => drawFigure(c, "stranger", 1700, 428, 60, { f: -1, pose: blendPose(POSE.stand(tt), POSE.raiseHand(tt), smooth(4, 7, tt)), dark: 0.8, noShadow: true,
          prop: (c2, hx, hy, u) => { if (tt > 4) { c2.fillStyle = "#d8c8a0"; c2.fillRect(hx - 4 * u, hy - 11 * u, 8 * u, 10 * u); c2.fillStyle = "#6a5638"; c2.fillRect(hx - 3 * u, hy - 10 * u, 6 * u, 7 * u); } } }));
        grade(ctx, "#5a6a8a", 0.3); binocularMask(ctx);
      }],
      [8, (ctx, lt, p) => { // the photograph
        ctx.fillStyle = "#0a0a0c"; ctx.fillRect(0, 0, W, H);
        const z = lerp(1.0, 1.2, ease(p)); ctx.save(); ctx.translate(W / 2 + Math.sin(lt * 1.3) * 6, H / 2 + Math.cos(lt) * 5); ctx.scale(z, z); ctx.rotate(-0.03); ctx.shadowColor = "rgba(0,0,0,0.8)"; ctx.shadowBlur = 40; ctx.drawImage(boyPhotoLayer(), -300, -380); ctx.restore();
        grade(ctx, "#5a6a8a", 0.2); binocularMask(ctx);
      }],
      [4, (ctx, lt, p) => closeUp(ctx, "james", lt + 220, p, { bgKey: "stormBg", bg: stormBg, s: 330, x: 900, y: 560, turn: 0.2, expr: "shock", look: { x: 0.4, y: -0.2 }, light: { side: -1, color: "#c8d0e0", amt: 0.4 } })],
      [3, (ctx, lt, p) => closeUp(ctx, "daniel", lt + 220, p, { bgKey: "stormBg", bg: stormBg, s: 330, x: 1000, y: 580, turn: -0.3, expr: "worry", look: { x: -0.6, y: 0 }, light: { side: 1, color: "#c8d0e0", amt: 0.4 } })],
      [5, (ctx, lt, p) => closeUp(ctx, "james", lt + 230, p, { bgKey: "stormBg", bg: stormBg, s: 340, x: 900, y: 560, z1: 1.15, turn: 0.4, expr: "worry", look: { x: 0.7, y: 0 }, light: { side: -1, color: "#c8d0e0", amt: 0.4 } })],
      [8, (ctx, lt, p) => { hillSet(ctx, lt, camLerp({ x: 600, y: -60, z: 2.4 }, { x: 620, y: -60, z: 2.5 }, p), strangerOnHill(0, smooth(1, 6.5, lt))); grade(ctx, "#5a6a8a", 0.3); vignette(ctx, 0.65); }],
      [8, (ctx, lt, p) => { // second set of tracks
        const cam = camLerp({ x: 0, y: 200, z: 1.3 }, { x: 200, y: 220, z: 1.4 }, p);
        stormVista(ctx, lt, cam, {});
        withPlx(ctx, cam, 1, () => {
          footprints(ctx, [[700, 1040, 1.2], [1100, 1000, 1.1], [1500, 960, 1], [2000, 900, 0.8]], 26, "rgba(30,24,20,0.6)", 1, smooth(0, 4, lt));
          tentShape(ctx, 400, 930, 1.1, "#7a7670", false);
          drawFigure(ctx, "daniel", 900, 1060, 480, { f: 1, pose: Object.assign(POSE.stand(lt), { head: 0.4 }), dark: 0.35 });
        });
        grade(ctx, "#5a6a8a", 0.3); vignette(ctx, 0.65);
      }],
      [8, (ctx, lt, p) => { closeUp(ctx, "daniel", lt + 240, p, { bgKey: "stormBg", bg: stormBg, s: 340, x: 960, y: 560, z0: 1.0, z1: 1.2, turn: 0.1, expr: "worry", look: (tt) => tt < 4 ? { x: 0.2, y: 0.8 } : { x: -0.8, y: 0 }, light: { side: 1, color: "#c8d0e0", amt: 0.4 } }); fadeBlack(ctx, smooth(6.5, 8, lt)); }],
    ]);
  },
});

// ================= SCENE 10 — CLIFFHANGER (66s) =================
scene({
  id: 10, title: "Cliffhanger", dur: 66,
  lines: [
    { t: 13.4, who: "N", text: "James believed he was searching for his father's lost treasure." },
    { t: 19.4, who: "N", text: "But someone had been waiting for him long before his journey began." },
    { t: 56.4, who: "N", text: "To be continued…", noSub: true },
    { t: 59.4, who: "N", text: "The Curse of Gold — Part 2: The Abandoned Town.", noSub: true },
  ],
  sfx: [
    ["bed", 0, 53, "fireLow", 0.5], ["bed", 0, 53, "night", 0.45], ["bed", 0, 53, "wind", 0.35], ["bed", 0, 50, "drone", 0.55],
    [26.5, "paper", 0.7], [28.5, "sting", 0.9], ["bed", 28, 52, "tension", 0.55], ["bed", 36, 50, "heartbeat", 0.45],
    [50.6, "gunshot", 1.0], [53.2, "boom", 0.6], ["bed", 54, 66, "titleMusic", 0.6],
  ],
  draw(ctx, t) {
    shots(ctx, t, [
      [12, (ctx, lt, p) => campfireSet(ctx, lt, camLerp({ x: -60, y: 40, z: 1.0 }, { x: 0, y: 120, z: 1.25 }, p), { fire: 0.45, dark: 0.68, tentGlow: 0, actors: (c, tt) => drawFigure(c, "james", 850, 975, 400, { f: 1, pose: Object.assign(POSE.sit(tt), { shF: 1.1, elF: 0.9, head: 0.25 }), dark: 0.3, rim: "rgba(255,130,50,0.7)", rimSide: 1 }) })],
      [14, (ctx, lt, p) => { // reading the message by the embers
        ctx.drawImage(blurLayer("nightFace", nightFaceBg, 12), 0, 0);
        if (lt < 7) {
          const z = lerp(1.0, 1.1, lt / 7); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
          drawNote(ctx, W / 2, H / 2 + 40, 1000, 640, ["YOUR FATHER", "FOUND THE GOLD.", "AND IT TOOK", "EVERYTHING FROM HIM."], 1, 0.02, { seed: 61, size: 64, ink: "#1a0804" });
          ctx.restore(); darkness(ctx, 0.5, [{ x: 1500, y: 1000, r: 1600 }]); grade(ctx, "#ff8030", 0.3);
        } else closeUp(ctx, "james", lt + 260, clamp((lt - 7) / 7), { bgKey: "nightFace", bg: nightFaceBg, bgLive: fireFlicker, s: 360, x: 960, y: 560, z0: 1.0, z1: 1.25, turn: 0.1, expr: "worry", look: { x: 0, y: 0.7 }, light: { side: 1, color: "#ff8030", amt: 0.8 }, dark: 0.25 });
        vignette(ctx, 0.8);
      }],
      [12, (ctx, lt, p) => { // flip the paper over
        ctx.drawImage(blurLayer("nightFace", nightFaceBg, 12), 0, 0);
        const fl = smooth(0.4, 2.0, lt), sx = Math.cos(fl * Math.PI);
        ctx.save(); ctx.translate(W / 2, H / 2 + 40); ctx.scale(Math.abs(sx) * lerp(1, 1.08, ease(p)), lerp(1, 1.08, ease(p))); ctx.translate(-W / 2, -H / 2 - 40);
        if (sx > 0) drawNote(ctx, W / 2, H / 2 + 40, 1000, 640, ["YOUR FATHER", "FOUND THE GOLD.", "AND IT TOOK", "EVERYTHING FROM HIM."], 1, 0.02, { seed: 61, size: 64, ink: "#1a0804" });
        else drawNote(ctx, W / 2, H / 2 + 40, 1000, 640, ["IF YOU WANT TO SEE", "YOUR FATHER AGAIN…", "", "COME ALONE."], smooth(2.2, 7, lt), -0.02, { seed: 62, size: 70, ink: "#3a0602" });
        ctx.restore(); darkness(ctx, 0.5, [{ x: 1500, y: 1000, r: 1600 }]); grade(ctx, "#ff8030", 0.3); vignette(ctx, 0.8);
      }],
      [4, (ctx, lt, p) => closeUp(ctx, "james", lt + 290, p, { bgKey: "nightFace", bg: nightFaceBg, bgLive: fireFlicker, s: 360, x: 900, y: 560, turn: 0.45, expr: "suspicious", look: { x: 1, y: 0 }, light: { side: 1, color: "#ff8030", amt: 0.8 }, dark: 0.25 })],
      [4, (ctx, lt, p) => campfireSet(ctx, lt, camLerp({ x: 600, y: 300, z: 1.9 }, { x: 620, y: 310, z: 2.05 }, p), { fire: 0.3, dark: 0.8, tentGlow: 0.25, post: (c, tt) => { // shadow inside the tent
        const cam = camLerp({ x: 600, y: 300, z: 1.9 }, { x: 620, y: 310, z: 2.05 }, p); withPlx(c, cam, 1, () => { c.fillStyle = "rgba(0,0,0,0.55)"; c.beginPath(); c.ellipse(1545, 860, 12, 16, 0, 0, TAU); c.fill(); c.fillRect(1535, 874, 22, 50); });
      } })],
      [9, (ctx, lt, p) => { // toward the dark mountains — a gunshot
        const cam = camLerp({ x: -100, y: 0, z: 1.0 }, { x: 150, y: -80, z: 1.25 }, smooth(0, 7, lt));
        vista(ctx, lt, { pal: "night", cam, horizon: 680, moon: [400, 140, 36], key: "finale", seed: 171, bm: { x: 1150, base: 680, w: 1200, col: "#04050a", rim: "rgba(150,170,220,0.35)", par: 0.2 }, liveClouds: { n: 6, col: "#0a0e18", a: 0.6, speed: 10, y0: 60, y1: 250 }, ground: { scrub: 40 } });
        if (lt > 4.6 && lt < 4.75) { glow(ctx, W / 2 + (1180 - W / 2 - cam.x * 1) * 1, 700, 120, "#ffd080", 1); ctx.fillStyle = "rgba(255,240,200,0.12)"; ctx.fillRect(0, 0, W, H); }
        nightGrade(ctx, 0.4); vignette(ctx, 0.8); fadeBlack(ctx, lt > 6.9 ? 1 : 0);
      }],
      [11, (ctx, lt) => {
        ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
        letterText(ctx, "TO BE CONTINUED…", W / 2, H / 2 - 40, 84, { alpha: smooth(1.0, 2.5, lt), color: "#e8d8b8", spacing: 12, font: "Georgia, serif" });
        ctx.save(); ctx.globalAlpha = smooth(4, 5.5, lt);
        letterText(ctx, "THE CURSE OF GOLD", W / 2, H / 2 + 90, 46, { color: "#d8a840", spacing: 14, shadow: "rgba(255,170,40,0.5)" });
        letterText(ctx, "PART 2: THE ABANDONED TOWN", W / 2, H / 2 + 160, 34, { color: "#b8a888", spacing: 10, weight: "400" });
        ctx.restore();
      }, "b"],
    ], 0.8);
  },
});

// cumulative start times
let _acc = 0; for (const s of SCENES) { s.start = _acc; _acc += s.dur; }
const TOTAL = _acc;
