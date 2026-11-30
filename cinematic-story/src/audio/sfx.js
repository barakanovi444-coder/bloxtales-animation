// Synthesized sound effects & music (Web Audio). Works with AudioContext and OfflineAudioContext.
// Every effect: fn(ac, bus, when, opts). bus = { dry, verb } input nodes.
import { rnd } from '../engine/easing.js';

const NOISE = new WeakMap();
function noiseBuf(ac) {
  let b = NOISE.get(ac);
  if (!b) { b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = b.getChannelData(0); let s = 12345;
    for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } NOISE.set(ac, b); }
  return b;
}
function env(ac, t, peak, a, d, hold = 0) {
  const g = ac.createGain(); g.gain.setValueAtTime(.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a); if (hold) g.gain.setValueAtTime(peak, t + a + hold);
  g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + d); return g;
}
function osc(ac, type, f, t, dur) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur + .05); return o; }
function noise(ac, t, dur, off = 0) { const s = ac.createBufferSource(); s.buffer = noiseBuf(ac); s.loop = true; s.start(t, off % 1.9); s.stop(t + dur + .05); return s; }
function filt(ac, type, f, q = 1) { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }
const send = (node, bus, wet = 0) => { node.connect(bus.dry); if (wet) { const g = ac_gain(node.context, wet); node.connect(g); g.connect(bus.verb); } };
const ac_gain = (ac, v) => { const g = ac.createGain(); g.gain.value = v; return g; };

