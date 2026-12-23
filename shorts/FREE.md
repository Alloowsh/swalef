> **SUPERSEDED 2026-12-17:** the owner wants every video like the Uthman one (HeyGen lip-sync, new outfit + place each time); spending credits is OK. Follow NARRATOR.md. The free recipe below is kept only as a fallback when credits run out.

# FREE MODE (owner's order 2026-12-17): spend ZERO credits

Binding until the owner says otherwise. Overrides any paid step in STYLE.md, NARRATOR.md and DAILY.md.
- NO paid calls at all: no ElevenLabs speech/video/image, no vidIQ image/video/voiceover, no Kling, no HeyGen.
- The owner films himself on his phone (free, and truly real): intro + outro to camera, vertical,
  a new outfit and a new place each time (log them in NARRATOR.md). He also records the whole narration audio.
- Story visuals come only from free sources: the existing plate library (`public/clips`, `public/uthman/raw`)
  re-cut with new crops/grades/directions, plus Remotion-made light, dust, water and text effects.
  No primitive geometric shapes. If the library cannot cover a story without obvious repeats, say so to the owner.
- Editing, captions (transcribe locally with whisper on CPU if needed), SFX (ffmpeg-synthesised), render and QA are all free.

Daily flow
1. 14:47 Baghdad: pick the next story, write the script (verified verses/hadith), split into INTRO / BODY / OUTRO,
   suggest today's outfit + place, and send it to the owner in Iraqi Arabic with recording tips
   (vertical 1080x1920, quiet room, phone at eye level, read slowly).
2. When the owner sends the recordings: edit, QA, deliver, log, commit, push.

## Free lip-sync recipe (approved test: Yusuf 2026-12-17)
- Voice: one ElevenLabs speech take (~190 credits) — the only spend. Split intro/outro by word timings.
- Base: the owner's existing narrator videos (`public/uthman/me-intro-raw.mp4`, `me-outro-raw.mp4`, 30fps).
- `tools/lipsync.py base.mp4 part16k.wav out.mp4` (Wav2Lip GAN ONNX from HF bluefoxcreation/Wav2lip-Onnx, Haar face box; needs opencv-python-headless<5, onnxruntime, librosa).
- `tools/enhance.py out.mp4 hd.mp4` (GFPGAN v1.4 ONNX from HF Meeperomi/GFPGANv1.4-onnx) restores sharp lips/teeth. ~2.5 min per 4s on CPU.
- Outfit/place stays fixed (no paid portrait generation).
