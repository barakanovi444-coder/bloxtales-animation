// THE CURSE OF GOLD — core helpers (math, randomness, canvas utilities)
"use strict";

const W = 1920, H = 1080;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeIn = t => Math.pow(clamp(t), 3);
const TAU = Math.PI * 2;

// cheap deterministic value noise
function hash1(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash1(i), hash1(i + 1), u) * 2 - 1; }
function fbm1(x, oct = 4) { let a = 0, amp = 0.5, f = 1; for (let i = 0; i < oct; i++) { a += noise1(x * f + i * 17.3) * amp; f *= 2; amp *= 0.5; } return a; }

// colour helpers
function hexToRgb(h) { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map(c => c + c).join(""); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(c1, c2, t) { const a = hexToRgb(c1), b = hexToRgb(c2); return "rgb(" + a.map((v, i) => Math.round(lerp(v, b[i], clamp(t)))).join(",") + ")"; }
function mixHex(c1, c2, t) { const a = hexToRgb(c1), b = hexToRgb(c2); return "#" + a.map((v, i) => Math.round(lerp(v, b[i], clamp(t))).toString(16).padStart(2, "0")).join(""); }
function rgba(hex, a) { const c = hexToRgb(hex); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }

// ---------- offscreen layer cache ----------
const LAYERS = {};
function makeCanvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function layer(key, w, h, fn) {
  if (!LAYERS[key]) { const c = makeCanvas(w, h); fn(c.getContext("2d"), w, h); LAYERS[key] = c; }
  return LAYERS[key];
}

// ---------- images ----------
const IMG = {};
const IMAGE_FILES = ["father_portrait", "journal", "rider_dust", "lantern_night", "map_lantern", "rider_cactus", "notebook_hat", "engraving"];
function loadImages(base) {
  return Promise.all(IMAGE_FILES.map(n => new Promise(res => {
    const im = new Image(); im.onload = () => { IMG[n] = im; res(); }; im.onerror = () => res(); im.src = base + n + ".jpg";
  })));
}

// draw image covering the frame with a Ken-Burns move. k: {x,y,z} start/end (x,y = focus 0..1)
function kenBurns(ctx, img, p, a, b, filter) {
  if (!img) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); return; }
  const e = ease(p);
  const z = lerp(a.z, b.z, e), fx = lerp(a.x, b.x, e), fy = lerp(a.y, b.y, e);
  const base = Math.max(W / img.width, H / img.height);
  const s = base * z, dw = img.width * s, dh = img.height * s;
  let dx = W / 2 - fx * dw, dy = H / 2 - fy * dh;
  dx = clamp(dx, W - dw, 0); dy = clamp(dy, H - dh, 0);
  ctx.drawImage(img, dx, dy, dw, dh);
  if (filter) tone(ctx, filter);
}

