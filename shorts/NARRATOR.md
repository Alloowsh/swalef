# Owner as narrator (mandatory in every video, from 2026-12-17)

Every short opens and closes with the channel owner himself speaking to camera
(lip-synced to his own cloned voice). He is a contemporary storyteller — never presented as a prophet or companion.

## Each video: NEW outfit + NEW place
Never reuse an outfit or a location already listed in the log below. Pick one that suits the story.
Ideas — outfits: white thobe + brown bisht · grey thobe + red shemagh · black thobe + white ghutra · Iraqi dishdasha + jacket ·
dark abaya-style cloak · beige thobe + black bisht · navy kurta · winter farwa coat · smart shirt + light jacket.
Places: heritage room with mashrabiya & lanterns · desert dunes at sunset · old mosque courtyard (no people) · library of old books ·
date-palm grove · seashore at dusk · mountain at dawn · Baghdad old street (shanasheel) · riverbank (Tigris) at night · tent with fire.

## Pipeline (per video)
1. Portrait: `vidiq_image_generate`, aspectRatio 9:16, `referenceImages: ["16a8684f-fffc-49d0-a88b-853172f4e9a6"]` (owner photo in vidIQ library).
   Prompt: "Photorealistic vertical portrait of the exact same man from the reference photo (keep face, hairstyle, beard identical), facing camera, calm warm slight smile, mouth closed, wearing <OUTFIT>, setting <PLACE>, cinematic light, medium close-up from chest up, no text, no other people." (~12 vidIQ credits)
2. Attach the returned imageUrl to the ElevenLabs flow with `creative_attach_reference_file`.
3. Intro and outro lines voiced with voice `UUxAhlMgnvJ8oyfyzSHf` (eleven_v4), separate mp3s.
4. Lip-sync: `creative_generate_video` model `heygen-avatar6-turbo`, connect_from [portrait node, audio node]. (~1,200–2,100 ElevenLabs credits each)
5. Convert `fps=30,-bf 0`, pad with tpad clone; place like `project/src/UthmanFilm.tsx` (1.0s linear crossfade to plates, no fade from black).
6. Story middle: realistic plates per STYLE.md. QA gate as usual.

## Used (append one line per video)
2026-12-17 | uthman | white thobe + dark brown bisht with gold trim | heritage room, mashrabiya, oil lanterns, night
2026-12-17 | yusuf | light grey thobe + red-white shemagh + black agal | mud-brick rooftop at night, starry sky, oil lantern
2026-12-17 | sulaiman | black thobe + plain white ghutra (no agal) | date-palm grove at golden hour, irrigation channel
2026-12-18 | kahf | beige thobe + dark brown farwa, bareheaded (DRAWN cartoon narrator) | old library of manuscripts, candlelight
2026-12-18 | ghadab | navy thobe + light-grey cloak with silver trim, bareheaded (sketch narrator) | dark theatre stage under a spotlight
2026-12-18 | saddam | maroon thobe + camel cloak with gold trim, bareheaded (sketch narrator) | dark history archive with empty picture frames
2026-12-19 | tasbeeh | off-white thobe + dark green cloak with gold trim, bareheaded (sketch narrator) | seashore at dusk, setting sun