export function makeBus(ac, out = ac.destination) {
  const master = ac_gain(ac, .9), comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .2;
  master.connect(comp); comp.connect(out);
  const verb = ac.createConvolver(), len = Math.floor(ac.sampleRate * 2.2), ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (rnd(i * 1.7 + c * 999) * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  verb.buffer = ir; const vg = ac_gain(ac, .32); verb.connect(vg); vg.connect(master);
  return { dry: master, verb, master };
}

export const FX = {
  pop(ac, bus, t, { pitch = 1, gain = .32 } = {}) {
    const o = osc(ac, 'sine', 480 * pitch, t, .15); o.frequency.exponentialRampToValueAtTime(1150 * pitch, t + .06);
    const g = env(ac, t, gain, .003, .12); o.connect(g); send(g, bus, .25);
  },
  tick(ac, bus, t, { gain = .1, f = 2600 } = {}) {
    const n = noise(ac, t, .04, t * 7), b = filt(ac, 'bandpass', f, 2.5), g = env(ac, t, gain, .001, .03);
    n.connect(b); b.connect(g); send(g, bus, .05);
  },
  typing(ac, bus, t, { dur = 2, density = 24, gain = .07 } = {}) {
    for (let i = 0; i < dur * density; i++) {
      const tt = t + i / density + (rnd(i) - .5) * .03;
      if (rnd(i + 50) < .15) continue;
      FX.tick(ac, bus, tt, { gain: gain * (.6 + rnd(i + 7) * .6), f: 1800 + rnd(i + 3) * 2200 });
    }
  },
  buzz(ac, bus, t, { dur = .3, gain = .45 } = {}) {
    const o = osc(ac, 'square', 158, t, dur), lp = filt(ac, 'lowpass', 520), g = env(ac, t, gain, .01, .06, dur - .07);
    const am = ac_gain(ac, .5), lfo = osc(ac, 'square', 31, t, dur), lg = ac_gain(ac, .5);
    lfo.connect(lg); lg.connect(am.gain); o.connect(lp); lp.connect(am); am.connect(g);
    const n = noise(ac, t, dur, 1.1), bp = filt(ac, 'bandpass', 950, 3), ng = env(ac, t, gain * .5, .01, .05, dur - .06);
    n.connect(bp); bp.connect(ng); lg.connect(ng.gain);
    send(g, bus); send(ng, bus);
  },
  chime(ac, bus, t, { gain = .22, detune = 0 } = {}) {
    [659.25, 987.77, 1479.98].forEach((f, i) => {
      const tt = t + i * .13, d = detune ? (rnd(i + t) - .5) * detune : 0;
      const o = osc(ac, 'sine', f, tt, 1.6); o.detune.value = d;
      const o2 = osc(ac, 'triangle', f * 2, tt, .6); o2.detune.value = d;
      const g = env(ac, tt, gain, .005, 1.4), g2 = env(ac, tt, gain * .12, .003, .4);
      o.connect(g); o2.connect(g2); send(g, bus, .9); send(g2, bus, .6);
    });
  },
  whoosh(ac, bus, t, { dur = .35, gain = .25, from = 350, to = 2800 } = {}) {
    const n = noise(ac, t, dur, .3), bp = filt(ac, 'bandpass', from, 1.1);
    bp.frequency.setValueAtTime(from, t); bp.frequency.exponentialRampToValueAtTime(to, t + dur * .55); bp.frequency.exponentialRampToValueAtTime(from * 1.5, t + dur);
    const g = env(ac, t, gain, dur * .5, dur * .5); n.connect(bp); bp.connect(g); send(g, bus, .2);
  },
  slam(ac, bus, t, { gain = .9 } = {}) {
    const o = osc(ac, 'sine', 150, t, .6); o.frequency.exponentialRampToValueAtTime(38, t + .35);
    const g = env(ac, t, gain, .002, .55); o.connect(g); send(g, bus, .3);
    const n = noise(ac, t, .2, .7), lp = filt(ac, 'lowpass', 1100), ng = env(ac, t, gain * .5, .001, .16);
    n.connect(lp); lp.connect(ng); send(ng, bus, .3);
  },
  boom(ac, bus, t, { gain = 1 } = {}) {
    const o = osc(ac, 'sine', 95, t, 1.8); o.frequency.exponentialRampToValueAtTime(30, t + 1.4);
    const g = env(ac, t, gain, .005, 1.6, .1); o.connect(g); send(g, bus, .4);
    const n = noise(ac, t, 1.4, .2), lp = filt(ac, 'lowpass', 220), ng = env(ac, t, gain * .45, .01, 1.2);
    n.connect(lp); lp.connect(ng); send(ng, bus, .5);
  },
  riser(ac, bus, t, { dur = .7, gain = .22 } = {}) {
    const n = noise(ac, t, dur, .9), bp = filt(ac, 'bandpass', 300, 2);
    bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(5200, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + .03);
    n.connect(bp); bp.connect(g); send(g, bus, .3);
  },
  glitch(ac, bus, t, { dur = .3, gain = .18 } = {}) {
    for (let i = 0, tt = t; tt < t + dur; i++, tt += .028) {
      if (rnd(i + t * 3) < .25) continue;
      const o = osc(ac, 'square', 180 + rnd(i * 3 + t) * 2400, tt, .025), g = env(ac, tt, gain, .001, .022);
      o.connect(g); send(g, bus);
      if (rnd(i + 99) > .6) { const n = noise(ac, tt, .03, i * .1), ng = env(ac, tt, gain * .8, .001, .025); n.connect(ng); send(ng, bus); }
    }
  },
  clock(ac, bus, t, { tock = 0 } = {}) {
    const o = osc(ac, 'sine', tock ? 1700 : 2300, t, .03), g = env(ac, t, .06, .001, .025); o.connect(g); send(g, bus, .4);
    FX.tick(ac, bus, t, { gain: .06, f: 4200 });
  },
  room(ac, bus, t, { dur = 2, gain = .05 } = {}) {
    const n = noise(ac, t, dur, 1.3), lp = filt(ac, 'lowpass', 170), g = ac.createGain();
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + .25); g.gain.setValueAtTime(gain, t + dur - .1); g.gain.linearRampToValueAtTime(.0001, t + dur);
    n.connect(lp); lp.connect(g); send(g, bus);
    const h = osc(ac, 'sine', 60, t, dur), hg = ac.createGain(); hg.gain.setValueAtTime(.0001, t); hg.gain.linearRampToValueAtTime(.012, t + .25); hg.gain.setValueAtTime(.012, t + dur - .1); hg.gain.linearRampToValueAtTime(.0001, t + dur);
    h.connect(hg); send(hg, bus);
  },
  powerdown(ac, bus, t, { gain = .22 } = {}) {
    const o = osc(ac, 'sawtooth', 320, t, .5); o.frequency.exponentialRampToValueAtTime(35, t + .45);
    const lp = filt(ac, 'lowpass', 900), g = env(ac, t, gain, .01, .45); o.connect(lp); lp.connect(g); send(g, bus, .2);
  },
  drop(ac, bus, t, { pitch = 1, gain = .25 } = {}) {
    const o = osc(ac, 'sine', 900 * pitch, t, .25); o.frequency.exponentialRampToValueAtTime(220 * pitch, t + .2);
    const g = env(ac, t, gain, .003, .2); o.connect(g); send(g, bus, .3);
  },
  drawer(ac, bus, t, { gain = .3 } = {}) {
    const n = noise(ac, t, .3, .4), lp = filt(ac, 'lowpass', 1400, 3);
    lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(350, t + .25);
    const g = env(ac, t, gain, .02, .25); n.connect(lp); lp.connect(g); send(g, bus, .1);
    const o = osc(ac, 'sine', 130, t + .26, .12), og = env(ac, t + .26, gain * 1.2, .002, .1); o.connect(og); send(og, bus, .1);
  },
  flick(ac, bus, t, { gain = .22 } = {}) {
    const n = noise(ac, t, .12, .6), hp = filt(ac, 'highpass', 1600), g = env(ac, t, gain, .002, .09);
    n.connect(hp); hp.connect(g); send(g, bus, .1); FX.whoosh(ac, bus, t, { dur: .16, gain: gain * .6, from: 800, to: 4000 });
  },
  // Light office groove (104 bpm) — plucky bass, marimba, soft kick and hats. Hard-stops at `until`.
  groove(ac, bus, t, { until = 2, gain = 1 } = {}) {
    const beat = 60 / 104, end = t + until;
    const bass = [130.81, 130.81, 196.0, 220.0], mel = [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33];
    for (let i = 0; t + i * beat / 2 < end; i++) {
      const tt = t + i * beat / 2;
      if (i % 4 === 0) { const k = osc(ac, 'sine', 120, tt, .2); k.frequency.exponentialRampToValueAtTime(45, tt + .12); const g = env(ac, tt, .4 * gain, .002, .16); k.connect(g); send(g, bus); }
      if (i % 2 === 1) { const n = noise(ac, tt, .05, i * .13), hp = filt(ac, 'highpass', 7000), g = env(ac, tt, .07 * gain, .001, .04); n.connect(hp); hp.connect(g); send(g, bus); }
      if (i % 2 === 0) { const b = osc(ac, 'triangle', bass[(i / 2) % 4], tt, .3), lp = filt(ac, 'lowpass', 900), g = env(ac, tt, .22 * gain, .005, Math.min(.25, end - tt)); b.connect(lp); lp.connect(g); send(g, bus); }
      const m = osc(ac, 'sine', mel[i % 8], tt, .25), g = env(ac, tt, .1 * gain, .002, Math.min(.18, end - tt)); m.connect(g); send(g, bus, .3);
    }
  },
};

