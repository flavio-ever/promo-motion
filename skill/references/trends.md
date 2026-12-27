# Trends and reference videos

Use when the user asks what is working now, or shows a video and says "like this one".

## Research a trend
1. Search the web with the month and year. Start from the platforms: [TikTok Creative Center](https://ads.tiktok.com/business/creativecenter/)
   (top ads, songs, hashtags by country), TikTok, Google and Meta guides for advertisers. Then recent articles with examples.
2. For each trend write: what it is in one line, two examples with link, date, who it works for, how long it may last.
3. Tell **evidence** (a platform's data, a study) from **opinion** (a blog that sells a course). One article is not a trend.
4. Keep only what serves the video: a hook, a rhythm, a camera idea, a kind of scene. Recommend one, with the reason.
5. A meme ages in weeks. If the video will be boosted for months, use the structure and leave the meme out.

Some pages need login or block robots. Say what could not be read, and ask for a screenshot or the file.

## Study a video the user sends
```sh
node tools/reference.mjs video.mp4            # length, cuts, rhythm, sound, hook.jpg (first 3 s) and sheet.jpg
uv run tools/voice/align.py video.mp4          # what is said, and when; runs on the computer (--language es if it guesses wrong)
```
Open both images, then write a table: second, what is seen, what is said, **what it does for the viewer** (hook, pain, proof,
turn, action). You cannot hear the music: ask what it feels like if that matters.

**No downloading from TikTok, Instagram or YouTube.** Their terms usually forbid it and the video belongs to someone. The user can
send a file they are allowed to have, a screen recording for study, screenshots, or the link plus a description. Keep it out of the project
folder and never publish it.

## "Make it the same"
| Take | Leave |
| --- | --- |
| Order of the beats, length of each one, where the turn is | Images, footage, drawings, characters |
| Kind of hook ("someone breaks a rule in the first second") | The sentence itself |
| Rhythm of cuts, camera movement, density of the screen | Music, voice, sound effects |
| How the proof is shown | Logo, colors and look that make people think it is that brand |

Then change at least the scene, the object and the text, and check the result: side by side, would someone think it is the same
video? If yes, change more. A song trending inside the app is usually **not** licensed for ads.