// colour toning that works without ctx.filter (Safari): "sepia" | "cold" | "warm" | "mono"
function tone(ctx, kind, amt = 1) {
  ctx.save(); ctx.globalAlpha = amt;
  if (kind === "sepia" || kind === "mono") { ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, W, H); }
  if (kind === "sepia") { ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "#e8c896"; ctx.fillRect(0, 0, W, H); }
  if (kind === "cold") { ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "#9ab0d8"; ctx.fillRect(0, 0, W, H); }
  if (kind === "warm") { ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "#f0c890"; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
// soft blurred copy of a drawing (downscale/upscale – no ctx.filter needed)
function blurLayer(key, fn, factor = 10) {
  return layer("blur:" + key, W, H, (g) => {
    const full = makeCanvas(W, H), fg = full.getContext("2d"); fn(fg);
    const sm = makeCanvas(Math.round(W / factor), Math.round(H / factor)), sg = sm.getContext("2d");
    sg.imageSmoothingQuality = "high"; sg.drawImage(full, 0, 0, sm.width, sm.height);
    g.imageSmoothingQuality = "high"; g.drawImage(sm, 0, 0, W, H);
  });
}

// ---------- camera ----------
// zoom around a point (fx,fy in frame px) with offset
function camera(ctx, zoom, cx, cy) {
  ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
}

// ---------- post effects ----------
let GRAIN = null;
function grainTile() {
  if (GRAIN) return GRAIN;
  const c = makeCanvas(256, 256), g = c.getContext("2d"), d = g.createImageData(256, 256), r = mulberry32(7);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); GRAIN = c; return c;
}
function vignette(ctx, strength = 0.65, color = "0,0,0") {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},${strength})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function filmGrain(ctx, t, amt = 0.07) {
  const tile = grainTile();
  ctx.save(); ctx.globalAlpha = amt; ctx.globalCompositeOperation = "overlay";
  const ox = Math.floor(hash1(Math.floor(t * 24)) * 256), oy = Math.floor(hash1(Math.floor(t * 24) + 9) * 256);
  for (let x = -ox; x < W; x += 256) for (let y = -oy; y < H; y += 256) ctx.drawImage(tile, x, y);
  ctx.restore();
}
function grade(ctx, color, alpha, op = "soft-light") {
  ctx.save(); ctx.globalCompositeOperation = op; ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function fadeBlack(ctx, a) { if (a <= 0) return; ctx.fillStyle = `rgba(0,0,0,${clamp(a)})`; ctx.fillRect(0, 0, W, H); }
function glow(ctx, x, y, r, color, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, a)); g.addColorStop(0.4, rgba(color, a * 0.35)); g.addColorStop(1, rgba(color, 0));
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function darkness(ctx, a, lights) {
  // darkens the frame except around light sources (x,y,r)
  ctx.save();
  const c = darkness.c || (darkness.c = makeCanvas(W / 4, H / 4)), g = c.getContext("2d");
  g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = `rgba(4,3,8,${a})`; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-out";
  for (const L of lights) {
    const gr = g.createRadialGradient(L.x / 4, L.y / 4, 0, L.x / 4, L.y / 4, L.r / 4);
    gr.addColorStop(0, `rgba(0,0,0,${L.a ?? 1})`); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(c, 0, 0, W, H);
  ctx.restore();
}
function letterText(ctx, text, x, y, size, opts = {}) {
  ctx.save();
  ctx.font = `${opts.weight || "700"} ${size}px ${opts.font || "Georgia, 'Times New Roman', serif"}`;
  ctx.textAlign = opts.align || "center"; ctx.textBaseline = "middle";
  if (ctx.letterSpacing !== undefined && opts.spacing) ctx.letterSpacing = opts.spacing + "px";
  ctx.globalAlpha = opts.alpha ?? 1;
  if (opts.shadow) { ctx.shadowColor = opts.shadow; ctx.shadowBlur = opts.blur || 20; }
  ctx.fillStyle = opts.color || "#fff";
  ctx.fillText(text, x, y);
  ctx.restore();
}
const HAND_FONT = "'Snell Roundhand','Apple Chancery','Bradley Hand','Segoe Script','URW Chancery L','Brush Script MT',cursive";
const BLOCK_HAND = "'Bradley Hand','Noteworthy','Segoe Print','Comic Sans MS','Marker Felt',cursive";

// shot sequencer: list of [duration, fn(ctx, localT, progress)] with cross dissolve
function shots(ctx, t, list, xf = 0.8) {
  let s = 0;
  for (let i = 0; i < list.length; i++) {
    const [d, fn, mode] = list[i], e = s + d;
    if (t < e || i === list.length - 1) {
      const lt = t - s;
      fn(ctx, lt, clamp(lt / d), d);
      // dissolve from previous shot
      const prevMode = mode || "x";
      if (i > 0 && lt < xf && prevMode === "x") {
        const [pd, pfn] = list[i - 1];
        const buf = shots.buf || (shots.buf = makeCanvas(W, H)), bg = buf.getContext("2d");
        bg.setTransform(1, 0, 0, 1, 0, 0); bg.globalAlpha = 1; bg.globalCompositeOperation = "source-over"; bg.filter = "none";
        pfn(bg, pd + lt, 1, pd);
        ctx.save(); ctx.globalAlpha = 1 - smooth(0, xf, lt);
        ctx.drawImage(buf, 0, 0, W, H);
        ctx.restore();
      } else if (i > 0 && prevMode === "b" && lt < 0.6) {
        fadeBlack(ctx, 1 - lt / 0.6);
      }
      return i;
    }
    s = e;
  }
}
