# Voice, music and effects

## Three ways to have a voice
| Way | Command | Needs |
| --- | --- | --- |
| **AI** (ElevenLabs) | `elevenlabs-dialogue.py script.txt --voice narrator=<ID> --out take-1 --generate` | A **paid plan active on the day of generation** for ads |
| **Recorded** by the user or an actor | `uv run tools/voice/align.py recording.m4a script.txt --out take-1` | `uv`; runs on the computer, the audio does not leave it |
| **None** | Write `cues.js` by hand, as in `examples/regar/` | Nothing |

All three end in the same `voice.mp3` + `timing.json` (or `cues.js`), so the rest of the motor does not change.

- **Rights:** run `python3 tools/voice/sound.py --plan` before generating. Audio made while a paid plan is active stays licensed
  for commercial use, ads on social networks included. Without one, do not generate audio for an ad: tell the user and offer
  a recorded voice. Log everything in `campaign/RIGHTS.md`: date, plan, voice, model, files.
- Generate the voice before animating: the scene follows the speech. Make two takes and keep both, one command at a time (two at once
  with the same voice return an error).
- **Do not trust the word times ElevenLabs returns**: in one take they were up to 2 s early, in others exact. Run
  `uv run tools/voice/align.py take-1/voice.mp3 script.txt --out voice-aligned` and use that folder from here on. It listens on the
  computer, keeps who speaks, and also tells if the take skipped a word. No `uv`? Compare the caption with the sound in the player.
- Length: `node tools/length.mjs script.txt` estimates it from the text.
- New voice: `elevenlabs-casting.py script.txt --top 3` lists voices for free; with `--out <dir> --generate` each one speaks
  the hook and `listen.html` lets the user choose by ear. Cloned voice only with the owner's permission.
- Write numbers as digits (`480 dollars`); the caption uses the same text.
- Recorded voice: quiet room, phone close to the mouth, read the exact script. `align.py` lists the words it did not
  recognize; check those moments in the player.

## Connect ElevenLabs
Walk the user through it when the key is missing. The key is a password: they save it themselves and never paste it in the chat.

1. **Plan.** Ads and client work need a paid plan. The free plan has no commercial license, requires credit to ElevenLabs
   and does not give Voice Library voices to the API.
2. **Key.** Create it at <https://elevenlabs.io/app/developers/api-keys>. A key can be limited to some functions and to a
   number of credits. This skill uses: text to speech (dialogue), sound effects, music, reading voices and reading the user account.
3. **Save it**, outside any project. This asks for the key without showing it:
   ```sh
   mkdir -p ~/.config/promo-motion && printf "Key: " && read -rs K && (umask 077; echo "ELEVENLABS_API_KEY=$K" > ~/.config/promo-motion/elevenlabs.env); unset K
   ```
4. **Test**, at no cost: `python3 tools/voice/sound.py --plan` prints plan, credits used and the end of the cycle.
5. **Choose a voice** with `elevenlabs-casting.py`, write its name and ID in the brand's `brand.json`, and generate.

When something fails, the scripts repeat the reason given by ElevenLabs: wrong key, missing permission, no credits. If the
connection drops during a generation, look at the account history before repeating: the take may have been charged.

Every script only shows what it would do until `--generate`. Tell the user the number of characters first.

## Characters
Two people talking tell a conflict better than a narrator describing it. Each paragraph of `script.txt` is one line; the
ones without a role belong to `narrator`.

```sh
python3 tools/voice/elevenlabs-dialogue.py script.txt --speaker 1=customer --speaker 2=owner \
  --voice customer=<ID> --voice owner=<ID> --voice narrator=<ID> --out take-1 --generate
```

- At most two characters plus the narrator, voices clearly different, lines of up to about 8 words. The narrator only closes.
- Show who speaks: the bubble, the phone or the person on that side. `cues.mjs` writes `who` in each cue, so the scene can
  react: `CUES.filter(c => c.who === 'customer')`. Words already in a bubble are not repeated in the caption (`hide`).
  Complete example: `examples/regar`, narrator and plant, in two languages.
