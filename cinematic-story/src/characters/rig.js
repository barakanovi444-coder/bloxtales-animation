// Flat 2D cartoon character rig — thick outlines, flat fills, one shadow tone.
// Origin of a character = pelvis point. Units are at scale 1 (≈600px standing).

export const INK = '#1E2235';
export const OUTLINE = 7;

const vec = (a, l) => [Math.sin(a) * l, Math.cos(a) * l]; // a=0 points down, +a toward screen-right

function shape(ctx, fill, path, lw = OUTLINE) {
  ctx.beginPath(); path(ctx);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.stroke();
}
function rrect(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// Thick "tube" limb with outline: outline stroke first, then fill stroke on top.
function limb(ctx, pts, width, fill) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, c] of [[width + OUTLINE * 2, INK], [width, fill]]) {
    ctx.beginPath(); ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p);
    ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke();
  }
}

// ---------- Expressions ----------
// brow: [raise(px), tilt(rad; + = inner end up = sad/worried)], eye: openness 0..1,
// look: [x,y] pupil offset -1..1, mouth: shape key, extras: tears, blush.
export const EXPRESSIONS = {
  neutral:    { brow: [0, 0],      eye: 1,   look: [0, 0],    mouth: 'neutral' },
  numb:       { brow: [-4, 0],     eye: .55, look: [0, .8],   mouth: 'flat' },
  surprised:  { brow: [18, 0],     eye: 1.15, look: [0, 0],   mouth: 'O' },
  curious:    { brow: [6, -.25],   eye: 1,   look: [.6, -.2], mouth: 'smirk' },
  determined: { brow: [-6, -.35],  eye: .85, look: [0, 0],    mouth: 'flat' },
  sad:        { brow: [4, .4],     eye: .8,  look: [0, .4],   mouth: 'frown' },
  teary:      { brow: [6, .5],     eye: .85, look: [0, -.2],  mouth: 'wobble', tears: true },
  hesitant:   { brow: [2, .3],     eye: .9,  look: [0, .7],   mouth: 'pressed' },
  startled:   { brow: [14, .1],    eye: 1.1, look: [-.6, 0],  mouth: 'small' },
  warm:       { brow: [4, .1],     eye: .75, look: [0, 0],    mouth: 'smile', blush: true },
  laugh:      { brow: [10, .15],   eye: 0,   look: [0, 0],    mouth: 'laugh', blush: true },
  talk:       { brow: [6, 0],      eye: 1,   look: [0, 0],    mouth: 'A' },
};

// ---------- Face parts ----------
function eye(ctx, x, y, s, open, look, happy = true) {
  const w = 30 * s, h = 36 * s;
  if (open <= .05 && !happy) { // closed lid (blink / eyes shut): soft downward curve
    ctx.beginPath(); ctx.arc(x, y - 10, w * .85, Math.PI * .15, Math.PI * .85);
    ctx.lineWidth = OUTLINE; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); return;
  }
  if (open <= .05) { // closed happy eye: upward arc
    ctx.beginPath(); ctx.arc(x, y + 6, w * .8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.lineWidth = OUTLINE; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); return;
  }
  const hh = h * Math.min(open, 1.15);
  shape(ctx, '#FFFFFF', c => c.ellipse(x, y, w * (open > 1 ? 1.05 : 1), hh, 0, 0, Math.PI * 2), 5);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, w, hh, 0, 0, Math.PI * 2); ctx.clip();
  const px = x + look[0] * w * .45, py = y + look[1] * hh * .4;
  ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(px, py, 17 * s, 20 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px + 6 * s, py - 7 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function brow(ctx, x, y, side, raise, tilt, color, w = 44, gap = false) {
  ctx.save(); ctx.translate(x, y - raise); ctx.rotate(tilt * side);
  ctx.lineCap = 'round'; ctx.strokeStyle = color; ctx.lineWidth = 13;
  ctx.beginPath();
  if (gap) { ctx.moveTo(-w / 2, 0); ctx.lineTo(-4, 0); ctx.moveTo(8, 0); ctx.lineTo(w / 2, 0); }
  else { ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); }
  ctx.stroke(); ctx.restore();
}
function mouth(ctx, x, y, kind) {
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const open = (w, h, tongue = true) => {
    shape(ctx, '#7A2632', c => { c.moveTo(x - w, y - h * .2); c.quadraticCurveTo(x, y - h * .45, x + w, y - h * .2);
      c.quadraticCurveTo(x + w * .9, y + h, x, y + h); c.quadraticCurveTo(x - w * .9, y + h, x - w, y - h * .2); }, 6);
    if (tongue) { ctx.save(); ctx.clip(); ctx.fillStyle = '#E0606E'; ctx.beginPath(); ctx.ellipse(x, y + h, w * .6, h * .45, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  };
  ctx.beginPath();
  switch (kind) {
    case 'neutral': ctx.moveTo(x - 16, y); ctx.quadraticCurveTo(x, y + 4, x + 16, y); ctx.stroke(); break;
    case 'flat':    ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y); ctx.stroke(); break;
    case 'pressed': ctx.moveTo(x - 14, y + 2); ctx.quadraticCurveTo(x, y - 3, x + 14, y + 2); ctx.stroke(); break;
    case 'smile':   ctx.moveTo(x - 22, y - 4); ctx.quadraticCurveTo(x, y + 18, x + 22, y - 4); ctx.stroke(); break;
    case 'smirk':   ctx.moveTo(x - 14, y + 2); ctx.quadraticCurveTo(x + 6, y + 8, x + 18, y - 6); ctx.stroke(); break;
    case 'frown':   ctx.moveTo(x - 18, y + 6); ctx.quadraticCurveTo(x, y - 8, x + 18, y + 6); ctx.stroke(); break;
    case 'wobble':  ctx.moveTo(x - 18, y + 4); for (let i = 1; i <= 6; i++) ctx.lineTo(x - 18 + i * 6, y + (i % 2 ? -2 : 4)); ctx.stroke(); break;
    case 'small':   shape(ctx, '#7A2632', c => c.ellipse(x, y + 2, 8, 10, 0, 0, Math.PI * 2), 5); break;
    case 'O':       shape(ctx, '#7A2632', c => c.ellipse(x, y + 4, 14, 18, 0, 0, Math.PI * 2), 6); break;
    case 'E':       open(24, 14, false); break;
    case 'A':       open(20, 26); break;
    case 'laugh':   open(30, 32); break;
    case 'M':       ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y); ctx.stroke(); break;
  }
}

