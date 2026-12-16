# Production standard for every video: cinematic documentary style

These are the owner's standing instructions. They apply to every short made in this project, starting with «موسى والبحر» (the reference implementation is `project/src/MusaCine.tsx`).

## The rule that never changes
- **Use the narration recording exactly as it is.** Don't re-record it, cut it, speed it up, or change a word of it.
- Every scene, caption and effect is timed to the narration's word timings.

## Output specs
- Resolution 1080×1920 (9:16)
- **60 FPS**
- MP4: H.264 High, yuv420p, AAC at 48 kHz, `+faststart`

## Visual layers (used together, consistently)
1. **3D** (`@remotion/three` + three.js): real geometry with lighting, shadows, fog and depth, where the story needs it. Examples: a sea built as a moving heightfield, a desert landscape, a mountain, a cave.
2. **Cinematic camera:** one slow, continuous movement (dolly, slow push, very small sway) driven by the narration's beats.
3. **Parallax:** mist and particles layered at different depths, drifting at different speeds.
4. **2D animation and motion graphics:** soft, out-of-focus bokeh particles, light shafts, gentle glows. Quiet and refined.
5. **VFX:** light shafts, mist, water spray, embers, dust. Realistic and calm.
6. **Kinetic Arabic typography** (`cine/common.tsx` → `KineticCaptions`):
   - Each word fades in with a soft lift and blur at the moment it is spoken.
   - Important words get a calm gold highlight.
   - Fonts: Cairo for narration, Amiri for verses.
   - A Quranic verse is shown large, with ﴿ ﴾ brackets and its surah and verse number.
7. **Finishing:** vignette, static fine grain (fixed seed, never flickering), a soft shade behind the captions so they stay readable.

## Direction
- **Scenes illustrate the meaning of the narration.** Each sentence changes something visible in the scene: lighting, sea state, the sky, an object.
- **Camera motion is slow and smooth.** Every change uses an eased in-out curve (`smooth()`).
- **Transitions are natural.** Prefer one continuous shot whose light and environment change. If the scene must change, use a slow cross-fade.
- **Lighting is cinematic.** Use colored key and fill lights, fog for depth, and dawn or night colors that change with the meaning of the story.
- **Don't move everything at once.** Give each element its own moment.
- **❌ Forbidden:**
  - shaking, flashes, white blinks, sudden zooms, fast cuts
  - primitive drawings and plain geometric shapes as the main visual
  - static images
  - background music
- **❌ Never show a prophet, a companion, an angel, or any human face or figure.** Represent people through traces only: light, objects, footprints, sound, the effect on the surroundings.

## Sound
- The voice is always on top and clear.
- Sound effects are generated softly with ffmpeg (`sfx/`): waves, wind, a distant rumble, the touch of water. They sit about 15–20 dB under the voice, without sudden sounds.
- Then mix with `amix normalize=0` and finish with `loudnorm I=-14`.

## Religious accuracy
- Verses are quoted with full diacritics and the surah and verse number.
- Hadith come from Sahih collections, with the collection name and number.
- Use only what is established in the Quran or authentic Sunnah. No Israʾiliyyat.

## Quality check before delivery
- Render 6–9 stills spread across the video and look at them. Check that captions are readable, the verse is clear, and nothing is cut off, too dark, or shows artifacts.
- After the full render, check with `ffprobe`: 1080×1920, 60 fps, yuv420p, 48 kHz.
- Check with `volumedetect` that the voice is clearly above the sound effects.

## Rendering
```
npx remotion render src/index.ts <Comp> out/raw.mp4 --codec=h264 --crf=16 --gl=swangle --concurrency=4 --browser-executable=/opt/pw-browsers/chromium
ffmpeg -i out/raw.mp4 -i sfx/<mix>.wav -filter_complex "[0:a][1:a]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
  -map 0:v -map "[a]" -c:v libx264 -pix_fmt yuv420p -profile:v high -crf 18 -preset slow -r 60 -c:a aac -b:a 192k -ar 48000 -movflags +faststart ../<slug>-short.mp4
```
