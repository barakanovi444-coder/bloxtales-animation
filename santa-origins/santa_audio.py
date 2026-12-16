"""Soundtrack for one part of the Santa documentary: an original Christmas score (celesta, pizzicato bass,
sleigh bells, warm pads) that follows the scenes, every SFX cue from the animation, and the narration.
usage: python3 santa_audio.py <part 1|2> cues.json out.wav
Reuses the effects library of the dollar film (../dollar-origins/audio.py, generators only)."""
import os, sys, json, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); DOL = os.path.join(HERE, '..', 'dollar-origins')
PART, CUES, OUTW = int(sys.argv[1]), sys.argv[2], sys.argv[3]
sys.argv = [sys.argv[0], CUES, os.path.join(HERE, 'vo'), OUTW]
exec(open(os.path.join(DOL, 'audio2.py')).read().replace("os.path.join(HERE, 'audio.py')", repr(os.path.join(DOL, 'audio.py'))).split('\nN2 = int(')[0])
from scipy.io import wavfile
TLP = json.load(open(os.path.join(HERE, 'timeline.json')))['parts'][PART - 1]; SCN = TLP['scenes']
END = info['end']; NN = int((END + .3) * SR); tt = np.arange(NN) / SR
def add(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf) or i < 0: return
    n = min(len(x), len(buf) - i); buf[i:i + n] += x[:n] * g
def midi(n): return 440 * 2 ** ((n - 69) / 12)
def pad_note(f, d, br=.3): t = t_(d); x = sum(signal.sawtooth(2 * np.pi * f * k * t) for k in (1, 1.004, .996)) / 3; return lp(x, 600 + 2500 * br) * env(len(t), .3, .5)
def celesta(f, d=1.4): t = t_(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (3 + k * 2)) for k, a in ((1, 1), (2, .3), (4.01, .25), (6.3, .06)))
def pizz(f, d=.4): t = t_(d); return lp(signal.sawtooth(2 * np.pi * f * t) * np.exp(-t * 12), 900) + np.sin(2 * np.pi * f * t) * np.exp(-t * 8) * .6
def bell(f, d=2.0): t = t_(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.5 + k)) for k, a in ((1, 1), (2.01, .4), (3.0, .25), (4.2, .1)))
_jr = np.random.default_rng(11)
JING = []
for v in range(4):   # a few sleigh-bell shakes: clusters of tiny detuned metal pings + a sizzle
    d = .25; t = t_(d); x = np.zeros(len(t))
    for k in range(9):
        f = _jr.uniform(5200, 9000); o = int(_jr.uniform(0, .03) * SR); y = np.sin(2 * np.pi * f * t) * np.exp(-t * _jr.uniform(25, 45))
        x[o:] += y[:len(x) - o] * _jr.uniform(.4, 1)
    x += bp(noise(d), 6000, 12000) * np.exp(-t * 30) * .5; JING.append(x / np.max(np.abs(x)))
def jingle(k): return JING[k % 4]

S = [s['t0'] for s in SCN] + [END]
BEAT = .5; BAR = 2.0
MYST = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]     # Dm Bb Gm A  — the hooks, the cliffhanger
WARM = [[50, 54, 57], [47, 50, 54], [43, 47, 50], [45, 49, 52]]     # D Bm G A    — the story
OLD = [[50, 53, 57], [48, 52, 55], [46, 50, 53], [45, 49, 52]]      # Dm C Bb A   — 4th-century Myra, a little modal
FINAL = [[50, 54, 57], [43, 47, 50], [47, 50, 54], [45, 49, 52]]    # D G Bm A    — the finale
MEL = [0, 2, 4, 2, 1, 2, 4, 5]   # celesta pattern over the chord tones (index into chord + octave)
if PART == 1:
    sec = [(S[0], MYST, 0), (S[1], OLD, 1), (S[2], WARM, 1), (S[3], WARM, 2), (SCN[3]['lines'][2]['start'] - .3, MYST, 0)]
    stops = []
    FIN = None
else:
    sec = [(S[0], MYST, 0), (SCN[0]['lines'][1]['start'] - .3, WARM, 2), (S[1], WARM, 1), (S[2], WARM, 2), (S[3], MYST, 0), (SCN[3]['lines'][1]['start'] - .3, FINAL, 2)]
    w0 = SCN[2]['lines'][1]['start'] - .25; stops = [(w0, SCN[2]['lines'][1]['start'] + 1.2)]   # "But wait…": the music stops dead
    FIN = SCN[3]['lines'][1]['start'] - .3
