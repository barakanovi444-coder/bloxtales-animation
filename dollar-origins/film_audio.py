"""Soundtrack for the whole film: one continuous score that follows the 8 scenes, every SFX cue, all narration.
usage: python3 film_audio.py film_cues.json vo out.wav
"""
import os, sys, json, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'audio2.py')).read().split('\nN2 = int(')[0])   # helpers + sfx() + sfx2()
from scipy.io import wavfile
FILM = json.load(open(os.path.join(HERE, 'film_timeline.json')))
SC = FILM['scenes']; L = {l['i']: l for l in FILM['lines']}; BR = FILM['bridge']
END = info['end']; NN = int((END + .3) * SR); tt = np.arange(NN) / SR

def add(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf) or i < 0: return
    n = min(len(x), len(buf) - i); buf[i:i + n] += x[:n] * g
def midi(n): return 440 * 2 ** ((n - 69) / 12)
def pad_note(f, d, br=.3):
    t = t_(d); x = sum(signal.sawtooth(2 * np.pi * f * k * t) for k in (1, 1.004, .996)) / 3; return lp(x, 600 + 2500 * br) * env(len(t), .3, .5)
def pluck(f, d=.35): t = t_(d); return lp(signal.sawtooth(2 * np.pi * f * t) * np.exp(-t * 9) + np.sin(4 * np.pi * f * t) * np.exp(-t * 14) * .4, 3200)
def bell(f, d=2.0): t = t_(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.5 + k)) for k, a in ((1, 1), (2.01, .4), (3.0, .25), (4.2, .1)))
def timp(f, d=1.0): t = t_(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .3 * np.exp(-t * 20))) / SR) * np.exp(-t * 3.5) + lp(noise(d), 300) * np.exp(-t * 20) * .3

# ---- key moments (film clock) ----
S1, S2, S3, S4N, S5N, S6N, S4, S5 = SC[:8]       # S4N = First American Dollar; S5N = Dollar Goes Global; S6N = Gold Window Closes; S4 = mystery; S5 = twist
tTunnel = BR['start'] - .1
s2 = lambda x: S2 + x
TOWN, MORPH = s2(3.75), s2(11.75)
WAIT0, WAIT1 = S4, L[9]['start'] - .1          # "But wait…" freeze: music stops
PRINT = L[11]['start'] - .2                      # printing press / roots build
FINALE = L[14]['start'] - 1.0
BEAT = .6; BAR = 2.4
MINOR = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]   # Dm Bb Gm A
HEROIC = [[50, 53, 57], [46, 50, 53], [41, 45, 48], [48, 52, 55]]  # Dm Bb F C
MAJOR = [[50, 54, 57], [46, 50, 53], [41, 45, 48], [48, 52, 55]]   # D Bb F C
MARCH = [[50, 54, 57], [43, 47, 50], [45, 49, 52], [50, 54, 57]]   # D G A D: 1790s fife-and-drum
GRAND = [[46, 50, 53], [43, 46, 50], [39, 43, 46], [41, 45, 48]]   # Bb Gm Eb F: 1940s newsreel / documentary
pad = np.zeros(NN); bass = np.zeros(NN); arp = np.zeros(NN); perc = np.zeros(NN); bells = np.zeros(NN); tick = np.zeros(NN)
for b in range(int(END / BAR) + 1):
    t0 = b * BAR
    prog_ = MAJOR if t0 >= FINALE - .01 else MARCH if S4N - .01 <= t0 < S5N - .01 else GRAND if S5N - .01 <= t0 < S6N - .01 else HEROIC if S2 <= t0 < S4N - .01 else MINOR   # Europe + the silver voyage: heroic
    ch = prog_[b % 4]
    for n in ch: add(pad, pad_note(midi(n), BAR + .5, .25 + .45 * (t0 >= FINALE)), t0, .2)
    add(bass, lp(signal.sawtooth(2 * np.pi * midi(ch[0] - 12) * t_(BAR)) * env(int(BAR * SR), .05, .3), 300), t0, .32)
    for k in range(8): add(arp, pluck(midi(ch[[0, 1, 2, 1, 0, 2, 1, 2][k]] + 12)), t0 + k * BEAT / 2, .15 * (1.2 if k % 2 == 0 else .8))
    for k in range(4):
        add(perc, timp(55 if k % 2 == 0 else 49, .8), t0 + k * BEAT, .35 if k % 2 == 0 else .2)
        add(perc, hp(noise(.05), 4000) * np.exp(-np.arange(int(.05 * SR)) / SR * 80), t0 + k * BEAT + BEAT / 2, .12)
