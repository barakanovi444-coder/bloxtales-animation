"""English subtitles for the two parts (one cue per narration line, on each part's own clock).
usage: python3 parts_srt.py part1.json part2.json"""
import sys, json
def ts(t): t = max(0, t); h, r = divmod(t, 3600); m, s = divmod(r, 60); return f'{int(h):02}:{int(m):02}:{int(s):02},{int(round((s % 1) * 1000)) % 1000:03}'
for k, f in enumerate(sys.argv[1:3], 1):
    I = json.load(open(f)); P = I['partinfo']; s5 = P['s5']
    if k == 1: lines = [l for l in I['vo'] if l['start'] < s5] + [P['vo']]; off, end = 0, P['end']
    else: lines = [P['vo']] + [l for l in I['vo'] if l['start'] >= s5]; off, end = P['t0'], P['end']
    out = []; lines = sorted(lines, key=lambda l: l['start'])
    for i, l in enumerate(lines):
        nxt = lines[i + 1]['start'] - off - .02 if i + 1 < len(lines) else end
        a, b = l['start'] - off, min(l['end'] - off + .3, end, nxt)
        out.append(f"{i + 1}\n{ts(a)} --> {ts(b)}\n{l['text']}\n")
    open(f'dollar_origins_part{k}.srt', 'w').write('\n'.join(out)); print(f'dollar_origins_part{k}.srt', len(out), 'cues')
