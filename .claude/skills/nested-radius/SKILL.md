---
name: nested-radius
description: Get nested rounded corners right, for a button in a card, a card in a panel, an image in a frame or a chip in an input. Inner radius = outer − border − padding (concentric); under a large gap, hold at half the outer radius and then hand back to the element's own radius. Use it whenever you write or review border-radius on something that sits inside another rounded box (CSS, Tailwind, Figma values, SwiftUI, Flutter), or the user says corners "look off", "uneven", "not matching" or "not concentric", even if they never say "nested".
---

# Nested radius

Nested corners look wrong when the inner and outer curves don't share a centre. The gap then looks wider at the corner than along the sides, for example 4px on the sides but about 6px at the corner. The eye reads that as sloppy, and it is the usual tell of generated UI. (Source: an ariakitjs reel, "Your nested corners look off".)

## The three steps

Definitions:
- `R` is the outer element's radius, measured at its **outside** edge.
- `d` is the distance between the two edges: the outer element's border plus its padding (the inset between them).
- `r0` is the radius the inner element would have on its own.

1. **Share the centre.** Both arcs are parts of circles. Line their centres up and the gap stays the same all the way round. The maths is one subtraction: `r = R − padding`. This is called concentric border radius.
2. **Count the border.** The outer radius starts at the outside edge, so the border is part of the gap. Even a 1px border breaks the plain subtraction. Use `r = R − border − padding`, for example 12 − 1 − 4 = 7.
3. **The exception.** The subtraction only works for small gaps. With a large padding it drops to 0, and a square button in a round card looks just as wrong. Read the two radii as a pair:

| gap `d` | inner radius `r` | why |
|---|---|---|
| `0 … R/2` | `R − d` | concentric |
| `R/2 … 1.5R` | `R/2` | never below half the card's radius |
| `1.5R … 2R` | linear from `R/2` to `r0` | blend back |
| `≥ 2R` | `r0` | the edges are far apart and no longer read as a pair, so the element keeps its own radius |

The video's curve, read from its graph: with R = 12 and r0 = 12, the radius is 12→6 for d 0→6, holds at 6 for d 6→18, then rises 6→12 for d 18→24.

## How to apply

- Compute instead of guessing: `python3 <skill-dir>/scripts/radius.py R d [r0]` prints the inner radius. `python3 <skill-dir>/scripts/radius.py --test` checks the curve.
- In CSS, keep it live off tokens so a change to the padding or the radius stays correct:
  ```css
  .card { --r: 12px; --b: 1px; --p: 4px; border-radius: var(--r); border-width: var(--b); padding: var(--p); }
  /* steps 1-3 for d <= 1.5R; past that give the child its own radius */
  .card > .btn { border-radius: max(var(--r) / 2, var(--r) - var(--b) - var(--p)); }
  ```
- Apply it at every level of a stack (panel → card → button), working inward from the outermost radius.
- A pill inside a pill (radius = half the height) is already concentric when the gap is even. Leave it alone.
- When you review UI, list each nested pair as `R / d / r` and flag any where `r` differs from the table by more than 1px.