- An actor's voice is fiction. Never present it as a real customer's testimony.

## Other languages and dubbing
Ask first who will watch it: a product that only serves one country gains nothing from a dubbed ad.

**A video made here: make a version, do not dub it.** Everything on screen is text, so the whole video changes language. It stays **one project**:
the brand's language uses the plain names (`script.txt`), each other one adds a suffix (`script.es.txt`, `script.pt-br.txt`), and the player shows a switch.
For Spanish:
1. `node tools/language.mjs <project> es` creates `script.es.txt`, `mix.es.json`, `cues.es.js` and the `languages` entry in `project.json`.
2. Rewrite `script.es.txt`: the idea, not word by word. Adapt idiom, currency, price, date and link, and show it to the user before
   generating. Numbers and promises must still be true in that country.
3. Generate with `--language es`, clean it into `voice-final.es/`. The voice may keep an accent; cast one from that language with
   `elevenlabs-casting.py script.es.txt --language es --accent mexican`.
4. `node tools/cues.mjs voice-final.es/timing.json studio/anim/cues.es.js`
5. In the scene, times and texts of each language: `const {TOTAL,T,...X}=M.pick({en:{…},es:{…}})`. The parts write "now", "TODAY" and
   "Message" by themselves (en, pt, es); pass `unit` to `cash`. Adjust camera, music `lift` and effects in `mix.es.json` to the new speech. Do
   not squeeze the voice into the old times. Complete examples: both in `examples/`.
6. `look.mjs "<project>/studio/anim/animation.html?lang=es"` and `make.mjs <project> --language es`: other languages have longer words, and
   text gets cut. The MP4 is `NN-theme.es.mp4`.

**A recorded video that was not made here** (a person talking): ElevenLabs Dubbing translates it and keeps the original voices and
background sound, but text on screen stays as it was. It is done on their site, outside this skill. Free-plan dubs have a
watermark. Dub a person only with their permission.

## Rights, by type of audio (ElevenLabs terms read on 27 Dec 2026; read them again before a campaign)
| Audio | In a paid ad |
| --- | --- |
| Voice, effects | Any paid plan. Never sell or share an effect by itself |
| Music | Starter, Creator and Pro are "For Individual Use Only"; a company needs Scale (fewer than 10 employees), Business or Enterprise. Self-serve plans exclude film, TV and radio. The [terms](https://elevenlabs.io/music-terms) do not define "individual": if the product belongs to a company, use the synthesizer or ask ElevenLabs in writing |
| Synthesizer | No ElevenLabs terms involved |

Ad platforms ask for a notice when image, video or voice is fully made by AI. On TikTok Ads, turn on "This ad contains AI-generated
content"; an undisclosed ad can be [rejected or restricted](https://ads.tiktok.com/resources/help/article/tiktok-ads-policy-misleading-and-false-content).

## Music and effects
`sound.json` describes them. Each entry is either `synth` (made by `tools/synth.mjs`: free, offline, original) or `prompt`
(ElevenLabs, `sound.py <project> --generate`).

```json
{ "music": { "track": { "synth": { "bpm": 100, "seconds": 34, "lift": 14.4, "key": "D" } } },
  "sfx": { "notice": { "synth": "notice" }, "rain": { "seconds": 2, "influence": 0.5, "prompt": "Light rain on a window, close, dry" } } }
```

- The synthesizer keeps the music sparse until `lift`, opens exactly at that second and ends on a clean hit. Put the lift on
  the turn of the story. `node tools/synth.mjs --list` names the effects. ElevenLabs music sounds richer; the synthesizer is
  for zero cost, drafts and videos without license worries.
- For ElevenLabs music, say where it must lift, in seconds, and ask for a clean final hit; then cut whole bars in `mix.json`.
- Effects: short, dry, close, only on real events, under the voice. The sound must match what is seen: paper that slides does
  not rip.
- The API key is read from the environment, the current `.env` or `~/.config/promo-motion/elevenlabs.env`, in this order.
  Never print or commit it.