def section(t):
    cur = sec[0]
    for s_ in sec:
        if t >= s_[0] - .01: cur = s_
    return cur
pad = np.zeros(NN); bass = np.zeros(NN); cel = np.zeros(NN); jb = np.zeros(NN); perc = np.zeros(NN)
for b in range(int(END / BAR) + 1):
    t0 = b * BAR; _, prog_, lvl = section(t0); ch = prog_[b % 4]
    for n in ch: add(pad, pad_note(midi(n), BAR + .5, .25 + .2 * lvl), t0, .18)
    for k in range(4):
        add(bass, pizz(midi(ch[0] - 12 if k % 2 == 0 else ch[2] - 24)), t0 + k * BEAT, .45 if lvl else .25)
    notes = sorted(ch) + [n + 12 for n in sorted(ch)]
    for k in range(8 if lvl else 4):
        step = BEAT / 2 if lvl else BEAT
        if lvl == 0 and k % 2: continue
        add(cel, celesta(midi(notes[MEL[k] % 6] + 12)), t0 + k * step, .2 if lvl else .16)
    if lvl >= 1:   # sleigh bells: on the off-beats, running eighths when the story moves
        for k in range(8 if lvl == 2 else 4):
            add(jb, jingle(b * 8 + k), t0 + (k * BEAT / 2 if lvl == 2 else k * BEAT + BEAT / 2), .3 if (lvl == 2 and k % 2) else .22)
    if lvl == 2:
        for k in range(4): add(perc, lp(noise(.12), 200) * np.exp(-np.arange(int(.12 * SR)) / SR * 30), t0 + k * BEAT, .5 if k % 2 == 0 else .3)
# the hooks: a slow music box and a low drone
P_ = lambda pts: np.interp(tt, *zip(*pts))
music = pad + bass * 1.0 + cel + jb * .8 + perc
for a, b in stops:
    g = np.ones(NN); i0, i1 = int(a * SR), int(b * SR); g[i0:i1] = 0; g[i1:i1 + int(.4 * SR)] = np.linspace(0, 1, len(g[i1:i1 + int(.4 * SR)])); music *= g
if FIN is not None:   # finale: a warm string swell + bell peals
    fin = t_(END - FIN + .3); sw = sum(signal.sawtooth(2 * np.pi * midi(n) * fin) for n in (62, 66, 69, 74)) / 4
    add(music, lp(sw, 2200) * np.minimum(1, fin / 2.0) * .22, FIN)
    for k, n in enumerate([74, 78, 81, 86, 81, 78, 74]): add(music, bell(midi(n)), END - 2.4 + k * .25, .18)
else:                  # Part 1 ending: the score falls back to the music box under the card
    for k, n in enumerate([74, 77, 81, 76, 74, 69]): add(music, bell(midi(n)), END - 2.4 + k * .35, .14)
music *= np.clip((END - tt) / 1.0, 0, 1); music *= np.clip(tt / .4, 0, 1)
music = reverb(music, .2)[:NN]
fx = np.zeros(NN)
for c in info['cues']: add(fx, sfx2(c['type']), c['t'], c['vol'] * .55)
vo = np.zeros(NN)
for l in info['vo']:
    sr, x = wavfile.read(os.path.join(HERE, l['file'])); x = x.astype(np.float64) / 32768
    add(vo, x.mean(1) if x.ndim > 1 else x, l['start'])
vo = hp(vo, 90); vo = vo + bp(vo, 2500, 5000) * .35 + lp(vo, 200) * .25; vo = norm(vo, .9)
cs = np.cumsum(np.concatenate([[0], np.abs(vo)])); venv = np.zeros(NN); venv[1200:NN - 1200] = (cs[2400:NN] - cs[:NN - 2400]) / 2400
venv = lp(np.clip(venv / (np.percentile(venv, 95) + 1e-9), 0, 1), 4)
music = norm(music, .55) * (1 - .55 * venv); fx = norm(fx, .8) * (1 - .25 * venv)
mix = np.tanh((vo + music * .6 + fx * .65) * 1.1) / np.tanh(1.1)
st = np.stack([mix + np.roll(music, 240) * .05, mix - np.roll(music, 240) * .05], 1); st = st / np.max(np.abs(st)) * .95
wavfile.write(OUTW, SR, (st[:int(END * SR)] * 32767).astype(np.int16)); print('wrote', OUTW, round(END, 2), 's')
