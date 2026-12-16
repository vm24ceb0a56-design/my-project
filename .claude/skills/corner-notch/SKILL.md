---
name: corner-notch
description: Cut a notch into one corner of a card so a badge, check, avatar or icon sitting on that corner gets a clean, even gap around it. Done in modern CSS (corner-shape scoop, border-shape with shape() and polygon(round)), in five levels with fallbacks. Use it whenever a design puts a badge, checkmark, status dot, avatar or count bubble on a card's corner, or the user asks for a scooped, notched, inverted or cut-out corner, a "ticket" or "bite" corner, or says a corner badge looks pasted on, even if they never name these CSS properties.
---

# Corner notch

A badge sitting on a card's corner looks stuck on. Cut the card around it with a gap of the same width all the way round and the two read as one object. (Source: an ariakitjs reel, "How far can modern CSS go with one corner".) Build it one level at a time and stop at the first level the design needs.

All levels share three custom properties. The badge is centred on the card's corner point unless a level says otherwise:

```css
.card {
  --check: 1.5em;                                /* badge diameter */
  --gap: 0.25em;                                 /* even gap around it */
  --r: calc(var(--check) / 2 + var(--gap));      /* cut radius: concentric with the badge */
}
```

`--r` is the nested-radius rule turned inside out: the cut shares the badge's centre, so the gap stays even (see the `nested-radius` skill).

## The five levels

1. **Radius:** `border-radius: var(--r);`. Works everywhere, and it is the fallback for every level below.
2. **Scoop:** add `corner-top-left-shape: scoop;`. That one line turns the corner concave around the badge. The joins with the edges are sharp points. Chromium 139+; Safari was in beta in the reel.
3. **Shape:** `border-shape: shape(...)` draws the path itself, so the cut can curve into the edges with fillets: lines, arcs and curves. Use this level when the sharp joins of the scoop look harsh. The path below uses exact, tangent fillets of radius `f` (here the gap). `sqrt()` cannot take a length squared, so keep `n` and `f` unitless (in em) and multiply by `1em` at the end:
   ```css
   .card {
     --n: calc(1.5 / 2 + 0.25); --f: 0.25;        /* n = check/2 + gap, f = fillet, in em */
     --yc: calc(sqrt(var(--n) * var(--n) + 2 * var(--n) * var(--f)) * 1em);
     --px: calc(var(--f) * var(--n) / (var(--n) + var(--f)) * 1em);
     --py: calc(sqrt(var(--n) * var(--n) + 2 * var(--n) * var(--f)) * var(--n) / (var(--n) + var(--f)) * 1em);
     border-shape: shape(from var(--yc) 0,
       hline to calc(100% - var(--r)), arc to 100% var(--r) of var(--r) cw,
       vline to calc(100% - var(--r)), arc to calc(100% - var(--r)) 100% of var(--r) cw,
       hline to var(--r), arc to 0 calc(100% - var(--r)) of var(--r) cw,
       vline to var(--yc),
       arc to var(--px) var(--py) of calc(var(--f) * 1em) cw,
       arc to var(--py) var(--px) of calc(var(--n) * 1em) ccw,
       arc to var(--yc) 0 of calc(var(--f) * 1em) cw,
       close);
   }
   ```
4. **Round:** `border-shape: polygon(round var(--r), …)`. Place a few points and the `round` keyword turns every corner into a curve. Each corner can only round so far, so the short sides limit it. This is the reel's code:
   ```css
   --c: calc(var(--r) * tan(15deg)); --e: calc(var(--r) + var(--c));
   border-shape: polygon(round var(--r),
     0 var(--e), calc(var(--c) * 2) var(--e), var(--r) var(--r), var(--e) calc(var(--c) * 2), var(--e) 0,
     100% 0, 100% 100%, 0 100%);
   ```
5. **Diamond:** move the points. The cut becomes a rounded diamond centred at `(c, c)`, and the badge moves into it. It scales with `--check`, because levels 3 to 5 all derive from it:
   ```css
   --c: calc(var(--r) * sqrt(2));
   border-shape: polygon(round var(--r),
     0 var(--c), var(--c) calc(var(--c) * 2), calc(var(--c) * 2) var(--c), var(--c) 0,
     100% 0, 100% 100%, 0 100%);
   /* badge: left: calc(var(--r) * sqrt(2)); top: same; translate: -50% -50%; */
   ```

## Rules of use

- Ship level 1 as the base and put higher levels inside `@supports (border-shape: polygon(0 0)) { … }` or `@supports (corner-shape: scoop) { … }`. Browsers without them then still show a rounded card.
- Use `border-shape`, not `clip-path`, when the card has a border: `border-shape` draws the border along the cut, while `clip-path` just cuts it off.
- Keep every value derived from `--check` and `--gap`, so a bigger badge scales the cut with it. Never hand-tune the cut in pixels.
- The badge is a sibling that sits above the card (`position: absolute; translate: -50% -50%`), not a child, so the cut doesn't clip it.
- See it working: `assets/demo.html` renders all five levels. It was checked in Chromium 158, where the four features were supported.
