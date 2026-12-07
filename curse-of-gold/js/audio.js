// THE CURSE OF GOLD — sound engine: synthesized score, ambiences and effects (Web Audio)
"use strict";

const NOTE = (n) => { // "D4" -> Hz
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(n); const base = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  return 440 * Math.pow(2, (base + (parseInt(m[3]) - 4) * 12) / 12);
};
const MUSIC_BEDS = new Set(["theme", "titleMusic", "melancholy", "mystery", "adventure", "piano", "pianoMuffled", "campGuitar", "heartbeat", "hooves", "hoovesWalk"]);

class SoundEngine {
  constructor() { this.ctx = null; this.events = []; this.beds = []; this.active = new Map(); this.cursor = 0; this.enabled = true; }

  // ---------- timeline construction ----------
  build(scenes) {
    const ev = [], beds = [];
    for (const sc of scenes) {
      for (const c of sc.sfx) {
        if (c[0] === "bed") {
          const [, t0, t1, type, g] = c, T0 = sc.start + t0, T1 = sc.start + t1;
          if (MUSIC_BEDS.has(type)) this.compose(ev, type, T0, T1, typeof g === "number" ? g : 0.5);
          else beds.push({ t0: T0, t1: T1, type, g, sceneStart: sc.start });
        } else if (c[0] === "steps") {
          const [, t0, t1, iv, g] = c; for (let t = t0; t < t1; t += iv * (0.9 + 0.2 * hash1(t * 13))) ev.push({ t: sc.start + t, type: "step", g, v: hash1(t) });
        } else ev.push({ t: sc.start + c[0], type: c[1], g: c[2] ?? 0.7 });
      }
    }
    ev.sort((a, b) => a.t - b.t);
    this.events = ev; this.beds = beds;
  }
  // generate note events for a music cue across [T0,T1)
  compose(ev, type, T0, T1, g) {
    const push = (t, o) => { if (t >= T0 && t < T1 - 0.2) ev.push(Object.assign({ t, g, fade: Math.min(1, (t - T0) / 2, (T1 - t) / 2.5) }, o)); };
    const seq = (bpm, pattern, fn) => { const beat = 60 / bpm; let t = T0, i = 0; while (t < T1) { const step = pattern[i % pattern.length]; fn(t, step, i, beat); t += step.d * beat; i++; } };
    switch (type) {
      case "theme": { // lonely whistle over guitar, D minor
        const mel = [["D5", 2], ["A4", 1], ["C5", 1], ["D5", 3], [null, 1], ["F5", 1.5], ["E5", 0.5], ["D5", 1], ["C5", 1], ["A4", 3], [null, 1], ["G4", 1], ["A4", 1], ["Bb4", 1], ["A4", 1], ["G4", 1.5], ["F4", 0.5], ["E4", 1], ["D4", 4], [null, 2]];
        const chords = [["D3", "A3", "D4", "F4"], ["Bb2", "F3", "Bb3", "D4"], ["F2", "C3", "F3", "A3"], ["A2", "E3", "A3", "C#4"]];
        const beat = 60 / 66; let t = T0 + 0.5;
        for (let bar = 0; t < T1; bar++) { const ch = chords[bar % 4]; for (let k = 0; k < 8; k++) push(t + k * beat / 2, { type: "pluck", f: NOTE(ch[[0, 2, 1, 3, 2, 1, 3, 2][k]]), d: 1.4, v: 0.45 }); t += 4 * beat; }
        let tm = T0 + 4 * beat; while (tm < T1) { for (const [n, d] of mel) { if (n) push(tm, { type: "whistle", f: NOTE(n), d: d * beat * 0.95, v: 0.5 }); tm += d * beat; } tm += 4 * beat; }
        break;
      }
      case "titleMusic": {
        push(T0 + 0.05, { type: "timp", f: 73.4, v: 1 }); push(T0 + 0.05, { type: "pad", f: NOTE("D3"), d: T1 - T0 - 0.5, v: 0.6 }); push(T0 + 0.05, { type: "pad", f: NOTE("A3"), d: T1 - T0 - 0.5, v: 0.5 }); push(T0 + 0.05, { type: "pad", f: NOTE("F4"), d: T1 - T0 - 0.5, v: 0.4 });
        [["D5", 0.8], ["A5", 1.2], ["G5", 0.6], ["F5", 0.6], ["E5", 0.6], ["D5", 2]].reduce((t, [n, d]) => { push(t, { type: "brass", f: NOTE(n), d: d * 0.95, v: 0.45 }); return t + d; }, T0 + 1.2);
        break;
      }
      case "melancholy": case "campGuitar": {
        const prog = type === "campGuitar" ? [["A2", "E3", "A3", "C4", "E4"], ["G2", "D3", "G3", "B3", "D4"], ["F2", "C3", "F3", "A3", "C4"], ["E2", "B2", "E3", "G#3", "B3"]] : [["D3", "A3", "D4", "F4", "A4"], ["Bb2", "F3", "Bb3", "D4", "F4"], ["G2", "D3", "G3", "Bb3", "D4"], ["A2", "E3", "A3", "C#4", "E4"]];
        const beat = 60 / (type === "campGuitar" ? 72 : 58); let t = T0 + 0.3;
        for (let bar = 0; t < T1; bar++) { const ch = prog[bar % 4]; const arp = [0, 2, 3, 4, 3, 2]; arp.forEach((ix, k) => push(t + k * beat * 2 / 3, { type: "pluck", f: NOTE(ch[ix]), d: 2.2, v: 0.5 })); push(t, { type: "pluck", f: NOTE(ch[0]) / 2, d: 3, v: 0.4 }); t += 4 * beat; }
        if (type === "melancholy") { const mel = [["A4", 3], ["F4", 1], ["G4", 2], ["E4", 2], ["D4", 4], [null, 4]]; let tm = T0 + 16 * beat; while (tm < T1) { for (const [n, d] of mel) { if (n) push(tm, { type: "whistle", f: NOTE(n), d: d * beat, v: 0.28 }); tm += d * beat; } } }
        break;
      }
      case "mystery": {
        const notes = ["D6", "F6", "A5", "E6", "C6", "Bb5", "G5", "A5"]; let t = T0 + 0.5, i = 0;
        while (t < T1) { push(t, { type: "celesta", f: NOTE(notes[i % notes.length]), d: 2.5, v: 0.35 }); t += 1.6 + (i % 3) * 0.4; i++; }
        for (let t2 = T0; t2 < T1; t2 += 8) push(t2 + 0.01, { type: "pad", f: NOTE(["D3", "Bb2", "G2", "A2"][Math.floor((t2 - T0) / 8) % 4]), d: 8.2, v: 0.4 });
        break;
      }
      case "adventure": { // galloping rhythm + whistled melody in D
        const beat = 60 / 104; let t = T0;
        const prog = [["D3", "A3", "D4", "F#4"], ["D3", "A3", "D4", "F#4"], ["C3", "G3", "C4", "E4"], ["G2", "D3", "G3", "B3"], ["D3", "A3", "D4", "F#4"], ["A2", "E3", "A3", "C#4"], ["G2", "D3", "G3", "B3"], ["A2", "E3", "A3", "C#4"]];
        for (let bar = 0; t < T1; bar++) { const ch = prog[bar % 8]; for (let k = 0; k < 4; k++) { const b = t + k * beat; push(b, { type: "pluck", f: NOTE(ch[0]) / (k % 2 ? 1 : 2), d: 0.5, v: 0.55 }); push(b + beat * 0.5, { type: "strum", chord: ch.map(NOTE), d: 0.3, v: 0.35 }); push(b + beat * 0.75, { type: "strum", chord: ch.map(NOTE), d: 0.25, v: 0.25 }); } t += 4 * beat; }
        const mel = [["A4", 1.5], ["D5", 0.5], ["F#5", 2], ["E5", 1], ["D5", 1], ["C5", 1.5], ["B4", 0.5], ["G4", 2], [null, 2], ["F#4", 1], ["A4", 1], ["D5", 2], ["C#5", 1.5], ["B4", 0.5], ["A4", 4], [null, 2]];
        let tm = T0 + 8 * beat; while (tm < T1) { for (const [n, d] of mel) { if (n) push(tm, { type: "whistle", f: NOTE(n), d: d * beat * 0.95, v: 0.38 }); tm += d * beat; } }
        break;
      }
      case "piano": case "pianoMuffled": { // honky-tonk saloon piano
        const beat = 60 / 132; let t = T0 + 0.2; const muf = type === "pianoMuffled";
        const prog = [["C3", ["E4", "G4", "C5"]], ["C3", ["E4", "G4", "C5"]], ["F2", ["F4", "A4", "C5"]], ["C3", ["E4", "G4", "C5"]], ["G2", ["D4", "G4", "B4"]], ["G2", ["F4", "G4", "B4"]], ["C3", ["E4", "G4", "C5"]], ["G2", ["D4", "F4", "B4"]]];
        const mel = ["E5", "G5", "A5", "G5", "E5", "C5", "D5", "E5", "F5", "A5", "C6", "A5", "G5", "E5", "C5", "D5", "G5", "F5", "D5", "B4", "C5", "E5", "G5", "C6", "B5", "G5", "F5", "D5", "C5", "D5", "E5", "C5"];
        for (let bar = 0; t < T1; bar++) { const [b, ch] = prog[bar % 8];
          for (let k = 0; k < 4; k++) { const tb = t + k * beat; if (k % 2 === 0) push(tb, { type: "piano", f: NOTE(b) * (k === 2 ? 1.5 : 1), d: 0.4, v: 0.5, muf }); else ch.forEach(n => push(tb, { type: "piano", f: NOTE(n), d: 0.25, v: 0.25, muf })); }
          for (let k = 0; k < 4; k++) push(t + k * beat + (k % 2 ? 0.06 : 0), { type: "piano", f: NOTE(mel[(bar * 4 + k) % mel.length]), d: 0.3, v: 0.32, muf });
          t += 4 * beat; }
        break;
      }
      case "heartbeat": { for (let t = T0; t < T1; t += 0.95) { push(t, { type: "thump", f: 55, v: 0.8 }); push(t + 0.22, { type: "thump", f: 50, v: 0.55 }); } break; }
      case "hooves": case "hoovesWalk": {
        const gal = type === "hooves", per = gal ? 0.42 : 0.62, offs = gal ? [0, 0.07, 0.15, 0.22] : [0, 0.155, 0.31, 0.465];
        for (let t = T0; t < T1; t += per) for (const [k, o] of offs.entries()) { push(t + o + hash1(t + k) * 0.015, { type: "hoof", v: 0.5 + 0.3 * hash1(t * 3 + k) }); push(t + o + 0.13 + hash1(t - k) * 0.02, { type: "hoof", v: 0.35 + 0.2 * hash1(t * 5 + k) }); }
        break;
      }
    }
  }

