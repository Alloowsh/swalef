# Current house style: "Sketch" information shorts (from 2026-12-18)

The owner sent two reference videos (a "Dark Psychology" channel) and said: make it like this, with
INFORMATION content, and it must be RELIGIOUS. This overrides TOON.md (the warm hand-drawn style) and the
realistic film style. The template is `project/src/GhadabSketch.tsx` + `project/src/sketch/kit.tsx`.

## Look (match the references)
- Big round white heads with pencil shading/hatching, thin limbs; black silhouette figures with white eyes.
- Deep red wall + white floor, or a dark stage with a spotlight cone. Strong vignette and pencil grain.
- Glowing symbols carry the idea: gold trophy / heart / scroll / badges, cyan neon shields and bubbles,
  purple megaphone with lightning, purple smoke, a pressure gauge, a green phone at the end.
- Caption = ONE big word at a time (Lalezar, thick black outline, colours cycle yellow/white/green/cyan),
  over the bodies (y ≈ 1440). Quran verses and hadith instead appear as a full gold card with the exact text and source.
- New shot every ~2–4 s, 0.5 s linear dissolves, a slow push-in on every shot.

## Content
- Religious INFORMATION, not a story: one clear idea, a hook question, a verified ayah/hadith, then
  2–3 practical steps or facts, and a question for the comments.
- Verify every hadith (collection + number, authentic) and every ayah. Never depict prophets or companions
  (show a glowing scroll/book instead). The Shaytan is never drawn as a figure (only purple smoke).

## Narrator and pipeline
- The owner opens and closes every video as the drawn `NarratorSk` (bearded big-head figure); new outfit +
  place each time (log in NARRATOR.md). Voice: his cloned ElevenLabs voice, one take per part.
- Pipeline, QA, encode and "no SVG filters" rule: same as TOON.md.
