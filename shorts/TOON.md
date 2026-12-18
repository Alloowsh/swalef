# Hand-drawn 2D animation — the permanent house style (from 2026-12-18)

> SUPERSEDED the same day by SKETCH.md (owner reference videos). Keep this as a fallback style.


The owner asked: every new video is a hand-drawn 2D cartoon. When he sends a new voice recording,
run the whole pipeline below to the end and deliver the MP4. No need to re-explain.
Reference video: he said one was attached, but it never arrived. Ask for it once; when it comes, match it.

## Look
- Characters drawn as SVG rigs (src/toon/kit.tsx): head, arms, body and walk animate; faces have
  blinks, brows and a mouth driven by the voice envelope. Keep each character's shape and colours
  identical for the whole video.
- Warm, calm palette (`P` in kit.tsx): paper, sand, terracotta, olive, soft dusk. No neon or fluorescent colours.
- Ink outlines (#3a2a1f, ~6–7 px, round joins), a static paper-grain image and a soft vignette.
- Symbols, arrows and diagrams explain the ideas: `Draw` = a path that draws itself, with an optional arrow head.
  Abstract ideas become pictures (time = sun/moon orbit + hourglass + flying calendar pages).
- Hand-lettered Arabic: Aref Ruqaa (`Hand` in SVG, `PaperCaption` on a torn-paper strip, written word by word).
  Quran verses use Amiri, with full diacritics, written exactly.
- Transitions: 1.0 s linear cross-dissolve between scenes. Never overlap a verse or a key beat.

## Forbidden
- Text-only motion; still pictures with zoom passed off as animation; emoji instead of drawn characters.
- Harsh effects or neon colours; repeating a scene for no reason; changing the owner's voice.
- Depicting prophets or companions (use symbols/places). Righteous people from stories appear only from behind or hooded, with no faces.
- SVG `filter` (feTurbulence/feDisplacementMap) on scene art: Chromium drops or garbles filtered layers
  when rendering in parallel (seen 2026-12-18). Use the paper-grain PNG instead.

## Pipeline (do all of it, then deliver)
1. Voice: word timings (ElevenLabs words, or a transcription) → `<story>-words.json`.
   Mouth envelope: RMS at 30 fps → `<story>-env.json`.
2. Storyboard: one scene per idea, timed to the words (write it as comments at the top of the scene list).
3. Build the scenes in `src/<Story>Toon.tsx` with the kit. The narrator (the owner, drawn) opens and closes
   every video, in a NEW outfit and place each time (log it in NARRATOR.md).
4. Sync every action and drawing to the word times.
5. SFX: only quiet ambience (≈ -40 LUFS), at least 16 dB under the voice. No music.
6. Render: `npx remotion render src/index.ts <Comp> out/x-raw.mp4 --browser-executable=/opt/pw-browsers/chromium --concurrency=4 --crf=14`,
   then the standard encode (STYLE.md). 1080×1920, 30 fps, MP4.
7. QA: `qa.sh` must say ALL PASS. Also scan the frames for glitches (a large diff into and out of one frame),
   and look at a review sheet of every scene before delivering.
8. Deliver the MP4 + titles (TITLES.md) + posting times.