// ---------- Section 2 additions: score instruments + street sounds ----------
const SEMI = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
export const note = n => { const m = n.match(/^([A-G])(#|b)?(\d)$/); const k = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12; return 440 * Math.pow(2, k / 12); };

Object.assign(FX, {
  // Soft felt piano: sine + quiet harmonics, gentle attack, long decay.
  piano(ac, bus, t, { n = 'A4', gain = .16, dur = 2.6 } = {}) {
    const f = note(n), lp = filt(ac, 'lowpass', 2200), g = env(ac, t, gain, .012, dur);
    for (const [mult, amp, type] of [[1, 1, 'sine'], [2, .22, 'triangle'], [3, .06, 'sine']]) {
      const o = osc(ac, type, f * mult, t, dur + .1), og = ac_gain(ac, amp); o.connect(og); og.connect(lp);
    }
    lp.connect(g); send(g, bus, .7);
  },
  // Arpeggiated chord on the piano: notes spaced by `step`.
  arp(ac, bus, t, { notes = ['A3', 'E4', 'C5'], step = .42, gain = .15 } = {}) {
    notes.forEach((n, i) => FX.piano(ac, bus, t + i * step, { n, gain: gain * (1 - i * .12) }));
  },
  // Slow string-like pad: detuned saws, low-passed, long attack/release.
  pad(ac, bus, t, { notes = ['A3', 'C4', 'E4'], dur = 4, gain = .045 } = {}) {
    const lp = filt(ac, 'lowpass', 1000, .7), g = ac.createGain();
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + 1.1); g.gain.setValueAtTime(gain, t + dur - .8); g.gain.linearRampToValueAtTime(.0001, t + dur + .6);
    for (const n of notes) for (const d of [-8, 7]) { const o = osc(ac, 'sawtooth', note(n), t, dur + .7); o.detune.value = d; o.connect(lp); }
    lp.connect(g); send(g, bus, .8);
  },
  // Quiet city: soft wind + very distant traffic-less hush.
  street(ac, bus, t, { dur = 4, gain = .06 } = {}) {
    const n = noise(ac, t, dur, .5), bp = filt(ac, 'bandpass', 420, .6), g = ac.createGain();
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + .4); g.gain.setValueAtTime(gain, t + dur - .3); g.gain.linearRampToValueAtTime(.0001, t + dur);
    const lfo = osc(ac, 'sine', .23, t, dur), lg = ac_gain(ac, gain * .5); lfo.connect(lg); lg.connect(g.gain);
    n.connect(bp); bp.connect(g); send(g, bus, .2);
  },
  step(ac, bus, t, { gain = .16 } = {}) {
    const n = noise(ac, t, .08, t * 3), lp = filt(ac, 'lowpass', 700), g = env(ac, t, gain, .002, .07);
    n.connect(lp); lp.connect(g); send(g, bus, .25);
    const o = osc(ac, 'sine', 95, t, .06), og = env(ac, t, gain * .6, .002, .05); o.connect(og); send(og, bus);
  },
  // Electric streetlight flicker: gated hum + buzz following the on/off pattern.
  flicker(ac, bus, t, { pattern = [[0, .08], [.18, .06], [.32, .3]], gain = .09 } = {}) {
    for (const [a, d] of pattern) {
      const o = osc(ac, 'sawtooth', 120, t + a, d), bp = filt(ac, 'bandpass', 2400, 4), g = env(ac, t + a, gain, .003, .02, d);
      o.connect(bp); bp.connect(g); send(g, bus, .2);
      FX.tick(ac, bus, t + a, { gain: .12, f: 5000 });
    }
  },
  ping(ac, bus, t, { pitch = 1, gain = .07 } = {}) {
    const o = osc(ac, 'sine', 1320 * pitch, t, .5), g = env(ac, t, gain, .004, .4); o.connect(g); send(g, bus, .8);
  },
  // A connection breaking: short descending zap + click.
  snap(ac, bus, t, { pitch = 1, gain = .12 } = {}) {
    const o = osc(ac, 'triangle', 1800 * pitch, t, .14); o.frequency.exponentialRampToValueAtTime(300 * pitch, t + .12);
    const g = env(ac, t, gain, .002, .12); o.connect(g); send(g, bus, .4);
    FX.tick(ac, bus, t, { gain: .1, f: 3500 });
  },
  // Sad "nope" two-note blip.
  bonk(ac, bus, t, { gain = .22 } = {}) {
    [[392, 0], [262, .13]].forEach(([f, d]) => { const o = osc(ac, 'square', f, t + d, .16), lp = filt(ac, 'lowpass', 1200), g = env(ac, t + d, gain, .004, .14); o.connect(lp); lp.connect(g); send(g, bus, .3); });
  },
});

// ---------- Section 3 additions: rooftop ----------
Object.assign(FX, {
  wind(ac, bus, t, { dur = 4, gain = .09, fadeOut = .6 } = {}) {
    const n = noise(ac, t, dur, .8), bp = filt(ac, 'bandpass', 600, .5), g = ac.createGain();
    const lfo = osc(ac, 'sine', .27, t, dur), lg = ac_gain(ac, 320); lfo.connect(lg); lg.connect(bp.frequency);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + .6); g.gain.setValueAtTime(gain, t + dur - fadeOut); g.gain.linearRampToValueAtTime(.0001, t + dur);
    n.connect(bp); bp.connect(g); send(g, bus, .2);
  },
  heartbeat(ac, bus, t, { gain = .55 } = {}) {
    [[0, 1], [.2, .65]].forEach(([d, k]) => {
      const o = osc(ac, 'sine', 62, t + d, .2); o.frequency.exponentialRampToValueAtTime(38, t + d + .14);
      const lp = filt(ac, 'lowpass', 180), g = env(ac, t + d, gain * k, .006, .16); o.connect(lp); lp.connect(g); send(g, bus, .1);
    });
  },
  creak(ac, bus, t, { gain = .16, dur = .6 } = {}) {
    const o = osc(ac, 'sawtooth', 85, t, dur); o.frequency.linearRampToValueAtTime(120, t + dur * .6); o.frequency.linearRampToValueAtTime(95, t + dur);
    const bp = filt(ac, 'bandpass', 750, 9), g = env(ac, t, gain, .05, dur * .8, dur * .2); o.connect(bp); bp.connect(g); send(g, bus, .3);
  },
  breath(ac, bus, t, { gain = .05, dur = 1 } = {}) {
    const n = noise(ac, t, dur, 1.4), bp = filt(ac, 'bandpass', 1100, .7), g = env(ac, t, gain, dur * .4, dur * .55);
    n.connect(bp); bp.connect(g); send(g, bus, .3);
  },
  sniff(ac, bus, t, { gain = .07 } = {}) {
    [0, .16].forEach(d => { const n = noise(ac, t + d, .14, d + .3), hp = filt(ac, 'highpass', 2200), g = env(ac, t + d, gain, .03, .09); n.connect(hp); hp.connect(g); send(g, bus, .3); });
  },
  click(ac, bus, t, { gain = .45 } = {}) {
    FX.tick(ac, bus, t, { gain: gain * .8, f: 3800 });
    const o = osc(ac, 'sine', 180, t, .06), g = env(ac, t, gain * .6, .001, .05); o.connect(g); send(g, bus);
  },
  pulse(ac, bus, t, { gain = .3 } = {}) {
    const o = osc(ac, 'sine', 55, t, .3); o.frequency.exponentialRampToValueAtTime(42, t + .25);
    const g = env(ac, t, gain, .01, .26); o.connect(g); send(g, bus, .15);
  },
});

