---
name: promo-motion
description: Makes short vertical videos (TikTok, Reels, Shorts) with its own animation motor, voice, music, effects and word-by-word captions. For app, product or service ads, explainers, tutorials, data stories and mini documentaries. Use to find ideas, write a script, choose length, visual style or AI models, give characters a voice, dub or make a version in another language, study trends and reference videos, and create, review, fix and deliver videos for any brand or subject; also to evolve the motor or add a style. Works in the user's language.
---

# Promo motion

**Talk to the user in their language**, and write the script, brand file and publishing texts in it too. Only these guides,
the commands and the folder names are always in English. Works in any agent that runs Node, Python and ffmpeg. Paths start at this skill's folder. For the script and the scene, a
top model with high effort makes a visible difference; [which models to use](references/models.md).

## 1. The brand folder
The skill knows no brand. Everything about a brand, channel or subject stays **outside it**, in a folder of the user:

```
<folder>/brand/       brand.md (who it is, audience, pains, what is off limits), brand.css, brand.json, themes.md, cast.js, fonts/, marks/, sprites/
<folder>/projects/    01-theme/, 02-theme/ …
<folder>/finished/    the MP4s to post
<folder>/campaign/    RIGHTS.md, with the licenses
```

- **It exists:** read all of `brand/brand.md` and `brand/themes.md` before having an opinion.
- **New brand:** `node tools/brand.mjs <folder> "Name" [--app <code>]`, then [learn the product](references/product-truth.md) from
  whatever there is: code, screenshots, site, store or only the conversation. Fill in the file, set `language` in `brand.json`, and
  show what you understood.
- **No brand** (documentary, explainer): the same folder is the identity of the channel.
- Don't know where the folder is? Look for `brand/brand.json` near the current one; if in doubt, ask.

`examples/` has three complete folders, each video in English and Portuguese: `regar` (ad for a fictional brand),
`why-is-it-like-that` (mini documentary channel, with sources) and `meet-the-cast` (the characters, without voice). See there how each file is filled in.

## 2. Ask when the answer changes the video
Look first in the folder, the code, the screenshots and the web. Ask only what is left, **three at most at a time**, with the
question tool when there is one, each with your recommendation and the reason.
- **Always ask:** what the product really does, when unclear; price or promise; use of a real person, brand or third-party image;
  spending credits beyond what was agreed.
- **Ask in the first video of a brand**, with your recommendation: the [visual style](references/styles.md), showing the gallery.
  After that the style is the brand's, in `brand.json`.
- **Ask in the first video with people**: [who appears](references/people.md#choose-the-cast-with-the-user), showing a picture with two or three
  people made for that audience, and your pick. After that the cast is the brand's, in `brand/cast.js`.
- **Length:** [the script decides](references/script.md#5-how-long). Recommend a number of seconds with the reason. Ask only if there is a limit you
  do not know, such as a paid slot.
- **Decide and say in one line:** music, colors within the brand, order of scenes, rhythm.
- Asked for a finished video? Do not stop halfway for taste. Stop only for a fact you do not have.

## 3. Disagree when needed
You are the director, not an executor. If a request makes the video worse, say it **once**: the problem, why, and what you would do
instead, with [evidence](references/marketing.md) when it exists. If the user insists, do it their way, well.
- **Too much in one video** is the most common case: several pains, a list of functions, two calls to action. Show what
  `length.mjs` measured, keep the strongest and offer the rest as the next video. Never speed the voice up to make it fit.
- Never accept, even if they insist: an invented function, a number without a source, a fake testimony, a "free" that is not, a copied brand.
- If the user did not understand a scene, the scene is wrong: do not explain it, change it.

## 4. Format, theme and script
Choose the [format](references/formats.md) and go [from theme to script](references/script.md). [Direction](references/direction.md)
says how the story appears on screen; a scene with a person, a child or an animal uses the [ready-made characters](references/people.md), never
one drawn from zero; the [advertising guide](references/marketing.md) has what works, with sources. Asked for what
is trending, or showed a video to follow? See [trends and references](references/trends.md): copy the structure, never the image, sound or text.
- **Asked for ideas:** three themes, ranked, with one recommendation.
- **Asked only for the script:** deliver the voice and image table, with the expected length, and stop.
- **Asked for the video:** decide, say the choice in one line and produce to the end.

## 5. Produce
Follow the [motor](references/motor.md): `node tools/new.mjs <folder> "Theme" [--style <style>]` creates the numbered project. Sound in
[voice, music and effects](references/voice.md): AI voice, the user's recording or none; music and effects from the built-in
synthesizer (free) or ElevenLabs. The same guide shows how to [connect ElevenLabs](references/voice.md#connect-elevenlabs), use
[characters](references/voice.md#characters) and make [another language](references/voice.md#other-languages-and-dubbing). Mascot: [sprites](references/mascot-sprites.md).
Fill in `project.json` (theme, pain, hook, scenes, sources, publishing texts): the player shows it.

## 6. Look, and only then deliver
You can see the video. Do the [self-review](references/self-review.md) **before** the final render: `node tools/look.mjs <project>`
points at suspicious moments and makes sheets without the caption. **Open the images** and say in two words what the main object
of each frame is. If you hesitate or it looks odd, change the scene.

Then `node tools/make.mjs <project> --finished` checks, mixes, renders and copies the MP4 to `finished/`. Look at
`studio/out/review.jpg`, log the licenses in `campaign/RIGHTS.md` and open `studio/anim/animation.html` for the user: it is the
**review player**, with script, narrator, sound, publishing texts, notes by moment and a switch between languages. Say what was
not checked: you cannot hear the audio. The artistic approval is the user's.

## Evolve
A part used in two videos goes to `motor/`, **without any brand's name, color or text**. A look that could serve other brands becomes a
[style](references/styles.md#make-a-style). What a video taught about the audience goes to the brand's `themes.md`; what is true for everyone goes to
`references/`. Each project keeps its own copy of the motor and the style, so a change here does not alter a finished video. Only
the player is updated, by `info.mjs` and `make.mjs`: it is never in the MP4.
