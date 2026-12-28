# promo-motion

Skill and motor for short vertical videos. Read `skill/SKILL.md` first; it routes to everything else. Talk to the user in
their language; code and guides are in English, brand files are in the user's language.

| Task | Read | Run (from `skill/`) |
| --- | --- | --- |
| Trends, or a video to follow | `references/trends.md` | `tools/reference.mjs <video>` |
| Ideas or script | the brand folder's `brand/brand.md` and `themes.md`, `references/script.md`, `formats.md`, `marketing.md` | `tools/length.mjs <script.txt>` |
| Visual style | `references/styles.md` | `tools/styles.mjs [gallery.jpg]` |
| New video | the above, `references/direction.md`, `references/motor.md` | `tools/new.mjs`, `tools/look.mjs`, `tools/make.mjs --finished` |
| Another language | `references/voice.md` | `tools/language.mjs <project> es`, `tools/make.mjs <project> --language es` |
| Change a video | its project folder; `studio/anim/animation.html` | `tools/sheet.mjs`, `tools/make.mjs` |
| New brand | `references/product-truth.md` | `tools/brand.mjs <folder> "Name" [--app <code>]` |
| People, children or animals in a scene | `references/people.md` | `tools/sheet.mjs motor/people.html people.jpg 0.9:15.9:1 4 480` |
| Voice, music, effects | `references/voice.md` | `tools/voice/sound.py --plan` before spending |
| Which AI model | `references/models.md` | look up the rankings again |
| Change the motor | `references/motor.md` | `npm test`, then look at the sheets of `motor/parts.html` and `motor/people.html` |

Rules that are easy to miss:
- **This repository is neutral.** No real brand, product, customer, customer voice or personal path in any file. Brands live in the
  user's own folder. The only brands here are the fictional ones in `skill/examples/`.
- Look at the frames. `check.mjs` finds cut text and `look.mjs` finds suspects; neither knows if a scene is understood.
- Ask when a missing fact changes the video; disagree once, with a reason; cite sources for numbers.
- Never invent screens or functions, never print or commit the API key, never commit MP4s or audio (only the examples' `preview*.mp3` and
  `voice-final*/voice.mp3`).
- `--generate` spends the user's credits. Say what will be generated unless the user asked for the finished video.
- `README.md` and `README.pt-BR.md` say the same thing: change both.
