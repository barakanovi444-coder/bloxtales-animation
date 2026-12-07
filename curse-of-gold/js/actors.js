// THE CURSE OF GOLD — characters (consistent designs), horses and close-up faces
"use strict";

// ---------------- CHARACTER BIBLE ----------------
// Every shot pulls from these definitions so the cast never changes appearance.
const CAST = {
  james: {   // 35, short dark brown hair, short beard, brown leather jacket, dark hat, old revolver
    height: 1.0, build: 1.0,
    skin: "#c08a64", hair: "#3b2618", beard: "#3a2416",
    hat: "#2a211b", hatBand: "#4a3a2c", hatType: "cowboy",
    jacket: "#6e4527", jacketDark: "#4a2d18", jacketLen: 0.30,
    shirt: "#b59b72", pants: "#45392d", boots: "#2b1d14", belt: "#3a2616",
    revolver: true, beardType: "short", scar: false,
  },
  daniel: {  // 38, tall, muscular, scar above left eyebrow, dark hat, black coat, rifle
    height: 1.08, build: 1.18,
    skin: "#b98563", hair: "#1e1915", beard: "#2a221c",
    hat: "#17130f", hatBand: "#2c241c", hatType: "wide",
    jacket: "#1b1b1f", jacketDark: "#0f0f12", jacketLen: 0.62,
    shirt: "#5b5a55", pants: "#2c2a28", boots: "#17110d", belt: "#241a12",
    rifle: true, beardType: "stubble", scar: true,
  },
  messenger: {
    height: 0.92, build: 0.9, hunch: 0.25,
    skin: "#c49a7e", hair: "#bdb6ab", beard: "#c9c2b6",
    hat: "#3b3530", hatBand: "#2a2520", hatType: "bowler",
    jacket: "#5a5650", jacketDark: "#3d3a36", jacketLen: 0.5,
    shirt: "#a39d90", pants: "#4a463f", boots: "#2a241f", belt: "#2a241f",
    beardType: "long", scar: false,
  },
  stranger: {
    height: 1.02, build: 1.0,
    skin: "#8a6a55", hair: "#222", beard: "#3a3530",
    hat: "#151311", hatBand: "#151311", hatType: "wide",
    jacket: "#2b2722", jacketDark: "#1a1714", jacketLen: 0.75,
    shirt: "#2b2722", pants: "#1e1b18", boots: "#120f0c", belt: "#120f0c",
    beardType: "long", scar: false,
  },
  cowboyA: { height: 1, build: 1.05, skin: "#b4805f", hair: "#5a4030", beard: "#5a4030", hat: "#6b5236", hatBand: "#3a2a1c", hatType: "cowboy", jacket: "#7a5a3a", jacketDark: "#553e28", jacketLen: 0.2, shirt: "#9c6b4a", pants: "#3d4048", boots: "#2a1d14", belt: "#2a1d14", beardType: "mustache" },
  cowboyB: { height: 0.97, build: 0.95, skin: "#c69a78", hair: "#2a2a2a", beard: "#2a2a2a", hat: "#3c3c3a", hatBand: "#222", hatType: "cowboy", jacket: "#46505a", jacketDark: "#2f363d", jacketLen: 0.15, shirt: "#c8c0b0", pants: "#3a3128", boots: "#221810", belt: "#221810", beardType: "none" },
  cowboyC: { height: 1.03, build: 1.1, skin: "#a87456", hair: "#6a3a20", beard: "#6a3a20", hat: "#8a7a5a", hatBand: "#4a3a2a", hatType: "cowboy", jacket: "#5c3a2a", jacketDark: "#3e271c", jacketLen: 0.25, shirt: "#7a2f24", pants: "#4a3a2a", boots: "#2a1d14", belt: "#2a1d14", beardType: "short" },
};

// darken a palette colour by amount d (0 = normal, 1 = silhouette)
function shade(c, d, sil = "#0b0a0c") { return d <= 0 ? c : mixHex(c, sil, d); }

// ---------------- POSES ----------------
// angles in radians; 0 = hanging straight down; positive = toward facing direction
const POSE = {
  stand: (t = 0) => ({ lean: 0.02 + Math.sin(t * 1.3) * 0.01, hipB: -0.04, kneeB: 0.04, hipF: 0.05, kneeF: 0.03, shB: -0.08, elB: 0.15, shF: 0.1, elF: 0.2, head: Math.sin(t * 0.7) * 0.03 }),
  walk: (ph) => {
    const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU);
    return { lean: 0.06, hipF: s * 0.42, kneeF: Math.max(0, -c) * 0.7 + 0.08, hipB: -s * 0.42, kneeB: Math.max(0, c) * 0.7 + 0.08, shF: -s * 0.38, elF: 0.3, shB: s * 0.38, elB: 0.3, head: 0, bob: Math.abs(Math.sin(ph * TAU)) * 0.012 };
  },
  sit: (t = 0) => ({ seated: true, lean: 0.12 + Math.sin(t * 1.1) * 0.01, hipF: 1.45, kneeF: 1.45, hipB: 1.35, kneeB: 1.3, shF: 0.7, elF: 0.9, shB: 0.55, elB: 0.9, head: 0.05 }),
  sitTable: (t = 0) => ({ seated: true, lean: 0.25, hipF: 1.45, kneeF: 1.45, hipB: 1.35, kneeB: 1.3, shF: 1.05, elF: 0.55, shB: 0.95, elB: 0.65, head: 0.12 + Math.sin(t * 0.8) * 0.02 }),
  leanTable: (t = 0) => ({ lean: 0.45, hipB: -0.1, kneeB: 0.05, hipF: 0.1, kneeF: 0.05, shF: 0.75, elF: 0.15, shB: 0.6, elB: 0.2, head: 0.25 + Math.sin(t) * 0.02 }),
  crouch: (t = 0) => ({ crouch: 0.42, lean: 0.35, hipF: 1.7, kneeF: 2.6, hipB: 0.6, kneeB: 2.2, shF: 0.9, elF: 0.4, shB: 0.4, elB: 0.6, head: 0.35 }),
  ride: (b = 0) => ({ seated: true, lean: 0.08 + b * 0.04, hipF: 0.85, kneeF: 1.25, hipB: 0.8, kneeB: 1.2, shF: 0.55, elF: 0.95, shB: 0.45, elB: 1.0, head: 0 }),
  binoculars: () => ({ lean: 0.0, hipB: -0.05, kneeB: 0.04, hipF: 0.08, kneeF: 0.04, shF: 1.25, elF: 2.45, shB: 1.12, elB: 2.5, head: -0.08 }),
  raiseHand: (t = 0) => ({ lean: 0, hipB: -0.04, kneeB: 0.04, hipF: 0.05, kneeF: 0.03, shF: 2.6 + Math.sin(t) * 0.03, elF: 0.15, shB: -0.1, elB: 0.15, head: 0 }),
  aim: () => ({ lean: 0.05, hipB: -0.25, kneeB: 0.1, hipF: 0.25, kneeF: 0.1, shF: 1.5, elF: 0.05, shB: 1.35, elB: 0.45, head: 0.05 }),
  lie: () => ({ lying: true }),
};
function blendPose(a, b, t) { const o = {}; for (const k in a) o[k] = typeof a[k] === "number" ? lerp(a[k], b[k] ?? a[k], t) : (t < 0.5 ? a[k] : b[k]); for (const k in b) if (!(k in o)) o[k] = b[k]; return o; }

