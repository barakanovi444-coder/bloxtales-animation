"""Soundtracks for the two parts, cut from the full film's mix plus the two new moments.
Part 1 = film audio up to Scene 5, faded under a cliffhanger sting + "But that was only the beginning."
Part 2 = a cold-open hook (impact, brass swell, "How did the dollar conquer the world?") + film audio from Scene 5 on.
usage: python3 parts_audio.py film.wav part_info1.json part_info2.json out1.wav out2.wav
"""
import os, sys, json, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
film_wav, i1, i2, out1, out2 = sys.argv[1:6]
sys.argv = [sys.argv[0], os.path.join(HERE, 'film_cues.json'), os.path.join(HERE, 'vo'), '/dev/null']
exec(open(os.path.join(HERE, 'audio2.py')).read().split('\nN2 = int(')[0])   # helpers + sfx() + sfx2()
from scipy.io import wavfile
I1, I2 = json.load(open(i1))['partinfo'], json.load(open(i2))['partinfo']
sr, film = wavfile.read(film_wav); film = film.astype(np.float64) / 32768
assert sr == SR
def midi(n): return 440 * 2 ** ((n - 69) / 12)
def bell(f, d=2.0): t = t_(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.5 + k)) for k, a in ((1, 1), (2.01, .4), (3.0, .25), (4.2, .1)))
def timp(f, d=1.0): t = t_(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .3 * np.exp(-t * 20))) / SR) * np.exp(-t * 3.5) + lp(noise(d), 300) * np.exp(-t * 20) * .3
def put(buf, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += (x[:n, None] if x.ndim == 1 else x[:n]) * g
def rms(x): return np.sqrt(np.mean(x ** 2)) + 1e-12
def voice(f, ref):     # same voice treatment as the film's mix, matched to the narration level around it
    _, x = wavfile.read(os.path.join(HERE, 'vo', f)); x = x.astype(np.float64) / 32768
    x = x.mean(1) if x.ndim > 1 else x
    x = hp(x, 90); x = x + bp(x, 2500, 5000) * .35 + lp(x, 200) * .25
    return x / rms(x) * ref
def chord(notes, d, cut=1800):
    t = t_(d); x = sum(signal.sawtooth(2 * np.pi * midi(n) * t) for n in notes) / len(notes)
    return lp(x, cut)
S5 = I1['s5']

# ---------- Part 1 ----------
n1 = int(I1['end'] * SR); a = np.zeros((n1, 2)); k5 = int(S5 * SR)
a[:k5] = film[:k5]
c0 = int(I1['card'] * SR); fade = .5 + .5 * np.cos(np.linspace(0, np.pi, k5 - c0))
a[c0:k5] *= fade[:, None]                                      # the score bows out under the card
ref = rms(film[int((S5 - 3.2) * SR):int((S5 - 1.3) * SR)].mean(1)) * .95
sting = np.zeros(n1 - c0 + 1)
def at(x, t, g):
    i = int(t * SR); n = min(len(x), len(sting) - i)
    if n > 0: sting[i:i + n] += x[:n] * g
at(sfx('impact'), 0, .55); at(sfx('drone_hit'), 0, .45)
d = (n1 - c0) / SR; sw = chord([38, 45, 50, 53, 57], d, 1500) * np.minimum(1, t_(d) / .25) * np.clip((d - t_(d)) / .6, 0, 1)
at(sw, 0, .22)
for k, n in enumerate([74, 77, 81]): at(bell(midi(n)), .45 + k * .3, .12)
sting = reverb(sting, .3)[:len(sting)]
put(a, sting / rms(sting) * ref * .55, I1['card'])
put(a, voice(I1['vo']['file'], ref), I1['vo']['start'])
a *= np.clip((I1['end'] - np.arange(n1) / SR) / .5, 0, 1)[:, None]

# ---------- Part 2 ----------
t0, hk = I2['t0'], I2['hook']; n2 = int(I2['end'] * SR); b = np.zeros((n2, 2))
tail = film[k5:k5 + n2 - int(hk * SR)].copy()
nf = int(.12 * SR); tail[:nf] *= np.linspace(0, 1, nf)[:, None]
ref2 = rms(film[int((S5 + .5) * SR):int((S5 + 4.5) * SR)].mean(1)) * .95
v = voice(I2['vo']['file'], ref2); vs = I2['vo']['start'] - t0
duck = np.ones(len(tail)); m = int((vs + len(v) / SR - hk + .15) * SR)
if m > 0: duck[:m] = .55; duck[m:m + int(.3 * SR)] = np.linspace(.55, 1, len(duck[m:m + int(.3 * SR)]))
put(b, tail * duck[:, None], hk)
head = np.zeros(int((hk + 1.2) * SR))
def ah(x, t, g):
    i = int(t * SR); n = min(len(x), len(head) - i)
    if n > 0: head[i:i + n] += x[:n] * g
ah(sfx('impact'), .03, .6); ah(sfx('shimmer'), .1, .35); ah(sfx('whoosh'), hk - .3, .45)
d = hk + .5; sw = chord([46, 53, 58, 62, 65], d, 2000) * np.minimum(1, t_(d) / .5) * np.clip((d - t_(d)) / .5, 0, 1)
ah(sw, 0, .3); ah(timp(46, 1.0), .03, .5)
head = reverb(head, .2)[:len(head)]
put(b, head / rms(head[:int(hk * SR)]) * ref2 * .6, 0)
put(b, v, vs)

for out, x in ((out1, a), (out2, b)):
    x = np.tanh(x * 1.05) / np.tanh(1.05)
    wavfile.write(out, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16)); print('wrote', out, round(len(x) / SR, 2), 's')
