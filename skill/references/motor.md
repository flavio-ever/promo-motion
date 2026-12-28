# Motor

A project is one folder: script, sound and one scene. `motor/` has the parts, `tools/` does the rest.

**What it is made of:** plain HTML, CSS, SVG and JavaScript for the scene, no framework; Chromium through Playwright
photographs each frame on the GPU, five pages in parallel; ffmpeg encodes and mixes; the synthesizer is JavaScript. Blender is
only for mascot sprites. A scene may load Three.js, D3 or a canvas, as long as everything is a function of `t`.

```sh
node tools/new.mjs <brand folder> "Theme" [base|example] [--style paper]   # projects/NN-theme, numbered
node tools/length.mjs script.txt                     # how long it will be, before making the voice
# voice: see voice.md; ends in take-1/voice.mp3 + timing.json
uv run tools/voice/align.py take-1/voice.mp3 script.txt --out voice-aligned   # real time of each word
node tools/tighten.mjs voice-aligned voice-final 0.24 1.07 [11.1:1.0]   # optional: shorter pauses; second:length makes one longer
node tools/cues.mjs voice-final/timing.json studio/anim/cues.js
node tools/look.mjs <project>                         # look before rendering
node tools/make.mjs <project> --finished               # sounds + check + mix + render: about 20 s for 38 s of video
```

1. Write the scene in `studio/anim/animation.html`. Put every moment in a `T` table: video time = voice time + `D`.
2. Everything visible is a pure function of `t` in `seek(t)`: no CSS keyframes, no requestAnimationFrame, no Math.random.
3. Put the same `total` in the scene and in `studio/mix.json`; the voice `delay` there equals `D`. Voice, music and effects
   are all optional.
4. Fill `project.json`, then open the HTML in a normal browser: the **review player** shows the scene with sound, the script
   word by word, the video data, the narrator, music, effects, publishing texts and notes the user can copy back to you.
   Space plays, arrows move one frame, N adds a note, P hides the panel. `node tools/info.mjs <project>` refreshes its data.

Colors come from `brand.css` (`--accent`, `--head`, `--ink`, `--muted`, `--line`, `--tile`, `--ok`, `--day`, `--dusk`,
`--night`, `--accent-night`); read one in the scene with `M.token('accent')`. `--cap` moves the caption (1440px). The app name
in notifications is `<html data-app="...">`. A [style](styles.md) comes after `brand.css`; give drawings `class="art"` so it can reach them. Other languages:
`M.load('cues')`, `M.pick({en:{…},es:{…}})` and `?lang=es` ([how](voice.md#other-languages-and-dubbing)).

## Parts
`node tools/sheet.mjs motor/parts.html parts.jpg 0.9:7.9:1 4 420` draws the catalog.

| Part | For |
| --- | --- |
| `background(blobs)(t, mood)`, `camera(node, keys)`, `captions` | the whole video; mood goes from day to night |
| `phone`, `whatsapp`, `push`, `typing`, `tap` | phone, chat with ticks and keyboard, notification, writing, touching |
| `cash(parent, values)` | banknotes in a pile; `place(i, slot, {x,y,r,o})` moves each one |
| `photo`, `figure`, `timeline` | documentary, explainer and data: picture with credit, number with source, dates |
| `drop`, `rise`, `confetti`, `sprite` | entrances, celebration, mascot |
| `person`, `animal`, `world`, `prop`, `toss`, `meet` | people, children and animals with a skeleton, contact and weight: [guide](people.md). Load `people.js` after `motor.js`, only when needed |

Classes: `.card`, `.btn`, `.push`, `.tap`. Start from `base` (neutral) or `example` (complete story).

`render.mjs` also accepts a folder instead of an `.mp4` when PNG frames are needed. `RENDER_GL=cpu` draws without the GPU.

## Learned in production
- **One continuous story in one place**, not a slide per sentence. The ending answers the opening.
- **The hook is an action in the first second**, not a title.
- **Time and mood carry the pain**: the clock runs and the day becomes night, through dusk, never gray.
- **Make the pain a thing you can see and name**: banknotes leaving with a label, not an abstract block.
- **Music turns on the product**: land the lift on that word.
- **One recognizable detail beats a sentence**: `budget-FINAL-2.xlsx`, `#VALUE!`.
- **Hold the answer back**: "$ ?" until the end, when the same scene returns with the value.
- Numbers must agree everywhere. An animated report fills day by day: no empty cards waiting for the voice.
- Elements must not cross the caption: bring them from the side or over a short distance.
- Voice too long? `tighten.mjs` before cutting words. Scene needs time to happen? The same tool makes one pause longer.
