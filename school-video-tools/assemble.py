import json, os, subprocess, sys
R = os.path.dirname(os.path.abspath(__file__))
plan = json.load(open(os.path.join(R, 'plan.json'), encoding='utf-8'))
dur = json.load(open(os.path.join(R, 'durations.json'), encoding='utf-8'))
GAP, SLIDE_GAP = 0.4, 0.8
only = sys.argv[1:]
os.makedirs(os.path.join(R, 'tmp'), exist_ok=True)
for L in plan:
    lid = L['lesson']
    if only and lid not in only: continue
    vlist, alist = [], []
    for s in L['slides']:
        for k, q in enumerate(s['sents']):
            d = dur[q['f']] + (SLIDE_GAP if k == len(s['sents']) - 1 else GAP)
            img = os.path.join(R, 'frames', q['f'].replace('.wav', '.png')).replace('\\', '/')
            vlist.append(f"file '{img}'\nduration {d:.3f}")
            # audio padded to d
            pad = os.path.join(R, 'tmp', q['f']).replace('\\', '/')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(R, 'audio', q['f']), '-af', f'apad=whole_dur={d:.3f}', '-ar', '24000', '-ac', '1', pad], check=True)
            alist.append(f"file '{pad}'")
            last = img
    vlist.append(f"file '{last}'")
    vf = os.path.join(R, 'tmp', lid + '_v.txt'); af = os.path.join(R, 'tmp', lid + '_a.txt')
    open(vf, 'w', encoding='utf-8').write('\n'.join(vlist) + '\n')
    open(af, 'w', encoding='utf-8').write('\n'.join(alist) + '\n')
    out = os.path.join(R, 'out', lid + '.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', vf, '-f', 'concat', '-safe', '0', '-i', af,
                    '-vf', 'fps=12,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-tune', 'stillimage', '-crf', '26',
                    '-c:a', 'aac', '-b:a', '64k', '-ar', '24000', '-movflags', '+faststart', '-shortest', out], check=True)
    print(lid, round(os.path.getsize(out) / 1e6, 2), 'MB')
