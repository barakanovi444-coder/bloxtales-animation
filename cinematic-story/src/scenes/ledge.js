// The ledge two-shot (shots 15–16): Eli and Mara sitting on the rooftop ledge, the city behind them.
// `dawn` 0..1 drives the whole night → sunrise transition (sky, city lights, ledge, characters).
import { drawCharacter, drawPhone } from '../characters/rig.js';
import { ELI, MARA } from '../characters/cast.js';
import { box, fillStroke, INK } from '../graphics/draw.js';
import { speech } from '../graphics/ui.js';
import { skyline } from './props.js';
import { glow, filtered } from '../engine/fx.js';
import { idle, lerp, clamp, mixColor, rnd, pop } from '../engine/easing.js';

const NIGHT = ['#121A33', '#17203B', '#1D2848', '#243257', '#2C3C66'];
const PRE = ['#2C3566', '#4E4775', '#7E7BB0', '#C58FA8', '#F2B38F'];
const DAWN = ['#9CC9E6', '#BFD8E8', '#F7D9AE', '#F6B98E', '#F29C84'];
export const skyAt = d => NIGHT.map((c, i) => d < .5 ? mixColor(c, PRE[i], d * 2) : mixColor(PRE[i], DAWN[i], (d - .5) * 2));
export const SEAT_Y = 1440, ELI_X = 360, MARA_X = 720, S = .95, PHONE_AT = [540, 1452];
export const headOf = x => [x, SEAT_Y - 300 * S];

export function drawLedge(ctx, t, { dawn = 0, eli = {}, mara = {}, phoneDown = true, phoneGlow = 0, bubbles = [] } = {}) {
  // sky
  const sky = skyAt(dawn);
  sky.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-600, -800 + i * 420, 2300, 430); });
  if (dawn < .6) { const a = 1 - dawn / .6; ctx.globalAlpha = a; for (let i = 0; i < 40; i++) { ctx.fillStyle = '#F3EFD8'; ctx.beginPath(); ctx.arc(rnd(i) * 1080, rnd(i + 40) * 900, 2 + rnd(i + 3) * 2.5, 0, 7); ctx.fill(); }
    glow(ctx, 860, 330, 300, '#C9D4FF', .3 * a); fillStroke(ctx, '#F3EFD8', c => c.arc(860, 330 - dawn * 200, 95, 0, 7)); ctx.globalAlpha = 1; }
  // sun rising behind the city
  if (dawn > .3) { const k = clamp((dawn - .3) / .7), sy = lerp(1380, 1110, k);
    glow(ctx, 540, sy, 900, '#FFD9A0', .55 * k); fillStroke(ctx, '#FFE3A1', c => c.arc(540, sy, 190, 0, Math.PI * 2)); }
  // city: windows warm up as the city wakes
  skyline(ctx, -80, 1300, 1240, { color: mixColor('#141B38', '#C98B86', dawn), seed: 11, maxH: 560, minH: 200,
    win: r => r > 1 - (.06 + .32 * dawn) ? (dawn > .2 ? '#FFE08A' : '#3B4A7A') : null });
  ctx.fillStyle = mixColor('#141B38', '#C98B86', dawn); ctx.fillRect(-600, 1295, 2300, 170);   // city below the skyline
  // railing behind them
  ctx.strokeStyle = INK; ctx.lineWidth = 8;
  for (let x = -60; x < 1140; x += 120) { ctx.beginPath(); ctx.moveTo(x, 1440); ctx.lineTo(x, 1240); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-100, 1240); ctx.lineTo(1180, 1240); ctx.stroke();
  // ledge wall + roof floor
  box(ctx, -100, 1440, 1280, 460, 6, mixColor('#4A5375', '#D8A79A', dawn));
  ctx.strokeStyle = 'rgba(30,34,53,.25)'; ctx.lineWidth = 4; for (let x = 0; x < 1100; x += 180) { ctx.beginPath(); ctx.moveTo(x, 1450); ctx.lineTo(x, 1890); ctx.stroke(); }
  ctx.fillStyle = mixColor('#3A4260', '#C8968A', dawn); ctx.fillRect(-300, 1890, 1700, 700); ctx.fillStyle = INK; ctx.fillRect(-300, 1886, 1700, 7);
  // the phone, lying on the ledge between them
  if (phoneDown) { ctx.save(); ctx.translate(...PHONE_AT); ctx.rotate(Math.PI / 2 + .08); drawPhone(ctx, 0, 0, phoneGlow > 0 ? 'white' : 'off'); ctx.restore(); }
  // characters (brightness follows the light)
  const br = lerp(.8, 1, dawn);
  const person = (cast, base, o, seed) => { const id = idle(t, seed);
    const st = { x: base, y: SEAT_Y, scale: S, bob: id.bob, blink: id.blink, headTilt: id.headTilt, pose: { legs: 'sit', armL: [-.05, .6], armR: [.05, -.6] }, phone: 'off', ...o };
    st.headTilt = (o.headTilt ?? 0) + id.headTilt;
    br < .99 ? filtered(ctx, `brightness(${br})`, l => drawCharacter(l, cast, st)) : drawCharacter(ctx, cast, st); };
  person(MARA, MARA_X, mara, 4);
  person(ELI, ELI_X, eli, 2);
  // warm rim light from the sunrise
  if (dawn > .3) { glow(ctx, ELI_X, 1150, 240, '#FFD9A0', .25 * dawn); glow(ctx, MARA_X, 1150, 240, '#FFD9A0', .25 * dawn); }
  // speech bubbles (world space, so they ride the camera)
  for (const b of bubbles) {
    const s = pop(t, b.at, .3, b.until ?? Infinity, .15); if (s <= 0) continue;
    const [hx, hy] = headOf(b.who === 'eli' ? (eli.x ?? ELI_X) : MARA_X);
    const isE = b.who === 'eli';   // Eli's bubbles sit higher, Mara's lower: they never collide when both are up
    speech(ctx, b.text, b.x ?? (isE ? 430 : 670), b.y ?? (isE ? hy - 345 : hy - 215), hx, hy - 130, { size: b.size ?? 40, bg: isE ? '#FFFFFF' : '#FFE7A8', scale: s, maxW: 380 });
  }
}
