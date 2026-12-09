"""Synthesises the score + sound effects and mixes them under the voiceover.
usage: python3 audio.py cues.json vo_dir out.wav
"""
import json, sys, numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
rng = np.random.default_rng(7)
cues_path, vo_dir, out_path = sys.argv[1:4]
info = json.load(open(cues_path))
END = info['end']; SB = info['sb']; N = int((END + 0.5) * SR)

def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a=.005, r=.2):
    e = np.ones(n); A = max(1, int(a * SR)); R_ = max(1, min(n, int(r * SR)))
    e[:A] = np.linspace(0, 1, A); e[-R_:] *= np.linspace(1, 0, R_); return e
def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x)
def noise(d): return rng.standard_normal(int(d * SR))
def norm(x, p=1.0): m = np.max(np.abs(x)) + 1e-9; return x / m * p
def sweep(f0, f1, d, kind='exp'):
    t = t_(d); f = f0 * (f1 / f0) ** (t / d) if kind == 'exp' else np.linspace(f0, f1, len(t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
IR = (rng.standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / SR * 4.5)); IR = lp(IR, 6000); IR /= np.sqrt(np.sum(IR ** 2))
def reverb(x, wet=.25): y = signal.fftconvolve(x, IR)[:len(x) + int(1.6 * SR)]; z = np.zeros(len(y)); z[:len(x)] = x; return z + wet * y

# ---------------- SFX ----------------
def ping(f, d=.5, dec=8):
    t = t_(d); parts = [(1, 1), (2.76, .5), (5.4, .35), (8.93, .2)]
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dec * (1 + k * .3)) for k, a in parts)
def sfx(kind):
    if kind == 'impact':
        d = 1.8; t = t_(d); s = np.sin(2 * np.pi * np.cumsum(35 + 70 * np.exp(-t * 9)) / SR) * np.exp(-t * 2.6)
        n = lp(noise(d), 900) * np.exp(-t * 7) * .9; c = hp(noise(d), 2000) * np.exp(-t * 40) * .4
        return reverb(norm(s * 1.2 + n + c), .2)
    if kind == 'impact_soft':
        d = 1.0; t = t_(d); s = np.sin(2 * np.pi * np.cumsum(45 + 50 * np.exp(-t * 10)) / SR) * np.exp(-t * 5)
        return norm(s + lp(noise(d), 500) * np.exp(-t * 10) * .5) * .7
    if kind in ('coins', 'coin_ding'):
        d = 1.6 if kind == 'coins' else 1.2; out = np.zeros(int(d * SR))
        hits = [(0, 1)] if kind == 'coin_ding' else [(abs(rng.normal(.25, .2)), rng.uniform(.3, 1)) for _ in range(22)]
        for st, a in hits:
            i = int(min(st, d - .5) * SR); p = ping(rng.uniform(2400, 4200), .5 if kind == 'coins' else 1.1, 9 if kind == 'coins' else 4) * a
            out[i:i + len(p)] += p[:len(out) - i]
        return reverb(norm(hp(out, 900)), .3)
    if kind == 'coin_spin':
        d = 1.2; out = np.zeros(int(d * SR)); tt = 0; gap = .03
        while tt < 1.0: i = int(tt * SR); p = ping(3200 + rng.uniform(-200, 200), .15, 30) * (1 - tt); out[i:i + len(p)] += p[:len(out) - i]; tt += gap; gap = max(gap * .95, .012)
        return norm(hp(out, 1200)) * .8
    if kind == 'paper':
        d = .6; x = bp(noise(d), 1500, 7000) * np.abs(lp(noise(d), 30)) * 4; return norm(x * env(len(x), .02, .2)) * .6
    if kind == 'swish':
        d = .3; x = hp(noise(d), 2500) * np.sin(np.linspace(0, np.pi, int(d * SR))) ** 2; return norm(x) * .7
    if kind == 'whoosh':
        d = .7; x = noise(d); out = np.zeros_like(x); seg = 512; t = np.arange(len(x)) / len(x)
        for i in range(0, len(x), seg):
            fc = 250 + 2200 * np.sin(np.pi * t[i]) ** 2; sos = signal.butter(2, [fc * .6, fc * 1.6], 'band', fs=SR, output='sos'); out[i:i + seg] = signal.sosfilt(sos, x[i:i + seg])
        out = lp(out, 5000) * np.sin(np.pi * t) ** 1.5; return norm(out) * .9
    if kind == 'stamp':
        d = .6; t = t_(d); s = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 16) + lp(noise(d), 1800) * np.exp(-t * 30) * .8
        return reverb(norm(s), .15)
    if kind == 'crack':
        d = .9; out = np.zeros(int(d * SR))
        for k in range(14): i = int(abs(rng.normal(.05, .08)) * SR); b = hp(noise(.04), 1500) * np.exp(-np.arange(int(.04 * SR)) / SR * 120); out[i:i + len(b)] += b * rng.uniform(.4, 1)
        t = t_(d); out += np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 6) * .25 + lp(noise(d), 300) * np.exp(-t * 8) * .5
        return reverb(norm(out), .3)
    if kind == 'quill':
        d = 1.3; t = t_(d); x = bp(noise(d), 2500, 8000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * t + 3 * np.sin(2 * np.pi * 2 * t)))) * np.abs(lp(noise(d), 40)) * 3
        return norm(x * env(len(x), .05, .3)) * .5
    if kind == 'shimmer':
        d = 1.6; out = np.zeros(int(d * SR)); notes = [1174.7, 1396.9, 1760, 2349.3, 2793.8]
        for k in range(9): i = int(k * .07 * SR); p = ping(notes[k % 5] * rng.choice([1, 2]), 1.0, 4.5) * (1 - k * .06); out[i:i + len(p)] += p[:len(out) - i]
        return reverb(norm(out), .6) * .55
    if kind == 'pop':
        d = .14; t = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(np.linspace(300, 900, len(t))) / SR) * np.exp(-t * 25)) * .7
    if kind == 'tunnel':
        d = 1.6; t = t_(d); x = noise(d); y = bp(x, 200, 3000) * (np.sin(np.pi * t / d) ** 2)
        w = np.sin(2 * np.pi * np.cumsum(300 + 900 * t / d + 80 * np.sin(2 * np.pi * 9 * t)) / SR) * .3 * (t / d)
        ticks = np.zeros_like(t); per = .09
        for k in range(int(d / per)): i = int(k * per * SR); ticks[i:i + 300] += hp(noise(300 / SR), 3000) * .5
        return reverb(norm(y + w + ticks), .4)
    if kind == 'birds':
        d = 2.5; out = np.zeros(int(d * SR))
        for k in range(8):
            st = rng.uniform(0, 2.0); cd = rng.uniform(.06, .14); tt = t_(cd); f = rng.uniform(2800, 4200)
            ch = np.sin(2 * np.pi * np.cumsum(f + 900 * np.sin(2 * np.pi * 30 * tt)) / SR) * np.sin(np.pi * tt / cd)
            i = int(st * SR); out[i:i + len(ch)] += ch * rng.uniform(.3, .8)
        return reverb(out, .4) * .4
    if kind == 'anvil':
        d = 1.2; t = t_(d); parts = [(523, 1), (1187, .7), (1980, .5), (2960, .4), (4170, .25)]
        x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * (4 + f / 900)) for f, a in parts) + hp(noise(d), 2000) * np.exp(-t * 60) * 1.5
        return reverb(norm(x), .35)
    if kind == 'flip':
        d = .25; out = np.zeros(int(d * SR))
        for st in (0, .07): i = int(st * SR); b = bp(noise(.03), 800, 5000) * np.exp(-np.arange(int(.03 * SR)) / SR * 150); out[i:i + len(b)] += b
        return norm(out) * .6
    if kind == 'heartbeat':
        d = 2.4; out = np.zeros(int(d * SR))
        for b in np.arange(0, 2.2, .8):
            for off, a in ((0, 1), (.2, .7)):
                tt = t_(.25); th = np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 18) * a; i = int((b + off) * SR); out[i:i + len(th)] += th
        return norm(lp(out, 200))
    if kind == 'rattle':
        d = .8; out = np.zeros(int(d * SR))
        for k in range(14): i = int(k * .05 * SR + rng.uniform(0, .015) * SR); tt = t_(.06); kn = bp(noise(.06), 300, 2500) * np.exp(-tt * 70) + np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 40) * .5; out[i:i + len(kn)] += kn * rng.uniform(.4, 1)
        return norm(out) * .8
    if kind == 'creak':
        d = 1.1; t = t_(d); f = 90 + 40 * np.sin(2 * np.pi * 1.3 * t) + 15 * np.sin(2 * np.pi * 7 * t)
        saw = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * (np.sin(2 * np.pi * 23 * t) > .3))
        return reverb(norm(bp(saw, 300, 2500) * env(len(t), .05, .3)), .3) * .7
    if kind == 'steps':
        d = 1.8; out = np.zeros(int(d * SR))
        for k in range(5): i = int(k * .34 * SR); tt = t_(.12); s = lp(noise(.12), 1800) * np.exp(-tt * 45) + np.sin(2 * np.pi * 110 * tt) * np.exp(-tt * 30) * .5; out[i:i + len(s)] += s
        return norm(out) * .6
    if kind == 'buzzer':
        d = .45; t = t_(d); x = (signal.square(2 * np.pi * 140 * t) + signal.square(2 * np.pi * 147 * t)) * env(len(t), .01, .08)
        return norm(lp(x, 2500)) * .45
    if kind == 'waves':
        d = 3.5; t = t_(d); x = lp(noise(d), 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * .5 * t)) * env(len(t), .6, 1.2)
        return norm(x) * .55
    if kind == 'scan':
        d = .7; t = t_(d); x = sweep(700, 2600, d) * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * t)) * env(len(t), .02, .15)
        return reverb(norm(x), .3) * .35
    if kind == 'scratch':
        d = .55; t = t_(d); x = noise(d); fm = 1200 + 1000 * np.sin(2 * np.pi * 9 * t * (1 + t))
        out = np.zeros_like(x); seg = 256
        for i in range(0, len(x), seg): fc = fm[i]; out[i:i + seg] = signal.sosfilt(signal.butter(2, [fc * .7, fc * 1.4], 'band', fs=SR, output='sos'), x[i:i + seg])
        return norm(out * env(len(t), .01, .15)) * .9
    if kind == 'drone_hit':
        d = 2.6; t = t_(d); x = sum(np.sin(2 * np.pi * f * t) for f in (36.7, 55, 73.4, 110.1)) * np.exp(-t * 1.2) + lp(noise(d), 200) * np.exp(-t * 3)
        return reverb(norm(x), .5) * .9
    if kind == 'press':
        d = 2.7; out = np.zeros(int(d * SR))
        for k in range(8): i = int(k * .33 * SR); tt = t_(.25); th = np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 20) + bp(noise(.25), 1500, 6000) * np.exp(-tt * 30) * .6; out[i:i + len(th)] += th
        out += bp(noise(d), 2000, 8000) * .05
        return norm(out) * .7
    if kind == 'roots':
        d = 2.6; t = t_(d); x = lp(noise(d), 160) * env(len(t), .4, .8) * 2
        for k in range(30): i = int(rng.uniform(0, 2.3) * SR); b = bp(noise(.03), 600, 3000) * np.exp(-np.arange(int(.03 * SR)) / SR * 90); x[i:i + len(b)] += b * .5
        return norm(x) * .8
    if kind == 'twist':
        d = 1.4; t = t_(d); x = bp(noise(d), 300, 6000) * (t / d) ** 2 + sweep(120, 1200, d) * .4 * (t / d) + np.sin(2 * np.pi * 6 * t) * 0
        return reverb(norm(x * (0.6 + 0.4 * np.sin(2 * np.pi * (4 + 10 * t) * t))), .3)
    if kind == 'riser':
        d = 1.6; t = t_(d); x = bp(noise(d), 500, 9000) * (t / d) ** 2.5 + sweep(200, 1600, d) * .35 * (t / d) ** 2
        return norm(x) * .8
    if kind == 'riser_short':  # falling whistle of the $ dropping in
        d = .6; t = t_(d); x = sweep(2400, 500, d) * .6 * env(len(t), .02, .05) + hp(noise(d), 1500) * (t / d) ** 2 * .5
        return norm(x) * .7
    raise ValueError(kind)

