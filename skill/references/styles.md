# Visual styles

A style changes how the same scene looks: paper, notebook, night. The brand's **main color and logo stay**; the style brings
background, texture, shadow, corners, letters and sometimes fewer poses per second, like stop motion.

```sh
node tools/styles.mjs                       # names, when to use and when to avoid (--pt for Portuguese)
node tools/styles.mjs gallery.jpg           # the same scene in all of them: show this image to the user
node tools/new.mjs <folder> "Theme" --style paper
node tools/styles.mjs use paper <project>   # change the style of a project, then look at the frames again
```

## Choose
1. Read the audience and the feeling of the story, not the user's favorite effect. The list says what each style suits.
2. Recommend **one**, name a second, and show the gallery. No answer or "whatever": use the first.
3. One style per brand, saved as `style` in `brand.json`. A new campaign may change it; a single video should not.
4. The product's real screen stays readable: apply the style around it, not on top of it.
5. None fits? Describe the look in three words with the user, study [references](trends.md) and make a new one.

A style is not a story. If the scene is weak in `clean`, paper texture will not save it.

## Make a style
A folder in `styles/`, named in lowercase:

| File | Content |
| --- | --- |
| `style.css` | Loaded after `brand.css`. Start by copying the closest one |
| `style.json` | `name`, `use`, `avoid`, `font`, `author`; `pt` with `name`, `use` and `avoid` in Portuguese is optional |
| `font.woff2` + `OFL.txt` | Optional: a font that may be redistributed, family `'S'`, with its license |

- Never set `--accent`: it belongs to the brand. Set `--day`, `--dusk`, `--night`, `--head`, `--ink`, `--muted`, `--tile` as `#rrggbb`.
- What it can touch: `#stage`, `#bg::before/::after`, `.blob`, `.card`, `.btn`, `.push`, `.photo`, `.figure`, `#cap`, and drawings marked `class="art"`
  (shapes `c1`–`c5`, lines `line`).
- `--people-skin`, `--people-hair`, `--people-cloth`: a few `#rrggbb` separated by spaces, and people and animals wear only those (see `reef`).
- `--fps:12` holds each pose, like stop motion. No CSS animation or transition, nothing from the internet: textures are SVG inside the CSS.
- Text must be readable on a phone, and the caption must contrast with the background.
- Inspired by a technique (cut paper, clay, two-ink print), never by a named artist, studio or film.

Check with `node tools/styles.mjs gallery.jpg`, look at it, and [send it](../../CONTRIBUTING.md#send-a-style): it helps everyone.

**People** take the style by themselves: `node tools/cast.mjs <brand folder> cast.jpg --style pixel`. In `pixel`, keep them large (`s` 1.4 or more), or the face
turns into squares. A new style with `.art>*` rules must leave `.person` solid (see `notebook`).
