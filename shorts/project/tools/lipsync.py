"""Free CPU lip-sync (Wav2Lip GAN, ONNX). usage: lipsync.py base.mp4 speech.wav out.mp4
Base video is looped ping-pong to the audio length; only the lower face is replaced, with a feathered blend."""
import sys, subprocess, numpy as np, cv2, onnxruntime as ort
sys.path.insert(0, '/home/user/w2l')
import audio

base, wavp, outp = sys.argv[1:4]
FPS = 30
cap = cv2.VideoCapture(base); frames = []
while True:
    ok, f = cap.read()
    if not ok: break
    frames.append(f)
wav = audio.load_wav(wavp, 16000)
mel = audio.melspectrogram(wav)
n = int(len(wav) / 16000 * FPS) + 1
idx = []
seq = list(range(len(frames))) + list(range(len(frames) - 2, 0, -1))
while len(idx) < n: idx += seq
idx = idx[:n]

# face boxes on the source frames, smoothed
casc = cv2.CascadeClassifier('/home/user/w2l/haar.xml')
boxes = []
for f in frames:
    g = cv2.cvtColor(cv2.resize(f, None, fx=0.25, fy=0.25), cv2.COLOR_BGR2GRAY)
    d = casc.detectMultiScale(g, 1.1, 5, minSize=(40, 40))
    if len(d):
        x, y, w, h = max(d, key=lambda b: b[2] * b[3]) * 4
        boxes.append([x, y, x + w, y + h + int(0.12 * h)])
    else:
        boxes.append(boxes[-1] if boxes else None)
first = next(b for b in boxes if b is not None)
boxes = [b if b is not None else first for b in boxes]
B = np.array(boxes, float)
K = 9
Bs = np.array([B[max(0, i - K):i + K + 1].mean(0) for i in range(len(B))]).astype(int)

sess = ort.InferenceSession('/home/user/w2l/wav2lip_gan.onnx')
mul = 80. / FPS
chunks = []
for i in range(n):
    s = int(i * mul)
    if s + 16 > mel.shape[1]: chunks.append(mel[:, -16:])
    else: chunks.append(mel[:, s:s + 16])

H, W = frames[0].shape[:2]
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                       '-i', wavp, '-c:v', 'libx264', '-crf', '14', '-bf', '0', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', outp], stdin=subprocess.PIPE)
BS = 32
for b0 in range(0, n, BS):
    ids = range(b0, min(n, b0 + BS))
    vids, mels, metas = [], [], []
    for i in ids:
        fi = idx[i]; x1, y1, x2, y2 = Bs[fi]
        face = cv2.resize(frames[fi][y1:y2, x1:x2], (96, 96))
        m = face.copy(); m[48:] = 0
        vids.append(np.concatenate([m, face], 2)); mels.append(chunks[i]); metas.append((fi, x1, y1, x2, y2))
    v = np.asarray(vids, np.float32).transpose(0, 3, 1, 2) / 255.
    me = np.asarray(mels, np.float32)[:, None]
    gen = sess.run(None, {'mel': me, 'vid': v})[0].transpose(0, 2, 3, 1) * 255.
    for g, (fi, x1, y1, x2, y2) in zip(gen, metas):
        fr = frames[fi].copy(); w, h = x2 - x1, y2 - y1
        p = cv2.resize(np.clip(g, 0, 255).astype(np.uint8), (w, h), interpolation=cv2.INTER_CUBIC)
        p = cv2.addWeighted(p, 1.5, cv2.GaussianBlur(p, (0, 0), 2), -0.5, 0)  # light sharpen
        # match colour of the generated patch to the original lower face
        o = fr[y1:y2, x1:x2].astype(np.float32); pf = p.astype(np.float32)
        lo = slice(int(h * .55), h)
        pf += (o[lo].mean((0, 1)) - pf[lo].mean((0, 1)))
        mask = np.zeros((h, w), np.float32)
        cv2.ellipse(mask, (w // 2, int(h * .76)), (int(w * .30), int(h * .20)), 0, 0, 360, 1, -1)
        mask = cv2.GaussianBlur(mask, (0, 0), w * .05)[..., None]
        fr[y1:y2, x1:x2] = np.clip(o * (1 - mask) + pf * mask, 0, 255).astype(np.uint8)
        ff.stdin.write(fr.tobytes())
ff.stdin.close(); ff.wait(); print('done', n, 'frames')
