// People: characters with a skeleton, contact and ready-made movements. Load it after motor.js, only in scenes with people.
//   looks.js  what they are made of: bodies, skin, hair, clothes, hats, faces, props   (data: this is where you customize)
//   body.js   the skeleton, its limits, what it touches, the world around it, and the weight of hair, cloth and things
//   moves.js  time: walking, running, jumping … and the ready-made movements
//   pen.js    shapes and colours; figure.js, where hands, feet and head are on the paper
//   face.js, hair.js, loose.js, clothes.js, inside.js   the drawing of each part, and the layers under the skin
//   person.js   a person on the stage; things.js, props, the place and two people touching
//   review.js   what looks wrong, for tools/look.mjs
//   animals.js  dog, puppy, cat, rabbit, horse, cow and bird, on the same bones and floor
// How to use it well: references/people.md
document.write(
  [
    'looks',
    'body',
    'moves',
    'pen',
    'figure',
    'face',
    'loose',
    'hair',
    'clothes',
    'inside',
    'person',
    'things',
    'animals',
    'review',
  ]
    .map((f) => `<script src="${document.currentScript.src.replace(/\.js$/, '')}/${f}.js"><\/script>`)
    .join(''),
);
