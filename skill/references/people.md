# People and animals

`motor/people.js` brings characters with a skeleton, contact and ready-made movements. Load it **only in scenes with people**:
`<script src="motor/people.js"></script>` right after `motor.js`. Everything is still a function of `t`: the hair, the ball and the
skirt give the same drawing whatever frame was asked before.

**Never draw a person by hand in a scene.** These characters are the base for every person, child and animal; what is missing is
[added to them](#add-what-is-missing). Seen in production: busts drawn from zero came out crooked, and looked like a cut torso.

```js
const nia=M.person(stage,{body:'woman',skin:6,hair:'curls',hairColor:'black',top:'shirt',colors:{top:'#F2B63C'}},[
  {t:0,x:-150},{t:.2,walk:540,then:0},{t:2.4,do:'wave'},{t:4,face:'amazed',arms:'open'}],{y:1500,s:1.2});
function seek(t){nia.draw(t);}
```

`node tools/sheet.mjs motor/people.html people.jpg 0.9:15.9:1 4 480` draws the catalog: look at it before choosing.

## Choose the cast with the user
The style says how the video is drawn (clay, paper, pixel…); the cast says who is in it. They combine: the same person takes the look of
any [style](styles.md) by itself.

1. **Is a person needed?** Only when someone does, feels or decides something. A product, a number or a chat may tell it better.
2. **Read the audience in `brand/`** and write two or three people in `brand/cast.js` who could be that customer: age, clothes and what
   they carry come from their day, colors from the brand. Vary body, age, skin and hair, and do not tie a role to a gender or a skin tone.
3. **Show, then ask one question**: `node tools/cast.mjs <brand folder> cast.jpg --style <style>` makes a picture with the names. "I would use
   Nia, because she looks like who buys from you. Keep her, change something, or another?" Say in one line what can change: age, build,
   skin, hair, beard, glasses, clothes, colors, hat, what is in the hand, and an animal.
4. **Asked for the video without stopping?** Choose, say who in one line and go on. The cast is one file: changing a person redoes the
   drawing, not the scene.
5. **A real person** (the owner, a customer): only at the user's request, as a drawing inspired by what they describe, never a statement they
   did not make.

## So that nothing looks odd
1. **Whole body, or a crop inside a frame.** A person cut at the chest needs an edge that explains it: a card, a phone, a window, a
   desk in front, or the bottom of the video. Never a torso floating in the scene.
2. **Feet on a floor you can see.** `y` is the floor. Draw the ground at that height, and keep the shadow.
3. **Go somewhere by walking.** Use `walk`, `run` or `jump … to`, never a `transform` on the person: the feet would slide. The
   scene may move the camera, not the person.
4. **Choose a ready-made movement before inventing.** `do:'think'` already has the hand, the head and the face.
5. **One gesture per idea**, 0.4 to 0.6 s to arrive, and hold it. Between gestures, `rest`: the breathing is already there.
6. **Faces are fixed drawings that switch**, on the word that changes the mood. No face changes in the middle of a sentence.
7. **Turn towards what matters**: 20 to 35° talks to someone at the side; 60 to 80° walks; 0 talks to the viewer; 180 leaves.
8. **Let things touch.** To hold something use `grab`; to reach a point, `a:[x,y]`. Stand 120 to 170 px (times `s`) from it, on its side.
9. **Same size for everyone** in one scene (`s`), and at least 1.4 shoulders between two people, unless they touch (`M.meet`).
10. **The same person in the whole video, and in the next one**: keep the cast of the brand in `brand/cast.js`
    ([example](../examples/meet-the-cast/brand/cast.js)) and load it.
11. Then look: `tools/look.mjs` lists hands that do not reach, hands inside the body, bodies out of the frame and people on top of each other.

## The look
`M.person(parent, look, keys, {x, y, s, layer})`. An adult is about 760 px tall at `s:1`.

| Field | Values |
| --- | --- |
| `body` | man, woman, teen, child; `build` from -0.4 (thin) to 1 (heavy) |
| `skin` | 1 (light) to 8 (deep), or a color |
| `head`, `nose` | head: oval, round, square, long, heart; nose: long, big, wide, button, dot. Vary them: they tell people apart before the clothes do |
| `hair` | none, buzz, short, quiff, side, curls, afro, bowl, messy, bob (straight, to the chin), flip (short, ends turned out), long, bangs (long, with a straight fringe), wavy, ponytail, bun, braids, pigtails, locs, scarf; `hairColor` black, dark, brown, auburn, ginger, blond, gray, white, or a color |
| `top` | tee, polo, long, shirt, hoodie, blazer, coat, tank, dress |
| `bottom`, `shoes` | pants, leggings, shorts, skirt, longskirt; sneakers, boots, flats, barefoot |
| `hat` | cap, beanie, straw, fedora, helmet, chef, crown, party, headphones, bow |
| also | `lashes` (the eye like a comma; women have it unless false), `glasses` (true, 'sun'), `beard`, `moustache`, `earrings`, `watch`, `tie`, `apron`, `logo` and `stripe` (colors), `lipstick`, `blush`, `freckles`, `wrinkles` |
| `colors` | top, inner, bottom, shoes, sole, hat, band, tie, scarf, apron, glasses, extra, base |

Vary skin, hair, age and build in a group, and do not tie a role to a type of person. No uniform or logo of a real company.

**Layers:** `clothes`, `body` (a smooth doll in plain underwear), `muscle`, `bones`, `xray`. `{t, layer:'bones', d:.7}` changes with a wipe,
and `{t, wear:{top:'coat',hat:'beanie'}}` changes clothes the same way. `p.lens(t=>({x,y,w,h}),'xray')` shows a layer only inside a window; several
people may share it with `fill:'none'`. For health, sport and "what is inside". Children are always dressed and have no muscle layer.
Do not draw nudity or a sexual pose with them.

## Keys
Each key starts at `t`; `d` is how long it takes to arrive. Combine as many as needed in one key.

| Keys | What they do |
| --- | --- |
| `walk`, `stroll`, `hurry`, `run`, `tired`, `sneak`, `march`: x | goes there on its feet; `then` is where it turns at the end. `leap:x` jumps over that point while running |
| `jump: height`, `to: x` | gathers, flies, lands and absorbs |
| `x` | appears there: only out of the frame or at a cut |
| `do` | wave, point, thumbsup, clap, celebrate, dance, yes, no, think, shrug, idea, facepalm, despair, cry, crossarms, call, text, drink, bow, crouch, kneel, sit, stand, lookaround, stretch, sneeze, faint, getup, sleep, push, type, knock, kick; with `for` (seconds) and `hand` |
| `a`, `b`, `arms` | the hand on the left of the screen, the one on the right, or both: rest, wave, up, cheer, open, shrug, point, me, thumb, stop, hold, show, lift, hip, back, heart, belly, crossed, think, ear, head, eyes, mouth, lap… or a point `[x,y]`, or `t=>[x,y]` |
| `face` | neutral, smile, happy, grin, laugh, joy, proud, smirk, shy, love, amazed, wink, silly, sad, tearful, cry, worried, scared, surprised, doubt, thinking, focused, bored, disgust, angry, furious, hurt, dizzy, sleepy, asleep, sick |
| `turn`, `headTurn`, `nod`, `tilt`, `lean`, `bow` | degrees; `look:[x,y]` moves only the eyes, -1 to 1 |
| `crouch`, `kneel`, `sit: height`, `lie: 1 or -1` | postures; `sit` needs a seat drawn at that height (`185*s` px) |
| `talk` | 0 to 1: the mouth moves. Turn it on and off with the voice of that person |
| `hit: force`, `from: -1 or 1`, `on: 'chest' or 'head'` | takes a blow: the body gives way, the head follows, and it settles |

`p.at(t,'hand','b')`, `'head'`, `'top'`, `'chest'`, `'foot'` give the place on the stage, for a bubble, a camera or something of yours.
`M.meet(p,q,{t,do:'handshake'})` also does `highfive`, `fistbump` and `hug`: two people arrive at the same point at the same time. Leave about
290 px (times `s`) between adults; for a hug, 130.

## Floor, ceiling and weight
```js
const W=M.world(stage,{floor:1500,ceiling:500,left:0,right:1080,solids:[{x:600,y:1420,w:130},{x:730,y:1340,w:350}],art:{solid:'#E98A6C'}});
const box=W.prop('box',{x:262,s:.7}),theo=W.person(CAST.theo,[{t:0,x:-100},{t:.1,walk:140,then:55},{t:1.6,grab:box},{t:2.2,walk:850,then:60},{t:5,put:box,on:{x:968}}],{s:.74});
function seek(t){W.draw(t);}
```
- **Solids** up to about 40% of the leg are climbed as steps; higher ones stop the person, like walls. Under a low ceiling they duck.
- **Two-handed things** (box, tray, plant): seen from the side, one hand is in front and the other is hidden behind, from the moment the person reaches down until it is let go. The motor draws that order; do not place the box over or under the person yourself.
- **Things:** phone, cup, book, clipboard, ball, box, tray, plant, bag, umbrella, balloon, flower, sign, mic, hammer, brush, key, suitcase.
  `grab` (with `hand:'a'` or `'b'`; big ones take both), `put` (bends and leaves it at `on:{x,y}`), `drop` (falls), `throw` with `v:[x,y]` in px/s and
  `at: person`, who feels it. To hand something over, one drops at the same `t` as the other grabs.
- **`W.toss({t,x,y,vx,vy,r,on:[people]})`** is a loose ball: it bounces on the floor, on walls and on people. `hits` has the time of each blow, for the sound.
- What stops early or does not fit is in `p.notes` and in `look.mjs`: read it, do not hide it.

## Animals
`M.animal(parent,{kind:'dog',collar:'#E2574C'},keys,{x,y,s})` or `W.animal(look,keys,{x})`. Kinds: dog, puppy, cat, rabbit, horse, cow, bird. `pattern`: patches, stripes, spots;
`colors`: coat, second, patch, ear, mane, nose; `socks`, `tip`. Keys: `walk`, `trot`, `run`, `hop`, `jump` (`to`, `y`), `fly:[x,y]` for birds, `sit`, `lie`, `wag` 0 to 1,
`headTurn`, `nod`, `mouth`, `face` (open, happy, asleep, angry), `do` (bark, eat, sniff, shake, sleep, beg), `grab` and `drop` in the mouth. They look best at `turn` 60 to 85.
To pet one: `b:t=>{const p=dog.at(t,'head');return [p.x,p.y];}`.

## Add what is missing
Everything is data. Add it in the brand's `cast.js` or in the scene, and it gets bones, contact and review for free:

```js
M.people.add('hair',{mohawk:{line:[[0,48],[40,60],[90,70],[180,-20]],th:4,front:4,top:34}});
M.people.add('hands',{cast:{at:[.3,.1,.8],pole:[.6,-1,0],hand:'grip'}});        // out, up, forward, in arm lengths; pole: where the elbow points
M.people.add('faces',{smug:[.2,-.3,.6,0,.8,.6,.2,'smirk raise']});              // 7 numbers and words such as white, grit, sweat: people/looks.js
M.people.add('moves',{fish:({t,h})=>[{t,[h]:'cast',lean:-6},{t:t+.6,lean:4,d:.3}]});   // returns ordinary keys
M.people.add('props',{rod:{base:20,weight:.1,svg:(c='#6B5744')=>`<path d="M0 30L60-220" stroke="${c}" stroke-width="7"/>`}});
```

Also `body`, `tops`, `bottoms`, `hats`, `gaits`, `skin`, `hairColor` and `animals`. A brand's own character starts from a body and changes proportions, colors and hair;
keep the skeleton. Tried it in two videos? Bring it to `motor/people/`, without the brand's name, and to the catalog.

Which file: `looks.js` data · `body.js` bones, limits, contact, world, hair · `moves.js` time · `face.js`, `hair.js`, `loose.js`, `clothes.js`, `inside.js` drawing · `person.js` layers and order · `things.js` · `animals.js`. After a change:
`node tools/people.test.mjs` (bones, feet, contact) and look at the catalog.

**Limits:** flat drawing seen from the front of the stage; no fingers one by one; hands rest on the body, they do not pull the clothes; people do not avoid each other by themselves.
