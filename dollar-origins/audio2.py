"""Scene 2 soundtrack: score + mining / forge / minting SFX + voiceover.
Reuses the helper and SFX library from audio.py (everything above its MUSIC section).
usage: python3 audio2.py cues2.json vo out.wav
"""
import os, sys, json, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'audio.py')).read().split('# ---------------- MUSIC')[0]
exec(src)  # defines SR, helpers, sfx(), and reads cues_path/END/SB from sys.argv
from scipy.io import wavfile

def sfx2(kind):
    if kind == 'crack_glow':
        d = 1.0; t = t_(d); x = sum(np.sin(2 * np.pi * f * t) for f in (220, 330.5, 440.7)) * .2 * (t / d) + hp(noise(d), 4000) * .15 * (t / d) ** 2
        return reverb(x * env(len(t), .3, .05), .5)
    if kind == 'pickaxe':
        d = .5; t = t_(d); x = ping(1650, d, 22) * .7 + bp(noise(d), 800, 4000) * np.exp(-t * 60) * 1.2
        return reverb(norm(x), .35) * .7
    if kind == 'anvil_small': return sfx('anvil') * .7
    if kind == 'cart':
        d = 3.5; t = t_(d); x = lp(noise(d), 220) * 1.5
        for k in range(int(d / .23)): i = int(k * .23 * SR); b = bp(noise(.04), 300, 2500) * np.exp(-np.arange(int(.04 * SR)) / SR * 90); x[i:i + len(b)] += b * .8
        return norm(x * env(len(t), .4, .8)) * .5
    if kind == 'crowd':
        d = 3.7; t = t_(d); x = np.zeros(len(t))
        for k in range(7):  # overlapping "voices": noise through moving vowel formants
            f1 = rng.uniform(350, 800); mod = 1 + .35 * np.sin(2 * np.pi * rng.uniform(2, 5) * t + k)
            v = bp(noise(d), f1 * .8, f1 * 1.6) * mod * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(.3, 1.2) * t + k) ** 2)
            x += v
        return norm(lp(x, 2500) * env(len(t), .5, .8)) * .5
    if kind == 'fire':
        d = 2.0; t = t_(d); x = lp(noise(d), 500) * .8
        for k in range(40): i = int(rng.uniform(0, d - .02) * SR); b = hp(noise(.008), 2000) * rng.uniform(.3, 1); x[i:i + len(b)] += b
        return norm(x * env(len(t), .2, .5)) * .7
    if kind == 'pour':
        d = .8; t = t_(d); x = lp(noise(d), 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t)) + bp(noise(d), 2000, 6000) * .3
        for k in range(18): i = int(rng.uniform(0, d - .05) * SR); f = rng.uniform(200, 500); b = np.sin(2 * np.pi * np.cumsum(np.linspace(f, f * 2, int(.04 * SR))) / SR) * np.hanning(int(.04 * SR)); x[i:i + len(b)] += b * .6
        return norm(x * env(len(t), .05, .25)) * .8
    if kind == 'sizzle':
        d = 1.2; t = t_(d); x = hp(noise(d), 3000) * np.exp(-t * 2.5) * (0.7 + 0.3 * np.abs(lp(noise(d), 60)) * 3)
        return norm(x) * .55
    if kind == 'stamp_metal':
        d = 1.8; t = t_(d); x = sfx('anvil')[:len(t)] * .9
        x[:len(t)] += np.sin(2 * np.pi * np.cumsum(60 + 60 * np.exp(-t * 15)) / SR) * np.exp(-t * 6) * .9
        return reverb(norm(x), .3)
    if kind == 'transform':
        d = 1.0; t = t_(d); x = (bp(noise(d), 800, 8000) * (t / d) ** 2 + sweep(300, 2400, d) * .4 * (t / d)) * env(len(t), .02, .03)
        return reverb(norm(x), .4)
    return sfx(kind)

