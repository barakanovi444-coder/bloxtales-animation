// Builds the global sound-event list from the shots and schedules it on any audio context.
import { FX, makeBus } from './sfx.js';

export function buildEvents(shots) {
  const events = []; let start = 0;
  for (const shot of shots) {
    const s0 = start;
    const S = {
      at: (t, name, o = {}) => events.push({ t: s0 + t, name, o }),
      // typing ticks for a Signal message typed at `cps` from local time `t`
      type: (text, t, cps = 18) => [...text].forEach((ch, i) => { if (ch !== ' ') events.push({ t: s0 + t + i / cps, name: 'tick', o: { gain: .09, f: 3000 + (i % 3) * 400 } }); }),
    };
    shot.sound?.(S);
    start += shot.duration;
  }
  return events.sort((a, b) => a.t - b.t);
}

// Schedule events at or after `from` (seconds of film time); `base` = context time that maps to `from`.
export function schedule(ac, events, from = 0, base = ac.currentTime, out) {
  const bus = makeBus(ac, out);
  for (const e of events) if (e.t >= from - .005) FX[e.name]?.(ac, bus, base + (e.t - from), e.o);
  return bus;
}

// Offline render → 16-bit stereo WAV (Uint8Array).
export async function renderWav(events, duration, rate = 48000) {
  const ac = new OfflineAudioContext(2, Math.ceil(duration * rate), rate);
  schedule(ac, events, 0, 0);
  const buf = await ac.startRendering();
  const n = buf.length, L = buf.getChannelData(0), R = buf.getChannelData(1);
  const out = new DataView(new ArrayBuffer(44 + n * 4));
  const str = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); str(8, 'WAVEfmt '); out.setUint32(16, 16, true);
  out.setUint16(20, 1, true); out.setUint16(22, 2, true); out.setUint32(24, rate, true); out.setUint32(28, rate * 4, true);
  out.setUint16(32, 4, true); out.setUint16(34, 16, true); str(36, 'data'); out.setUint32(40, n * 4, true);
  for (let i = 0, o = 44; i < n; i++, o += 4) {
    out.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true);
    out.setInt16(o + 2, Math.max(-1, Math.min(1, R[i])) * 32767, true);
  }
  return new Uint8Array(out.buffer);
}