// ---------- Section 4 additions: the ending ----------
Object.assign(FX, {
  glock(ac, bus, t, { n = 'E6', gain = .07 } = {}) {
    const f = note(n), o = osc(ac, 'sine', f, t, 1.4), o2 = osc(ac, 'sine', f * 4.2, t, .3);
    const g = env(ac, t, gain, .002, 1.2), g2 = env(ac, t, gain * .25, .002, .2); o.connect(g); o2.connect(g2); send(g, bus, .8); send(g2, bus, .5);
  },
  // breathy little laugh: three short voiced bursts
  chuckle(ac, bus, t, { gain = .08, pitch = 1 } = {}) {
    [0, .13, .25].forEach((d, i) => {
      const n = noise(ac, t + d, .1, i * .2 + t), bp = filt(ac, 'bandpass', 950 * pitch, 2.2), g = env(ac, t + d, gain * (1 - i * .2), .01, .08);
      const o = osc(ac, 'triangle', 220 * pitch, t + d, .1), og = env(ac, t + d, gain * .25, .01, .07);
      n.connect(bp); bp.connect(g); send(g, bus, .2); o.connect(og); send(og, bus, .2);
    });
  },
  bird(ac, bus, t, { gain = .045, pitch = 1 } = {}) {
    [0, .11, .22].forEach((d, i) => {
      const o = osc(ac, 'sine', 2600 * pitch, t + d, .09); o.frequency.exponentialRampToValueAtTime((3900 + i * 200) * pitch, t + d + .07);
      const g = env(ac, t + d, gain, .005, .07); o.connect(g); send(g, bus, .5);
    });
  },
  // distant voices: band-limited noise with slow random swells
  murmur(ac, bus, t, { dur = 4, gain = .05 } = {}) {
    for (const [f, ph] of [[420, .3], [760, 1.1], [1150, 1.7]]) {
      const n = noise(ac, t, dur, ph), bp = filt(ac, 'bandpass', f, 3), g = ac.createGain();
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + 1); g.gain.setValueAtTime(gain, t + dur - .8); g.gain.linearRampToValueAtTime(.0001, t + dur);
      const lfo = osc(ac, 'sine', 1.3 + ph, t, dur), lg = ac_gain(ac, gain * .7); lfo.connect(lg); lg.connect(g.gain);
      n.connect(bp); bp.connect(g); send(g, bus, .4);
    }
  },
  rustle(ac, bus, t, { gain = .08 } = {}) {
    const n = noise(ac, t, .35, t), bp = filt(ac, 'bandpass', 2400, .8), g = env(ac, t, gain, .05, .28); n.connect(bp); bp.connect(g); send(g, bus, .2);
  },
});
