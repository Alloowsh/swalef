# Production standard for every religious video: cinematic film edition

> From 2026-12-18 the house style is hand-drawn 2D animation: see TOON.md (it overrides the realistic-film rules below where they conflict).


These are the owner's standing instructions (adopted 2026-12-16). They replace the earlier 60fps procedural-3D standard, which the owner rejected as primitive.

The reference implementation is `project/src/MusaFilm.tsx`.

## Rules that never change
- **Keep the original narration exactly as recorded.** No replacement, no cuts, no speed change.
- **Never depict a prophet or a companion**, and never show their faces. The only person allowed on screen is the channel owner as narrator (see NARRATOR.md).
  - Tell the story with nature, light, objects and symbols: the sea, the sky, a staff, fire, a path, a cave.
  - Story footage (plates) contains **no people, no hands, no faces and no crowds**; the owner-narrator appears only in his own intro/outro shots. Every clip prompt gets a negative prompt that says so.
- **Check every religious text before using it.** Copy each verse exactly and cite surah and verse. Use only authentic hadith.
- **No music.** Only quiet natural sound effects, mixed at least 16 dB under the voice.
- **No primitive geometry in place of real scenes.**
  - No flat walls, glass pillars, cartoon shapes, or procedural toy oceans.
  - A clip that looks artificial is rejected and never used.

## Output specs
- 1080×1920 (9:16), **30 FPS**, MP4.
- H.264 High, yuv420p, CRF ≤ 18.
- AAC 192k at **48 kHz** stereo (loudnorm alone outputs 96 kHz, so always resample to 48 kHz). Use `+faststart`.

## Visual pipeline
1. **Shot list from the narration.** Each phrase or beat gets its own independent scene. No background repeats unchanged.
2. **Realistic plates.** Generate photoreal 5s, 9:16 clips (ElevenLabs `creative_generate_video`, Kling 2.5 turbo, 1080×1920).
   - Ask for natural light, real water, volumetric mist, and slow smooth camera moves.
   - Review a contact sheet of every clip before using it.
3. **Plate preparation (ffmpeg).**
   - Trim the clip to the beat.
   - Make optical-flow slow motion (`minterpolate mi_mode=mci`) where a beat is longer than the clip.
   - Crop or reframe so a reused plate reads as a different shot.
   - Pad the tail with a 0.4 s clone so cross-dissolves never reach black.
4. **Composite in Remotion** (`OffthreadVideo`):
   - Slow eased push-ins (scale ≤ 1.08).
   - 0.6 s cross-dissolves.
   - A colour grade per scene that follows the emotion: cold and dark for danger, silver moonlight for faith, gold for deliverance.
5. **Volumetric VFX, used sparingly:** god rays, drifting mist and spray, embers and dust. Nothing flashes, shakes or zooms suddenly.
6. **Typography** (`cine/common.tsx` → `KineticCaptions`):
   - Cairo for narration, Amiri for verses, with correct RTL.
   - Each word fades in when it is spoken; key words get a calm gold highlight.
   - Verses appear in ﴿ ﴾ with their surah and verse number.
7. **Finishing:** caption shade, vignette, static grain.

## QA gate before delivery (`project/qa.sh video.mp4 "times"`)
1. **Specs:** 1080×1920, 30/1 fps, yuv420p, h264, aac, 48000 Hz, 2 channels.
2. **Loudness:** about −14 LUFS integrated, with peak at or below −1 dB.
3. **Blink and flash detector:** the luma step between any two consecutive frames must be ≤ 6. Any spike fails the video.
4. **Review sheet:** one frame per narration beat. Check scene realism, legibility, RTL shaping, caption sync, lighting, and that no person or face appears in the story plates (only the owner-narrator in intro/outro).
5. If anything fails or looks primitive, fix it and render again. Never deliver a failed video.

## Cost note
Each realistic plate costs about 1,060 ElevenLabs credits (Kling 2.5 turbo, 5 s). A 30 s short needs about 5–6 plates.

## Anti-blink slow motion (mandatory)
- Never use strong slow-mo (factor > 2) or `fps=30` duplication on 24fps plates — it causes visible pulses/blinks.
- Recipe: `setpts=F*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,tmix=frames=5:weights='1 2 3 2 1',trim=start=0.1:duration=(len*F-0.55),setpts=PTS-STARTPTS`, F between 1.0 and 1.9, encode with `-bf 0`, no tpad clones.
- Dark↔bright crossfades: 1.0s linear. No fade-in from black on a bright first frame.
- QA: neighbour-frame YDIF ratio must stay < 2 (pulse count ≈ 0).
