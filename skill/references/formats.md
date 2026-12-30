# Formats

The motor draws anything a browser draws. Pick the format before the script; each one has its own promise to the viewer.
Lengths are usual ranges: [measure the script](script.md#5-how-long). Output is vertical, 1080x1920. Horizontal video is not supported yet.

| Format | Length | Spine | Parts that help |
| --- | --- | --- | --- |
| **Ad** (app, product, service) | 15–40 s | pain, worst moment, turn, proof, answer, one action | phone, chat, notification, card, cash, confetti |
| **Explainer** | 30–60 s | question, wrong idea, one mechanism, consequence | drawings, figure, card |
| **Tutorial** | 20–45 s | the result first, then 3 steps, then the result again | card, tap, typing |
| **Data story** | 30–60 s | one number, why it surprises, what is behind it, so what | figure, timeline, blocks |
| **Mini documentary** | 45–90 s | one person or object, a date, what changed, what stayed | photo, timeline, figure, credits |
| **Launch, institutional** | 20–40 s | before, the decision, what exists now, where to see it | card, photo, brand end |

## Mini documentary
1. **One question, one character.** "Why were Brazil's phone booths shaped like eggs?" beats "The history of telephones".
2. **Dossier before script (mandatory for Data story, Explainer and Mini documentary).** Verify every date, law, rate and price
   in two independent sources (primary ones first) and show the user a short fact table *before* drafting spoken lines.
   - **Current prices:** check two live retail listings today, never rely on launch MSRP or older articles alone.
   - **Foreign currencies:** convert using the day's official exchange rate and show both on screen.
   - **Disagreements:** if sources disagree, state the range or leave the claim out. Keep every source with link and access date in `project.json`.
3. **Hook with the strangest true detail**, not with the year of birth.
4. **Show documents.** `M.photo` moves slowly inside a picture and carries the credit; `M.timeline` walks through dates;
   `M.figure` needs a source to exist. One idea per picture, 3–6 s each.
5. **Pictures have owners.** Use public domain, open licenses (follow the credit they ask) or the user's own. Record author,
   collection, year and license in `campaign/RIGHTS.md`. No license, no picture: draw it.
6. A drawing or AI image that recreates a scene is labelled "Illustration", in the video's language, in the credit. Never present it as a record.
7. Voice slower than in ads (about 2.2 words per second), music lower, silence before the main fact.
8. End by answering the question, then one line that stays. The channel name replaces "download".

For living people, accusations, health, politics or money, show the user the claims with sources before generating the voice.