  // ---------- audio graph ----------
  attach(ctx) {
    this.ctx = ctx;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.25;
    this.master = ctx.createGain(); this.master.gain.value = 0.9; this.master.connect(comp); comp.connect(ctx.destination);
    this.music = ctx.createGain(); this.music.gain.value = 0.55; this.music.connect(this.master);
    this.sfx = ctx.createGain(); this.sfx.gain.value = 0.9; this.sfx.connect(this.master);
    this.amb = ctx.createGain(); this.amb.gain.value = 0.7; this.amb.connect(this.master);
    this.rev = ctx.createConvolver(); this.rev.buffer = this.impulse(3.2, 2.6); const rg = ctx.createGain(); rg.gain.value = 0.5; this.rev.connect(rg); rg.connect(this.master);
    this.revSend = ctx.createGain(); this.revSend.gain.value = 1; this.revSend.connect(this.rev);
    this.muffle = ctx.createBiquadFilter(); this.muffle.type = "lowpass"; this.muffle.frequency.value = 700; this.muffle.connect(this.music);
    const sr = ctx.sampleRate;
    this.white = this.noiseBuf(4, "white"); this.brown = this.noiseBuf(6, "brown");
    this.crackle = this.makeBuf(7, (d, sr) => { for (let i = 0; i < 120; i++) { const p = Math.floor(Math.random() * (d.length - 2000)), a = 0.2 + Math.random() * 0.8, len = 80 + Math.random() * 600; for (let k = 0; k < len; k++) d[p + k] += (Math.random() * 2 - 1) * a * Math.exp(-k / (len / 4)); } });
    this.crickets = this.makeBuf(5, (d, sr) => { for (let c = 0; c < 6; c++) { const f = 4000 + Math.random() * 1500, per = 0.5 + Math.random() * 0.6, ph = Math.random() * per, amp = 0.05 + Math.random() * 0.07; for (let i = 0; i < d.length; i++) { const t = i / sr, lt = (t + ph) % per; if (lt < 0.12) d[i] += Math.sin(TAU * f * t) * amp * (Math.sin(lt * TAU * 40) > 0 ? 1 : 0.1) * Math.sin(Math.PI * lt / 0.12); } } });
    this.birds = this.makeBuf(9, (d, sr) => { for (let b = 0; b < 9; b++) { const st = Math.random() * 8, n = 2 + Math.floor(Math.random() * 4), f0 = 2200 + Math.random() * 2400; for (let k = 0; k < n; k++) { const s = Math.floor((st + k * 0.16) * sr), len = Math.floor(0.11 * sr); let ph = 0; for (let i = 0; i < len && s + i < d.length; i++) { const p = i / len, f = f0 * (1 + 0.35 * Math.sin(p * Math.PI) * (k % 2 ? -1 : 1)); ph += TAU * f / sr; d[s + i] += Math.sin(ph) * 0.12 * Math.sin(Math.PI * p); } } } });
    this.crowdBuf = this.makeBuf(8, (d, sr) => { for (let v = 0; v < 14; v++) { let lp = 0, bp = 0; const fc = 300 + Math.random() * 500, a = 0.25 + Math.random() * 0.3, syl = 3 + Math.random() * 3, phase = Math.random() * 10; const k1 = Math.exp(-TAU * fc * 1.6 / sr), k2 = Math.exp(-TAU * fc * 0.6 / sr); for (let i = 0; i < d.length; i++) { const t = i / sr, env = Math.max(0, Math.sin(TAU * syl * t + phase) * Math.sin(TAU * 0.23 * t + v)) ; const x = Math.random() * 2 - 1; lp = lp * k1 + x * (1 - k1); bp = bp * k2 + lp * (1 - k2); d[i] += (lp - bp) * env * a * 3; } } });
  }
  makeBuf(sec, fn) { const sr = this.ctx.sampleRate, b = this.ctx.createBuffer(1, Math.floor(sr * sec), sr), d = b.getChannelData(0); fn(d, sr); // crossfade loop seam
    const xf = Math.floor(sr * 0.05); for (let i = 0; i < xf; i++) { const a = i / xf; d[i] = d[i] * a + d[d.length - xf + i] * (1 - a); } return b; }
  noiseBuf(sec, kind) { return this.makeBuf(sec, (d) => { let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (kind === "brown") { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; } }); }
  impulse(sec, decay) { const sr = this.ctx.sampleRate, len = Math.floor(sr * sec), b = this.ctx.createBuffer(2, len, sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); } return b; }

  // ---------- helpers ----------
  src(buf, loop = false, rate = 1) { const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = loop; s.playbackRate.value = rate; return s; }
  filt(type, f, q = 1) { const b = this.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
  gain(v = 1) { const g = this.ctx.createGain(); g.gain.value = v; return g; }
  env(g, when, a, peak, dec, sustain = 0.0001) { g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), when + a); g.gain.exponentialRampToValueAtTime(Math.max(sustain, 0.0001), when + a + dec); }
  noiseHit(when, { f = 1000, q = 1, type = "bandpass", a = 0.002, dec = 0.1, v = 0.5, dest = this.sfx, rev = 0, buf = this.white, rate = 1 } = {}) {
    const s = this.src(buf, false, rate), fl = this.filt(type, f, q), g = this.gain(0); s.connect(fl); fl.connect(g); g.connect(dest);
    if (rev) { const r = this.gain(rev); g.connect(r); r.connect(this.revSend); }
    this.env(g, when, a, v, dec); s.start(when, Math.random() * 2); s.stop(when + a + dec + 0.1); return fl;
  }
  tone(when, { f = 440, type = "sine", a = 0.005, dec = 0.3, v = 0.3, dest = this.sfx, rev = 0, f2, glide = 0.1 } = {}) {
    const o = this.ctx.createOscillator(), g = this.gain(0); o.type = type; o.frequency.setValueAtTime(f, when); if (f2) o.frequency.exponentialRampToValueAtTime(f2, when + glide);
    o.connect(g); g.connect(dest); if (rev) { const r = this.gain(rev); g.connect(r); r.connect(this.revSend); }
    this.env(g, when, a, v, dec); o.start(when); o.stop(when + a + dec + 0.1); return o;
  }

  // ---------- instruments & effects ----------
  play(e, when) {
    const g = (e.g ?? 0.7) * (e.fade ?? 1) * (e.v ?? 1), M = this.music;
    switch (e.type) {
      case "pluck": { const lp = this.filt("lowpass", 2600, 0.7); lp.frequency.setValueAtTime(3200, when); lp.frequency.exponentialRampToValueAtTime(700, when + 0.6); lp.connect(M); const r = this.gain(0.25); lp.connect(r); r.connect(this.revSend);
        for (const [tp, m, vv] of [["triangle", 1, 0.5], ["sawtooth", 1.003, 0.12], ["sine", 2, 0.12]]) this.tone(when, { f: e.f * m, type: tp, a: 0.003, dec: e.d, v: g * vv * 0.5, dest: lp }); break; }
      case "strum": e.chord.forEach((f, i) => this.play({ type: "pluck", f, d: e.d + 0.2, g: e.g, v: e.v * 0.6, fade: e.fade }, when + i * 0.012)); break;
      case "whistle": { const o = this.ctx.createOscillator(), vib = this.ctx.createOscillator(), vg = this.gain(e.f * 0.012), a = this.gain(0); o.type = "sine"; o.frequency.setValueAtTime(e.f * 0.985, when); o.frequency.linearRampToValueAtTime(e.f, when + 0.07);
        vib.frequency.value = 5.3; vib.connect(vg); vg.connect(o.frequency); o.connect(a); a.connect(M); const r = this.gain(0.55); a.connect(r); r.connect(this.revSend);
        a.gain.setValueAtTime(0.0001, when); a.gain.linearRampToValueAtTime(g * 0.32, when + 0.07); a.gain.setValueAtTime(g * 0.3, when + Math.max(0.08, e.d - 0.1)); a.gain.linearRampToValueAtTime(0.0001, when + e.d + 0.12);
        o.start(when); vib.start(when); o.stop(when + e.d + 0.2); vib.stop(when + e.d + 0.2); break; }
      case "piano": { const dest = e.muf ? this.muffle : M; for (const det of [1, 1.006]) this.tone(when, { f: e.f * det, type: "triangle", a: 0.002, dec: e.d + 0.3, v: g * 0.22, dest }); this.tone(when, { f: e.f * 2, type: "sine", a: 0.002, dec: 0.15, v: g * 0.08, dest }); break; }
      case "celesta": this.tone(when, { f: e.f, a: 0.002, dec: e.d, v: g * 0.25, dest: M, rev: 0.7 }); this.tone(when, { f: e.f * 4, a: 0.002, dec: 0.4, v: g * 0.06, dest: M, rev: 0.7 }); break;
      case "pad": { const lp = this.filt("lowpass", 900, 0.5), a = this.gain(0); lp.connect(a); a.connect(M); const r = this.gain(0.6); a.connect(r); r.connect(this.revSend);
        for (const det of [0.997, 1.003]) { const o = this.ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = e.f * det; o.connect(lp); o.start(when); o.stop(when + e.d + 0.1); }
        a.gain.setValueAtTime(0.0001, when); a.gain.linearRampToValueAtTime(g * 0.12, when + Math.min(2, e.d / 3)); a.gain.setValueAtTime(g * 0.12, when + e.d - Math.min(2, e.d / 3)); a.gain.linearRampToValueAtTime(0.0001, when + e.d); break; }
      case "brass": { const lp = this.filt("lowpass", 600, 1), a = this.gain(0); lp.frequency.setValueAtTime(500, when); lp.frequency.linearRampToValueAtTime(2200, when + 0.15); lp.connect(a); a.connect(M); const r = this.gain(0.6); a.connect(r); r.connect(this.revSend);
        for (const det of [1, 1.004, 0.5]) { const o = this.ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = e.f * det; o.connect(lp); o.start(when); o.stop(when + e.d + 0.4); }
        a.gain.setValueAtTime(0.0001, when); a.gain.linearRampToValueAtTime(g * 0.16, when + 0.08); a.gain.setValueAtTime(g * 0.14, when + e.d); a.gain.linearRampToValueAtTime(0.0001, when + e.d + 0.35); break; }
      case "timp": this.tone(when, { f: e.f * 1.3, f2: e.f, glide: 0.2, a: 0.005, dec: 2.5, v: g * 0.9, dest: M, rev: 0.5 }); this.noiseHit(when, { type: "lowpass", f: 300, dec: 0.6, v: g * 0.6, dest: M, rev: 0.6 }); break;
      case "thump": this.tone(when, { f: e.f * 1.4, f2: e.f, glide: 0.06, a: 0.004, dec: 0.22, v: g * 0.9, dest: M }); break;
      case "hoof": this.noiseHit(when, { type: "bandpass", f: 500 + 300 * hash1(when), q: 1.5, dec: 0.05, v: g * 0.6 }); this.tone(when, { f: 140, f2: 90, glide: 0.04, dec: 0.06, v: g * 0.35 }); break;
      case "step": this.noiseHit(when, { type: "lowpass", f: 400, dec: 0.08, v: g * 0.5 }); this.noiseHit(when + 0.01, { type: "bandpass", f: 2200 + e.v * 1500, q: 0.8, dec: 0.09, v: g * 0.25 }); break;
      // --- effects
      case "knock": this.tone(when, { f: 130, f2: 80, glide: 0.05, a: 0.002, dec: 0.12, v: g * 0.9, rev: 0.3 }); this.noiseHit(when, { type: "lowpass", f: 900, dec: 0.08, v: g * 0.8, rev: 0.3 }); break;
      case "doorOpen": case "creak": case "batwing": { const len = e.type === "batwing" ? 0.5 : e.type === "creak" ? 0.9 : 1.4; const o = this.ctx.createOscillator(), bp = this.filt("bandpass", 900, 4), a = this.gain(0); o.type = "sawtooth";
        for (let k = 0; k <= 12; k++) o.frequency.setValueAtTime(60 + 120 * Math.abs(Math.sin(k * 1.7)) + k * 6, when + k * len / 12);
        o.connect(bp); bp.connect(a); a.connect(this.sfx); const r = this.gain(0.3); a.connect(r); r.connect(this.revSend);
        a.gain.setValueAtTime(0.0001, when); a.gain.linearRampToValueAtTime(g * 0.35, when + 0.1); a.gain.linearRampToValueAtTime(0.0001, when + len); o.start(when); o.stop(when + len + 0.05);
        if (e.type === "batwing") this.play({ type: "creak", g: g * 0.6 }, when + 0.55); break; }
      case "doorClose": this.tone(when, { f: 90, f2: 50, glide: 0.1, a: 0.003, dec: 0.4, v: g, rev: 0.4 }); this.noiseHit(when, { type: "lowpass", f: 600, dec: 0.25, v: g * 0.7, rev: 0.4 }); this.noiseHit(when + 0.12, { type: "highpass", f: 3000, dec: 0.03, v: g * 0.3 }); break;
      case "clink": case "glass": { const fs = e.type === "clink" ? [2380, 3170, 4720, 6100] : [1800, 2900, 4100]; fs.forEach((f, i) => this.tone(when, { f, a: 0.001, dec: 0.25 + i * 0.05, v: g * 0.12, rev: 0.2 })); this.noiseHit(when, { type: "highpass", f: 4000, dec: 0.02, v: g * 0.3 }); break; }
      case "paper": case "rummage": case "blanket": case "canvas": case "leather": case "buckle": case "twine": case "dismount": case "standUp": case "chair": {
        const spec = { paper: [3500, 0.8, 7], rummage: [1800, 1.2, 9], blanket: [1200, 1.0, 5], canvas: [1500, 0.7, 6], leather: [900, 0.6, 5], buckle: [2600, 0.5, 4], twine: [2800, 0.6, 8], dismount: [500, 0.6, 3], standUp: [600, 0.6, 3], chair: [420, 0.7, 4] }[e.type];
        const [f, len, n] = spec; for (let k = 0; k < n; k++) this.noiseHit(when + (k / n) * len + Math.random() * 0.04, { type: "bandpass", f: f * (0.7 + Math.random() * 0.6), q: 0.9, a: 0.01, dec: 0.05 + Math.random() * 0.08, v: g * (0.25 + Math.random() * 0.25) });
        if (e.type === "buckle") this.play({ type: "clink", g: g * 0.4 }, when + 0.3); if (e.type === "dismount") this.play({ type: "step", g: g, v: 0.5 }, when + 0.45); break; }
      case "bookOpen": this.noiseHit(when, { type: "lowpass", f: 500, dec: 0.15, v: g * 0.6 }); this.play({ type: "paper", g: g * 0.6 }, when + 0.15); break;
      case "pageTurn": { const fl = this.noiseHit(when, { type: "bandpass", f: 1500, q: 0.8, a: 0.08, dec: 0.35, v: g * 0.45 }); fl.frequency.setValueAtTime(800, when); fl.frequency.exponentialRampToValueAtTime(4000, when + 0.4); break; }
      case "woodFall": [0, 0.13, 0.22, 0.38].forEach((d, i) => { this.noiseHit(when + d, { type: "bandpass", f: 500 + i * 120, q: 2, dec: 0.12, v: g * (0.9 - i * 0.18), rev: 0.4 }); this.tone(when + d, { f: 200 - i * 20, f2: 120, glide: 0.05, dec: 0.1, v: g * 0.4 }); }); break;
      case "twig": this.noiseHit(when, { type: "highpass", f: 1800, dec: 0.04, v: g * 0.8, rev: 0.4 }); this.noiseHit(when + 0.03, { type: "bandpass", f: 900, dec: 0.05, v: g * 0.5 }); break;
      case "stone": case "rockfall": { const n = e.type === "rockfall" ? 10 : 3; for (let k = 0; k < n; k++) this.noiseHit(when + k * 0.11 + Math.random() * 0.06, { type: "bandpass", f: 1200 + Math.random() * 1500, q: 3, dec: 0.06, v: g * 0.5, rev: 0.5 }); break; }
      case "whinny": { const o = this.ctx.createOscillator(), bp = this.filt("bandpass", 1400, 1.5), a = this.gain(0), lfo = this.ctx.createOscillator(), lg = this.gain(60); o.type = "sawtooth";
        o.frequency.setValueAtTime(520, when); o.frequency.linearRampToValueAtTime(980, when + 0.25); o.frequency.linearRampToValueAtTime(760, when + 0.8); o.frequency.linearRampToValueAtTime(420, when + 1.4);
        lfo.frequency.value = 22; lfo.connect(lg); lg.connect(o.frequency); o.connect(bp); bp.connect(a); a.connect(this.sfx); const r = this.gain(0.5); a.connect(r); r.connect(this.revSend);
        a.gain.setValueAtTime(0.0001, when); a.gain.linearRampToValueAtTime(g * 0.3, when + 0.1); a.gain.linearRampToValueAtTime(g * 0.2, when + 1.0); a.gain.linearRampToValueAtTime(0.0001, when + 1.5);
        o.start(when); lfo.start(when); o.stop(when + 1.6); lfo.stop(when + 1.6); this.play({ type: "snort", g: g * 0.6 }, when + 1.5); break; }
      case "snort": for (let k = 0; k < 3; k++) this.noiseHit(when + k * 0.07, { type: "bandpass", f: 500, q: 0.7, a: 0.01, dec: 0.08, v: g * 0.5, buf: this.brown }); break;
      case "rifleCock": this.noiseHit(when, { type: "highpass", f: 2500, dec: 0.03, v: g * 0.7 }); this.tone(when, { f: 2200, dec: 0.05, v: g * 0.1 }); this.noiseHit(when + 0.18, { type: "bandpass", f: 1800, q: 2, dec: 0.05, v: g * 0.8 }); this.tone(when + 0.18, { f: 1600, dec: 0.06, v: g * 0.12 }); break;
      case "gunshot": { this.noiseHit(when, { type: "lowpass", f: 3000, a: 0.001, dec: 0.25, v: g * 1.0, rev: 1.2 }); this.tone(when, { f: 120, f2: 40, glide: 0.2, a: 0.001, dec: 0.4, v: g * 0.8, rev: 0.8 });
        [0.45, 1.0, 1.7, 2.6].forEach((d, i) => this.noiseHit(when + d, { type: "lowpass", f: 900 - i * 150, a: 0.01, dec: 0.5, v: g * 0.35 / (i + 1), rev: 1 })); break; }
      case "boom": this.tone(when, { f: 70, f2: 32, glide: 1.2, a: 0.005, dec: 3.5, v: g * 1.0, dest: this.music, rev: 0.8 }); this.noiseHit(when, { type: "lowpass", f: 180, a: 0.005, dec: 2.5, v: g * 0.9, rev: 1, buf: this.brown }); this.noiseHit(when, { type: "highpass", f: 3000, a: 0.001, dec: 0.5, v: g * 0.2, rev: 1 }); break;
      case "sting": { const lp = this.filt("lowpass", 3000, 0.7), a = this.gain(0); lp.connect(a); a.connect(this.music); const r = this.gain(0.9); a.connect(r); r.connect(this.revSend);
        for (const f of [NOTE("D5"), NOTE("Eb5"), NOTE("A4"), NOTE("D4") * 1.003, NOTE("G#4")]) { const o = this.ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.connect(lp); o.start(when); o.stop(when + 3); }
        a.gain.setValueAtTime(0.0001, when); a.gain.linearRampToValueAtTime(g * 0.09, when + 0.08); a.gain.exponentialRampToValueAtTime(0.0001, when + 2.8);
        this.tone(when, { f: 55, f2: 45, glide: 1, dec: 2, v: g * 0.5, dest: this.music }); break; }
      case "riser": { const fl = this.noiseHit(when, { type: "bandpass", f: 400, q: 3, a: 2.5, dec: 0.4, v: g * 0.4, rev: 0.6 }); fl.frequency.setValueAtTime(300, when); fl.frequency.exponentialRampToValueAtTime(5000, when + 2.8); break; }
      case "thunder": { const s = this.src(this.brown), lp = this.filt("lowpass", 400, 0.5), a = this.gain(0); s.connect(lp); lp.connect(a); a.connect(this.sfx); const r = this.gain(0.6); a.connect(r); r.connect(this.revSend);
        a.gain.setValueAtTime(0.0001, when); a.gain.linearRampToValueAtTime(g * 1.6, when + 0.15); for (let k = 1; k < 8; k++) a.gain.linearRampToValueAtTime(g * (1.4 - k * 0.17) * (0.6 + 0.4 * Math.random()), when + 0.15 + k * 0.5); a.gain.linearRampToValueAtTime(0.0001, when + 5);
        s.start(when); s.stop(when + 5.2); this.noiseHit(when, { type: "highpass", f: 2000, dec: 0.3, v: g * 0.4, rev: 0.5 }); break; }
      case "owl": [0, 0.5, 0.8].forEach((d) => this.tone(when + d, { f: 390, f2: 360, glide: 0.3, a: 0.05, dec: 0.35, v: g * 0.15, rev: 0.7 })); break;
      case "laugh": for (let k = 0; k < 6; k++) this.noiseHit(when + k * 0.16, { type: "bandpass", f: 700 + (k % 2) * 200, q: 4, a: 0.02, dec: 0.1, v: g * 0.4 }); break;
    }
  }

  // ---------- continuous ambience beds ----------
  startBed(b, when) {
    const ctx = this.ctx, out = this.gain(0); out.connect(this.amb); const nodes = [out];
    const add = (n) => { nodes.push(n); return n; };
    const loop = (buf, rate = 1) => { const s = add(this.src(buf, true, rate)); s.start(when, Math.random() * buf.duration); return s; };
    const lfo = (freq, depth, param) => { const o = add(ctx.createOscillator()), g = add(this.gain(depth)); o.frequency.value = freq; o.connect(g); g.connect(param); o.start(when); };
    switch (b.type) {
      case "wind": { const s = loop(this.brown, 1), bp = add(this.filt("bandpass", 500, 0.6)); s.connect(bp); bp.connect(out); lfo(0.09, 250, bp.frequency); const s2 = loop(this.white), hp = add(this.filt("bandpass", 2500, 2)), g2 = add(this.gain(0.04)); s2.connect(hp); hp.connect(g2); g2.connect(out); lfo(0.13, 900, hp.frequency); break; }
      case "fire": case "fireLow": case "candle": { const k = b.type === "candle" ? 0.15 : b.type === "fireLow" ? 0.45 : 1; const c = loop(this.crackle), hp = add(this.filt("highpass", 900)), g1 = add(this.gain(0.8 * k)); c.connect(hp); hp.connect(g1); g1.connect(out);
        const r = loop(this.brown, 0.7), lp = add(this.filt("lowpass", 250)), g2 = add(this.gain(0.6 * k)); r.connect(lp); lp.connect(g2); g2.connect(out); break; }
      case "roomtone": { const s = loop(this.brown), lp = add(this.filt("lowpass", 160)), g1 = add(this.gain(0.5)); s.connect(lp); lp.connect(g1); g1.connect(out); break; }
      case "night": { const s = loop(this.crickets), g1 = add(this.gain(0.7)); s.connect(g1); g1.connect(out); break; }
      case "morning": { const s = loop(this.birds), g1 = add(this.gain(0.8)); s.connect(g1); g1.connect(out); const w = loop(this.brown), lp = add(this.filt("lowpass", 300)), g2 = add(this.gain(0.2)); w.connect(lp); lp.connect(g2); g2.connect(out); break; }
      case "crowd": { const s = loop(this.crowdBuf), g1 = add(this.gain(0.6)); s.connect(g1); g1.connect(out); const s2 = loop(this.crowdBuf, 0.93); s2.connect(g1); break; }
      case "stormRumble": { const s = loop(this.brown, 0.5), lp = add(this.filt("lowpass", 110)), g1 = add(this.gain(1.2)); s.connect(lp); lp.connect(g1); g1.connect(out); lfo(0.07, 0.6, g1.gain); break; }
      case "drone": case "tension": { // musical beds routed to the music bus
        out.disconnect(); out.connect(this.music); const r = add(this.gain(0.6)); out.connect(r); r.connect(this.revSend);
        const lp = add(this.filt("lowpass", b.type === "drone" ? 380 : 1500, 0.7)); lp.connect(out);
        const fs = b.type === "drone" ? [NOTE("D2"), NOTE("A2") * 1.002, NOTE("D3") * 0.998] : [NOTE("D5"), NOTE("Eb5"), NOTE("A4")];
        for (const f of fs) { const o = add(ctx.createOscillator()); o.type = "sawtooth"; o.frequency.value = f; const og = add(this.gain(b.type === "drone" ? 0.12 : 0.03)); o.connect(og); og.connect(lp); o.start(when); if (b.type === "tension") lfo(5.5 + Math.random(), 0.02, og.gain); }
        if (b.type === "drone") { lfo(0.05, 150, lp.frequency); const sub = add(ctx.createOscillator()); sub.frequency.value = NOTE("D1"); const sg = add(this.gain(0.2)); sub.connect(sg); sg.connect(out); sub.start(when); }
        break; }
    }
    return { out, nodes };
  }
  bedGain(b, t) {
    const lt = t - b.sceneStart; let g = b.g;
    if (Array.isArray(g)) { let v = g[0][1]; for (let i = 0; i < g.length - 1; i++) if (lt >= g[i][0] && lt < g[i + 1][0]) v = lerp(g[i][1], g[i + 1][1], (lt - g[i][0]) / (g[i + 1][0] - g[i][0])); if (lt >= g[g.length - 1][0]) v = g[g.length - 1][1]; g = v; }
    return g * clamp(Math.min((t - b.t0) / 1.5, (b.t1 - t) / 2.0));
  }

  // ---------- offline render of a time range (used for export / level checks) ----------
  renderRange(T0, T1, sr = 44100, lines = []) {
    const oc = new OfflineAudioContext(2, Math.ceil((T1 - T0) * sr), sr); this.attach(oc);
    for (const e of this.events) if (e.t >= T0 && e.t < T1) this.play(e, e.t - T0);
    for (const b of this.beds) {
      if (b.t1 <= T0 || b.t0 >= T1) continue;
      const st = Math.max(b.t0, T0), en = Math.min(b.t1, T1), h = this.startBed(b, st - T0), g = h.out.gain;
      g.setValueAtTime(0, st - T0); for (let t = st; t < en; t += 0.1) g.linearRampToValueAtTime(this.bedGain(b, t), t - T0); g.linearRampToValueAtTime(0, en - T0);
      h.nodes.forEach(n => { try { n.stop && n.stop(en - T0 + 0.05); } catch (e) { } });
    }
    const mg = this.music.gain; mg.setValueAtTime(0.55, 0);
    for (const L of lines) { if (L.T + L.dur < T0 || L.T > T1) continue; const a = Math.max(0, L.T - T0); mg.setTargetAtTime(0.33, a, 0.25); mg.setTargetAtTime(0.55, Math.max(a, L.T + L.dur + 0.3 - T0), 0.25); }
    return oc.startRendering();
  }

  // ---------- live transport ----------
  stopAll() { for (const [b, h] of this.active) this.killBed(h, 0.15); this.active.clear(); }
  killBed(h, fade) { const now = this.ctx.currentTime; try { h.out.gain.cancelScheduledValues(now); h.out.gain.setValueAtTime(h.out.gain.value, now); h.out.gain.linearRampToValueAtTime(0, now + fade); } catch (e) { } setTimeout(() => h.nodes.forEach(n => { try { n.stop && n.stop(); } catch (e) { } try { n.disconnect(); } catch (e) { } }), (fade + 0.2) * 1000); }
  seek(t) { this.stopAll(); let lo = 0; while (lo < this.events.length && this.events[lo].t < t) lo++; this.cursor = lo; }
  tick(t, playing) {
    if (!this.ctx || !playing) return;
    const now = this.ctx.currentTime, ahead = 0.25;
    while (this.cursor < this.events.length && this.events[this.cursor].t < t + ahead) {
      const e = this.events[this.cursor++]; if (e.t >= t - 0.08) { try { this.play(e, now + Math.max(0, e.t - t)); } catch (err) { console.warn(err); } }
    }
    for (const b of this.beds) {
      const on = t >= b.t0 && t < b.t1, h = this.active.get(b);
      if (on && !h) { const nh = this.startBed(b, now); this.active.set(b, nh); }
      else if (!on && h) { this.killBed(h, 0.3); this.active.delete(b); }
      if (on) { const hh = this.active.get(b); hh.out.gain.setTargetAtTime(this.bedGain(b, t), now, 0.12); }
    }
  }
}
