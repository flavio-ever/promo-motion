# Mascot and logo animation

Optional. A 3D mascot is a **PNG sequence with transparency**, rendered once in Blender and reused in every video. A logo as
SVG in the scene works too, and needs nothing else.

- Put each motion in the brand folder: `brand/sprites/<motion>/0000.png …`, all frames the same size, 20 or 30 fps.
  Useful motions: a greeting for the end, a celebration, an entrance.
- In the scene: copy the motion next to `animation.html`, then `const m=M.sprite(parent,'wave',100,css)` and `m.show(frame)`
  from `t` inside `seek()`.
- Blender, headless: transparent film, three lights, about 1000 px, one folder per motion
  (`blender -b mascote.blend -P render.py`). Keep the source file and the script with the brand, not here.
- Do not hand-animate a 3D mascot in 2D; it looks broken. Missing a motion? Render it or use another.
- When the brand color changes, render again: old frames keep the old color.
