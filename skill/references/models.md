# Which AI model for what

The video here is code plus voice, so the model that matters most is the one that **writes**: script and scene. A video
generator is optional.

> Read on **27 Dec 2026**. This changes every month: before recommending, open the rankings again and say the date. Never
> recommend from memory, and never present a model as "the best" without the ranking and its date.

## Script and scene: a language model
| Work | Model |
| --- | --- |
| Theme, script, scene, review of the frames | A top model that also **sees images**, with high effort |
| Changing a word, a color, a time | Any smaller, faster model |

[Arena WebDev](https://arena.ai/leaderboard/code/webdev), people voting blind on web pages, the closest public test to writing a scene. On 23 Dec 2026:
GPT-6.3 Astra (1938), Claude Opus 5.6 (1853), Claude Opus 5.5 (1820), Claude Fable 5.2 (1815), Kimi K3.2 Flash (1780).
It does not measure animation or taste. Among the first five, the one the user already pays for is a good choice: ask for the same
scene in two of them if in doubt.

## Generated footage: when it helps
| Use it for | Do not use it for |
| --- | --- |
| A place, food, weather, a hand, a texture the motor cannot draw | The product's screen, text, prices, numbers: it invents them |
| An opening shot of 2 or 3 s | The whole video: characters and objects change between clips |
| A mood, labelled as illustration in a documentary | A "customer", a testimony, a real person or a historical record |

| Model | Known on 27 Dec 2026 |
| --- | --- |
| Muse Video 2, Seedance 2.6, Kling 4.5 Preview | Top of [Arena](https://arena.ai/leaderboard/text-to-video) (21 Dec) and [Artificial Analysis](https://artificialanalysis.ai/video/leaderboard/text-to-video). The two rankings disagree on the first |
| Gemini Omni Flash (Google) | [3 to 15 s with sound](https://aistudio.google.com/docs/video), by API. It took the place of the Veo 3.1 previews, turned off on 22 Oct 2026 |
| Runway | Its [terms](https://runway.com/terms-of-use) do not restrict commercial use of what you make |
| Kling | Its [terms](https://kling.ai/docs/user-policy) (18 Dec) forbid commercial use without written permission and ask for their label. Paid plans may differ: read them before an ad |
| Sora | The [API was turned off](https://developers.openai.com/api/docs/deprecations) on 24 Sep 2026. Do not suggest it |

Before using a clip in an ad: read the commercial terms of that plan **today**, tell the user the cost, log it in
`campaign/RIGHTS.md` and turn on the platform's AI-content notice.

**Put a clip in a scene.** The motor draws by time, so the clip becomes frames. Keep it to about 3 s:
```sh
mkdir -p studio/anim/sprites/rain && ffmpeg -i rain.mp4 -t 3 -vf fps=30,scale=720:-2 -start_number 0 studio/anim/sprites/rain/%04d.png
```
`const rain=M.sprite(stage,'sprites/rain',90,'position:absolute;inset:0')`, and in `seek(t)`: `rain.show((t-T.rain)*30)`.

## Voice, music, images
- **Voice:** ElevenLabs is connected ([guide](voice.md)); a real recording also works, and Whisper finds the times.
- **Music and effects:** the synthesizer is free and has no license question; ElevenLabs sounds richer, with [limits for companies](voice.md#rights-by-type-of-audio-elevenlabs-terms-read-on-27-dec-2026-read-them-again-before-a-campaign).
- **Still images:** draw in SVG first. For a photo-like image, look up the current ranking and terms the same way.
