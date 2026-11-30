// SHOT 13 · 0:58–1:04 · "LAST MESSAGE. TURN ME OFF." Phone → Mara → phone. Thumb over the button. Heartbeat.
import { drawRooftop, FLOOR_Y } from './rooftop.js';
import { signalCard } from '../graphics/ui.js';
import { box, fillStroke, INK } from '../graphics/draw.js';
import { camera, glow } from '../engine/fx.js';
import { Ease, prog, pop, typed, lerp } from '../engine/easing.js';

export const MSG9 = 'LAST MESSAGE. TURN ME OFF.';
const CARD = .2, TYPE = .4, CPS = 13, INSERT = 3.55, PRESS = 5.72;
const BEATS = [1.9, 2.75, 3.55, 4.3, 5.0, 5.62];
const beatPulse = t => Math.max(0, ...BEATS.map(b => (t >= b && t < b + .35) ? 1 - (t - b) / .35 : 0));

function heartIcon(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  fillStroke(ctx, '#E5484D', c => { c.moveTo(0, 40); c.bezierCurveTo(-90, -20, -50, -90, 0, -45); c.bezierCurveTo(50, -90, 90, -20, 0, 40); });
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.beginPath();
  ctx.moveTo(-60, -10); ctx.lineTo(-25, -10); ctx.lineTo(-12, -35); ctx.lineTo(4, 14); ctx.lineTo(16, -10); ctx.lineTo(60, -10); ctx.stroke();
  ctx.restore();
}

// Extreme close-up: the phone in his hand, thumb hovering over the power button.
function insert(ctx, t) {
  ctx.fillStyle = '#121A33'; ctx.fillRect(0, 0, 1080, 1920);
  const flick = .8 + .2 * Math.sin(t * 27) * Math.sin(t * 7);
  glow(ctx, 470, 1050, 900, '#FFB347', .45 * flick);
  const push = 1 + .05 * prog(t, INSERT, PRESS);
  ctx.save(); ctx.translate(470, 1050); ctx.scale(push, push); ctx.rotate(-.06);
  // palm/fingers behind the phone
  fillStroke(ctx, '#B27A56', c => c.roundRect(-360, 120, 300, 520, 140));
  box(ctx, -300, -620, 600, 1200, 70, '#2C2F3A');                                 // phone body
  ctx.fillStyle = '#FFB347'; ctx.globalAlpha = flick; ctx.beginPath(); ctx.roundRect(-250, -540, 500, 1020, 30); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = '#C77A1E'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(250, -540); ctx.lineTo(150, -430); ctx.lineTo(190, -360); ctx.moveTo(150, -430); ctx.lineTo(80, -500); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = '800 64px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ['LAST', 'MESSAGE.', '', 'TURN', 'ME OFF.'].forEach((l, i) => ctx.fillText(l, 0, -260 + i * 90));
  // power button on the right edge (depresses on press)
  const pressed = t >= PRESS ? 1 : 0;
  box(ctx, 296 - pressed * 10, -260, 34, 150, 10, '#4A4E5C');
  // thumb: hovers, trembles, presses
  const hover = 1 - Ease.inOutSine(prog(t, INSERT, INSERT + .7)), tremble = Math.sin(t * 43) * 3 + Math.sin(t * 17) * 2;
  const tx = 360 + hover * 220 + tremble - (pressed ? 22 : 0) - 18 * Ease.inQuad(prog(t, PRESS - .2, PRESS));
  fillStroke(ctx, '#C98E68', c => c.roundRect(tx, -330, 420, 230, 115));
  fillStroke(ctx, '#E9C1A6', c => c.roundRect(tx + 18, -300, 120, 165, 50), 5);    // nail
  ctx.restore();
}

export default {
  name: 'Shot 13 · Turn me off',
  duration: 6,
  draw(ctx, t) {
    if (t < INSERT) {
      let face = { expression: 'hesitant', look: [.1, .95], headTilt: .06 };
      if (t > 2.3 && t < 3.15) face = { expression: 'sad', look: [1, -.25], headX: 12, headTilt: -.04 };
      if (t >= 3.15) face = { expression: 'hesitant', look: [.15, .95], headTilt: .07 };
      const k = Ease.inOutSine(prog(t, 0, INSERT));
      camera(ctx, { cx: lerp(800, 770, k), cy: lerp(1320, 1290, k), zoom: lerp(1.45, 1.6, k), t }, () => {
        drawRooftop(ctx, t, { eli: { x: 560, y: FLOOR_Y - 214 * 1.15, scale: 1.15, ...face }, maraX: 1060, mara: { scale: .5 }, maraBlur: 8, moonX: 230, wind: .4,
          phoneGlow: .6 + .2 * Math.sin(t * 19) });
      });
      const n = typed(t, TYPE, CPS);
      signalCard(ctx, MSG9, 540, 330, { size: 62, maxW: 820, scale: pop(t, CARD, .3, INSERT - .2, .15), shown: n, alpha: .78 + .1 * Math.sin(t * 29), glitch: .2, cursor: n < MSG9.length || Math.floor(t * 3) % 2 === 0 });
    } else insert(ctx, t);
    const bp = beatPulse(t);
    if (t > BEATS[0] - .1) heartIcon(ctx, 900, 1560, .75 + .22 * bp);
  },
  sound(S) {
    S.at(0, 'buzz', { dur: .2, gain: .2 });
    S.at(CARD, 'chime', { detune: 200, gain: .12 });
    S.type(MSG9, TYPE, CPS);
    S.at(0, 'pad', { notes: ['A2', 'E3', 'C4'], dur: 4.6, gain: .05 });
    S.at(.6, 'piano', { n: 'E4', gain: .09 }); S.at(2.4, 'piano', { n: 'F4', gain: .09 });
    BEATS.forEach((b, i) => S.at(b, 'heartbeat', { gain: .4 + i * .06 }));
    S.at(INSERT, 'whoosh', { dur: .25, gain: .12 });
    S.at(INSERT + .2, 'breath', { dur: 1.4, gain: .05 });
    S.at(PRESS, 'click', { gain: .55 });
  },
};
