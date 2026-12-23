# "Comic" story style (owner's reference, 2026-12-21) — "exactly this style"

Reference: a Reels story video ("قصة العابد برصيصا"): AI comic-book pictures, one picture per sentence,
a faceless storyteller standing in every scene, and the sentence written in a white speech bubble. Hard cuts, no effects.

Our version (own mascot, not the reference creator's):
- Narrator: faceless smooth white face, short black beard, wavy black hair, dark maroon flat cap,
  mustard-yellow zip jacket, black t-shirt, white cartoon-glove hands. Reference picture: `comic/narrator-ref.png`.
- Story people are faceless too (blank white faces). Never depict prophets or companions.
- Pictures: ElevenLabs `gpt-image-2.5-sunburst`, 9:16, every scene with the narrator reference wired in
  (~108 credits each after discount; the first picture without reference ~48).
- Voice: owner's clone `UUxAhlMgnvJ8oyfyzSHf`, eleven_v4, ONE take for the whole script.
- Bubbles drawn locally by `comic/build.py` (Cairo ExtraBold; the font has no Latin punctuation, so no : ! …).
- Then `tools/sub_cta.py` adds the subscribe button for the last 4 s.
- QA: luma "spikes" at scene cuts are expected in this style (hard cuts); check they sit on scene starts only.
