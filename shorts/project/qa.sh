#!/usr/bin/env bash
# Visual/technical QA gate for a rendered short. Usage: ./qa.sh video.mp4 "t1 t2 t3 ..."
# Fails (exit 1) on any spec violation or blink/flash spike.
set -u
V="$1"; TIMES="${2:-}"; OUT="${V%.*}-qa"; mkdir -p "$OUT"; FAIL=0
chk(){ if [ "$2" = "$3" ]; then echo "PASS $1 = $2"; else echo "FAIL $1 = $2 (want $3)"; FAIL=1; fi; }
P(){ ffprobe -v error -select_streams "$1" -show_entries "stream=$2" -of csv=p=0 "$V" | head -1 | cut -d, -f1; }
chk width "$(P v:0 width)" 1080
chk height "$(P v:0 height)" 1920
chk fps "$(P v:0 r_frame_rate)" "30/1"
chk pix_fmt "$(P v:0 pix_fmt)" yuv420p
chk vcodec "$(P v:0 codec_name)" h264
chk acodec "$(P a:0 codec_name)" aac
chk sample_rate "$(P a:0 sample_rate)" 48000
chk channels "$(P a:0 channels)" 2
echo "duration $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")s"
ffmpeg -nostats -i "$V" -af ebur128 -f null - 2>&1 | grep -E "^\s+(I|LRA):" | sed 's/^ */loudness /'
ffmpeg -nostats -i "$V" -af volumedetect -f null - 2>&1 | grep -E "max_volume" | sed 's/.*\] /peak /'
# blink / flash detector: luma jump between consecutive frames
ffmpeg -v error -i "$V" -vf "scale=270:480,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=$OUT/yavg.txt" -f null -
python3 - "$OUT/yavg.txt" <<'PY' || FAIL=1
import sys,re
ys=[float(m) for m in re.findall(r'YAVG=([\d.]+)',open(sys.argv[1]).read())]
d=[abs(ys[i]-ys[i-1]) for i in range(1,len(ys))]
bad=[(i,round(x,1)) for i,x in enumerate(d,1) if x>6]
print(f"frames {len(ys)}  max luma step {max(d):.2f}  spikes>6: {bad[:10]}")
sys.exit(1 if bad else 0)
PY
# review sheet at given times (one frame per narration beat)
if [ -n "$TIMES" ]; then
  i=0; for t in $TIMES; do ffmpeg -v error -y -ss "$t" -i "$V" -frames:v 1 -vf scale=360:640 "$OUT/f$(printf %02d $i).png"; i=$((i+1)); done
  ffmpeg -v error -y -pattern_type glob -i "$OUT/f*.png" -vf tile=6x2:padding=6 -frames:v 1 "$OUT/sheet.png"
  echo "sheet $OUT/sheet.png"
fi
[ $FAIL = 0 ] && echo "QA: ALL PASS" || { echo "QA: FAILED"; exit 1; }
