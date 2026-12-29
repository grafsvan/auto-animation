# The film file

```json
{ "style": "filigree", "size": "9:16", "fps": 24, "brand": "charcho",
  "scenes": [ { "duration": 4, "text": "...", "actors": [ { "draw": "ring", "y": 42, "size": 70 } ],
                "camera": { "to": { "zoom": 1.12 } } } ] }
```

**Scene:** `duration`, `style` (only if it differs), `transition` (`cut`, `fade`, `wipe`, `iris`, `up`), `actors`, `camera` `{from, to}` with `zoom`, `x`, `y`, and `text` or `texts` [{`say`, `x`, `y`, `size`, `at`, `exit`, `align`, `color`}].

**Actor:** positions are percent of the picture, `x: 50, y: 50` is the middle.

| field | meaning |
|---|---|
| `draw` | name of a drawing |
| `size` | percent of the short side |
| `at` | second it enters (default: one after another) |
| `enter` | `draw`, `pop`, `grow`, `drop`, `left`, `right`, `fade`, `none`; `enterTime` |
| `loop` | `float`, `sway`, `spin`, `pulse`, `drive`; `speed` |
| `to` | later move: `{ "at": 2, "time": 1.5, "x": 70, "y": 40, "scale": 0.6, "rotate": 20 }` |
| `exit` | second it fades out |
| `rotate`, `flip`, `weight`, `color` | turn, mirror, line weight, one colour role (`a`-`d`) |

`palette` in the film changes colours of the style: `bg`, `line`, `a`, `b`, `c`, `d`, `text`.

## A new drawing

On a 100 x 100 board. `d` is an SVG path in which every part starts with a capital `M`; `f` is the fill role (leave it out for a line); `w` the line weight.

```json
"shapes": { "key": [ { "d": "M30 20a16 16 0 1 1 -.1 0Z", "f": "b" }, { "d": "M30 52V92 M30 78H46 M30 90H42" } ] }
```

`a` main body, `b` the eye-catcher, `c` secondary, `d` light. Large closed parts first, details last: they are drawn in that order.

## A new style

Put `styles/my-style.js` next to the film (or in the folder named by `ANIMATION_STYLES`, to use it everywhere):

```js
window.STYLES['my-style'] = {
  about: 'What it feels like and what it is for.',
  pal: { bg: '#...', line: '#...', a: '#...', b: '#...', c: '#...', d: '#...', text: '#...' },
  boil: 0,                      // times a second a hand-drawn line changes
  paper(ctx, k) {},             // the background, drawn once
  area(ctx, part, k) {},        // a filled part: part.pts = lists of [x, y], part.f = role
  line(ctx, pts, k) {},         // a line; draw only the first k.p (0..1) of it
  finish(ctx, k) {},            // optional, over everything
};
```

`k` has `W`, `H`, `U` (1 at 1080 px: multiply every size by it), `w`, `t`, `pal`, `seed` and `rnd(n)`. Never use `Math.random`. Begin from a material the user knows by hand (thread, wire, wax), choose what its line does and what its surface does, and test with `--styles sheet.png`. The 50 built-in styles are in `scripts/styles.js`, `styles-craft.js` and `styles-art.js`; read the nearest one. `window.KIT` has their helpers. On a busy background set `halo: true`: letters get an outline.
