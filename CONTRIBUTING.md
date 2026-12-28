# How to contribute

Styles, parts, formats, examples and fixes are welcome. Write in English or Portuguese, as you prefer.

## Send a style
The easiest way to help. A style is a folder in `skill/styles/` that changes the look of any video.

1. `cd skill && npm install && npx playwright install chromium`
2. Copy the closest style: `cp -r styles/paper styles/my-style`. The [guide](skill/references/styles.md#make-a-style) lists what it can change.
3. `node tools/styles.mjs gallery.jpg` draws the same scene in every style. **Look at yours**: is the text easy to read on a phone? Does it look different from the others?
4. Fill in `style.json`: names, what it suits, what it does not, and your name in `author`.
5. Open a pull request with the image.

No code? [Describe the look](https://github.com/flavio-ever/promo-motion/issues/new?template=style.yml) in words and someone may build it. The brand's main color always stays, fonts must allow redistribution, and a style never copies a named artist, studio or film.

## Send a hair, an outfit, a movement, a thing or an animal
Most of it is data: a few lines, and it already gets bones, contact and every style.

1. `cd skill && npm install && npx playwright install chromium`
2. Find the file and copy the closest entry:

| You want | File in `skill/motor/people/` |
| --- | --- |
| Hair, hat, clothes, face, skin, body, thing to hold | `looks.js` (data; the first lines of each group explain the numbers) |
| Gesture, movement, way of walking | `moves.js` (data at the top) |
| Animal | `animals.js` |
| How something is drawn | `face.js`, `hair.js`, `clothes.js`, `inside.js` |
| Bones, limits, floor and contact | `body.js` |

3. It shows up in the catalog by itself: `node tools/sheet.mjs motor/people.html people.jpg 0.9:14.9:1 4 480`. **Look at it from the front, from the side and moving.**
4. `node tools/people.test.mjs` takes a second and tells if a bone stretched, a foot slid or a hand went through the body.
5. Open a pull request with the image.

No code? [Describe it](https://github.com/flavio-ever/promo-motion/issues/new?template=character.yml). The [guide](skill/references/people.md#add-what-is-missing) has an example of each kind. Bodies wear at least plain underwear, children are always dressed, and no character copies a film, a game or a brand.

## Report a problem
[Open a bug](https://github.com/flavio-ever/promo-motion/issues/new?template=bug.yml) with:
- the command and the message;
- system, Node (`node -v`), ffmpeg (`ffmpeg -version`) and graphics card;
- for an odd image, the **second** and a screenshot. In the player, use "Add note" and "Copy notes for the AI".

Never paste an API key, a confidential script or customer data. Found a security problem, such as a leaked key? Do not open a public issue: use **Security > Report a vulnerability**.

## Suggest an idea
[Tell us](https://github.com/flavio-ever/promo-motion/issues/new?template=idea.yml) before coding something big. Say which video it would allow that is not possible today.

## Send a change
1. Fork and create a branch. One change per pull request.
2. In `skill/`, `npm run format` tidies the code and `npm test` checks everything in about a minute. GitHub runs the same test on your pull request and attaches the pictures.
3. Changed an image? Run `node tools/look.mjs <project>`, **look at the sheets** and add a before and after.
4. Say what changed and why.

## What is accepted
- **Neutral.** No real brand, product, person or client in a part, example or guide. Examples use a fictional brand; historical facts need a source.
- **Rights.** Only send drawings, photos, sound and fonts you made or whose license allows sharing. Log them in the example's `campaign/RIGHTS.md` and include the license.
- **Motor part:** a simple function in `motor/motor.js`, everything a function of time `t`, colors from `brand.css`, no CSS animation, no `Math.random`. Add it to `motor/parts.html` and `references/motor.md`.
- **Advertising rule:** with link, date read and the limit of the study. Your own experience is welcome, marked as such.
- **Sound effect:** made in the synthesizer, no third-party recordings.
- **AI models:** link to the ranking or the terms, with the date.
- **Short text.** An AI reads the guides on every use: each line must change a decision.

## License of what you send
By opening a pull request you state that you created what you send, or have the right to send it, and allow the project to use, change and distribute it, including under another license it may adopt. Your name stays in the history. Used AI to write it? Fine: review it, test it and answer for the result.

## Conversation
Criticize the work, not the person. Offensive comments are removed.