# ---------------- MUSIC ----------------
mus = np.zeros(N)
def add(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    n = min(len(x), len(buf) - i); buf[i:i + n] += x[:n] * g
def midi(n): return 440 * 2 ** ((n - 69) / 12)
BPM = 100; BEAT = 60 / BPM; BAR = BEAT * 4
# progression (Dm  Bb  Gm  A) ; finale (D  Bb  F  C -> D)
prog_minor = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]
prog_final = [[50, 54, 57], [46, 50, 53], [41, 45, 48], [48, 52, 55]]
def section_gain(t):  # intensity map 0..1
    pts = [(0, .9), (5.7, .45), (12.3, .75), (16.8, .7), (23.4, .25), (25.7, .55), (31, .7), (35, .8), (42.4, .0), (43.3, .35), (45.6, .45), (50.6, .75), (56.1, .9), (57.4, .95), (65.1, 1.0), (END, 1.0)]
    xs, ys = zip(*pts); return np.interp(t, xs, ys)
def pad_note(f, d, bright=.3):
    t = t_(d); x = sum(signal.sawtooth(2 * np.pi * f * dt * t) for dt in (1, 1.004, .996)) / 3
    x = lp(x, 600 + 2500 * bright); return x * env(len(t), .4, .6)
def pluck(f, d=.35):
    t = t_(d); x = signal.sawtooth(2 * np.pi * f * t) * np.exp(-t * 9) + np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 14) * .4; return lp(x, 3200)
