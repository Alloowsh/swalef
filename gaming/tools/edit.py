#!/usr/bin/env python3
"""Cut one Short from a recording: vertical 1080x1920, cold open, punch-in + shake synced to audio hits, Arabic title.
Usage: edit.py VIDEO START END "TITLE" OUT.mp4 [--fps N]
fps defaults to the source fps (60 only when the source is 60)."""
import sys, subprocess, json, array, math, os, tempfile
from PIL import Image, ImageDraw, ImageFont

src, a, b, title, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5]
o = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-print_format', 'json', '-show_streams', src], capture_output=True, text=True).stdout)
v = next(s for s in o['streams'] if s['codec_type'] == 'video'); n_, d_ = v['r_frame_rate'].split('/')
sfps = round(float(n_) / float(d_))
fps = int(sys.argv[sys.argv.index('--fps') + 1]) if '--fps' in sys.argv else (60 if sfps >= 59 else 30)
dur = b - a
asp = float(sys.argv[sys.argv.index('--aspect') + 1]) if '--aspect' in sys.argv else 0.8
cx = float(sys.argv[sys.argv.index('--cx') + 1]) if '--cx' in sys.argv else None

# audio hits inside the clip (sharp energy rises)
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(dur), '-i', src, '-vn', '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True).stdout
x = array.array('h', pcm); hop = 400  # 50 ms
r = [math.sqrt(sum(q * q for q in x[i:i + hop]) / hop) for i in range(0, len(x) - hop, hop)]
med = sorted(r)[len(r) // 2] or 1
hits = []
for i in range(3, len(r)):
    base = sum(r[i - 3:i]) / 3
    if r[i] > 2.2 * base and r[i] > 2.5 * med and (not hits or i * 0.05 - hits[-1] > 0.35):
        hits.append(round(i * 0.05, 2))
hits = hits[:24]
kick = '+'.join(f'gte(t,{h})*max(0,1-(t-{h})/0.28)' for h in hits) or '0'
zoom = '1'  # owner 2026-12-19: no zoom pulses / slow push — they read as a slowdown
shake = '0'  # owner 2026-12-19: no shake

# title card (Arabic shaped with raqm); emoji stay in platform titles only, the font has none
import re
title = re.sub(r'[\U0001F000-\U0001FFFF\u2600-\u27BF\uFE0F]', '', title).strip()
tmp = tempfile.mkdtemp()
font = next(p for p in ['/home/user/qisas-video/public/lalezar.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if os.path.exists(p))
im = Image.new('RGBA', (1080, 330), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
size = 104
while size > 56:
    f = ImageFont.truetype(font, size, layout_engine=ImageFont.Layout.RAQM)
    if dr.textlength(title, font=f, direction='rtl') < 1000: break
    size -= 6
w = dr.textlength(title, font=f, direction='rtl')
dr.text(((1080 - w) / 2, 70), title, font=f, fill=(255, 210, 31), stroke_width=12, stroke_fill=(10, 10, 10), direction='rtl')
im.save(f'{tmp}/title.png')

fg_h = int(round(1080 / asp / 2) * 2)  # crop window aspect (w/h); 0.8 = 4:5, 1.0 = square
W0, H0 = int(v['width']), int(v['height'])
cw = int(H0 * asp) // 2 * 2
x0 = int(min(max(0, (cx if cx is not None else W0 / 2) - cw / 2), W0 - cw))
fg_y = (1920 - fg_h) // 2 + 60
fc = (
    f"[0:v]fps={fps},split[bgs][fgs];"
    f"[bgs]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=28,eq=brightness=-0.18:saturation=1.2[bg];"
    f"[fgs]crop={cw}:{H0}:{x0}:0,scale=1080:{fg_h}:flags=lanczos,unsharp=5:5:0.8,"
    f"scale=w='1080*{zoom}':h='{fg_h}*{zoom}':eval=frame,crop=1080:{fg_h}:'(iw-1080)/2+{shake}':'(ih-{fg_h})/2'[fg];"
    f"[bg][fg]overlay=0:{fg_y}[v1];"
    f"[1:v]format=rgba[tt];"
    f"[v1][tt]overlay=0:0:shortest=1,format=yuv420p[v]"
)
cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(dur), '-i', src, '-loop', '1', '-t', str(dur), '-i', f'{tmp}/title.png',
       '-filter_complex', fc, '-map', '[v]', '-map', '0:a?', '-r', str(fps),
       '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
       '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000', '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True)
print(json.dumps({'out': out, 'fps': fps, 'source_fps': sfps, 'hits': hits, 'duration': dur}))
