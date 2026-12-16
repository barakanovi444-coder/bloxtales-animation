"""Lays the narration of both parts on each part's clock; asserts every scene is 15-20 s and every part 60-70 s.
Writes timeline.json / timeline.js (window.TL)."""
import json, subprocess
S = json.load(open('script.json'))
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
# per scene: lead before first line, gap between lines, tail after last line (cliffhanger / finale scenes hold longer)
SHAPE = {(1, 1): (1.3, .75, 1.3), (1, 4): (.6, .6, 2.6), (2, 1): (.9, .7, 1.2), (2, 3): (.6, .7, 1.2), (2, 4): (.7, .8, 3.0)}
TARGET = 15.6
out = {'parts': []}
for p, Pt in enumerate(S['parts'], 1):
    t = 0; scenes = []
    for s, Sc in enumerate(Pt['scenes'], 1):
        files = [f'vo/p{p}_s{s}_{l + 1}.wav' for l in range(len(Sc['lines']))]
        D = [dur(f) for f in files]
        lead, gap, tail = SHAPE.get((p, s), (.6, .7, 1.1))
        tot = lead + sum(D) + gap * (len(D) - 1) + tail
        if tot < TARGET:                      # stretch the pauses (not the voice) up to the target
            k = (TARGET - sum(D)) / (lead + gap * (len(D) - 1) + tail); lead, gap, tail = lead * k, gap * k, tail * k
            tot = TARGET
        assert 15 <= tot <= 20, (p, s, tot)
        lines = []; c = t + lead
        for f, d, txt in zip(files, D, Sc['lines']):
            lines.append({'file': f, 'text': txt, 'start': round(c, 3), 'end': round(c + d, 3)}); c += d + gap
        scenes.append({'name': Sc['name'], 't0': round(t, 3), 't1': round(t + tot, 3), 'lines': lines}); t += tot
    assert 60 <= t <= 70, (p, t)
    out['parts'].append({'title': Pt['title'], 'end': round(t, 3), 'scenes': scenes})
    print(f'Part {p}: {t:.2f} s ->', ', '.join(f"{x['name']} {x['t1'] - x['t0']:.2f}" for x in scenes))
json.dump(out, open('timeline.json', 'w'), indent=1)
open('timeline.js', 'w').write('window.TL = ' + json.dumps(out) + ';\n')
