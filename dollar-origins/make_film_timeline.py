"""Lays the narration out on ONE film timeline made of 8 scenes (each 15-20 s) -> film_timeline.js / .json"""
import json, subprocess
P1 = json.load(open('timeline.json'))
dur = lambda f: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
D = [L['end'] - L['start'] for L in P1]; TXT = [L['text'] for L in P1]
BR_TXT = 'To find out, we have to go back in time… way back.'; BR_D = dur('vo/p_bridge.wav')
st = [0.0] * 15
# Scene 1 - The Hook (unchanged timing of Part 1's opening)
st[0], st[1] = P1[0]['start'], P1[1]['start']
br = st[1] + D[1] + .45
S2 = br + BR_D + .25
# Scene 2 - The European Origin (scene2.js local timing: lines at +1.0, +5.55, +13.25; length 15.4)
END2 = 15.4; st[2], st[3], st[4] = S2 + 1.0, S2 + 5.55, S2 + 13.25
S3 = S2 + END2
# Scene 3 - Silver across the ocean (scene3.js: Thaler -> Atlantic map, fleet, mine, mint, coins, colonial market)
st[5] = S3 + .9; st[6] = st[5] + D[5] + .5; st[7] = st[6] + D[6] + 1.2
S4N = st[7] + D[7] + .42
# Scene 4 - The First American Dollar (scene4.js: map of the young USA, 1792, Hamilton & Congress, the 1794 silver dollar)
S4_TXT = ['Picture America in the late 1700s. A new nation, still paying with foreign silver.', 'Then came 1792.',
          'Alexander Hamilton and Congress debated a money system of their own, and made the dollar official.', 'Two years later, the first American silver dollar was struck.']
D4 = [dur(f'vo/p4_{k + 1}.wav') for k in range(4)]
st4 = [S4N + .5]; st4.append(st4[0] + D4[0] + .45); st4.append(st4[1] + D4[1] + .55); st4.append(st4[2] + D4[2] + .45)
S5N = st4[3] + D4[3] + 1.15
# Scene 5 - The Dollar Goes Global (scene5.js: globe, 1944, Bretton Woods, the dollar at the centre)  -- voiceover as provided
S5_TXT = ['As America’s economy grew, the dollar became more than just national money.', 'In 1944, world leaders gathered at Bretton Woods and made a historic agreement.',
          'The US dollar became the center of the international financial system.', 'The world was about to depend on one currency.']
D5 = [dur(f'vo/p5_{k + 1}.wav') for k in range(4)]
st5 = [S5N + .5]; st5.append(st5[0] + D5[0] + .55); st5.append(st5[1] + D5[1] + .5); st5.append(st5[2] + D5[2] + .5)
S6N = st5[3] + D5[3] + .95
# Scene 6 - The Gold Window Closes (scene6.js: gold & bills, 1971, Nixon on TV, the gold window shuts, the chain breaks, floating bills)  -- voiceover as provided
S6_TXT = ['But in 1971, everything changed.', 'President Richard Nixon made a shocking decision: the United States stopped allowing dollars to be exchanged for gold.',
          'The dollar was no longer backed by gold.', 'From that moment on, its value depended on trust in the American government and economy.']
D6 = [dur(f'vo/p6_{k + 1}.wav') for k in range(4)]
st6 = [S6N + .9]; st6.append(st6[0] + D6[0] + .35); st6.append(st6[1] + D6[1] + .35); st6.append(st6[2] + D6[2] + .4)
S4 = st6[3] + D6[3] + .75; st[8] = S4 + .18
# Scene 4 - The mystery symbol
st[9] = st[8] + D[8] + .6; st[10] = st[9] + D[9] + .6; st[11] = st[10] + D[10] + .65; st[12] = st[11] + D[11] + 1.45
S5 = st[12] - .15
# Scene 5 - The twist
st[13] = st[12] + D[12] + .55; st[14] = st[13] + D[13] + .6
END = st[14] + D[14] + 1.75
tl = [dict(i=i, start=round(st[i], 3), end=round(st[i] + D[i], 3), text=TXT[i], file=f'p_{i + 1}.wav') for i in range(15)]
bridge = dict(i=15, start=round(br, 3), end=round(br + BR_D, 3), text=BR_TXT, file='p_bridge.wav')
scenes = [0, S2, S3, S4N, S5N, S6N, S4, S5, END]
names = ['The Hook', 'The European Origin', 'Silver Across the Ocean', 'The First American Dollar', 'The Dollar Goes Global', 'The Gold Window Closes', 'The Mystery Symbol', 'The Twist']
for k in range(8):
    d = scenes[k + 1] - scenes[k]; print(f'Scene {k + 1} {names[k]:26s} {scenes[k]:6.2f} -> {scenes[k + 1]:6.2f}  = {d:5.2f} s'); assert 15 <= d <= 20, d
print('total', round(END, 2))
scene4 = [dict(i=16 + k, start=round(st4[k], 3), end=round(st4[k] + D4[k], 3), text=S4_TXT[k], file=f'p4_{k + 1}.wav') for k in range(4)]
scene5 = [dict(i=20 + k, start=round(st5[k], 3), end=round(st5[k] + D5[k], 3), text=S5_TXT[k], file=f'p5_{k + 1}.wav') for k in range(4)]
scene6 = [dict(i=24 + k, start=round(st6[k], 3), end=round(st6[k] + D6[k], 3), text=S6_TXT[k], file=f'p6_{k + 1}.wav') for k in range(4)]
film = dict(lines=tl, bridge=bridge, scene4=scene4, scene5=scene5, scene6=scene6, scenes=[round(x, 3) for x in scenes], names=names)
json.dump(film, open('film_timeline.json', 'w'), indent=1)
open('film_timeline.js', 'w').write('window.TL = ' + json.dumps(tl) + ';\nwindow.FILM = ' + json.dumps(film) + ';\n')
