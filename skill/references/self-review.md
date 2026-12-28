# Self-review (never render blind)

0. **Look for what is strange:** `node tools/look.mjs <project>` measures the whole video and lists suspects: stretches where
   nothing moves, a flat patch of color that may be an unreadable object, an empty screen under the voice, half-covered text,
   letters too small and, in scenes with [people](people.md), hands that do not reach, bodies out of the frame and people on top
   of each other. Then open `studio/out/look.jpg` (one frame per second, **caption hidden**) and `suspects.jpg`, and
   answer for each frame, in writing: *what is the main object, in two words? what just happened?* If you hesitate or need
   the caption, the viewer is lost: change the scene. The tool only suspects; a phone screen is also a flat patch.
1. **Contact sheet:** `node tools/sheet.mjs <animation.html> <out.jpg> <times> [cols] [cellWidth]`. Times are exact
   (`1,2.5,7`) or a range (`0:38:1`). Look at 3–4 moments **inside** each transition: that is where ghosts, overlaps and
   text on text hide. For one full-size frame use one time and a cell width of 1080.
2. **Overflow:** `node tools/check.mjs <animation.html> <seconds>` fails when visible text leaves the frame. It is a gate;
   `make.mjs` runs it too. Mark intentional crops (camera, falling paper) with `data-bleed` and check those by eye.
3. **Measure:** `tools/grid.sh <image.png>` draws a pixel grid.
4. **Final MP4:** `make.mjs` writes `studio/out/review.jpg`, one frame per second of the encoded file. Look at it.

Check: first frame already alive; nothing over the caption; no empty card waiting for the voice; numbers agree across
scenes; texts match the product; effects finish inside the scene; the last screen holds at least 2 s with the address.
You cannot hear: report loudness and timing, and ask the user to listen.

Then be the viewer who does not care: where would you scroll away? Fix that second first. When the user reports something
strange, reproduce the exact frame, look at it before answering, and check whether the same mistake exists elsewhere.