// ---------- Head ----------
function head(ctx, cast, st) {
  const ex = EXPRESSIONS[st.expression] || EXPRESSIONS.neutral;
  const e = { ...ex, ...(st.face || {}) };
  const blink = st.blink ?? 0; // 0 open .. 1 closed
  const eyeOpen = e.eye * (1 - blink);
  const look = st.look || e.look;
  // hair behind head
  cast.hairBack?.(ctx);
  // ears
  for (const sx of [-1, 1]) shape(ctx, cast.skin, c => c.ellipse(sx * 98, 10, 20, 26, 0, 0, Math.PI * 2));
  // face
  shape(ctx, cast.skin, c => rrect(c, -100, -105, 200, 215, 95));
  // cheek shadow (flat second tone)
  ctx.save(); ctx.beginPath(); rrect(ctx, -100, -105, 200, 215, 95); ctx.clip();
  ctx.fillStyle = cast.skinShade; ctx.beginPath(); ctx.ellipse(150, 10, 80, 150, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  if (e.blush || cast.freckles) {
    ctx.fillStyle = '#F08A8A'; ctx.globalAlpha = e.blush ? .45 : 0;
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 60, 42, 20, 11, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  if (cast.freckles) { ctx.fillStyle = cast.freckles; for (const [fx, fy] of [[-58, 34], [-46, 44], [-66, 48], [-36, 36], [58, 34], [46, 44], [66, 48], [36, 36]]) { ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, 7); ctx.fill(); } }
  // eyes, brows, nose, mouth
  const happy = e.eye <= .05;   // laughing eyes; blinks/shut eyes use lids
  eye(ctx, -40, 0, 1, eyeOpen, look, happy); eye(ctx, 40, 0, 1, eyeOpen, look, happy);
  const [raise, tilt] = e.brow;
  brow(ctx, -42, -48, -1, raise, tilt, cast.browColor, 44, cast.browScarLeft);
  brow(ctx, 42, -48, 1, raise, tilt, cast.browColor);
  ctx.beginPath(); ctx.moveTo(-2, 26); ctx.quadraticCurveTo(12, 36, 0, 44);
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  mouth(ctx, 0, 70, st.mouth || e.mouth);
  if (e.tears) for (const sx of [-1, 1]) shape(ctx, '#8FD3FF', c => { c.moveTo(sx * 52, 34); c.quadraticCurveTo(sx * 64, 58, sx * 52, 64); c.quadraticCurveTo(sx * 40, 58, sx * 52, 34); }, 4);
  cast.glasses?.(ctx);
  cast.hairFront?.(ctx);
  cast.earring?.(ctx);
}

// ---------- Body ----------
const POSE_DEFAULT = { armL: [.15, -.1], armR: [-.15, .1], legs: 'stand' };

export function drawCharacter(ctx, cast, st = {}) {
  const s = st.scale ?? 1, T = 175;
  const p = { ...POSE_DEFAULT, ...(st.pose || {}) };
  ctx.save(); ctx.translate(st.x ?? 0, st.y ?? 0); ctx.scale(s * (st.flip ? -1 : 1), s);
  ctx.translate(0, -(st.bob ?? 0));

  // legs
  if (p.legs === 'stand') {
    for (const sx of [-1, 1]) {
      limb(ctx, [[sx * 32, -10], [sx * 36, 100], [sx * 36, 190]], 48, cast.pants);
      shape(ctx, cast.shoes, c => rrect(c, sx * 36 - 32 + sx * 10, 180, 64, 34, 16));
    }
  } else if (p.legs === 'walk') {   // front-facing explainer walk: alternating step lift + stride
    const ph = p.phase || 0;
    for (const sx of [-1, 1]) {
      const k = ph + (sx > 0 ? Math.PI : 0), lift = Math.max(0, Math.sin(k)) * 28, dx = Math.cos(k) * 18;
      const foot = [sx * 36 + dx, 190 - lift], knee = [sx * 33 + dx * .5, 100 - lift * .6];
      limb(ctx, [[sx * 32, -10], knee, foot], 48, cast.pants);
      shape(ctx, cast.shoes, c => rrect(c, foot[0] - 32 + sx * 10, foot[1] - 10, 64, 34, 16));
    }
  } else if (p.legs === 'sit') {
    for (const sx of [-1, 1]) {
      limb(ctx, [[sx * 34, -10], [sx * 40, 20], [sx * 44, 120]], 48, cast.pants);
      shape(ctx, cast.shoes, c => rrect(c, sx * 44 - 32, 112, 64, 32, 15));
    }
  }
  // neck + torso
  shape(ctx, cast.skin, c => rrect(c, -22, -T - 30, 44, 50, 14));
  cast.torso(ctx, T);
  if (p.legs === 'hug') { // knees pulled up to chest — drawn in front of torso
    for (const sx of [-1, 1]) {
      limb(ctx, [[sx * 30, -5], [sx * 40, -95], [sx * 46, 10]], 50, cast.pants);
      shape(ctx, cast.shoes, c => rrect(c, sx * 46 - 32, 2, 64, 32, 15));
    }
  }
  // arms (screen-left = armL)
  const arm = (side, [a1, a2], held) => {
    const sh = [side * 70, -T + 28];
    const [ex, ey] = vec(a1, 86), el = [sh[0] + ex, sh[1] + ey];
    const [hx, hy] = vec(a1 + a2, 80), hd = [el[0] + hx, el[1] + hy];
    limb(ctx, [sh, el, hd], 40, cast.sleeve);
    if (held === 'phone') drawPhone(ctx, hd[0] - side * 4, hd[1] - 46, st.phone);
    shape(ctx, cast.skin, c => c.arc(hd[0], hd[1], 22, 0, Math.PI * 2));
  };
  if (p.armsBehindHead !== true) {
    arm(-1, p.armL, p.holdL); arm(1, p.armR, p.holdR);
  }
  // head
  ctx.save(); ctx.translate(st.headX ?? 0, -T - 125 + (st.headY ?? 0)); ctx.rotate(st.headTilt ?? 0);
  head(ctx, cast, st); ctx.restore();
  ctx.restore();
}

// Phone prop: chunky old phone, cracked corner. glow: 'amber' | 'white' | 'off'
export function drawPhone(ctx, x, y, glow = 'amber', text) {
  const on = glow && glow !== 'off';
  const col = glow === 'white' ? '#F4F7FF' : '#FFB347';
  if (on) { ctx.save(); ctx.globalAlpha = .2; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 70, 0, 7); ctx.fill(); ctx.restore(); }
  shape(ctx, '#2C2F3A', c => rrect(c, x - 30, y - 52, 60, 104, 12));
  ctx.fillStyle = on ? col : '#11131A'; ctx.beginPath(); rrect(ctx, x - 22, y - 42, 44, 80, 5); ctx.fill();
  ctx.strokeStyle = on ? '#C77A1E' : '#3A3E4C'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(x + 22, y - 42); ctx.lineTo(x + 10, y - 30); ctx.lineTo(x + 16, y - 20); ctx.moveTo(x + 10, y - 30); ctx.lineTo(x + 2, y - 36); ctx.stroke();
}
