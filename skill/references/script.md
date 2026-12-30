# From theme to script

Read the `brand.md` and `themes.md` in the brand folder first. The user may hand you a theme, a pain, a finished text or nothing.

## 1. Key questions
Answer these yourself from the brand file, [the product](product-truth.md) and research. Ask the user only what is left, at most three,
and never as a form when they asked for the finished video.

| Question | Why it matters |
| --- | --- |
| Which moment of the day hurts? Hour, place, object in hand | A moment can be filmed; "disorganization" cannot |
| What do they say out loud then? | It becomes the hook, in their words |
| What have they already tried, and how did it fail? | Notebook, spreadsheet, memory: the viewer recognizes it |
| What does it cost: money, time, shame, a lost customer? | It is the reason to keep watching |
| What does the product do about it **today**? | Confirm it at the source; not confirmed, no scene |
| What changes in the opening scene after the product? | It is the ending |
| What must be shown, in one image, with the sound off? | No image, no theme |
| What should they do next, and does the address open? | One action only |

Good questions for the owner, in their language: "When did a customer last complain about this?", "What words did they use?",
"What do competitors promise and not deliver?".

## 2. Choose the theme
No theme given: bring **three**, ranked, with one recommendation. Score each from 0 to 2:

- **Pain:** happens every week to most of the audience.
- **Image:** the pain can be seen in one second.
- **Proof:** the product solves it today, in a way we can show.
- **New:** not covered by the finished videos.
- **Demand:** people already talk about it. Search comments, reviews of competing apps, forums and surveys. Search
  rarely returns view counts: never invent one.

Below 7, look for a better angle. Proof 0 kills the theme.

## 3. Hook
Write five, from different types, and keep the one that works muted:

| Type | Shape | Example |
| --- | --- | --- |
| Event | Something happens on screen and they know the feeling | a plant sends a message: "I'm thirsty." |
| Uncomfortable question | A simple question they cannot answer | "When did you last change the filter?" |
| Their own phrase | What they say or hear every day | "I'll start on Monday." |
| Before the fall | Starts well, breaks on the third second | "Full shop. Empty till." |
| Object | A familiar object in close-up tells it alone | the third identical charger in the drawer |
| Strange true fact | A detail nobody would invent (documentary, data) | the object, then the reason |

No greeting, no brand name, no "did you know", no statistic as an opening.

## 4. Write
One paragraph per idea; each becomes a voice segment and a scene. This is the shape of an
ad; the other [formats](formats.md) have their own.

```
Hook       the action of the first second and the question it opens      ~4 s
Wound      two or three concrete scenes, getting worse                   ~10 s
Bottom     the worst moment, with a pause                                ~3 s
Turn       "With <product>, ..." where the music lifts                   ~2 s
Proof      what the person does and what the screen answers              ~9 s
Answer     the opening scene, solved                                     ~4 s
End        name, one action, where to find it                            ~3 s
```

- Spoken language, short sentences. Verbs and objects instead of adjectives.
- One concrete object or number carried from start to end is worth more than three claims. In data stories and explainers,
  keep spoken numbers to **4–5 anchors** at most and let on-screen charts carry the rest; link each scene with the question
  the previous scene opened so the viewer never loses the thread.
- **Plain-language rule (bar-table test):** translate every technical or tax acronym in speech into what it does in daily
  life ("the memory that keeps the PC fast", never bare jargon). Convert foreign prices to local currency and anchor big
  amounts in purchasing power (e.g. minimum wages, months of rent).
- No slogans, no "say goodbye to", "revolutionize", "complete solution", no lists of functions.
- Promise only what the screen shows. If the person must type something, say so.

Present it as a table so image and voice are judged together: `Time | Voice | What appears | Sound`.

## 5. How long
The content decides, inside what the [format](formats.md) holds. Do not open with "how many seconds do you want?": write, measure, recommend.

```sh
node tools/length.mjs script.txt [--type ad|explainer|tutorial|data|documentary|launch] [--target 20]
```
It estimates the seconds of each idea before any voice is made (within about 15%) and flags what does not fit.

- **Recommend with the reason:** "18 seconds: five short moments and a single action". If two lengths make sense, offer the short one first.
- **A simple joke or offer** closes in 10–20 s. **Pain, proof and answer** need 20–35 s. A **mechanism or a history** needs 30–90 s.
- **The user set a length:** use `--target`. Too long, cut in this order: second pain, extra functions, adjectives, second call to action.
  Keep the hook, the proof and the ending. Too short, deliver short: silence and padding cost viewers.
- **Too much for one video** (1.5 times the target, or two pains): propose a series, one pain each, and make the strongest first.
- An idea needs 2 to 6 s. Less than that nobody reads the image; more, and the image must change.
- Never speed the voice above 1.1x to fit. It is the script that is long.

## 6. Test before spending on voice
1. Read it aloud. Any sentence that needs a second breath is two sentences.
2. Cover the voice column: does the image column still tell the story?
3. Swap the product for a competitor. If nothing breaks, the script is generic.
4. Does the last scene answer the first?
5. Is every function confirmed and every on-screen text real? Is every number consistent and checked against live sources?
6. Would a regular person understand every term without pausing? No unexplained acronyms, no unconverted foreign currency, and no more than 4–5 main spoken numbers.
7. Would someone be hurt or feel mocked? Laugh at the situation, never at the person.

Script only: stop here and show it. Finished video requested: go on to the voice.

## 7. Publishing texts
Deliver with the video: caption for TikTok (one sentence that continues the hook, 3–5 hashtags), Shorts title, and a cover
moment (a frame with one subject, readable small). After publishing, ask for 3-second retention, average watch time and
clicks, and write in `themes.md` what they taught.
