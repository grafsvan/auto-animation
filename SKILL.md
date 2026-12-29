---
name: auto-animation
description: Direct and render a short drawn film entirely in code, in one of 50 visual styles (gold filigree, leather, enamel, embroidery, kilim, mosaic, stained glass, woodcut, pencil, oil, comic, art deco, synthwave, pixel, constellation and more) or a style of the user's own. Use for "animate this story", "drawn/illustrated explainer", "cartoon about our shop", "ანიმაცია გამიკეთე", "დახატული ვიდეო", "მულტფილმი", "анимационный ролик", "нарисованное видео", "мультфильм". Not for text and price cards (motion-graphic) or cutting real footage (montage).
---

# auto-animation

You are the director. The film is a JSON file: scenes, drawings that enter and move, a camera, short lines of text. The style decides how lines, colours and paper look; it never changes the story.

## Where things are

`scripts/`, `examples/` and `references/` are inside this skill's own folder: call them by their full path (`node "<skill folder>/scripts/film.mjs" ...`). Write specs and results in the user's project folder, never in the skill folder.

**Brand:** for a Charcho (ჩარჩო) video use `"brand": "charcho"`. Anyone else: their own brand folder (copy `brands/neutral`, fill in `brand.json`). With no brand given the scripts use `neutral`.


## Steps

1. **Brief.** What is the film about, for whom, where will it be shown, in which language? Ask only what you cannot decide.
2. **Treatment.** In 5 to 8 lines: what the viewer sees first, what changes, how it ends. Consider two different story shapes (a journey of one object, a before and after, a question and its answer, a day in the workshop) and choose one. Tell the user the choice in a line; wait only if they asked to approve it.
3. **Style.** `node scripts/film.mjs --styles` lists all 50 with what each is for; `examples/styles.jpg` shows them. By hand: filigree, stitch, enamel, embroidery, crossstitch, kilim, knit, denim, felt, beads, niello, tooled, stone, bluecloth, mosaic, stainedglass, fresco, manuscript, clay, origami, sand, papercut. Print and paint: woodcut, engraving, riso, popart, comic, watercolor, oil, pointillism, ink, chalk, pencil, crayon, crosshatch, marker, oneline. Posters and screens: bauhaus, artdeco, retro70, synthwave, neon, graffiti, glitch, terminal, handheld, pixel, blueprint, hologram, constellation. Offer two or three that suit the subject, and recommend one. One style a film; a second only when the story changes world.
4. **Drawings.** `node scripts/film.mjs --drawings drawings.png` shows the 31 ready ones. Draw what is missing as SVG paths in `shapes` (below). Three simple drawings that act are better than ten that stand.
5. **Write the film**, then check stills: `node scripts/film.mjs film.json --scale 0.5 --still 1,3,6 --out look.png`. Open them. Is each scene clear without its text?
6. **Render:** `node scripts/film.mjs film.json --out film.mp4`. A minute of full-size film takes about 15 minutes on a modest computer, and up to 50 in the thick styles (oil, sand, pointillism); use `--scale 0.5` for drafts. Then sound from `film.cues.json` with the `ear-double` skill.

Fields, moves and how to make a new style: [references/film.md](references/film.md). Example: [examples/ring-story.json](examples/ring-story.json).

## Direction

- One action at a time. Something enters, the eye rests about a second, then the next thing.
- Text: at most 7 words a scene, on screen for 0.3 s a word plus 1 s. It adds to the picture, it does not name it.
- The camera moves slowly (`zoom` 1 to 1.15) and only toward what matters.
- 3 to 6 scenes of 3 to 5 s. The last picture answers the first one.
- These are drawings, not photographs of the goods. For a real piece on sale, show its photo (montage or motion-graphic).

## House rules

- Answer in the user's language. Ask at most one round of questions, only for facts you cannot decide yourself; state every other assumption in one line and go on.
- Never invent a price, a material, a date, a review or a fact about the business. Leave it out or ask.
- Follow `rules` in the brand's `brand.json`.
- Nothing is published, sent or paid for without a clear yes to that exact step.
