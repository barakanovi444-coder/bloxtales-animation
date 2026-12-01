/* ==========================================================================
   TRADER — reusable 2D character (canvas, vector, resolution independent)
   --------------------------------------------------------------------------
   Original character for the channel. Do not change the PALETTE or the
   proportions below between videos: every scene draws the character through
   this file so he always looks identical.

   Usage:
     <script src="characters/trader/trader.js"></script>
     Trader.draw(ctx, { x, y, s, view:"front"|"back", pose:"sit"|"stand",
                        turn, tilt, expr:"focused", look:{x,y}, blink, talk,
                        breathe, light:{...}, eyeReflect:fn });
     Trader.drawHand(ctx, { x, y, s, rot, side:"R"|"L", fingers:[..], light });

   Coordinate system (scale s = 1):
     origin = base of the neck (between the shoulders)
     head centre ~ (0,-130), head ~150 wide / 180 tall
     torso hem at y = 330, standing feet at y ~ 640
   ========================================================================== */
(function (global) {
  "use strict";

  // ---------------------------------------------------------------- palette
  const P = {
    outline:      "#16121a",
    skin:         "#b67a52",
    skinShade:    "#93593a",
    skinLight:    "#d49d73",
    lip:          "#8c4b39",
    hair:         "#3b2519",   // short dark brown
    hairShade:    "#24160f",
    hairLight:    "#6b4630",
    hoodie:       "#3a3d45",   // dark charcoal
    hoodieShade:  "#2a2c33",
    hoodieLight:  "#535866",
    hoodieInner:  "#1d1f25",
    string:       "#d7dae0",
    pants:        "#3d4b5f",   // simple casual pants
    pantsShade:   "#2c3749",
    shoe:         "#e9e6df",
    sole:         "#b8b2a7",
    phones:       "#1c1e23",   // headphones always worn around the neck
    phonesAccent: "#f0a830",   // signature amber ring
    eyeWhite:     "#f6f1ea",
    iris:         "#5a341f",
    pupil:        "#100a07",
    mouth:        "#4b1c1e",
    teeth:        "#f3efe6",
    tongue:       "#b8585a"
  };
  const LW = 6; // base outline width (scales with the character)

  // -------------------------------------------------------------- expressions
  // brow: raise (-1 low .. 1 high)   ang: inner-end raise (+ worried, - angry)
  // lid: upper lid closure (tired default ~0.3)   low: lower lid squint
  // curve: mouth smile(+)/frown(-)   open: mouth open 0..1   w: mouth width
  // skew: smirk  pupil: pupil size   bags: under-eye bags strength
  const EXPR = {
    neutral:  { brow: 0,    ang: 0,    lid: 0.30, low: 0.05, curve: 0,     open: 0,    w: 1.0,  skew: 0,   pupil: 1,    bags: 0.8 },
    focused:  { brow: -0.35,ang: -0.35,lid: 0.36, low: 0.25, curve: -0.08, open: 0,    w: 0.8,  skew: 0,   pupil: 1,    bags: 0.8 },
    tired:    { brow: -0.1, ang: 0.15, lid: 0.50, low: 0.10, curve: -0.15, open: 0,    w: 0.9,  skew: 0,   pupil: 1,    bags: 1.0 },
    worried:  { brow: 0.45, ang: 0.75, lid: 0.12, low: 0,    curve: -0.45, open: 0.08, w: 0.85, skew: 0,   pupil: 0.9,  bags: 0.8 },
    shock:    { brow: 0.95, ang: 0.35, lid: 0,    low: 0,    curve: 0,     open: 0.9,  w: 0.6,  skew: 0,   pupil: 0.7,  bags: 0.6 },
    smirk:    { brow: -0.1, ang: -0.2, lid: 0.34, low: 0.22, curve: 0.35,  open: 0,    w: 0.95, skew: 0.8, pupil: 1,    bags: 0.8 },
    tense:    { brow: -0.55,ang: -0.6, lid: 0.22, low: 0.32, curve: -0.3,  open: 0,    w: 0.7,  skew: 0,   pupil: 0.85, bags: 0.9 },
    happy:    { brow: 0.3,  ang: 0.1,  lid: 0.2,  low: 0.35, curve: 0.8,   open: 0.35, w: 1.1,  skew: 0,   pupil: 1.05, bags: 0.6 }
  };

  function lerp(a, b, p) { return a + (b - a) * p; }
  function blendExpr(a, b, p) {
    a = typeof a === "string" ? EXPR[a] : a;
    b = typeof b === "string" ? EXPR[b] : b;
    const r = {};
    for (const k in EXPR.neutral) r[k] = lerp(a[k] !== undefined ? a[k] : EXPR.neutral[k], b[k] !== undefined ? b[k] : EXPR.neutral[k], p);
    return r;
  }
  function resolveExpr(e) {
    if (!e) return EXPR.neutral;
    if (typeof e === "string") return EXPR[e] || EXPR.neutral;
    return Object.assign({}, EXPR.neutral, e);
  }

  // ------------------------------------------------------------ draw helpers
  // Outline-then-fill so overlapping pieces of one group merge cleanly.
  function group(ctx, items, L, lw) {
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = P.outline;
    ctx.lineWidth = (lw || LW) * 2;
    for (const it of items) ctx.stroke(it[0]);
    for (const it of items) { ctx.fillStyle = it[1]; ctx.fill(it[0]); }
    for (const it of items) shade(ctx, it[0], L);
  }
  function part(ctx, path, fill, L, lw) { group(ctx, [[path, fill]], L, lw); }

  // Cinematic lighting applied inside a shape:
  //   amb/ambAmt  -> multiply (colour grade / darkness)
  //   key/keyAmt  -> screen-blended radial light at (kx,ky) radius kr
  //   rim/rimAmt  -> glowing edge, strongest near the key light
  function shade(ctx, path, L) {
    if (!L) return;
    ctx.save();
    ctx.clip(path);
    if (L.amb && L.ambAmt) {
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = L.ambAmt;
      ctx.fillStyle = L.amb;
      ctx.fillRect(-3000, -3000, 6000, 6000);
    }
    if (L.key && L.keyAmt) {
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = L.keyAmt;
      const g = ctx.createRadialGradient(L.kx, L.ky, 0, L.kx, L.ky, L.kr || 400);
      g.addColorStop(0, L.key);
      g.addColorStop(1, "#000");
      ctx.fillStyle = g;
      ctx.fillRect(-3000, -3000, 6000, 6000);
    }
    if (L.rim && L.rimAmt) {
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = L.rimAmt;
      const g = ctx.createRadialGradient(L.kx, L.ky, 0, L.kx, L.ky, (L.kr || 400) * 1.6);
      g.addColorStop(0, L.rim);
      g.addColorStop(1, "#000");
      ctx.strokeStyle = g;
      ctx.lineWidth = L.rimW || 18;
      ctx.stroke(path);
    }
    ctx.restore();
  }
  function offsetLight(L, dx, dy) {
    if (!L) return L;
    return Object.assign({}, L, { kx: (L.kx || 0) - dx, ky: (L.ky || 0) - dy });
  }

  // ------------------------------------------------------------------ head
  function headPath(turn) {
    const r = 1 - 0.1 * turn, l = 1 + 0.1 * turn, c = turn * 10;
    const p = new Path2D();
    p.moveTo(0, -92);
    p.bezierCurveTo(48 * r, -92, 76 * r, -62, 76 * r, -18);
    p.bezierCurveTo(76 * r, 18, 70 * r, 44, 52 * r + turn * 6, 66);
    p.bezierCurveTo(36 * r + turn * 8, 80, 18 + c, 88, c, 88);
    p.bezierCurveTo(-18 + c, 88, -36 * l + turn * 8, 80, -52 * l + turn * 6, 66);
    p.bezierCurveTo(-70 * l, 44, -76 * l, 18, -76 * l, -18);
    p.bezierCurveTo(-76 * l, -62, -48 * l, -92, 0, -92);
    p.closePath();
    return p;
  }
  function earPath(side, turn) {
    const x = side * 73 - turn * 12;
    const p = new Path2D();
    p.ellipse(x, 6, 15, 23, side * 0.12, 0, Math.PI * 2);
    return [p, x];
  }
  function backHairPath(turn) {
    const p = new Path2D();
    const c = turn * 6;
    p.moveTo(-82 + c, -2);
    p.bezierCurveTo(-92 + c, -72, -52 + c, -108, 0 + c, -108);
    p.bezierCurveTo(52 + c, -108, 92 + c, -72, 82 + c, -2);
    p.lineTo(70 + c, -10);
    p.lineTo(-70 + c, -10);
    p.closePath();
    return p;
  }
  function cowlickPath(turn) {
    // the signature crown tuft — keeps the silhouette recognisable
    const c = turn * 10, p = new Path2D();
    p.moveTo(-10 + c, -96);
    p.quadraticCurveTo(-6 + c, -130, 18 + c, -146);
    p.quadraticCurveTo(10 + c, -122, 24 + c, -100);
    p.closePath();
    p.moveTo(14 + c, -100);
    p.quadraticCurveTo(34 + c, -128, 56 + c, -128);
    p.quadraticCurveTo(42 + c, -112, 46 + c, -90);
    p.closePath();
    return p;
  }
  function frontHairPath(turn) {
    const c = turn * 9, p = new Path2D();
    p.moveTo(-79 + c * 0.6, -4);
    p.bezierCurveTo(-88 + c, -52, -70 + c, -100, -26 + c, -106);
    p.bezierCurveTo(6 + c, -112, 40 + c, -108, 60 + c, -94);
    p.bezierCurveTo(84 + c, -78, 86 + c * 0.6, -40, 79 + c * 0.6, -4);
    // fringe, swept towards the viewer's right in chunky clumps
    const pts = [[70, -36], [58, -56], [40, -42], [24, -64], [4, -46], [-14, -66], [-34, -50], [-50, -68], [-66, -42]];
    let px = 79 + c * 0.6, py = -4;
    for (let i = 0; i < pts.length; i++) {
      const x = pts[i][0] + c, y = pts[i][1];
      const tip = i % 2 === 0;
      const cx = (px + x) / 2 + (tip ? 4 : -6), cy = (py + y) / 2 + (tip ? 6 : -2);
      p.quadraticCurveTo(cx, cy, x, y);
      px = x; py = y;
    }
    p.quadraticCurveTo(-74 + c * 0.8, -26, -79 + c * 0.6, -4);
    p.closePath();
    // short tapered sideburns
    p.moveTo(-79 + c * 0.6, -10); p.lineTo(-74 + c * 0.4, 14); p.lineTo(-69 + c * 0.4, -8); p.closePath();
    p.moveTo(79 + c * 0.6, -10);  p.lineTo(74 + c * 0.4, 14);  p.lineTo(69 + c * 0.4, -8);  p.closePath();
    return p;
  }
  function backViewHairPath() {
    const p = new Path2D();
    p.moveTo(-80, 6);
    p.bezierCurveTo(-86, -64, -50, -106, 0, -106);
    p.bezierCurveTo(50, -106, 86, -64, 80, 6);
    p.bezierCurveTo(78, 28, 66, 42, 52, 48);
    const nape = [[36, 44], [24, 56], [12, 46], [0, 58], [-12, 46], [-24, 56], [-36, 44], [-52, 48]];
    for (const n of nape) p.lineTo(n[0], n[1]);
    p.bezierCurveTo(-66, 42, -78, 28, -80, 6);
    p.closePath();
    return p;
  }

  function drawEye(ctx, o, side, ex, ey, E, Lh) {
    const turn = o.turn || 0;
    const w = 19 * (1 - side * turn * 0.18), h = 16;
    const look = o.look || { x: 0, y: 0 };
    const blink = o.blink || 0;
    const up = Math.min(1, Math.max(E.lid, blink));
    const lo = Math.min(1 - up, E.low * (1 - blink));

    const eye = new Path2D();
    eye.moveTo(ex - w, ey);
    eye.bezierCurveTo(ex - w * 0.6, ey - h * 1.25, ex + w * 0.6, ey - h * 1.25, ex + w, ey);
    eye.bezierCurveTo(ex + w * 0.6, ey + h * 1.0, ex - w * 0.6, ey + h * 1.0, ex - w, ey);
    eye.closePath();

    // socket shadow
    ctx.save();
    ctx.fillStyle = "rgba(90,45,25,0.22)";
    ctx.beginPath(); ctx.ellipse(ex, ey - 4, w + 9, h + 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.clip(eye);
    ctx.fillStyle = P.eyeWhite;
    ctx.fillRect(ex - 40, ey - 40, 80, 80);
    // iris
    const ix = ex + look.x * 8, iy = ey + 1 + look.y * 5;
    ctx.fillStyle = P.iris;
    ctx.beginPath(); ctx.arc(ix, iy, 11.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2b170c"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = P.pupil;
    ctx.beginPath(); ctx.arc(ix, iy, 5.6 * (E.pupil || 1), 0, Math.PI * 2); ctx.fill();
    if (o.eyeReflect) { ctx.save(); ctx.beginPath(); ctx.arc(ix, iy, 11.5, 0, Math.PI * 2); ctx.clip(); o.eyeReflect(ctx, ix, iy, 11.5, side); ctx.restore(); }
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(ix - 4, iy - 4.5, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ix + 4.5, iy + 4, 1.4, 0, Math.PI * 2); ctx.fill();
    // top-of-eye shadow cast by the lid
    ctx.fillStyle = "rgba(60,30,20,0.25)";
    ctx.fillRect(ex - 40, ey - h * 1.25, 80, 9);
    // upper lid
    const lidY = ey - h * 0.95 + 2 * h * 0.95 * up;
    ctx.fillStyle = P.skinShade;
    ctx.beginPath();
    ctx.moveTo(ex - w - 4, ey - 40);
    ctx.lineTo(ex - w - 4, lidY + 3);
    ctx.quadraticCurveTo(ex, lidY - 6 * (1 - up), ex + w + 4, lidY + 3);
    ctx.lineTo(ex + w + 4, ey - 40);
    ctx.fill();
    // lower lid
    const lowY = ey + h * 0.8 - 2 * h * 0.8 * lo;
    ctx.fillStyle = P.skin;
    ctx.beginPath();
    ctx.moveTo(ex - w - 4, ey + 40);
    ctx.lineTo(ex - w - 4, lowY);
    ctx.quadraticCurveTo(ex, lowY + 5, ex + w + 4, lowY);
    ctx.lineTo(ex + w + 4, ey + 40);
    ctx.fill();
    ctx.restore();

    // outline + lash line
    ctx.strokeStyle = P.outline;
    ctx.lineWidth = 2.5;
    ctx.stroke(eye);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(ex - w - 2, lidY + 3 + (up > 0.95 ? 0 : 1));
    ctx.quadraticCurveTo(ex, lidY - 6 * (1 - up), ex + w + 3, lidY + 1);
    ctx.lineTo(ex + w + 7 * side, lidY - 2);
    ctx.stroke();
    // heavy tired crease above the eye
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(22,18,26,0.55)";
    ctx.beginPath();
    ctx.moveTo(ex - w * 0.8, ey - h - 4);
    ctx.quadraticCurveTo(ex, ey - h - 10, ex + w * 0.9, ey - h - 3);
    ctx.stroke();
    // under-eye bags (slightly tired eyes)
    if (E.bags > 0) {
      ctx.strokeStyle = "rgba(110,55,35," + (0.55 * E.bags) + ")";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex - w * 0.75, ey + h * 0.95);
      ctx.quadraticCurveTo(ex, ey + h * 1.55, ex + w * 0.8, ey + h * 0.95);
      ctx.stroke();
    }
  }

  function drawBrow(ctx, side, ex, ey, E, extra) {
    const raise = E.brow + (extra || 0);
    const by = ey - 34 - raise * 10;
    const inX = ex - side * 18, outX = ex + side * 22;
    const inY = by - E.ang * 9, outY = by + E.ang * 3 - 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = P.outline; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(inX, inY); ctx.quadraticCurveTo((inX + outX) / 2, Math.min(inY, outY) - 6, outX, outY); ctx.stroke();
    ctx.strokeStyle = P.hair; ctx.lineWidth = 9;
    ctx.stroke();
  }

  function drawMouth(ctx, o, E, turn) {
    const mx = turn * 16, my = 54;
    const mw = 30 * E.w;
    const open = Math.max(E.open, o.talk || 0);
    const lc = -E.curve * 8 + E.skew * 2, rc = -E.curve * 8 - E.skew * 8;
    ctx.strokeStyle = P.outline;
    ctx.lineCap = "round";
    if (open > 0.06) {
      const hgt = 4 + open * 24;
      const m = new Path2D();
      m.moveTo(mx - mw / 2, my + lc);
      m.quadraticCurveTo(mx, my - 4 + E.curve * 2, mx + mw / 2, my + rc);
      m.quadraticCurveTo(mx, my + hgt * 1.5 + E.curve * 4, mx - mw / 2, my + lc);
      m.closePath();
      ctx.fillStyle = P.mouth; ctx.fill(m);
      ctx.save(); ctx.clip(m);
      ctx.fillStyle = P.teeth; ctx.fillRect(mx - mw, my - 10, mw * 2, 8 + open * 3);
      ctx.fillStyle = P.tongue; ctx.beginPath(); ctx.ellipse(mx, my + hgt * 1.3, mw * 0.35, hgt * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.lineWidth = 4.5; ctx.stroke(m);
    } else {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(mx - mw / 2, my + lc);
      ctx.quadraticCurveTo(mx, my + E.curve * 7, mx + mw / 2, my + rc);
      ctx.stroke();
      // lower lip hint
      ctx.strokeStyle = "rgba(120,60,40,0.55)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(mx - mw * 0.25, my + 10); ctx.quadraticCurveTo(mx, my + 13, mx + mw * 0.25, my + 10); ctx.stroke();
    }
  }

  function drawHeadFront(ctx, o, L) {
    const turn = o.turn || 0;
    const E = resolveExpr(o.expr);
    // hair behind
    part(ctx, backHairPath(turn), P.hair, L);
    // ears (behind head)
    for (const side of [-1, 1]) {
      const [ear, x] = earPath(side, turn);
      part(ctx, ear, P.skin, L, 5);
      ctx.strokeStyle = "rgba(110,55,35,0.7)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x + side * 2, 6, 8, side > 0 ? -1.2 : Math.PI - 1.9, side > 0 ? 1.9 : Math.PI + 1.2); ctx.stroke();
    }
    const head = headPath(turn);
    part(ctx, head, P.skin, null);
    // face modelling: cheek light, jaw stubble, side shade
    ctx.save();
    ctx.clip(head);
    const soft = (x, y, r, col, sy) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(1, sy || 1);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, "0)"));
      ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
    };
    soft(-28 + turn * 20, 22, 46, "rgba(255,214,176,0.22)", 0.8);   // cheek light
    soft(30 + turn * 18, 30, 26, "rgba(205,95,70,0.14)", 0.8);     // cheek warmth
    soft(-34 + turn * 18, 30, 26, "rgba(205,95,70,0.14)", 0.8);
    soft(turn * 10, 82, 78, "rgba(55,32,24,0.20)", 0.5);           // tired five-o'clock shadow
    soft(84 - turn * 26, 10, 64, "rgba(110,52,30,0.30)", 1.6);     // turning-away side
    ctx.restore();
    shade(ctx, head, L);
    // nose
    const nx = turn * 22;
    ctx.fillStyle = "rgba(120,60,35,0.35)";
    ctx.beginPath(); ctx.ellipse(nx - 7, 33, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.outline; ctx.lineWidth = 4.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(nx + 2, 12); ctx.quadraticCurveTo(nx + 13, 32, nx + 3, 38); ctx.quadraticCurveTo(nx - 4, 40, nx - 9, 36); ctx.stroke();
    // eyes & brows
    for (const side of [-1, 1]) {
      const ex = side * 33 + turn * 14;
      drawEye(ctx, o, side, ex, 2, E, L);
      drawBrow(ctx, side, ex, 2, E, o.browExtra ? o.browExtra[side < 0 ? 0 : 1] : 0);
    }
    drawMouth(ctx, o, E, turn);
    // fringe & crown tuft on top
    group(ctx, [[cowlickPath(turn), P.hair], [frontHairPath(turn), P.hair]], L);
    // hair highlights
    const c = turn * 9;
    ctx.save();
    ctx.clip(frontHairPath(turn));
    ctx.strokeStyle = P.hairLight; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.moveTo(-50 + c, -88); ctx.quadraticCurveTo(-20 + c, -100, 14 + c, -92); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22 + c, -88); ctx.quadraticCurveTo(46 + c, -86, 58 + c, -70); ctx.stroke();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = P.hairShade; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-36 + c, -78); ctx.quadraticCurveTo(-30 + c, -64, -36 + c, -54); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8 + c, -80); ctx.quadraticCurveTo(14 + c, -64, 6 + c, -50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(44 + c, -76); ctx.quadraticCurveTo(50 + c, -60, 42 + c, -46); ctx.stroke();
    ctx.restore();
  }

  function drawHeadBack(ctx, o, L) {
    for (const side of [-1, 1]) {
      const [ear] = earPath(side, 0);
      part(ctx, ear, P.skin, L, 5);
    }
    part(ctx, headPath(0), P.skin, L);
    group(ctx, [[cowlickPath(0), P.hair], [backViewHairPath(), P.hair]], L);
    ctx.save();
    ctx.clip(backViewHairPath());
    ctx.strokeStyle = P.hairLight; ctx.lineWidth = 4; ctx.globalAlpha = 0.6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(8, -70, 18, 0.3, 4.2); ctx.stroke();           // crown swirl
    ctx.beginPath(); ctx.moveTo(-50, -60); ctx.quadraticCurveTo(-60, -10, -46, 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(50, -60); ctx.quadraticCurveTo(60, -10, 46, 30); ctx.stroke();
    ctx.strokeStyle = P.hairShade; ctx.globalAlpha = 0.6; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-18, -40); ctx.quadraticCurveTo(-24, 0, -16, 36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, -36); ctx.quadraticCurveTo(28, 4, 20, 38); ctx.stroke();
    ctx.restore();
  }

  // ------------------------------------------------------------------ body
  function torsoPath(breathe) {
    const b = breathe || 0, sw = 128 + b * 2;
    const p = new Path2D();
    p.moveTo(-40, -6);
    p.bezierCurveTo(-72, -2, -sw + 16, 8 - b * 3, -sw, 40 - b * 3);
    p.bezierCurveTo(-sw - 14, 62, -146, 120, -148, 200);
    p.lineTo(-150, 330);
    p.lineTo(150, 330);
    p.lineTo(148, 200);
    p.bezierCurveTo(146, 120, sw + 14, 62, sw, 40 - b * 3);
    p.bezierCurveTo(sw - 16, 8 - b * 3, 72, -2, 40, -6);
    p.closePath();
    return p;
  }
  function hoodBehindPath() {
    const p = new Path2D();
    p.moveTo(-96, 22);
    p.bezierCurveTo(-112, -28, -82, -62, -50, -56);
    p.lineTo(50, -56);
    p.bezierCurveTo(82, -62, 112, -28, 96, 22);
    p.closePath();
    return p;
  }
  function hoodBackPath() {   // the bunched hood seen from behind
    const p = new Path2D();
    p.moveTo(-92, -14);
    p.bezierCurveTo(-104, 44, -44, 104, 0, 104);
    p.bezierCurveTo(44, 104, 104, 44, 92, -14);
    p.bezierCurveTo(62, -46, -62, -46, -92, -14);
    p.closePath();
    return p;
  }
  function headphones(ctx, L, back) {
    // band resting around the neck + two cups (signature prop)
    ctx.lineCap = "round";
    if (!back) {
      ctx.strokeStyle = P.outline; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(-60, 4); ctx.quadraticCurveTo(0, 66, 60, 4); ctx.stroke();
      ctx.strokeStyle = P.phones; ctx.lineWidth = 11; ctx.stroke();
    }
    for (const side of [-1, 1]) {
      const cup = new Path2D();
      cup.ellipse(side * 64, back ? -8 : 2, 20, 26, side * 0.5, 0, Math.PI * 2);
      part(ctx, cup, P.phones, L, 5);
      ctx.strokeStyle = P.phonesAccent; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(side * 64, back ? -8 : 2, 11, 15, side * 0.5, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function drawBodyFront(ctx, o, L) {
    const br = o.breathe || 0;
    part(ctx, hoodBehindPath(), P.hoodieShade, L);
    if (o.pose === "stand") drawLegs(ctx, L);
    const torso = torsoPath(br);
    part(ctx, torso, P.hoodie, null);
    ctx.save(); ctx.clip(torso);
    // arm separation, side shading, pocket
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath(); ctx.ellipse(-150, 200, 46, 200, 0, 0, Math.PI * 2); ctx.ellipse(150, 200, 46, 200, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(10,10,14,0.55)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-104, 62); ctx.quadraticCurveTo(-112, 200, -110, 332); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(104, 62); ctx.quadraticCurveTo(112, 200, 110, 332); ctx.stroke();
    ctx.fillStyle = P.hoodieShade;
    ctx.beginPath(); ctx.moveTo(-70, 230); ctx.lineTo(70, 230); ctx.lineTo(88, 316); ctx.lineTo(-88, 316); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(10,10,14,0.6)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = P.hoodieLight;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(-150, 312, 300, 18);  // ribbed hem
    ctx.restore();
    shade(ctx, torso, L);
    // neck & neckline
    const neck = new Path2D();
    neck.moveTo(-27, -64); neck.lineTo(27, -64); neck.lineTo(30, 14); neck.lineTo(-30, 14); neck.closePath();
    part(ctx, neck, P.skin, L, 5);
    ctx.fillStyle = "rgba(90,45,25,0.45)";
    ctx.fillRect(-27, -60, 54, 22);
    // hood roll collar around the neck
    ctx.lineCap = "round";
    ctx.strokeStyle = P.outline; ctx.lineWidth = 34;
    ctx.beginPath(); ctx.moveTo(-60, -12); ctx.quadraticCurveTo(0, 56, 60, -12); ctx.stroke();
    ctx.strokeStyle = P.hoodieLight; ctx.lineWidth = 22; ctx.stroke();
    ctx.strokeStyle = P.hoodie; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-56, -6); ctx.quadraticCurveTo(0, 60, 56, -6); ctx.stroke();
    const collar = new Path2D();
    collar.moveTo(-72, -14); collar.quadraticCurveTo(0, 72, 72, -14); collar.lineTo(48, -16); collar.quadraticCurveTo(0, 40, -48, -16); collar.closePath();
    shade(ctx, collar, L);
    headphones(ctx, L, false);
    // drawstrings
    const sway = Math.sin((o.time || 0) * 1.7) * 3;
    for (const side of [-1, 1]) {
      ctx.strokeStyle = P.outline; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(side * 22, 34); ctx.quadraticCurveTo(side * 26 + sway, 80, side * 24 + sway, 118 - (side > 0 ? 8 : 0)); ctx.stroke();
      ctx.strokeStyle = P.string; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = P.outline; ctx.fillRect(side * 24 + sway - 4, 114 - (side > 0 ? 8 : 0), 8, 14);
    }
    if (o.pose === "stand") {
      for (const side of [-1, 1]) {
        const h = new Path2D();
        h.ellipse(side * 136, 352, 24, 28, 0, 0, Math.PI * 2);
        part(ctx, h, P.skin, L, 5);
      }
    }
  }

  function drawBodyBack(ctx, o, L) {
    const br = o.breathe || 0;
    if (o.pose === "stand") drawLegs(ctx, L);
    const torso = torsoPath(br);
    part(ctx, torso, P.hoodie, null);
    ctx.save(); ctx.clip(torso);
    ctx.strokeStyle = "rgba(10,10,14,0.55)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-104, 62); ctx.quadraticCurveTo(-112, 200, -110, 332); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(104, 62); ctx.quadraticCurveTo(112, 200, 110, 332); ctx.stroke();
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.beginPath(); ctx.ellipse(0, 200, 30, 150, 0, 0, Math.PI * 2); ctx.fill();   // spine shadow
    ctx.fillStyle = P.hoodieLight; ctx.globalAlpha = 0.5; ctx.fillRect(-150, 312, 300, 18);
    ctx.restore();
    shade(ctx, torso, L);
    const neck = new Path2D();
    neck.moveTo(-27, -64); neck.lineTo(27, -64); neck.lineTo(30, 4); neck.lineTo(-30, 4); neck.closePath();
    part(ctx, neck, P.skin, L, 5);
    headphones(ctx, L, true);
    // bunched hood
    const hood = hoodBackPath();
    part(ctx, hood, P.hoodie, null);
    ctx.save(); ctx.clip(hood);
    ctx.fillStyle = P.hoodieInner;
    ctx.beginPath(); ctx.ellipse(0, -14, 70, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(10,10,14,0.6)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, 100); ctx.stroke();                 // centre seam
    ctx.beginPath(); ctx.moveTo(-60, 30); ctx.quadraticCurveTo(-40, 70, -10, 84); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(60, 30); ctx.quadraticCurveTo(40, 70, 10, 84); ctx.stroke();
    ctx.restore();
    shade(ctx, hood, L);
  }

  function drawLegs(ctx, L) {
    for (const side of [-1, 1]) {
      const leg = new Path2D();
      leg.moveTo(side * 8, 320); leg.lineTo(side * 118, 320); leg.lineTo(side * 108, 590); leg.lineTo(side * 26, 590); leg.closePath();
      part(ctx, leg, P.pants, L);
      ctx.strokeStyle = "rgba(10,10,14,0.4)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(side * 70, 420); ctx.lineTo(side * 64, 470); ctx.stroke();
      const shoe = new Path2D();
      shoe.moveTo(side * 18, 586); shoe.lineTo(side * 112, 586);
      shoe.quadraticCurveTo(side * 140, 600, side * 136, 630); shoe.lineTo(side * 12, 630); shoe.closePath();
      part(ctx, shoe, P.shoe, L);
      ctx.fillStyle = P.sole; ctx.fillRect(side > 0 ? 14 : -136, 618, 122, 10);
    }
  }

  // ------------------------------------------------------------------ main
  function draw(ctx, o) {
    o = o || {};
    const s = o.s || 1;
    const L = o.light || null;
    ctx.save();
    ctx.translate(o.x || 0, o.y || 0);
    ctx.scale(s, s);
    if (o.lean) ctx.rotate(o.lean);
    const back = o.view === "back";
    if (o.body !== false) (back ? drawBodyBack : drawBodyFront)(ctx, o, L);
    // head
    ctx.save();
    const hx = (o.headX || 0), hy = -130 + (o.headY || 0);
    ctx.translate(0, -60);
    ctx.rotate(o.tilt || 0);
    ctx.translate(hx, hy + 60);
    const LH = offsetLight(L, hx, hy);
    if (back) drawHeadBack(ctx, o, LH); else drawHeadFront(ctx, o, LH);
    ctx.restore();
    ctx.restore();
  }

  // Hand: wrist at origin, fingers point +y, thumb on +x ("R").
  // "L" mirrors it. Rotate by PI for an over-the-shoulder view.
  function drawHand(ctx, o) {
    o = o || {};
    const L = o.light || null;
    ctx.save();
    ctx.translate(o.x || 0, o.y || 0);
    ctx.rotate(o.rot || 0);
    ctx.scale((o.s || 1) * (o.side === "L" ? -1 : 1), o.s || 1);
    const f = o.fingers || [0, 0, 0, 0];
    if (o.sleeve !== false) {
      const sl = new Path2D();
      sl.moveTo(-48, -130); sl.lineTo(48, -130); sl.lineTo(43, -4); sl.quadraticCurveTo(0, 4, -43, -4); sl.closePath();
      part(ctx, sl, P.hoodie, L);
      ctx.save(); ctx.clip(sl);
      ctx.fillStyle = P.hoodieShade; ctx.fillRect(-50, -26, 100, 30);
      ctx.strokeStyle = "rgba(10,10,14,0.5)"; ctx.lineWidth = 2.5;
      for (let i = -36; i <= 36; i += 9) { ctx.beginPath(); ctx.moveTo(i, -24); ctx.lineTo(i, 2); ctx.stroke(); }
      ctx.restore();
    }
    const items = [];
    const back = new Path2D();
    back.moveTo(-31, -8); back.bezierCurveTo(-37, 20, -35, 44, -31, 56); back.lineTo(31, 56); back.bezierCurveTo(37, 40, 37, 14, 31, -8); back.closePath();
    // fingers: pinky .. index (index next to thumb on +x)
    const fx = [-22, -7.5, 7.5, 22], len = [33, 41, 44, 39];
    const fingers = [];
    for (let i = 0; i < 4; i++) {
      const lift = f[i] || 0;
      const fp = new Path2D();
      const l = len[i] * (1 - 0.35 * lift);
      fp.roundRect ? fp.roundRect(fx[i] - 7.5, 44 - lift * 6, 15, l + 12, 7.5) : fp.rect(fx[i] - 7.5, 44 - lift * 6, 15, l + 12);
      fingers.push(fp); items.push([fp, P.skin]);
    }
    const th = new Path2D();
    th.moveTo(24, 4); th.quadraticCurveTo(48, 14, 50, 44); th.quadraticCurveTo(50, 54, 40, 52); th.quadraticCurveTo(32, 30, 20, 26); th.closePath();
    items.push([th, P.skin]);
    items.push([back, P.skin]);
    group(ctx, items, L, 4.5);
    ctx.strokeStyle = "rgba(110,55,35,0.6)"; ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(fx[i] - 4, 50 - (f[i] || 0) * 6); ctx.lineTo(fx[i] + 4, 50 - (f[i] || 0) * 6); ctx.stroke(); }
    ctx.restore();
  }

  global.Trader = { draw, drawHand, PALETTE: P, EXPRESSIONS: EXPR, blendExpr, VERSION: "1.0" };
})(typeof window !== "undefined" ? window : globalThis);