# mystery passages: bells + clock ticks
for st, en in ((L[1]['start'] - .2, tTunnel), (MORPH + 1.4, S3), (L[9]['start'] - .2, PRINT)):
    t, k = st, 0
    while t < en: add(bells, bell(midi([74, 77, 81, 76, 74, 72][k % 6])), t, .18); t += BEAT * 2; k += 1
    t = st
    while t < en: add(tick, hp(noise(.02), 3500) * np.exp(-np.arange(int(.02 * SR)) / SR * 200), t, .3); t += BEAT
# Scene 4: fife-and-drum march in D major for the founding era
hist = np.zeros(NN); Y92 = [l for l in FILM['scene4'] if 'Then came' in l['text']][0]['start']
FIFE = [74, 76, 78, 81, 79, 78, 76, 74, 76, 78, 79, 81, 83, 81, 78, 76, 74, 78, 81, 86, 85, 81, 79, 76, 78, 76, 74, 73, 74, 0, 74, 0]
def fife(f, d):
    t = t_(d); v = 1 + .006 * np.sin(2 * np.pi * 5.5 * t); ph = 2 * np.pi * f * np.cumsum(v) / SR
    return (np.sin(ph) + .25 * np.sin(2 * ph) + .08 * np.sin(3 * ph) + .04 * hp(noise(d), 3000)) * env(len(t), .02, .25)
def snare(d=.12):
    t = t_(d); return (bp(noise(d), 1500, 6000) * .8 + np.sin(2 * np.pi * 190 * t) * .5) * np.exp(-t * 28)
t, k = S4N + .1, 0
while t < S5N - .3:
    n = FIFE[k % len(FIFE)]
    if n and not (Y92 - .4 < t < Y92 + 1.3): add(hist, fife(midi(n), BEAT / 2 * .95), t, .2)
    t += BEAT / 2; k += 1
t, k = S4N + .1, 0
while t < S5N - .3:
    if not (Y92 - .4 < t < Y92 + 1.3):
        add(hist, snare(), t, .35 if k % 4 == 0 else .18)
        if k % 8 == 6: [add(hist, snare(.06), t + j * BEAT / 8, .12) for j in range(4)]     # little drum roll
    t += BEAT / 2; k += 1
# intensity curves per scene
P = lambda pts: np.interp(tt, *zip(*pts))
drive = P([(0, 1), (5.6, 1), (5.8, .2), (tTunnel, .2), (tTunnel + .2, 0), (S2 + 1.0, 0), (S2 + 1.3, .35), (TOWN, .4), (TOWN + .2, .9), (MORPH, .9), (MORPH + .2, 0),
           (S3 + 1.45, 0), (S3 + 1.7, .75), (S4N - .5, .9), (S4N, .3), (S5N - .5, .4), (S5N, .15), (S5N + 4.6, .45), (S6N - .5, .9), (S6N, .15), (S6N + 1.6, .6), (S6N + 12.6, .75), (S6N + 12.75, 0), (S6N + 14.5, 0), (S6N + 15.5, .25), (S4 - .5, .25), (S4, 0), (PRINT, 0), (PRINT + .3, .8), (S5, .85), (S5 + .1, 0), (S5 + 1.3, 0), (S5 + 1.5, 1), (END, 1)])
padg = P([(0, .9), (tTunnel, .6), (S2, .6), (S2 + 1, .5), (S3, .7), (S4, .7), (WAIT0, 0), (WAIT1, 0), (WAIT1 + .3, .5), (FINALE, .9), (END, 1)])
myst = P([(0, 1), (WAIT0, 1), (WAIT0 + .01, 0), (WAIT1, 0), (WAIT1 + .01, 1), (END, 1)])
# Scene 5: newsreel brass - a timpani roll into "1944", a brass hit on it, and a swell under "one currency"
doc = np.zeros(NN); Y44 = [l for l in FILM['scene5'] if '1944' in l['text']][0]['start'] + .15; ONE = FILM['scene5'][3]['start']
def brass(notes, d):
    t = t_(d); x = sum(signal.sawtooth(2 * np.pi * midi(n) * t * (1 + .002 * np.sin(2 * np.pi * 5 * t))) for n in notes) / len(notes)
    return lp(x, 1800) * env(len(t), .04, .6)