def bell(f, d=2.0):
    t = t_(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.5 + k)) for k, a in ((1, 1), (2.01, .4), (3.0, .25), (4.2, .1)))
def timp(f, d=1.2):
    t = t_(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .3 * np.exp(-t * 20))) / SR) * np.exp(-t * 3.5) + lp(noise(d), 300) * np.exp(-t * 20) * .3

pad = np.zeros(N); arp = np.zeros(N); perc = np.zeros(N); bells = np.zeros(N); bass = np.zeros(N); tick = np.zeros(N)
nb = int(END / BAR) + 2
FIN = SB[14]
for b in range(nb):
    t0 = b * BAR; chord = (prog_final if t0 >= FIN - .01 else prog_minor)[b % 4]
    for n in chord: add(pad, pad_note(midi(n), BAR + .6, .25 + .5 * (t0 > FIN)), t0, .22)
    add(bass, lp(signal.sawtooth(2 * np.pi * midi(chord[0] - 12) * t_(BAR)) * env(int(BAR * SR), .05, .3), 300), t0, .35)
    # ostinato eighths
    for k in range(8):
        tt = t0 + k * BEAT / 2; nn = chord[[0, 1, 2, 1, 0, 2, 1, 2][k]] + 12
        add(arp, pluck(midi(nn)), tt, .16 * (1.2 if k % 2 == 0 else .8))
    # percussion: low drum on 1 & 3, rim on off-beats
    for k in range(4):
        tt = t0 + k * BEAT
        add(perc, timp(55 if k % 2 == 0 else 49, .8), tt, .35 if k % 2 == 0 else .2)
        add(perc, hp(noise(.05), 4000) * np.exp(-np.arange(int(.05 * SR)) / SR * 80), tt + BEAT / 2, .12)