N2 = int((END + .3) * SR); fx = np.zeros(N2); mus = np.zeros(N2)
def add(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    n = min(len(x), len(buf) - i); buf[i:i + n] += x[:n] * g
for c in info['cues']: add(fx, sfx2(c['type']), c['t'], c['vol'] * .55)

# ---------- score: 100 bpm, D minor; drives through town + mint, ends unresolved on A ----------
def midi(n): return 440 * 2 ** ((n - 69) / 12)
BEAT = .6; BAR = 2.4
def pad_note(f, d, br=.3):
    t = t_(d); x = sum(signal.sawtooth(2 * np.pi * f * k * t) for k in (1, 1.004, .996)) / 3; return lp(x, 600 + 2500 * br) * env(len(t), .3, .5)
def pluck(f, d=.35): t = t_(d); return lp(signal.sawtooth(2 * np.pi * f * t) * np.exp(-t * 9) + np.sin(4 * np.pi * f * t) * np.exp(-t * 14) * .4, 3200)
def bell(f, d=2.0): t = t_(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.5 + k)) for k, a in ((1, 1), (2.01, .4), (3.0, .25), (4.2, .1)))
def timp(f, d=1.0): t = t_(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .3 * np.exp(-t * 20))) / SR) * np.exp(-t * 3.5) + lp(noise(d), 300) * np.exp(-t * 20) * .3
SBs = info['sb']; T_MAP, T_TOWN, T_MINT, T_HERO, T_MORPH = SBs[1:6]; T_MYS = T_MORPH + 1.45
chords = [[50, 53, 57], [46, 50, 53], [41, 45, 48], [48, 52, 55]]  # Dm Bb F C
t0 = T_MAP; b = 0
while t0 < T_MORPH:
    ch = chords[b % 4]
    for n in ch: add(mus, pad_note(midi(n), BAR + .5, .2 + .3 * (t0 > T_TOWN)), t0, .2)
    add(mus, lp(signal.sawtooth(2 * np.pi * midi(ch[0] - 12) * t_(BAR)) * env(int(BAR * SR), .05, .3), 300), t0, .3)
    for k in range(8):
        tt = t0 + k * BEAT / 2
        if tt >= T_MORPH: break
        add(mus, pluck(midi(ch[[0, 1, 2, 1, 0, 2, 1, 2][k]] + 12)), tt, (.08 if tt < T_TOWN else .15) * (1.2 if k % 2 == 0 else .8))
    for k in range(4):
        tt = t0 + k * BEAT
        if T_TOWN <= tt < T_MORPH: add(mus, timp(55 if k % 2 == 0 else 49), tt, .4 if tt >= T_MINT else .28)
    t0 += BAR; b += 1
for k, n in enumerate([74, 77, 81, 79]): add(mus, bell(midi(n)), T_HERO + k * BEAT * 2, .2)
add(mus, timp(41, 2.5), 0.0, .7)  # opening low hit
# bridge from Part 1: carry its closing D-major chord across the join, then let it dissolve into the crack
for n in (50, 54, 57, 62): add(mus, pad_note(midi(n), 1.6, .35) * np.linspace(1, 0, int(1.6 * SR)) ** 1.5, 0.0, .22)
# mystery: low D drone + unresolved A (dominant) bell
td = t_(END - T_MYS + .3); dr = sum(np.sin(2 * np.pi * f * td) for f in (36.7, 55.0, 73.4)) * env(len(td), .6, .6) * .25
add(mus, dr, T_MYS - .2); add(mus, bell(midi(69), 2.5), T_MYS + .3, .35); add(mus, bell(midi(73), 2.0), T_MYS + 1.1, .25)

# ---------- voice ----------
vo = np.zeros(N2)
for L in info['vo']:
    sr, x = wavfile.read(os.path.join(sys.argv[2], L['file'])); x = x.astype(np.float64) / 32768
    add(vo, x.mean(1) if x.ndim > 1 else x, L['start'])
vo = hp(vo, 90); vo = vo + bp(vo, 2500, 5000) * .35 + lp(vo, 200) * .25; vo = norm(vo, .9)
cs = np.cumsum(np.concatenate([[0], np.abs(vo)])); venv = np.zeros(N2); venv[1200:N2 - 1200] = (cs[2400:N2] - cs[:N2 - 2400]) / 2400
venv = lp(np.clip(venv / (np.percentile(venv, 95) + 1e-9), 0, 1), 4)
mus = reverb(mus, .18)[:N2]; mus = norm(mus, .55) * (1 - .55 * venv); fx = norm(fx, .8) * (1 - .25 * venv)
tt = np.arange(N2) / SR; fade = np.clip((END - tt) / .5, 0, 1)
mix = (vo + mus * .6 + fx * .65) * fade
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
st = np.stack([mix + np.roll(mus, 240) * .05 * fade, mix - np.roll(mus, 240) * .05 * fade], 1); st = st / np.max(np.abs(st)) * .95
wavfile.write(sys.argv[3], SR, (st[:int(END * SR)] * 32767).astype(np.int16)); print('wrote', sys.argv[3], END)