function limb(ctx, x, y, a1, l1, a2, l2, w1, w2, color, f) {
  const x1 = x + Math.sin(a1) * l1 * f, y1 = y + Math.cos(a1) * l1;
  const x2 = x1 + Math.sin(a2) * l2 * f, y2 = y1 + Math.cos(a2) * l2;
  ctx.strokeStyle = color; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.lineWidth = w1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.lineWidth = w2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  return [x1, y1, x2, y2];
}

function drawHat(ctx, hx, hy, u, ch, f, d, tilt = 0) {
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt * f);
  const col = shade(ch.hat, d), band = shade(ch.hatBand, d);
  if (ch.hatType === "bowler") {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, -5 * u, 6.5 * u, 6 * u, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -4.5 * u, 9 * u, 1.6 * u, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = band; ctx.fillRect(-6.4 * u, -6.5 * u, 12.8 * u, 1.6 * u);
  } else {
    const bw = ch.hatType === "wide" ? 12.5 : 11;
    ctx.fillStyle = col;
    // crown with pinch
    ctx.beginPath();
    ctx.moveTo(-6 * u, -5 * u); ctx.lineTo(-5.2 * u, -12.5 * u); ctx.quadraticCurveTo(-2 * u, -14 * u, 0, -11.8 * u);
    ctx.quadraticCurveTo(2 * u, -14 * u, 5.2 * u, -12.5 * u); ctx.lineTo(6 * u, -5 * u); ctx.closePath(); ctx.fill();
    // brim (curled)
    ctx.beginPath(); ctx.moveTo(-bw * u, -6.5 * u);
    ctx.quadraticCurveTo(-bw * 0.6 * u, -3.2 * u, 0, -3.6 * u);
    ctx.quadraticCurveTo(bw * 0.6 * u, -3.2 * u, bw * u, -6.5 * u);
    ctx.quadraticCurveTo(bw * 0.7 * u, -4.6 * u, 0, -5.2 * u);
    ctx.quadraticCurveTo(-bw * 0.7 * u, -4.6 * u, -bw * u, -6.5 * u); ctx.fill();
    ctx.fillRect(-6 * u, -6 * u, 12 * u, 1.6 * u);
    ctx.fillStyle = band; ctx.fillRect(-5.9 * u, -7.2 * u, 11.8 * u, 1.4 * u);
  }
  ctx.restore();
}

