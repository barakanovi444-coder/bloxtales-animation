// Easing curves (t in 0..1).
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const Ease = {
  linear: t => t,
  inQuad: t => t * t,
  outQuad: t => t * (2 - t),
  inOutQuad: t => (t < .5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  inOutCubic: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outCubic: t => 1 - Math.pow(1 - t, 3),
  inCubic: t => t * t * t,
  inOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  outBack: t => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
};
// Interpolate between keyframes [{t, v, ease?}] at time `time`.
export function keyframes(frames, time) {
  if (time <= frames[0].t) return frames[0].v;
  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1], b = frames[i];
    if (time <= b.t) {
      const e = (b.ease || Ease.inOutCubic)((time - a.t) / (b.t - a.t));
      return lerp(a.v, b.v, e);
    }
  }
  return frames[frames.length - 1].v;
}

// ---- Animation helpers ----
export const prog = (t, a, b) => clamp((t - a) / (b - a));
// Pop-in scale with overshoot (0 before start). Optional pop-out at `end`.
export function pop(t, start, dur = .35, end = Infinity, outDur = .2) {
  if (t < start) return 0;
  if (t >= end) return 1 - Ease.inQuad(prog(t, end, end + outDur));
  return Ease.outBack(prog(t, start, start + dur));
}
// Typewriter: number of chars revealed.
export const typed = (t, start, cps = 18) => Math.max(0, Math.floor((t - start) * cps));
export const typeEnd = (text, start, cps = 18) => start + text.length / cps;
// Deterministic pseudo-random in [0,1).
export const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// Natural blink: 0 open .. 1 closed, irregular per-seed timing.
export function blink(t, seed = 0) {
  const period = 2.4 + rnd(seed) * 2.4, ph = (t + rnd(seed + 9) * period) % period;
  return ph < .14 ? 1 - Math.abs(ph - .07) / .07 : 0;
}
// Breathing / idle sway.
export const idle = (t, seed = 0) => ({ bob: Math.sin(t * 2.2 + seed) * 3, headTilt: Math.sin(t * .8 + seed * 2) * .025, blink: blink(t, seed) });

// Blend two #rrggbb colours.
export function mixColor(a, b, k) {
  const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map(i => Math.round(lerp(p(a, i), p(b, i), clamp(k))).toString(16).padStart(2, '0')).join('');
}
// Talking mouth: cycles visemes while speaking.
export const talkMouth = (t, start, end) => (t >= start && t < end) ? ['A', 'E', 'O', 'M', 'E', 'A', 'M'][Math.floor((t - start) * 11) % 7] : undefined;