# mystery bells + clock tick (sections where tension sits)
for st, en in ((5.8, 12.2), (23.4, 25.7), (43.3, 50.6)):
    t = st; k = 0
    while t < en: add(bells, bell(midi([74, 77, 81, 76, 74, 72][k % 6])), t, .18); t += BEAT * 2; k += 1
    t = st
    while t < en: add(tick, hp(noise(.02), 3500) * np.exp(-np.arange(int(.02 * SR)) / SR * 200), t, .35 if int(t / BEAT) % 2 else .22); t += BEAT
# finale brass-ish swell & big final chord
fin = t_(END - FIN + .5); sw = sum(signal.sawtooth(2 * np.pi * midi(n) * fin) for n in (62, 66, 69, 74)) / 4
add(pad, lp(sw, 2200) * np.minimum(1, fin / 2.0) * .22, FIN)
add(perc, timp(49, 2.5), info['cues'][-2]['t'], .8)

tt = np.arange(N) / SR; g = section_gain(tt)
# arp/perc only in driving sections
drive = np.interp(tt, [0, 5.7, 5.8, 12.3, 12.4, 23.3, 23.4, 25.7, 25.8, 42.4, 42.41, 50.6, 50.7, 70, END + 1], [1, 1, .25, .25, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, .0])
mystery = np.interp(tt, [0, 42.4, 42.41, 43.3, 43.31, 50.6, 50.7, END + 1], [1, 1, 0, 0, 1, 1, 1, 1])
music = pad * g * mystery + bass * g * mystery + arp * g * drive + perc * g * drive * 1.0 + bells * mystery + tick
# tape-stop at "But wait": cut music hard at SB[8]
cut = np.ones(N); i0 = int(SB[8] * SR); i1 = int(SB[9] * SR); cut[i0:i1] = 0; ramp = int(.25 * SR); cut[i0 - ramp:i0] = np.linspace(1, 0, ramp) ** .5
music *= cut
# final fade
fo = np.clip((END - tt) / 1.2, 0, 1); music *= fo
music = reverb(music, .18)[:N]