for j in range(16): add(doc, timp(46, .4), Y44 - 1.0 + j * .06, .12 + j * .02)
add(doc, brass([46, 53, 58, 62, 65], 1.6), Y44, .5); add(doc, timp(46, 1.2), Y44, .6)
add(doc, brass([41, 48, 53, 57], 1.0), Y44 + 2.4, .25)
sw = t_(S6N - ONE + .2); add(doc, lp(sum(signal.sawtooth(2 * np.pi * midi(n) * sw) for n in (46, 53, 58, 62)) / 4, 2400) * np.minimum(1, sw / 2.0) * np.clip((S6N - ONE - sw) / .4, 0, 1), ONE - .3, .35)
docg = P([(0, 0), (S5N - .1, 0), (S5N + .1, 1), (S6N - .05, 1), (S6N, 0), (END, 0)])
# Scene 6: the gold window closes - a ticking clock under Nixon's address, a low drone once gold lets go
cold = np.zeros(NN); L6 = FILM['scene6']
t = L6[1]['start'] - .3
while t < L6[2]['start'] + .3: add(cold, hp(noise(.02), 3500) * np.exp(-np.arange(int(.02 * SR)) / SR * 200), t, .35); t += BEAT
dr = t_(S4 - L6[3]['start'] + .8); add(cold, lp(sum(signal.sawtooth(2 * np.pi * midi(n) * dr) for n in (26, 33, 38)) / 3, 500) * np.minimum(1, dr / 1.5) * np.clip((S4 - L6[3]['start'] + .6 - dr) / .5, 0, 1), L6[3]['start'] - .6, .6)
for k, n in enumerate([74, 77, 81, 76, 74, 72, 69]): add(cold, bell(midi(n)), L6[3]['start'] + .2 + k * BEAT * 1.4, .12)
coldg = P([(0, 0), (S6N - .1, 0), (S6N + .1, 1), (S4 - .05, 1), (S4, 0), (END, 0)])
histg = P([(0, 0), (S4N - .2, 0), (S4N + .4, 1), (S5N - .6, 1), (S5N - .1, 0), (END, 0)])
music = pad * padg + bass * padg + arp * drive + perc * drive + (bells + tick) * myst + hist * histg + doc * docg + cold * coldg
# risers into the tunnel and into the twist, a big swell for the finale
add(music, sfx('riser') * .5, tTunnel - 1.5); add(music, sfx('riser') * .6, S5 - 1.5)
fin = t_(END - FINALE + .3); sw = sum(signal.sawtooth(2 * np.pi * midi(n) * fin) for n in (62, 66, 69, 74)) / 4
add(music, lp(sw, 2200) * np.minimum(1, fin / 2.0) * .25, FINALE)
music *= np.clip((END - tt) / 1.2, 0, 1)
music = reverb(music, .18)[:NN]

fx = np.zeros(NN)
for c in info['cues']: add(fx, sfx2(c['type']), c['t'], c['vol'] * .55)
vo = np.zeros(NN)
for l in info['vo']:
    sr, x = wavfile.read(os.path.join(sys.argv[2], l['file'])); x = x.astype(np.float64) / 32768
    add(vo, x.mean(1) if x.ndim > 1 else x, l['start'])
vo = hp(vo, 90); vo = vo + bp(vo, 2500, 5000) * .35 + lp(vo, 200) * .25; vo = norm(vo, .9)
cs = np.cumsum(np.concatenate([[0], np.abs(vo)])); venv = np.zeros(NN); venv[1200:NN - 1200] = (cs[2400:NN] - cs[:NN - 2400]) / 2400
venv = lp(np.clip(venv / (np.percentile(venv, 95) + 1e-9), 0, 1), 4)
music = norm(music, .55) * (1 - .55 * venv); fx = norm(fx, .8) * (1 - .25 * venv)
mix = np.tanh((vo + music * .6 + fx * .65) * 1.1) / np.tanh(1.1)
st = np.stack([mix + np.roll(music, 240) * .05, mix - np.roll(music, 240) * .05], 1); st = st / np.max(np.abs(st)) * .95
wavfile.write(sys.argv[3], SR, (st[:int(END * SR)] * 32767).astype(np.int16)); print('wrote', sys.argv[3], round(END, 2), 's')