// Draw a full figure. x,y = point between feet on the ground. h = standing height in px.
// opts: {f: facing 1|-1, pose, dark: 0..1 silhouette amount, rim: colour, prop}
function drawFigure(ctx, who, x, y, h, opts = {}) {
  const ch = CAST[who] || who, f = opts.f || 1, p = opts.pose || POSE.stand(0), d = opts.dark || 0;
  const u = (h * (ch.height || 1)) / 100, b = ch.build || 1;
  if (p.lying) return drawLying(ctx, ch, x, y, u, f, d, opts);
  ctx.save(); ctx.translate(x, y);
  const bob = (p.bob || 0) * 100 * u;
  const hipY = -50 * u * (p.seated ? 0.92 : 1) + (p.crouch || 0) * 50 * u + bob;
  const lean = p.lean + (ch.hunch || 0);
  const torsoLen = 31 * u, shX = Math.sin(lean) * torsoLen * f, shY = hipY - Math.cos(lean) * torsoLen;
  const pants = shade(ch.pants, d), boots = shade(ch.boots, d), jacket = shade(ch.jacket, d), jd = shade(ch.jacketDark, d + 0.15);
  const skin = shade(ch.skin, d), shirt = shade(ch.shirt, d);
  const legW = 7.2 * u * b, armW = 5.6 * u * b;

  // shadow on ground
  if (!opts.noShadow) { ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.beginPath(); ctx.ellipse(0, 0, 16 * u * b, 3 * u, 0, 0, TAU); ctx.fill(); }

  // rifle slung on back
  if (ch.rifle && opts.rifle !== "hand") {
    ctx.save(); ctx.strokeStyle = shade("#3a2a1e", d); ctx.lineWidth = 2.4 * u; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(shX - 10 * u * f, shY - 6 * u); ctx.lineTo(-6 * u * f, hipY + 14 * u); ctx.stroke();
    ctx.strokeStyle = shade("#222", d); ctx.lineWidth = 1.4 * u; ctx.beginPath(); ctx.moveTo(shX - 11 * u * f, shY - 8 * u); ctx.lineTo(shX - 14 * u * f, shY - 17 * u); ctx.stroke();
    ctx.restore();
  }
  // back arm
  const shBX = shX - 2 * u * f, shBY = shY + 2 * u;
  const ab = limb(ctx, shBX, shBY, p.shB, 17 * u, p.shB + p.elB, 16 * u, armW, armW * 0.85, jd, f);
  ctx.fillStyle = shade(ch.skin, d + 0.25); ctx.beginPath(); ctx.arc(ab[2], ab[3], 2.6 * u, 0, TAU); ctx.fill();
  // back leg
  const lb = limb(ctx, -1.5 * u * f, hipY, p.hipB, 24 * u, p.hipB - p.kneeB, 23 * u, legW, legW * 0.8, shade(ch.pants, d + 0.18), f);
  drawBoot(ctx, lb[2], lb[3], u, f, shade(ch.boots, d + 0.2));
  // long coat back panel
  if (ch.jacketLen > 0.4) {
    ctx.fillStyle = jd; ctx.beginPath();
    ctx.moveTo(shX - 9 * u * f * b, shY + 3 * u); ctx.lineTo(-10 * u * f * b, hipY);
    ctx.lineTo(-12 * u * f * b + Math.sin(p.hipB) * 10 * u * f, hipY + 40 * u * ch.jacketLen);
    ctx.lineTo(6 * u * f + Math.sin(p.hipF) * 12 * u * f, hipY + 38 * u * ch.jacketLen); ctx.lineTo(8 * u * f * b, hipY); ctx.closePath(); ctx.fill();
  }
  // torso
  ctx.fillStyle = jacket; ctx.beginPath();
  ctx.moveTo(shX - 9 * u * b * f, shY); ctx.quadraticCurveTo(shX, shY - 3 * u, shX + 9 * u * b * f, shY + 1 * u);
  ctx.lineTo(8 * u * b * f, hipY + 4 * u); ctx.lineTo(-8 * u * b * f, hipY + 4 * u); ctx.closePath(); ctx.fill();
  // shirt opening
  ctx.fillStyle = shirt; ctx.beginPath(); ctx.moveTo(shX + 2 * u * f, shY + 1 * u); ctx.lineTo(shX + 6.5 * u * f, shY + 1 * u); ctx.lineTo(lerp(shX, 0, 0.7) + 4.5 * u * f, lerp(shY, hipY, 0.7)); ctx.closePath(); ctx.fill();
  // belt + holster
  ctx.fillStyle = shade(ch.belt, d); ctx.fillRect(-8.5 * u * b, hipY - 1 * u, 17 * u * b, 3 * u);
  if (ch.revolver) { ctx.fillStyle = shade("#3e2614", d); ctx.beginPath(); ctx.roundRect(-3 * u * f - 2.5 * u, hipY + 1 * u, 5 * u, 10 * u, 1.5 * u); ctx.fill(); ctx.fillStyle = shade("#5b4a3a", d); ctx.fillRect(-3 * u * f - 2 * u, hipY - 1.8 * u, 4 * u, 3 * u); }
  // front leg
  const lf = limb(ctx, 1.5 * u * f, hipY, p.hipF, 24 * u, p.hipF - p.kneeF, 23 * u, legW, legW * 0.8, pants, f);
  drawBoot(ctx, lf[2], lf[3], u, f, boots);
  // coat front flap
  if (ch.jacketLen > 0.4) {
    ctx.fillStyle = jacket; ctx.beginPath(); ctx.moveTo(8 * u * f * b, hipY - 2 * u); ctx.lineTo(1 * u * f, hipY - 2 * u);
    ctx.lineTo(Math.sin(p.hipF) * 14 * u * f - 2 * u * f, hipY + 36 * u * ch.jacketLen + Math.cos(p.hipF) * 2 * u);
    ctx.lineTo(Math.sin(p.hipF) * 14 * u * f + 10 * u * f, hipY + 34 * u * ch.jacketLen); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = jacket; ctx.fillRect(-8 * u * b, hipY - 1 * u + 3 * u, 16 * u * b, 3 * u * ch.jacketLen * 4);
  }
  // neck + head
  const hx = shX + Math.sin(lean + p.head) * 4 * u * f, hy = shY - 8 * u;
  ctx.strokeStyle = skin; ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.moveTo(shX, shY); ctx.lineTo(hx, hy + 3 * u); ctx.stroke();
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(p.head * f * 0.6);
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(0.8 * u * f, 0, 5.2 * u, 6.4 * u, 0, 0, TAU); ctx.fill();
  // nose
  ctx.beginPath(); ctx.moveTo(5 * u * f, -1.5 * u); ctx.lineTo(7.2 * u * f, 1.6 * u); ctx.lineTo(5 * u * f, 2.2 * u); ctx.fill();
  // hair at back
  ctx.fillStyle = shade(ch.hair, d); ctx.beginPath(); ctx.ellipse(-2.6 * u * f, -1 * u, 3.2 * u, 4.6 * u, 0, 0, TAU); ctx.fill();
  // beard
  const bt = ch.beardType;
  if (bt === "short" || bt === "long") {
    ctx.fillStyle = shade(ch.beard, d); ctx.beginPath();
    ctx.moveTo(-2.5 * u * f, 0); ctx.quadraticCurveTo(-1 * u * f, bt === "long" ? 9 * u : 6.4 * u, 3.5 * u * f, bt === "long" ? 8.5 * u : 5.8 * u);
    ctx.quadraticCurveTo(6.2 * u * f, 4.6 * u, 6 * u * f, 2.6 * u); ctx.lineTo(3 * u * f, 2.6 * u); ctx.lineTo(1.5 * u * f, 0); ctx.closePath(); ctx.fill();
  } else if (bt === "mustache") { ctx.fillStyle = shade(ch.beard, d); ctx.fillRect(3.5 * u * f - (f < 0 ? 3 * u : 0), 2.4 * u, 3 * u, 1.2 * u); }
  // eye
  if (d < 0.7) { ctx.fillStyle = "rgba(20,12,8,0.9)"; ctx.beginPath(); ctx.arc(3.6 * u * f, -1.2 * u, 0.7 * u, 0, TAU); ctx.fill(); }
  // ear
  ctx.fillStyle = shade(ch.skin, d + 0.12); ctx.beginPath(); ctx.ellipse(-0.6 * u * f, 0, 1.2 * u, 1.8 * u, 0, 0, TAU); ctx.fill();
  if (!opts.noHat) drawHat(ctx, 0.5 * u * f, -1.5 * u, u, ch, f, d, 0);
  ctx.restore();
  // front arm
  const af = limb(ctx, shX + 2 * u * f, shY + 1.5 * u, p.shF, 17 * u, p.shF + p.elF, 16 * u, armW, armW * 0.85, jacket, f);
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(af[2], af[3], 2.7 * u, 0, TAU); ctx.fill();
  // props in front hand
  if (opts.prop) opts.prop(ctx, af[2], af[3], u, f, d);
  if (ch.rifle && opts.rifle === "hand") {
    ctx.save(); ctx.translate(af[2], af[3]); ctx.rotate((p.shF + p.elF - Math.PI / 2) * f * -1 + (f < 0 ? Math.PI : 0));
    ctx.fillStyle = shade("#3a2a1e", d); ctx.fillRect(-14 * u, -1.6 * u, 16 * u, 3.4 * u);
    ctx.fillStyle = shade("#1e1e1e", d); ctx.fillRect(2 * u, -1.1 * u, 30 * u, 1.6 * u);
    ctx.restore();
  }
  if (opts.rim) {
    // thin rim light along the lit edge of head & shoulders
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = opts.rim; ctx.lineWidth = 1.2 * u;
    const rs = opts.rimSide || f;
    ctx.beginPath(); ctx.arc(hx + 0.8 * u * f, hy, 6 * u, rs > 0 ? -1.2 : Math.PI - 0.4, rs > 0 ? 0.4 : Math.PI + 1.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(shX + 9 * u * b * rs, shY + 1 * u); ctx.lineTo(8 * u * b * rs, hipY + 4 * u); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function drawBoot(ctx, x, y, u, f, c) {
  ctx.fillStyle = c; ctx.beginPath();
  ctx.moveTo(x - 3 * u * f, y - 4 * u); ctx.lineTo(x + 2.5 * u * f, y - 4 * u); ctx.lineTo(x + 6.5 * u * f, y + 1.2 * u); ctx.lineTo(x - 3.4 * u * f, y + 1.6 * u); ctx.closePath(); ctx.fill();
}
function drawLying(ctx, ch, x, y, u, f, d, opts) {
  // asleep under a blanket, head toward -f
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = shade("#5d3b2c", d); ctx.beginPath(); ctx.ellipse(0, -5 * u, 40 * u, 8 * u, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = shade("#7b5240", d); for (let i = -3; i < 4; i++) ctx.fillRect(i * 10 * u, -9 * u, 2 * u, 7 * u);
  ctx.fillStyle = shade(ch.skin, d); ctx.beginPath(); ctx.ellipse(-44 * u * f, -6 * u, 5 * u, 5.5 * u, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = shade(ch.hair, d); ctx.beginPath(); ctx.ellipse(-47 * u * f, -7 * u, 4 * u, 4.5 * u, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------------- HORSE ----------------
const HORSES = { james: { coat: "#5b3720", mane: "#1e130c", blaze: true }, daniel: { coat: "#2a211d", mane: "#0f0b09", blaze: false } };
// gait: 0 = stand, 1 = walk, 2 = trot/canter. phase drives legs. returns saddle point.
function drawHorse(ctx, which, x, y, s, phase, gait = 1, f = 1, d = 0) {
  const hc = HORSES[which] || which, u = s / 100;
  const coat = shade(hc.coat, d), dark = shade(hc.coat, d + 0.25), mane = shade(hc.mane, d);
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(0, 0, 60 * u, 5 * u, 0, 0, TAU); ctx.fill();
  const bob = gait ? Math.sin(phase * TAU * 2) * (gait > 1 ? 3 : 1.4) * u : 0;
  const bodyY = -66 * u + bob;
  const amp = gait === 0 ? 0 : gait === 1 ? 0.35 : 0.6;
  const legs = [[30, 0.0, true], [-28, 0.5, true], [34, 0.5, false], [-24, 0.0, false]]; // x, phase offset, back?
  const drawLeg = (lx, off, back) => {
    const ph = (phase + off + (gait > 1 ? (lx > 0 ? 0.1 : 0) : 0)) * TAU;
    const a1 = Math.sin(ph) * amp, k = Math.max(0, Math.cos(ph)) * amp * 1.6;
    const front = lx > 0;
    limb(ctx, lx * u * f, bodyY + 10 * u, a1, 26 * u, a1 + (front ? -k : k), 30 * u, 10 * u, 5.5 * u, back ? dark : coat, f);
    const fx = lx * u * f + Math.sin(a1) * 26 * u * f + Math.sin(a1 + (front ? -k : k)) * 30 * u * f;
    const fy = bodyY + 10 * u + Math.cos(a1) * 26 * u + Math.cos(a1 + (front ? -k : k)) * 30 * u;
    ctx.fillStyle = shade("#1a1410", d); ctx.fillRect(fx - 3.2 * u, fy - 2 * u, 6.4 * u, 4 * u);
  };
  legs.filter(l => l[2]).forEach(l => drawLeg(...l));
  // tail
  ctx.strokeStyle = mane; ctx.lineWidth = 7 * u; ctx.lineCap = "round"; ctx.beginPath();
  const tsw = Math.sin(phase * TAU + 1) * 6 * u;
  ctx.moveTo(-44 * u * f, bodyY - 6 * u); ctx.quadraticCurveTo(-60 * u * f, bodyY + 4 * u, -56 * u * f + tsw * f, bodyY + 40 * u); ctx.stroke();
  // body
  ctx.fillStyle = coat; ctx.beginPath(); ctx.ellipse(0, bodyY, 44 * u, 21 * u, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-30 * u * f, bodyY - 3 * u, 20 * u, 22 * u, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(31 * u * f, bodyY - 1 * u, 18 * u, 21 * u, 0, 0, TAU); ctx.fill();
  const bsh = ctx.createLinearGradient(0, bodyY - 22 * u, 0, bodyY + 22 * u); bsh.addColorStop(0, 'rgba(255,230,190,0.10)'); bsh.addColorStop(1, 'rgba(0,0,0,0.30)'); ctx.fillStyle = bsh; ctx.beginPath(); ctx.ellipse(0, bodyY, 44 * u, 21 * u, 0, 0, TAU); ctx.fill(); ctx.fillStyle = coat;
  // neck
  const nod = gait ? Math.sin(phase * TAU * 2 + 0.6) * 2.5 * u : Math.sin(phase * 2) * 1.5 * u;
  const px = 54 * u * f, py = bodyY - 50 * u + nod;
  ctx.beginPath(); ctx.moveTo(22 * u * f, bodyY - 16 * u); ctx.quadraticCurveTo(36 * u * f, bodyY - 44 * u, px - 6 * u * f, py - 4 * u);
  ctx.lineTo(px + 8 * u * f, py + 4 * u); ctx.quadraticCurveTo(52 * u * f, bodyY - 14 * u, 44 * u * f, bodyY + 8 * u); ctx.closePath(); ctx.fill();
  // head: poll -> muzzle, pointing forward-down
  const mx = px + 22 * u * f, my = py + 24 * u;
  ctx.beginPath(); ctx.moveTo(px - 6 * u * f, py - 5 * u); ctx.lineTo(px + 7 * u * f, py - 6 * u);
  ctx.quadraticCurveTo(mx + 4 * u * f, my - 10 * u, mx + 5 * u * f, my - 1 * u); ctx.quadraticCurveTo(mx + 4 * u * f, my + 5 * u, mx - 3 * u * f, my + 4 * u);
  ctx.quadraticCurveTo(px + 4 * u * f, py + 18 * u, px - 6 * u * f, py + 8 * u); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(px - 4 * u * f, py - 4 * u); ctx.lineTo(px - 5 * u * f, py - 12 * u); ctx.lineTo(px + 1 * u * f, py - 5 * u); ctx.fill();
  if (hc.blaze && d < 0.6) { ctx.fillStyle = shade("#e8e0d0", d); ctx.beginPath(); ctx.ellipse(px + 9 * u * f, py + 6 * u, 1.8 * u, 4.5 * u, -0.8 * f, 0, TAU); ctx.fill(); }
  ctx.fillStyle = "#050404"; ctx.beginPath(); ctx.arc(px + 4 * u * f, py + 2 * u, 1.4 * u, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 2 * u * f, my + 0.5 * u, 0.9 * u, 0, TAU); ctx.fill();
  // bridle
  ctx.strokeStyle = shade("#2a1a10", d); ctx.lineWidth = 1.2 * u; ctx.beginPath(); ctx.moveTo(px - 2 * u * f, py - 4 * u); ctx.lineTo(mx - 2 * u * f, my - 2 * u); ctx.lineTo(8 * u * f, bodyY - 26 * u); ctx.stroke();
  // mane
  ctx.strokeStyle = mane; ctx.lineWidth = 5 * u; ctx.beginPath(); ctx.moveTo(22 * u * f, bodyY - 18 * u); ctx.quadraticCurveTo(34 * u * f, bodyY - 44 * u, px - 4 * u * f, py - 4 * u); ctx.stroke();
  // saddle & blanket
  ctx.fillStyle = shade("#7a2e22", d); ctx.fillRect(-14 * u, bodyY - 18 * u, 26 * u, 15 * u);
  ctx.fillStyle = shade("#4a2c18", d); ctx.beginPath(); ctx.ellipse(-2 * u * f, bodyY - 19 * u, 15 * u, 5 * u, 0, 0, TAU); ctx.fill();
  ctx.fillRect(8 * u * f - 2 * u, bodyY - 28 * u, 4 * u, 9 * u);
  // bedroll
  ctx.fillStyle = shade("#8a7458", d); ctx.beginPath(); ctx.ellipse(-20 * u * f, bodyY - 21 * u, 7 * u, 5 * u, 0, 0, TAU); ctx.fill();
  legs.filter(l => !l[2]).forEach(l => drawLeg(...l));
  ctx.restore();
  return { x: x - 2 * u * f, y: y + bodyY - 18 * u, u };
}
// horse + rider
function drawRider(ctx, who, horse, x, y, s, phase, gait, f, d, extra = {}) {
  if (extra.behind) extra.behind(ctx);
  const sp = drawHorse(ctx, horse, x, y, s, phase, gait, f, d);
  const bob = gait ? Math.sin(phase * TAU * 2 + 0.4) * (gait > 1 ? 0.04 : 0.02) : 0;
  drawFigure(ctx, who, sp.x, sp.y + 44 * sp.u * (CAST[who].height || 1), s * 0.98, { f, pose: extra.pose || POSE.ride(bob), dark: d, noShadow: true, rim: extra.rim, rifle: extra.rifle });
}

// ---------------- CLOSE-UP FACE ----------------
// cx, cy = centre of face, s = face height. st: {t, talk, turn(-1..1), look{x,y}, blink, expr, light{side, color, amt}, dark}
function drawFace(ctx, who, cx, cy, s, st = {}) {
  const ch = CAST[who], t = st.t || 0, turn = st.turn ?? 0.25, d = st.dark || 0;
  const sx = s / 100; // face units: 100 = chin to brow-ish
  const fo = turn * 9; // feature offset
  const skin = shade(ch.skin, d), skinD = shade(mixHex(ch.skin, "#3a2016", 0.45), d), skinL = shade(mixHex(ch.skin, "#ffe0c0", 0.25), d);
  const breathe = Math.sin(t * 1.6) * 0.6;
  ctx.save(); ctx.translate(cx + Math.sin(t * 0.5) * 2, cy + breathe); ctx.scale(sx, sx);
  ctx.rotate((st.tilt || 0) + Math.sin(t * 0.37) * 0.008);
  const lightSide = st.light?.side ?? -1;

  // --- shoulders & clothing
  const coat = shade(ch.jacket, d), coatD = shade(ch.jacketDark, d + 0.1);
  ctx.fillStyle = coatD;
  const shoulders = new Path2D(); shoulders.moveTo(-175, 270); shoulders.quadraticCurveTo(-150, 78, -40 + fo, 64); shoulders.lineTo(40 + fo, 64); shoulders.quadraticCurveTo(150, 78, 180, 270); shoulders.closePath(); ctx.fill(shoulders);
  // neck
  ctx.fillStyle = skinD; ctx.beginPath(); ctx.moveTo(-20 + fo * 0.5, 20); ctx.lineTo(-23 + fo * 0.5, 90); ctx.lineTo(23 + fo * 0.5, 90); ctx.lineTo(20 + fo * 0.5, 20); ctx.fill();
  ctx.save(); ctx.translate(0, -30);
  // shirt collar
  ctx.fillStyle = shade(ch.shirt, d); ctx.beginPath(); ctx.moveTo(-30 + fo * 0.5, 92); ctx.lineTo(fo * 0.5, 150); ctx.lineTo(30 + fo * 0.5, 92); ctx.lineTo(18 + fo * 0.5, 120); ctx.lineTo(fo * 0.5, 104); ctx.lineTo(-18 + fo * 0.5, 120); ctx.closePath(); ctx.fill();
  // lapels
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.moveTo(-42 + fo * 0.5, 96); ctx.lineTo(-8 + fo * 0.5, 190); ctx.lineTo(-60, 250); ctx.lineTo(-110, 150); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(42 + fo * 0.5, 96); ctx.lineTo(8 + fo * 0.5, 190); ctx.lineTo(60, 250); ctx.lineTo(115, 150); ctx.closePath(); ctx.fill();
  if (who === "daniel") { // high coat collar
    ctx.fillStyle = coatD; ctx.beginPath(); ctx.moveTo(-46 + fo * .5, 70); ctx.lineTo(-36 + fo * .5, 120); ctx.lineTo(-70, 130); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(46 + fo * .5, 70); ctx.lineTo(36 + fo * .5, 120); ctx.lineTo(74, 130); ctx.closePath(); ctx.fill();
  }
  if (who === "james") { // leather sheen
    ctx.strokeStyle = shade("#9a6a42", d); ctx.globalAlpha = 0.35; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-100, 160); ctx.quadraticCurveTo(-80, 140, -60, 150); ctx.stroke(); ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.save(); ctx.translate(0, -4); ctx.scale(1.07, 0.9);

  // --- head shape
  const wTop = who === "daniel" ? 50 : 46, jaw = who === "daniel" ? 40 : 35;
  const head = new Path2D();
  head.moveTo(-wTop + fo * 0.3, -62);
  head.bezierCurveTo(-wTop - 4, -10, -jaw - 6 + fo * 0.2, 30, -18 + fo * 0.7, 56);
  head.quadraticCurveTo(fo * 1.1, 70, 18 + fo * 0.9, 56);
  head.bezierCurveTo(jaw + 6 + fo * 0.4, 30, wTop + 4, -10, wTop + fo * 0.3, -62);
  head.quadraticCurveTo(0, -78, -wTop + fo * 0.3, -62);
  const hg = ctx.createLinearGradient(-60 * lightSide, 0, 60 * lightSide, 0);
  hg.addColorStop(0, skinL); hg.addColorStop(0.55, skin); hg.addColorStop(1, skinD);
  ctx.fillStyle = hg; ctx.fill(head);
  // ears
  const earX = turn > 0 ? -wTop - 3 : wTop + 3;
  ctx.fillStyle = skinD; ctx.beginPath(); ctx.ellipse(earX, -8, 7, 14, 0, 0, TAU); ctx.fill();
  // sideburns/hair
  ctx.fillStyle = shade(ch.hair, d);
  ctx.beginPath(); ctx.moveTo(-wTop - 1 + fo * .3, -62); ctx.quadraticCurveTo(-wTop - 2, -30, -wTop + 4, -12); ctx.lineTo(-wTop + 8, -14); ctx.quadraticCurveTo(-wTop + 6, -40, -wTop + 9, -60); ctx.fill();
  ctx.beginPath(); ctx.moveTo(wTop + 1 + fo * .3, -62); ctx.quadraticCurveTo(wTop + 2, -30, wTop - 4, -12); ctx.lineTo(wTop - 8, -14); ctx.quadraticCurveTo(wTop - 6, -40, wTop - 9, -60); ctx.fill();

  ctx.save(); ctx.clip(head);
  // cheek shading / bone structure
  ctx.fillStyle = rgba("#2a1208", 0.08); ctx.beginPath(); ctx.ellipse(-30 + fo, 18, 10, 22, 0.2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(30 + fo, 18, 10, 22, -0.2, 0, TAU); ctx.fill();
  // stubble / beard
  const rnd = mulberry32(who.length * 99);
  if (ch.beardType === "short" || ch.beardType === "long") {
    const bc = shade(ch.beard, d);
    ctx.fillStyle = bc; ctx.beginPath();
    ctx.moveTo(-wTop, -4); ctx.quadraticCurveTo(-jaw + 2 + fo * .3, 40, -14 + fo * .7, ch.beardType === "long" ? 90 : 66);
    ctx.quadraticCurveTo(fo, ch.beardType === "long" ? 100 : 76, 14 + fo * .9, ch.beardType === "long" ? 90 : 66);
    ctx.quadraticCurveTo(jaw - 2 + fo * .3, 40, wTop, -4);
    ctx.lineTo(wTop - 8, 4); ctx.quadraticCurveTo(20 + fo, 12, 14 + fo, 28); ctx.lineTo(-14 + fo, 28); ctx.quadraticCurveTo(-20 + fo, 12, -wTop + 8, 4); ctx.closePath(); ctx.fill();
    // mouth window in beard
    ctx.fillStyle = skinD; ctx.beginPath(); ctx.ellipse(fo, 38, 12, 6, 0, 0, TAU); ctx.fill();
    // texture
    ctx.strokeStyle = shade(mixHex(ch.beard, "#000", 0.4), d); ctx.lineWidth = 1.1;
    for (let i = 0; i < 160; i++) { const a = rnd() * Math.PI, r = 30 + rnd() * 28; const x = Math.cos(a) * r * 0.85 + fo, y = Math.sin(a) * r * 0.75 + 20; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - .5) * 3, y + 3 + rnd() * 3); ctx.stroke(); }
  } else if (ch.beardType === "stubble") {
    ctx.fillStyle = rgba("#1a1410", 0.28 * (1 - d)); ctx.beginPath();
    ctx.moveTo(-wTop, 0); ctx.quadraticCurveTo(-jaw + fo * .3, 44, fo, 70); ctx.quadraticCurveTo(jaw + fo * .3, 44, wTop, 0); ctx.lineTo(wTop - 8, 6); ctx.quadraticCurveTo(fo, 20, -wTop + 8, 6); ctx.fill();
    ctx.fillStyle = rgba("#140e0a", 0.16);
    for (let i = 0; i < 400; i++) { const x = (rnd() - .5) * 86 + fo, y = 14 + rnd() * 52; ctx.fillRect(x, y, 0.8, 0.8); }
  }
  ctx.restore();

  // --- eyes
  const blink = st.blink ?? (((t * 0.31 + (who === "daniel" ? 0.5 : 0)) % 1) > 0.975 ? 1 : 0);
  const exprs = { neutral: [0, 0], shock: [-7, 0.35], determined: [3, -0.15], worry: [-3, 0.25], sad: [-2, 0.3], suspicious: [4, -0.25] };
  const [browY, browA] = exprs[st.expr || "neutral"];
  const eyeOpen = (st.expr === "shock" ? 1.25 : st.expr === "suspicious" ? 0.7 : 1) * (1 - blink * 0.95);
  const lx = (st.look?.x || 0) * 3.5, ly = (st.look?.y || 0) * 2.5;
  for (const side of [-1, 1]) {
    const ex = side * 20 + fo * (side === Math.sign(turn) ? 0.75 : 1.1), ey = -14;
    const ew = 11 * (side === Math.sign(turn) ? 0.92 : 1);
    // socket shadow
    ctx.fillStyle = rgba("#3a1e12", 0.35); ctx.beginPath(); ctx.ellipse(ex, ey - 2, ew + 6, 10, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, ew, 5.2 * eyeOpen, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = shade("#e6dccb", d + 0.1); ctx.fillRect(ex - 15, ey - 10, 30, 20);
    ctx.fillStyle = shade(who === "daniel" ? "#5f6a6e" : "#5a3a22", d); ctx.beginPath(); ctx.arc(ex + lx, ey + ly, 5.4, 0, TAU); ctx.fill();
    ctx.fillStyle = "#0c0806"; ctx.beginPath(); ctx.arc(ex + lx, ey + ly, 2.6, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(255,240,210,0.9)"; ctx.beginPath(); ctx.arc(ex + lx - 1.8 * lightSide, ey + ly - 1.8, 1.3, 0, TAU); ctx.fill();
    // upper lid shadow
    ctx.fillStyle = rgba("#2a160c", 0.45); ctx.fillRect(ex - 15, ey - 10, 30, 6);
    ctx.restore();
    ctx.strokeStyle = shade("#2a170e", d); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(ex, ey, ew, 5.2 * eyeOpen + 0.5, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    // crow's feet
    ctx.strokeStyle = rgba("#3a2010", 0.18); ctx.lineWidth = 1; for (let k = 0; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(ex + side * (ew + 2), ey + k * 3); ctx.lineTo(ex + side * (ew + 8), ey + k * 5); ctx.stroke(); }
    // brows
    ctx.strokeStyle = shade(ch.hair, d); ctx.lineWidth = who === "daniel" ? 6 : 5; ctx.lineCap = "round";
    const by = ey - 13 + browY;
    ctx.beginPath(); ctx.moveTo(ex - side * 12, by + browA * side * -8 + 2); ctx.quadraticCurveTo(ex, by - 4, ex + side * 13, by + 3 - browA * side * -4); ctx.stroke();
  }
  // Daniel's scar — above his LEFT eyebrow (viewer's right)
  if (ch.scar) {
    const ex = 20 + fo * (Math.sign(turn) === 1 ? 0.75 : 1.1);
    ctx.strokeStyle = shade("#e2b598", d); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(ex - 6, -40 + browY); ctx.lineTo(ex + 7, -30 + browY); ctx.stroke();
    ctx.strokeStyle = rgba("#6a2a1a", 0.5); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ex - 5, -38.5 + browY); ctx.lineTo(ex + 7, -28.5 + browY); ctx.stroke();
  }
  // --- nose
  ctx.fillStyle = rgba("#3a1a0c", 0.32); ctx.beginPath();
  ctx.moveTo(fo * 1.2 + 4 * Math.sign(turn || 1), -10); ctx.quadraticCurveTo(fo * 1.4 + 10 * Math.sign(turn || 1), 10, fo * 1.3 + 8, 20); ctx.lineTo(fo * 1.3 - 8, 20); ctx.quadraticCurveTo(fo * 1.1 - 2, 6, fo * 1.2 - 3, -10); ctx.fill();
  ctx.fillStyle = skinL; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.ellipse(fo * 1.3 - 2 * lightSide, 8, 3, 9, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = rgba("#2a1008", 0.6); ctx.beginPath(); ctx.ellipse(fo * 1.3 - 6, 20, 3.4, 2, 0.3, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(fo * 1.3 + 6, 20, 3.4, 2, -0.3, 0, TAU); ctx.fill();
  // nasolabial
  ctx.strokeStyle = rgba("#3a1a0c", 0.3); ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(fo - 12, 20); ctx.quadraticCurveTo(fo - 18, 32, fo - 16, 42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fo + 12, 20); ctx.quadraticCurveTo(fo + 18, 32, fo + 16, 42); ctx.stroke();
  // --- mouth
  const talk = st.talk ? clamp(st.talk) * (0.35 + 0.65 * Math.abs(Math.sin(t * 13) * Math.sin(t * 7.3 + 1))) : 0;
  if (ch.beardType === "short" || ch.beardType === "long") { // mustache
    ctx.fillStyle = shade(ch.beard, d); ctx.beginPath(); ctx.moveTo(fo - 18, 36); ctx.quadraticCurveTo(fo, 22, fo + 18, 36); ctx.quadraticCurveTo(fo, 30, fo - 18, 36); ctx.fill();
  }
  ctx.fillStyle = "#2a0e08"; ctx.beginPath(); ctx.ellipse(fo, 39 + talk * 3, 10 - talk * 2, 1.3 + talk * 6, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = shade("#6a3424", d); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fo - 11, 38 + (st.expr === "sad" || st.expr === "worry" ? 1.5 : 0)); ctx.quadraticCurveTo(fo, 37 + talk * 1.5, fo + 11, 38 + (st.expr === "sad" || st.expr === "worry" ? 1.5 : 0)); ctx.stroke();
  ctx.fillStyle = rgba("#a05040", 0.25); ctx.beginPath(); ctx.ellipse(fo, 44 + talk * 5, 8, 2.4, 0, 0, TAU); ctx.fill();

  // --- hat with shadow over brow
  ctx.save(); ctx.clip(head);
  const hs = ctx.createLinearGradient(0, -70, 0, -18); hs.addColorStop(0, "rgba(10,5,2,0.75)"); hs.addColorStop(1, "rgba(10,5,2,0)");
  ctx.fillStyle = hs; ctx.fillRect(-80, -80, 160, 65); ctx.restore();
  drawCloseHat(ctx, ch, fo, d);

  // --- lighting: shadow side + warm key, applied to head (scaled space) then shoulders
  const lightPass = (clipPath) => {
    ctx.save(); ctx.clip(clipPath); ctx.globalCompositeOperation = "multiply";
    const lg = ctx.createLinearGradient(-90 * lightSide, 0, 90 * lightSide, 0);
    lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(0.55, "rgba(120,90,80,0.15)"); lg.addColorStop(1, "rgba(30,20,30,0.75)");
    ctx.fillStyle = lg; ctx.fillRect(-200, -200, 400, 480); ctx.restore();
    if (st.light?.color) {
      ctx.save(); ctx.clip(clipPath); ctx.globalCompositeOperation = "soft-light"; ctx.globalAlpha = st.light.amt ?? 0.6;
      const wg = ctx.createRadialGradient(-80 * lightSide, 0, 10, -80 * lightSide, 0, 220);
      wg.addColorStop(0, st.light.color); wg.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = wg; ctx.fillRect(-200, -200, 400, 480); ctx.restore();
    }
  };
  lightPass(head);
  ctx.restore();
  lightPass(shoulders);
  ctx.restore();
}
function drawCloseHat(ctx, ch, fo, d) {
  const col = shade(ch.hat, d), band = shade(ch.hatBand, d), hi = shade(mixHex(ch.hat, "#a08870", 0.25), d);
  if (ch.hatType === "bowler") {
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(fo * .3, -78, 62, 50, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(fo * .3, -74, 82, 14, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = band; ctx.fillRect(-60 + fo * .3, -92, 120, 14); return;
  }
  const bw = ch.hatType === "wide" ? 128 : 116;
  // crown
  const g = ctx.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, hi); g.addColorStop(0.5, col); g.addColorStop(1, shade(ch.hat, d + 0.3));
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(-58 + fo * .3, -72); ctx.lineTo(-48 + fo * .3, -136); ctx.quadraticCurveTo(-22 + fo * .3, -152, fo * .3, -132);
  ctx.quadraticCurveTo(22 + fo * .3, -152, 48 + fo * .3, -136); ctx.lineTo(58 + fo * .3, -72); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba("#000000", 0.35); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fo * .3, -132); ctx.lineTo(fo * .3 + 2, -112); ctx.stroke();
  ctx.fillStyle = band; ctx.fillRect(-57 + fo * .3, -96, 114, 16);
  // brim — curled at sides, dips at front
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(-bw + fo * .2, -98);
  ctx.quadraticCurveTo(-bw * 0.7 + fo * .2, -64, fo * .3, -60);
  ctx.quadraticCurveTo(bw * 0.7 + fo * .2, -64, bw + fo * .2, -98);
  ctx.quadraticCurveTo(bw * 0.8 + fo * .2, -80, fo * .3, -80);
  ctx.quadraticCurveTo(-bw * 0.8 + fo * .2, -80, -bw + fo * .2, -98); ctx.fill();
  ctx.strokeStyle = hi; ctx.lineWidth = 2; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(-bw + fo * .2, -98); ctx.quadraticCurveTo(-bw * 0.7 + fo * .2, -64, fo * .3, -60); ctx.quadraticCurveTo(bw * 0.7 + fo * .2, -64, bw + fo * .2, -98); ctx.stroke(); ctx.globalAlpha = 1;
}

// open hand (seen from above), palm up, at x,y scale s, holding an object fn
function drawPalm(ctx, x, y, s, skin, shakeT = 0, hold) {
  ctx.save(); ctx.translate(x + Math.sin(shakeT * 40) * shakeT * 0, y); ctx.scale(s / 100, s / 100);
  const sk = skin || CAST.james.skin, skD = mixHex(sk, "#3a2016", 0.35);
  ctx.fillStyle = shade(CAST.james.jacket, 0.2); ctx.fillRect(-70, 60, 140, 160);
  ctx.fillStyle = sk; ctx.beginPath(); ctx.moveTo(-55, 70); ctx.quadraticCurveTo(-70, 0, -50, -30); ctx.lineTo(50, -30); ctx.quadraticCurveTo(66, 10, 55, 70); ctx.closePath(); ctx.fill();
  const fingers = [[-38, -30, 52, -0.12], [-13, -32, 62, -0.03], [12, -32, 60, 0.04], [36, -28, 48, 0.14]];
  for (const [fx, fy, l, a] of fingers) { ctx.save(); ctx.translate(fx, fy); ctx.rotate(a); ctx.fillStyle = sk; ctx.beginPath(); ctx.roundRect(-11, -l, 22, l + 8, 11); ctx.fill(); ctx.strokeStyle = rgba("#3a1a0c", 0.3); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-8, -l * 0.45); ctx.lineTo(8, -l * 0.45); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(-58, 30); ctx.rotate(-0.9); ctx.fillStyle = sk; ctx.beginPath(); ctx.roundRect(-12, -50, 24, 60, 12); ctx.fill(); ctx.restore();
  ctx.strokeStyle = rgba("#3a1a0c", 0.18); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-48, -6); ctx.quadraticCurveTo(-10, 8, 46, -14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-44, 50); ctx.quadraticCurveTo(-20, 10, 10, -20); ctx.stroke();
  // dirt
  ctx.fillStyle = rgba("#3a2a1a", 0.25); for (let i = 0; i < 30; i++) ctx.fillRect(hash1(i) * 100 - 50, hash1(i + 50) * 90 - 25, 3, 2);
  if (hold) hold(ctx);
  ctx.restore();
}
function drawNugget(ctx, x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 40, s / 40);
  const g = ctx.createRadialGradient(-6, -8, 2, 0, 0, 26); g.addColorStop(0, "#fff4b0"); g.addColorStop(0.35, "#e8b83a"); g.addColorStop(0.8, "#8a5a12"); g.addColorStop(1, "#4a2e08");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-18, -4); ctx.lineTo(-10, -16); ctx.lineTo(4, -15); ctx.lineTo(16, -8); ctx.lineTo(19, 5); ctx.lineTo(8, 15); ctx.lineTo(-8, 14); ctx.lineTo(-17, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(90,50,10,0.5)"; ctx.beginPath(); ctx.arc(4, 4, 4, 0, TAU); ctx.arc(-8, 2, 2.5, 0, TAU); ctx.fill();
  const tw = Math.max(0, Math.sin(t * 2.2)) ** 8;
  if (tw > 0.01) { ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = `rgba(255,250,210,${tw})`; ctx.beginPath(); ctx.moveTo(-6, -30); ctx.lineTo(-4, -10); ctx.lineTo(16, -8); ctx.lineTo(-4, -6); ctx.lineTo(-6, 14); ctx.lineTo(-8, -6); ctx.lineTo(-28, -8); ctx.lineTo(-8, -10); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
