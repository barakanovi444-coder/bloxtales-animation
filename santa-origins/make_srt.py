"""English subtitles for both parts, one cue per narration line. usage: python3 make_srt.py cues1.json cues2.json"""
import sys, json
def ts(t): h, r = divmod(max(0, t), 3600); m, s = divmod(r, 60); return f'{int(h):02}:{int(m):02}:{int(s):02},{int(round((s % 1) * 1000)) % 1000:03}'
for k, f in enumerate(sys.argv[1:3], 1):
    I = json.load(open(f)); L = sorted(I['vo'], key=lambda l: l['start']); out = []
    for i, l in enumerate(L):
        b = min(l['end'] + .3, L[i + 1]['start'] - .02 if i + 1 < len(L) else I['end'])
        out.append(f"{i + 1}\n{ts(l['start'])} --> {ts(b)}\n{l['text']}\n")
    open(f'santa_part{k}.srt', 'w').write('\n'.join(out)); print(f'santa_part{k}.srt', len(out), 'cues')