# ---------------- SFX bus ----------------
fx = np.zeros(N)
for c in info['cues']:
    add(fx, sfx(c['type']), c['t'], c['vol'] * .55)

# ---------------- VO ----------------
vo = np.zeros(N)
import glob, os
TLJ = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'timeline.json')))
for L in TLJ:
    sr, x = wavfile.read(f"{vo_dir}/p_{L['i'] + 1}.wav"); x = x.astype(np.float64) / 32768
    if x.ndim > 1: x = x.mean(1)
    add(vo, x, L['start'])
vo = hp(vo, 90); vo = vo + bp(vo, 2500, 5000) * .35 + lp(vo, 200) * .25
vo = norm(vo, .9)
# sidechain duck
cs = np.cumsum(np.concatenate([[0], np.abs(vo)])); venv = np.zeros(N); venv[1200:N - 1200] = (cs[2400:N] - cs[:N - 2400]) / 2400; venv = np.clip(venv / (np.percentile(venv, 95) + 1e-9), 0, 1)
venv = lp(venv, 4)
duck = 1 - .55 * venv
music = norm(music, .55) * duck
fx = norm(fx, .8) * (1 - .25 * venv)
mix = vo * 1.0 + music * .6 + fx * .65
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
# stereo: slight widen on music via delay
L = mix + np.roll(music, 240) * .05; Rr = mix - np.roll(music, 240) * .05
st = np.stack([L, Rr], 1); st = st / np.max(np.abs(st)) * .95
wavfile.write(out_path, SR, (st * 32767).astype(np.int16))
print('wrote', out_path, len(st) / SR)
