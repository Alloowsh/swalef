#!/usr/bin/env python3
"""Scan a long gameplay recording and rank candidate Short windows.
Usage: scan.py VIDEO OUTDIR [--clip 20]
Writes OUTDIR/features.json, OUTDIR/candidates.json and a frame strip per candidate (cand_XX.jpg)."""
import json, subprocess, sys, os, array, math

def probe(p):
    o = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', p], capture_output=True, text=True).stdout)
    v = next(s for s in o['streams'] if s['codec_type'] == 'video')
    n, d = v['r_frame_rate'].split('/')
    return float(o['format']['duration']), int(v['width']), int(v['height']), float(n) / float(d)

def audio_feats(p, dur):
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True).stdout
    a = array.array('h', pcm); sr = 8000; hop = sr // 10
    rms = [math.sqrt(sum(x * x for x in a[i:i + hop]) / hop) for i in range(0, len(a) - hop, hop)]  # 10 Hz
    on = [max(0.0, rms[i] - 1.6 * (sum(rms[max(0, i - 5):i]) / max(1, i - max(0, i - 5)))) for i in range(len(rms))]
    sec = int(dur)
    loud = [max(rms[s * 10:(s + 1) * 10] or [0]) for s in range(sec)]
    hits = [sum(1 for x in on[s * 10:(s + 1) * 10] if x > 0) for s in range(sec)]
    return loud, hits

def motion_feats(p, dur):
    # mean abs frame difference at 2 fps on a small greyscale frame; also flags static (menu/idle) seconds
    w, h = 96, 54
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', f'fps=2,scale={w}:{h},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    fs = [raw[i:i + w * h] for i in range(0, len(raw) - w * h + 1, w * h)]
    diff = [0.0] + [sum(abs(x - y) for x, y in zip(fs[i], fs[i - 1])) / (w * h) for i in range(1, len(fs))]
    sec = int(dur)
    return [sum(diff[s * 2:s * 2 + 2]) / 2 for s in range(sec)]

def norm(v):
    s = sorted(v); lo, hi = s[int(len(s) * 0.1)], s[int(len(s) * 0.98)] or 1
    return [min(1.0, max(0.0, (x - lo) / ((hi - lo) or 1))) for x in v]

def main():
    p, out = sys.argv[1], sys.argv[2]
    clip = int(sys.argv[sys.argv.index('--clip') + 1]) if '--clip' in sys.argv else 20
    os.makedirs(out, exist_ok=True)
    dur, W, H, fps = probe(p)
    loud, hits = audio_feats(p, dur)
    mot = motion_feats(p, dur)
    n = min(len(loud), len(mot))
    L, Hn, M = norm(loud[:n]), norm(hits[:n]), norm(mot[:n])
    static = [1 if mot[i] < 1.2 else 0 for i in range(n)]  # menus, loading, AFK
    score = [0.45 * L[i] + 0.35 * Hn[i] + 0.20 * M[i] - 0.5 * static[i] for i in range(n)]
    # windows: best non-overlapping `clip`-second spans by summed score
    win = [sum(score[i:i + clip]) / clip for i in range(max(1, n - clip))]
    order = sorted(range(len(win)), key=lambda i: -win[i]); picked = []
    for i in order:
        if all(abs(i - j) >= clip for j in picked):
            picked.append(i)
        if len(picked) >= 15:
            break
    cands = []
    for k, i in enumerate(sorted(picked)):
        peak = max(range(i, min(n, i + clip)), key=lambda s: score[s])
        cands.append({'id': k, 'start': i, 'end': i + clip, 'peak': peak, 'auto': round(win[i], 3), 'static_share': round(sum(static[i:i + clip]) / clip, 2)})
        ts = [i + clip * f for f in (0.05, 0.25, 0.45, 0.65, 0.85)] + [peak]
        cmd = ['ffmpeg', '-v', 'error', '-y']
        for t in ts:
            cmd += ['-ss', str(t), '-i', p]
        cmd += ['-filter_complex', ''.join(f'[{j}:v]scale=384:216,setsar=1[v{j}];' for j in range(len(ts))) + ''.join(f'[v{j}]' for j in range(len(ts))) + f'hstack=inputs={len(ts)}', '-frames:v', '1', f'{out}/cand_{k:02d}.jpg']
        subprocess.run(cmd)
    json.dump({'duration': dur, 'width': W, 'height': H, 'fps': fps, 'loud': loud[:n], 'hits': hits[:n], 'motion': mot[:n]}, open(f'{out}/features.json', 'w'))
    json.dump(cands, open(f'{out}/candidates.json', 'w'), indent=1)
    print(f'{dur:.0f}s {W}x{H}@{fps:g}fps -> {len(cands)} candidates')
    for c in cands:
        print(c)

main()
