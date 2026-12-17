# Daily religious short: production procedure

> **Read `shorts/STYLE.md` first. It is the binding standard:**
> - Film edition, 30 FPS.
> - Realistic AI plates composited in Remotion.
> - A QA gate before delivery.
> - No primitive shapes; no people or faces in story plates (only the owner-narrator).
>
> **Every video has the owner as narrator (intro + outro), with a new outfit and a new place each time — see `shorts/NARRATOR.md`.**
> **Every delivery includes the YouTube title (+2 alternatives), TikTok caption and hashtags, and the block is added to `shorts/TITLES.md`.**
> Build each video the way `project/src/UthmanFilm.tsx` is built.
> If anything below conflicts with STYLE.md, STYLE.md wins.
> All older compositions (Main/Ibrahim/Musa/MusaCine) are superseded.

This is the procedure the daily scheduled task follows to make one new short for the channel
(Arabic stories of the prophets, from the Quran). It makes exactly one video per run.

## Which story is next
1. Read `shorts/LOG.md`. Each line there is a short that has already been made.
2. Take the first story in `shorts-qisas.md` that is not in the log yet.
3. If all of them are done, write a new script in the same format and add it to `shorts-qisas.md`:
   - The story must come from the Quran, with the surah and verse number written down.
   - Quote the verses exactly, with full diacritics.
   - Use only events the Quran states, or authentic hadith. No Israʾiliyyat.
   - Good next stories: Hud and ʿAd, Salih and the she-camel, Ayyub's patience, Zakariyya's prayer,
     Maryam, Luqman's advice, Dhul-Qarnayn, the owners of the garden (Surah al-Qalam), Talut and Jalut.
   - The narration is 70–90 words of simple Modern Standard Arabic and runs about 30–35 seconds.
   - It opens with a shocking hook and ends with a question or call for comments.

## Voice
- ElevenLabs connector (`Elevenlabs_MCP`), tool `creative_generate_speech`, with these settings:
  - `voice_id`: `UUxAhlMgnvJ8oyfyzSHf` (the owner's cloned voice, «عبد الرزاق حسين»)
  - `model_id`: `eleven_v4`
  - `generations_count`: 1
  - `flow_id`: `fvHqkSpEkbzN7Q6xQhxC`
- Use audio tags `[calm]`, `[reverent]` (only before the verse) and `[warm]` (only before the ending).
- Poll `creative_get_flow_run_status` until it finishes.
- Keep the `words` timing array from the result.
- Download the mp3 from `download_url`, or from `fallback_download_url` if that fails.
- Generate the voice only once per run. Never retry a generation, because every attempt is charged.

## Video (Remotion project in `shorts/project`)
1. Run `cd shorts/project && npm ci`.
2. Put the mp3 in `public/<slug>.mp3` and the words array in `src/<slug>-words.json`.
3. Make `src/<Name>.tsx` by following `src/Ibrahim.tsx`:
   - Reuse `Caption`, `clean`, `W`, `fontFaces` and the other helpers exported from `Main.tsx`.
   - Set `COUNTS`: the number of words in each caption phrase, with tags excluded.
   - Set `VERSES`: which phrase index is the verse, and its reference, e.g. `سورة الأنبياء ـ ٦٩`.
   - Use a title in the form `قصة … عليه السلام`.
4. Build new symbolic scenes that fit the story, using SVG and the Remotion frame-based APIs only:
   - Use nature, light and objects.
   - **Never draw a prophet, an angel, or any human face or figure.**
   - No music.
   - Use `random()` from Remotion, never `Math.random`.
5. Register the composition in `src/Root.tsx`.
6. Run `npx tsc --noEmit -p .`.
7. Render stills at 4–6 frames (`npx remotion still ... --browser-executable=/opt/pw-browsers/chromium`) and look at them.
   Check that captions are readable, the verse is legible, and nothing is cut off. Fix anything wrong before the full render.
8. Render the video, then encode the final file for phones:
   ```
   npx remotion render src/index.ts <Name> out/raw.mp4 --codec=h264 --crf=18 --browser-executable=/opt/pw-browsers/chromium
   ffmpeg -y -i out/raw.mp4 -c:v libx264 -pix_fmt yuv420p -profile:v high -crf 20 -preset medium \
     -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -ar 48000 -ac 2 -c:a aac -b:a 192k \
     -movflags +faststart ../<slug>-short.mp4
   ```
9. Check the result with `ffprobe`. It must be 1080x1920, `yuv420p`, AAC at 48000 Hz, and have an audio stream.

## Finish
1. Add one line to `shorts/LOG.md`, in this form:
   `YYYY-MM-DD | <slug> | <title> | <surah:verse>`
2. Commit `shorts/` and push to branch `claude/serene-bell-2uqq4j`.
3. Send the mp4 to the owner. In the message, in Iraqi Arabic, include:
   - a ready YouTube title (under 60 characters)
   - a ready TikTok caption
   - hashtags
   - a reminder of the posting times:
     - YouTube Shorts: 8:00 PM Baghdad time
     - TikTok: 9:00 PM Baghdad time
