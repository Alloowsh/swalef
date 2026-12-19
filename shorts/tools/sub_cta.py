#!/usr/bin/env python3
"""Add a subscribe call-to-action to the last seconds of a vertical Short.

Usage: sub_cta.py IN.mp4 OUT.mp4 [--secs 4]
Free (local ffmpeg + PIL). Keeps the original audio and length, so the loop is not broken.
"""
import argparse, subprocess, json, os, tempfile
from PIL import Image, ImageDraw, ImageFont

FONT = '/home/user/qisas-video/public/lalezar.ttf'

def card(path):
    W, H = 1080, 330
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f_big = ImageFont.truetype(FONT, 96, layout_engine=ImageFont.Layout.RAQM)
    f_small = ImageFont.truetype(FONT, 58, layout_engine=ImageFont.Layout.RAQM)
    # red subscribe button
    bw, bh = 520, 150
    bx, by = (W - bw) // 2, 10
    d.rounded_rectangle((bx + 6, by + 10, bx + bw + 6, by + bh + 10), 40, fill=(0, 0, 0, 120))
    d.rounded_rectangle((bx, by, bx + bw, by + bh), 40, fill=(230, 33, 23, 255))
    # bell icon on the left of the button
    cx, cy = bx + 90, by + bh // 2
    d.pieslice((cx - 34, cy - 44, cx + 34, cy + 24), 180, 360, fill='white')
    d.rectangle((cx - 34, cy - 10, cx + 34, cy + 18), fill='white')
    d.rounded_rectangle((cx - 44, cy + 14, cx + 44, cy + 26), 6, fill='white')
    d.ellipse((cx - 11, cy + 26, cx + 11, cy + 44), fill='white')
    d.text((bx + bw // 2 + 40, cy - 4), 'اشترك', font=f_big, fill='white', anchor='mm', direction='rtl')
    # line under it
    t = 'حتى توصلك القصة الجاية'
    d.text((W // 2, by + bh + 95), t, font=f_small, fill=(255, 215, 90, 255), anchor='mm',
           direction='rtl', stroke_width=7, stroke_fill=(0, 0, 0, 230))
    im.save(path)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('inp'); ap.add_argument('out')
    ap.add_argument('--secs', type=float, default=4.0)
    ap.add_argument('--y', type=int, default=210)
    a = ap.parse_args()
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                         '-of', 'csv=p=0', a.inp]).decode())
    t0 = max(0.0, dur - a.secs)
    png = os.path.join(tempfile.mkdtemp(), 'cta.png'); card(png)
    # slide down 60 px + fade in over 0.35 s, then a gentle pulse
    fc = (f"[1:v]format=rgba,fade=in:st={t0:.2f}:d=0.35:alpha=1[c];"
          f"[0:v][c]overlay=x=0:y='{a.y}-60*max(0\\,1-(t-{t0:.2f})/0.35)+6*sin((t-{t0:.2f})*6)*gte(t\\,{t0+0.35:.2f})'"
          f":enable='gte(t\\,{t0:.2f})'[v]")
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', a.inp, '-loop', '1', '-t', f'{dur:.3f}', '-i', png,
                           '-filter_complex', fc, '-map', '[v]', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'slow',
                           '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', a.out])

if __name__ == '__main__':
    main()
