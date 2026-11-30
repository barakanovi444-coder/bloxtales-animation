// SHOT 18 · 1:25–1:31.5 · The switched-off phone lights up by itself: "CONNECTION RESTORED." Bars fill. End card.
import { box, fillStroke, INK } from '../graphics/draw.js';
import { camera, glow, fade, filtered } from '../engine/fx.js';
import { Ease, prog, pop, typed, lerp, clamp } from '../engine/easing.js';

const ON = 1.0, TYPE = 1.3, CPS = 12, BARS = [3.05, 3.3, 3.55, 3.8], CARD = 4.15, OUT = 5.85;
const MSG = ['CONNECTION', 'RESTORED.'];

function phone(ctx, t) {
  const on = Ease.inOutSine(prog(t, ON, ON + .6));
  ctx.save(); ctx.translate(540, 1080); ctx.rotate(-.08); ctx.scale(1.35, 1.35);
  // soft shadow on the concrete
  ctx.fillStyle = 'rgba(80,40,40,.22)'; ctx.beginPath(); ctx.roundRect(-250 + 40, -480 + 50, 500, 960, 70); ctx.fill();
  box(ctx, -250, -480, 500, 960, 70, '#2C2F3A');
  ctx.fillStyle = '#11131A'; ctx.beginPath(); ctx.roundRect(-205, -415, 410, 830, 28); ctx.fill();
  if (on > 0) { ctx.globalAlpha = on; ctx.fillStyle = '#F4F7FF'; ctx.beginPath(); ctx.roundRect(-205, -415, 410, 830, 28); ctx.fill(); ctx.globalAlpha = 1; }
  // crack (the same old phone)
  ctx.strokeStyle = on > .5 ? '#B8C0D8' : '#3A3E4C'; ctx.lineWidth = 5; ctx.beginPath();
  ctx.moveTo(205, -415); ctx.lineTo(120, -330); ctx.lineTo(160, -270); ctx.moveTo(120, -330); ctx.lineTo(60, -395); ctx.stroke();
  // message types in, calm and clean (no glitches now)
  let left = typed(t, TYPE, CPS);
  ctx.fillStyle = INK; ctx.font = '800 58px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  MSG.forEach((l, i) => { const part = l.slice(0, Math.max(0, left)); left -= l.length; ctx.fillText(part, 0, -110 + i * 80); });
  // signal bars fill 1 → 4
  BARS.forEach((b, i) => { const s = pop(t, b, .3), h = 40 + i * 34; if (s <= 0) return;
    ctx.save(); ctx.translate(-75 + i * 50, 200); ctx.scale(s, s); box(ctx, -16, -h, 32, h, 7, '#7BD88F', 5); ctx.restore(); });
  ctx.restore();
  glow(ctx, 540, 1080, 850, '#F4F7FF', .45 * on);
}

function endCard(ctx, t) {
  ctx.fillStyle = '#F6B98E'; ctx.fillRect(0, 0, 1080, 1920);
  glow(ctx, 540, 900, 900, '#FFE3A1', .6);
  for (let i = 0; i < 3; i++) { const p = ((t - CARD) * .55 + i / 3) % 1; ctx.strokeStyle = '#FFFFFF'; ctx.globalAlpha = (1 - p) * .5; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(540, 760, 120 + p * 650, 0, Math.PI * 2); ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(540, 760); ctx.scale(2.6, 2.6);           // full bars — the mirror of the title, where they fell to zero
  for (let i = 0; i < 4; i++) { const s = pop(t, CARD + .1 + i * .06, .3), h = 30 + i * 22; if (s <= 0) continue;
    ctx.save(); ctx.translate(-60 + i * 32 + 12, 52); ctx.scale(s, s); box(ctx, -12, -h, 24, h, 6, '#7BD88F', 5); ctx.restore(); }
  ctx.restore();
  const line = (txt, y, size, col, t0) => {
    ctx.font = `900 ${size}px Inter`; ctx.textBaseline = 'middle';
    let x = 540 - ctx.measureText(txt).width / 2;
    [...txt].forEach((ch, i) => { const w = ctx.measureText(ch).width, s = pop(t, t0 + i * .035, .3);
      if (s > 0) { ctx.save(); ctx.translate(x + w / 2, y); ctx.scale(s, s); ctx.textAlign = 'center';
        ctx.lineWidth = size * .14; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.strokeText(ch, 0, 0); ctx.fillStyle = col; ctx.fillText(ch, 0, 0); ctx.restore(); }
      x += w; });
  };
  line('THE LAST', 1120, 130, '#FFFFFF', CARD + .25);
  line('SIGNAL', 1300, 210, '#FFB347', CARD + .45);
}

export default {
  name: 'Shot 18 · Connection restored',
  duration: 6.5,
  transitionIn: { type: 'dissolve', dur: .5 },
  draw(ctx, t) {
    const k = Ease.inOutSine(prog(t, 0, CARD));
    camera(ctx, { cx: 540, cy: lerp(1020, 1050, k), zoom: lerp(1, 1.1, k), t }, () => {
      // warm concrete of the ledge, low morning sun
      ctx.fillStyle = '#D8A79A'; ctx.fillRect(-300, -300, 1700, 2600);
      ctx.strokeStyle = 'rgba(30,34,53,.15)'; ctx.lineWidth = 5; for (let y = -200; y < 2300; y += 340) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(1400, y + 60); ctx.stroke(); }
      glow(ctx, 1100, 0, 1300, '#FFE3A1', .55);
      // Eli and Mara just out of focus at the top of frame — still there, still talking
      filtered(ctx, 'blur(16px)', l => {
        box(l, -120, -200, 520, 420, 120, '#6E7A4C', 0);       // Eli's olive jacket
        box(l, 690, -200, 520, 420, 120, '#E3A83A', 0);        // Mara's mustard jacket
      });
      phone(ctx, t);
    });
    // dissolve into the end card, then fade out
    if (t > CARD - .3) { ctx.save(); ctx.globalAlpha = Ease.inOutSine(prog(t, CARD - .3, CARD + .2)); endCard(ctx, t); ctx.restore(); }
    fade(ctx, Ease.inQuad(prog(t, OUT, 6.5)), '#000');
  },
  sound(S) {
    S.at(0, 'bird', { pitch: 1.1, gain: .035 }); S.at(1.6, 'bird', { pitch: .95, gain: .03 });
    S.at(0, 'chuckle', { pitch: 1.2, gain: .04 });                       // them, just off screen
    S.at(.2, 'pad', { notes: ['C3', 'G3', 'D4', 'E4'], dur: 3.9, gain: .035 });   // warm bed under the phone moment
    S.at(ON, 'chime', { gain: .26 });                                     // the Signal motif — whole and clean at last
    MSG.join(' ').split('').forEach((ch, i) => { if (ch !== ' ') S.at(TYPE + i / CPS, 'tick', { gain: .06, f: 3200 }); });
    BARS.forEach((b, i) => S.at(b, 'glock', { n: ['C6', 'E6', 'G6', 'C7'][i], gain: .07 }));
    // final chord: C major, ringing out
    S.at(CARD, 'pad', { notes: ['C3', 'G3', 'C4', 'E4', 'G4'], dur: 2.2, gain: .06 });
    S.at(CARD + .05, 'arp', { notes: ['C3', 'G3', 'E4', 'C5'], step: .18, gain: .15 });
    S.at(CARD + .7, 'glock', { n: 'E6', gain: .06 }); S.at(CARD + .95, 'glock', { n: 'G6', gain: .05 });
  },
};
