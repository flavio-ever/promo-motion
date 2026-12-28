<p align="center"><img src="docs/img/banner.svg" width="100%" alt="promo-motion"></p>

<p align="center"><b>Say the subject. Your AI agent delivers a vertical video, with script, voice, music, captions and MP4.</b><br>
A skill for Claude Code, Codex and other agents. Ads, explainers, tutorials, data stories and mini documentaries for TikTok, Reels and Shorts.</p>

<p align="center"><b>English</b> · <a href="README.pt-BR.md">Português</a></p>

## See it

| Ad with two characters | Mini documentary | Characters, no voice |
| :---: | :---: | :---: |
| <img src="docs/img/regar.gif" width="200" alt="A plant texts its owner saying it is thirsty"> | <img src="docs/img/phone-booth.gif" width="240" alt="An egg turns into a Brazilian phone booth"> | <img src="docs/img/cast.gif" width="240" alt="A woman walks and changes from clothes to muscles, bones and x-ray"> |
| **Your plant just texted you**<br>a fictional app, 19 s | **Why did Brazil's phone booths look like eggs?**<br>facts with sources, 29 s | **One skeleton, any character**<br>people and animals, 25 s |
| Watch with sound: [English](https://flavio-ever.github.io/promo-motion/skill/examples/regar/projects/01-thirsty-plant/studio/anim/animation.html) · [Portuguese](https://flavio-ever.github.io/promo-motion/skill/examples/regar/projects/01-thirsty-plant/studio/anim/animation.html?lang=pt-br) | Watch with sound: [English](https://flavio-ever.github.io/promo-motion/skill/examples/why-is-it-like-that/projects/01-egg-phone-booth/studio/anim/animation.html) · [Portuguese](https://flavio-ever.github.io/promo-motion/skill/examples/why-is-it-like-that/projects/01-egg-phone-booth/studio/anim/animation.html?lang=pt-br) | Watch with sound: [English](https://flavio-ever.github.io/promo-motion/skill/examples/meet-the-cast/projects/01-one-skeleton/studio/anim/animation.html) · [Portuguese](https://flavio-ever.github.io/promo-motion/skill/examples/meet-the-cast/projects/01-one-skeleton/studio/anim/animation.html?lang=pt-br) |
| MP4: [English](https://github.com/flavio-ever/promo-motion/releases/latest/download/regar-en.mp4) · [Portuguese](https://github.com/flavio-ever/promo-motion/releases/latest/download/regar-pt.mp4) | MP4: [English](https://github.com/flavio-ever/promo-motion/releases/latest/download/phone-booth-en.mp4) · [Portuguese](https://github.com/flavio-ever/promo-motion/releases/latest/download/phone-booth-pt.mp4) | MP4: [English](https://github.com/flavio-ever/promo-motion/releases/latest/download/meet-the-cast-en.mp4) · [Portuguese](https://github.com/flavio-ever/promo-motion/releases/latest/download/meet-the-cast-pt.mp4) |

An AI made all three with this skill. Drawing, animation, music and effects come from code, for free. The voice in the first two is from ElevenLabs, which is paid and **optional**: you can use your own recording, or only captions.

## Install

You need Node 24+, Python 3 and ffmpeg. For Whisper, also [uv](https://docs.astral.sh/uv/).

```sh
git clone https://github.com/flavio-ever/promo-motion.git
cd promo-motion/skill
npm install && npx playwright install chromium

mkdir -p ~/.claude/skills ~/.codex/skills
ln -s "$PWD" ~/.claude/skills/promo-motion
ln -s "$PWD" ~/.codex/skills/promo-motion
```

<img src="docs/img/icon.svg" width="72" align="right" alt="The skill's icon">

`npm test` checks the installation. In the ChatGPT desktop app, the skill appears with this icon; Claude Code shows skills by name only.

## Your first video

1. **Ask,** in your language:
   ```
   /promo-motion make a 20-second video about my bakery
   ```
2. **Answer up to three questions,** each with a recommendation. In the first video, the AI shows you the styles and, if there are people, the cast. You pick, and your brand keeps the choice.
3. **It goes to the end:** script, voice or captions, scene, music and a check of its own frames. To approve the script first, ask for the script only.
4. **Review in the browser.** The player opens with the scene and the sound. Leave a note at the second that bothers you, and the AI fixes only that.
5. **Post it.** The MP4 is in `finished/`, with the texts to publish in the player.

## Use

In Claude Code, start with `/promo-motion`. In Codex, mention the skill by name. Write in your language: it answers in it.

| You want | Write |
| --- | --- |
| To start a brand | `/promo-motion create the brand Sunny Bakery in ~/videos/sunny` |
| To use your app's code as reference | `/promo-motion create the brand X in ~/videos/x, the code is in ~/dev/x` |
| Ideas | `/promo-motion three video themes for ~/videos/sunny` |
| Only the script | `/promo-motion script about bread that sells out early, don't produce it` |
| The finished video | `/promo-motion make the video about the bread that sells out early` |
| A scene with people | `/promo-motion in video 1, the baker hands the bag to a child, and the dog wants the bread` |
| Another look | `/promo-motion show me the styles and redo video 1 in cut paper` |
| Another language | `/promo-motion make the Spanish version of video 1` |
| What is trending | `/promo-motion what is working in bakery ads on TikTok?` |
| To follow a reference | `/promo-motion study this video.mp4 and use the same structure in mine` |
| A fix | `/promo-motion in video 2, at 5 s, I can't tell what that thing is` |

## Choose the look

<p align="center"><img src="docs/img/styles.jpg" width="560" alt="The same coffee cup in nine styles"></p>

The same scene in nine styles. Top: clean, clay, editorial. Middle: night documentary, notebook, paper cut. Bottom: pixel, two-ink print, reef. Your brand's main color stays in all of them; the AI recommends one and you decide.

**Missing one? [Send your style](CONTRIBUTING.md#send-a-style).** It is a folder with a CSS file and a short description.

## People and animals

![The layers of a body, the faces, the hair and the animals](docs/img/people.jpg)

Every character stands on the same skeleton, so the AI writes what the person does, not where each elbow goes.

- **You choose** man, woman, teen or child, build, skin tone, hair, clothes, hat and what is in the hands. The AI can add a new hairstyle, outfit or object without touching the skeleton.
- **It shows you the cast first.** In the first video with people, the AI proposes two or three who look like your audience, in a picture, and recommends one. The chosen ones stay in your brand folder, so the same person comes back in the next video.
- **Ready-made moves:** walk, run, jump, crouch, sit, climb, push, lift, throw, trip, fall, dance and more.
- **Contact.** An arm goes around the body instead of through it, feet do not slide, hands reach what they hold. Floor, ceiling, walls and steps stop the character.
- **Layers:** clothes, body, muscles, bones and x-ray, with a window that shows only one part.
- **Animals:** dog, puppy, cat, rabbit, horse, cow and bird.
- **31 expressions** that switch at once, which reads better on a phone than a face that never stops moving. The eyebrows and the mouth do the talking:

![The expressions, from neutral, smile and laugh to scared, furious, dizzy and sick](docs/img/expressions.jpg)

**The same people in the nine styles.** The style changes the drawing, the cast stays yours:

![Nia, Bia and Otto in nine styles: clean, clay, editorial, night, notebook, paper cut, pixel, print and reef](docs/img/cast-styles.jpg)

<details><summary>See how the AI writes a scene</summary>

```js
const room = M.world(stage, { floor: 1500 });
const box = room.prop('box', { x: 760 });
room.person({ body: 'woman', skin: 6, hair: 'curls', top: 'shirt' }, [
  { t: 0, x: 150, face: 'smile' },
  { t: 0.3, walk: 590, then: 60 },
  { t: 3, grab: box, face: 'happy' },
]);
```

</details>

It is flat drawing with simplified physics: good for telling a story, not for teaching medicine. [How the AI uses them](skill/references/people.md).

## What it does for you

- **Asks** only what changes the video, three things at most, each with a recommendation.
- **Recommends the length** from the script. If you try to fit everything into 15 seconds, it shows what is too much and suggests a second video.
- **Disagrees** once when a request makes the video worse, says why, and respects your decision.
- **Cites sources** for numbers and research. The [advertising guide](skill/references/marketing.md) says where each rule comes from and how much to trust it.
- **Studies references.** It measures cuts, rhythm and speech of a video you send. It takes the structure, not the image or the sound, and does not download from social networks.
- **Looks at the frames.** One tool points at still moments, empty screens, covered text and characters in a bad position. Another photographs any second you want and puts the photos side by side: `node tools/sheet.mjs <animation.html> sheet.jpg 0:12:0.5`. The AI opens the images and must say what each thing is.
- **Suggests AI models** for script, scene and generated footage, with [dated rankings and terms](skill/references/models.md).

## The review player

![Player with the scene, the script, the timeline and the language switch](docs/img/player.jpg)

Every video comes with it. Open `studio/anim/animation.html` in the browser: the scene with sound, the script word by word, sources, narrator, music, effects and the texts to post. Something odd? **Leave a note at that exact second** and copy the notes to the AI.

<details><summary>See the details and sources tab</summary>

![Details tab with length, loudness, theme and sources](docs/img/player-data.jpg)

</details>

## Each brand is a folder of yours

The skill does not change from one subject to another. What is yours stays in your folder, outside this repository:

```
sunny/
  brand/       the brand: audience, pains, limits, colors, fonts, logo, themes
  projects/    the projects: 01-sold-out-bread, 02-…
  finished/    the finished MP4s
  campaign/    licenses for voice, music and images
```

Without the product's code, it uses screenshots, the site or the store. If there is only your explanation, it asks how things work and **illustrates**, without inventing a screen. The folders in [`skill/examples`](skill/examples) show everything filled in.

## Architecture

The video is **a web page that becomes a film**. No video model invents the images: the AI writes the code of the scene, and each frame is drawn from it. That is why you can fix one word or one second without redoing the rest.

```mermaid
flowchart TB
  P([Your request]) --> A[Your AI agent<br>Claude Code, Codex]
  S[Guides<br>SKILL.md, references] --> A
  M[(Your brand folder<br>colors, audience, limits)] --> A
  A --> R[Script] --> E[ElevenLabs<br>or your recording] --> W[Whisper<br>time of each word]
  A --> C[Scene<br>HTML, SVG, JavaScript]
  K[Motor<br>phone, chat, people, captions] --> C
  Y[Styles] --> C
  W --> C
  A --> Z[Synthesizer<br>music and effects]
  C --> V[Checkers<br>cut text, empty screen,<br>photos of the frames] --> H[Chromium<br>photographs each frame] --> F[ffmpeg]
  E --> F
  Z --> F
  F --> O([MP4])
  C --> L([Review player])
  classDef ours fill:#FF5436,stroke:#2B1220,color:#2B1220
  classDef out fill:#FFF3E6,stroke:#2B1220,color:#2B1220
  class S,K,Y,Z,V,L ours
  class A,E,W,H,F,C,R,M,P,O out
```

**Orange was made for this project.** The rest is your content or a tool made by others.

1. **The voice comes first.** It sets the time of everything.
2. **Whisper listens to it** and writes down when each word is said: `"plant" at 0.24 s`.
3. **The scene has one function, `seek(t)`.** It answers "what does the screen look like at 7.3 seconds?", and the same second always gives the same drawing.
4. **Chromium opens the page five times** and photographs 30 frames per second of video, each copy taking a part.
5. **ffmpeg joins** frames, voice, music and effects.

<details><summary>Every part, and the tools made by others</summary>

### Made here

| Part | Where | What it does |
| --- | --- | --- |
| **Motor** | [`motor/motor.js`](skill/motor/motor.js) | Phone, chat, notification, camera, money, timeline and captions, all as a function of time |
| **Characters** | [`motor/people/`](skill/motor/people) | Skeleton, contact, moves, clothes, faces, props and animals |
| **Review player** | [`motor/player.js`](skill/motor/player.js) | Scene, script, sound and notes on one screen |
| **Synthesizer** | [`tools/synth.mjs`](skill/tools/synth.mjs) | Music and effects by calculation, no recordings |
| **Styles** | [`styles/`](skill/styles) | Nine looks for the same scene |
| **Render and mix** | [`tools/`](skill/tools) `render`, `mix`, `make` | Drive Chromium and ffmpeg, and lower the music under the voice |
| **Checkers** | `check`, `look`, `length` | Find cut text, empty screens and scripts that are too long |
| **Frame photos** | [`tools/sheet.mjs`](skill/tools/sheet.mjs) | One picture with the exact seconds you ask for, so the AI sees the video before you do |
| **Word alignment** | [`tools/voice/align.py`](skill/tools/voice/align.py) | Compares what Whisper heard with your script, so the caption has your exact words |
| **Guides** | [`SKILL.md`](skill/SKILL.md), [`references/`](skill/references) | What the AI reads to write, direct, ask and review |

### Made by others

| Tool | Who makes it | Role here | Cost |
| --- | --- | --- | --- |
| **[Whisper](https://github.com/openai/whisper)** | OpenAI, open source. Runs through [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | **Listens** to speech and gives the time of each word. It does not create a voice | Free, on your computer: the audio is not sent anywhere |
| **[ElevenLabs](https://elevenlabs.io)** | ElevenLabs | **Speaks** the script; can also make music and effects | Paid and optional |
| **[Playwright](https://playwright.dev) and Chromium** | Microsoft and the Chromium project | Open the page and photograph the frames, using the graphics card | Free |
| **[ffmpeg](https://ffmpeg.org)** | FFmpeg project | Builds the MP4 and levels the sound | Free |
| **[Blender](https://www.blender.org)** | Blender Foundation | Images of a 3D mascot, only when the brand has one | Free |

</details>

No React and no Three.js; a scene that needs 3D can load it. A 38-second video rendered in about 20 seconds on an RTX 2080 SUPER. It also works without a graphics card, slower (`RENDER_GL=cpu`).

<details><summary>See the motor's ready-made parts</summary>

![Notification, chat, banknotes, photo with credit, number with source, timeline, card and keyboard](docs/img/parts.jpg)

</details>

<details><summary>Connect ElevenLabs (optional)</summary>

1. Create a key at [elevenlabs.io](https://elevenlabs.io/app/developers/api-keys).
2. Save it on your computer. The command asks for the key without showing it:
   ```sh
   mkdir -p ~/.config/promo-motion && printf "Key: " && read -rs K && (umask 077; echo "ELEVENLABS_API_KEY=$K" > ~/.config/promo-motion/elevenlabs.env); unset K
   ```
3. Test it without spending credits: `python3 tools/voice/sound.py --plan`.

For ads, the plan must be **paid on the day the audio is made**: the free one has no commercial license. Do not paste the key in the chat with the AI. [Full voice guide](skill/references/voice.md).

</details>

<details><summary>By hand, without an AI</summary>

```sh
node tools/brand.mjs ~/videos/sunny "Sunny Bakery"
node tools/new.mjs ~/videos/sunny "Sold out bread" --style paper
node tools/length.mjs ~/videos/sunny/projects/01-sold-out-bread/script.txt
node tools/make.mjs ~/videos/sunny/projects/01-sold-out-bread --finished
```

Between the last two come the voice and the scene: [the motor, step by step](skill/references/motor.md).

</details>

## Limits

- Vertical only, 1080x1920.
- Characters are flat 2D drawings. They turn and move with depth, but there is no 3D camera around them.
- The AI does not hear the audio. It measures loudness and time; you approve the sound.

## Contribute

A style, a hair, a movement, an animal, a fix: the [guide](CONTRIBUTING.md) shows how. [Send a style](https://github.com/flavio-ever/promo-motion/issues/new?template=style.yml) · [Ask for a character](https://github.com/flavio-ever/promo-motion/issues/new?template=character.yml) · [Report a bug](https://github.com/flavio-ever/promo-motion/issues/new?template=bug.yml) · [Suggest an idea](https://github.com/flavio-ever/promo-motion/issues/new?template=idea.yml)

## License

[PolyForm Perimeter 1.0.0](LICENSE.md). In short, and the license text is what counts:

| You can | You cannot |
| --- | --- |
| Use, study, change and share it | Sell the skill or the motor |
| Make videos for your business and for clients, paid work included | Offer a product or service that competes with it, even for free |

The code is open to read and contribute to, but it is not "open source" by the OSI definition, because of that restriction. The videos you make are yours. The fonts in the examples and styles follow the SIL OFL 1.1. The voices of the examples were made on ElevenLabs, with a paid plan, for these videos: listen, render and share the examples, but do not take the voice for other work, cloning or AI training.
