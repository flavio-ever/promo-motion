# What is true about the product

Never invent a function, a screen, a price or a result. Get the truth from the best source available and write the source in
the brand's `brand.md`, because it decides how screens may appear.

| Source | How to use it | On screen |
| --- | --- | --- |
| **Code** | `tools/brand.mjs <folder> --app <code>` lists colors, fonts, logos and text files in `findings.md`. Open the screen and its text catalog; copy texts, order, colors, radii, icons | Faithful rebuild |
| **Running app** | Capture it with believable data (`adb exec-out screencap -p > screen.png`, or the browser) and rebuild from the image | Faithful rebuild |
| **Screenshots** | Ask for the 3–5 screens the script needs. Read every text. `tools/grid.sh` measures. Do not guess what is outside the picture | Faithful rebuild of what is visible |
| **Site or store page** | Read functions, price, reviews and pictures; copy the public claims, with the link | Rebuild from the public pictures |
| **Only a conversation** | Ask the questions below, then repeat what you understood in three lines and wait for the "yes, that's it" | **Illustration** |
| **Physical product, service, place** | Photos from the user, or a drawing of the object | Photo or illustration |

## When there is nothing to look at, ask
At most three at a time; stop as soon as the scene can be written.
1. "Walk me through it: the person opens it, does what, and sees what?"
2. "When do they feel it was worth it?"
3. "What does it **not** do that people think it does?"
4. "Is there a screenshot, a sketch or a similar competitor I can see?"

## Illustrate honestly
- Show the **effect**, not a fake interface: the notification arriving, the plant standing up, the queue getting shorter.
- If a screen is needed, draw one simple card with one action, using words the user confirmed. No menus, tabs, numbers or
  extra buttons that suggest functions nobody mentioned.
- Tell the user which scenes are illustration. If the real screen exists later, replace it.
- An ad must not make people expect something they will not find after installing.

## Always
- Rebuild only the component the voice is about, in HTML, about 900 px wide.
- Believable data that agrees across the whole video; never real customers.
- Leave out the owner's account, other people's logos and anything not released.
