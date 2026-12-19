"""Free face restoration of the lip-synced mouth (GFPGAN v1.4 ONNX, CPU).
usage: enhance.py in.mp4 out.mp4 — only the mouth/chin area is replaced, feathered; eyes and identity stay original."""
import sys, subprocess, numpy as np, cv2, onnxruntime as ort

inp, outp = sys.argv[1:3]
cap = cv2.VideoCapture(inp); frames = []
while True:
    ok, f = cap.read()
    if not ok: break
    frames.append(f)
H, W = frames[0].shape[:2]
casc = cv2.CascadeClassifier('/home/user/w2l/haar.xml')
boxes = []
for f in frames:
    g = cv2.cvtColor(cv2.resize(f, None, fx=0.25, fy=0.25), cv2.COLOR_BGR2GRAY)
    d = casc.detectMultiScale(g, 1.1, 5, minSize=(40, 40))
    boxes.append(max(d, key=lambda b: b[2] * b[3]) * 4 if len(d) else (boxes[-1] if boxes else None))
first = next(b for b in boxes if b is not None)
B = np.array([b if b is not None else first for b in boxes], float)
B = np.array([B[max(0, i - 9):i + 10].mean(0) for i in range(len(B))])

so = ort.SessionOptions(); so.intra_op_num_threads = 4
sess = ort.InferenceSession('/home/user/w2l/gfpgan.onnx', so)
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                       '-i', inp, '-map', '0:v', '-map', '1:a?', '-c:v', 'libx264', '-crf', '14', '-bf', '0', '-pix_fmt', 'yuv420p', '-c:a', 'copy', outp], stdin=subprocess.PIPE)
for i, f in enumerate(frames):
    x, y, w, h = B[i]
    cx, cy = x + w / 2, y + h * 0.56
    side = int(w * 1.45)
    x1, y1 = int(cx - side / 2), int(cy - side / 2)
    x1 = max(0, min(W - side, x1)); y1 = max(0, min(H - side, y1))
    crop = f[y1:y1 + side, x1:x1 + side]
    t = cv2.resize(crop, (512, 512), interpolation=cv2.INTER_CUBIC)[:, :, ::-1].astype(np.float32) / 255.
    t = ((t - 0.5) / 0.5).transpose(2, 0, 1)[None]
    o = sess.run(None, {'input': t})[0][0].transpose(1, 2, 0)
    o = np.clip((o * 0.5 + 0.5) * 255, 0, 255)[:, :, ::-1].astype(np.uint8)
    o = cv2.resize(o, (side, side), interpolation=cv2.INTER_AREA).astype(np.float32)
    c = crop.astype(np.float32)
    # mouth/chin ellipse mask in crop coordinates
    m = np.zeros((side, side), np.float32)
    mx, my = side // 2, int(side / 2 + h * 0.23)
    cv2.ellipse(m, (mx, my), (int(w * 0.30), int(h * 0.20)), 0, 0, 360, 1, -1)
    m = cv2.GaussianBlur(m, (0, 0), w * 0.05)[..., None]
    # keep original colour balance
    o += (c * m).sum((0, 1)) / m.sum() - (o * m).sum((0, 1)) / m.sum()
    f = f.copy()
    f[y1:y1 + side, x1:x1 + side] = np.clip(c * (1 - m) + o * m, 0, 255).astype(np.uint8)
    ff.stdin.write(f.tobytes())
    if i % 30 == 0: print(i, flush=True)
ff.stdin.close(); ff.wait(); print('done')
