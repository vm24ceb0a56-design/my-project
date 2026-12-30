---
name: lit-buttons
description: "Turn flat buttons into tactile, premium ones that look lit from above (skeuomorphic light: top edge highlight, bottom shade, contact shadow, coloured glow, real press). Use whenever a website, app, mockup or promo film shows a button, call to action, key or pill, when the user says buttons look cheap, flat or AI-made, or asks for skeuomorphic, 3D, glossy or \"expensive\" buttons."
---

# Lit buttons

A flat button has one shadow. An expensive-looking one has four layers, and two of them are light, not shadow. Every
layer agrees on one light, straight above.

| # | Layer | CSS | What it is |
|---|---|---|---|
| 1 | Top light | `inset 0 1px 0 #ffffff59` | light landing on the top edge |
| 2 | Bottom shade | `inset 0 -2px 0 #0003` | the side facing away |
| 3 | Contact | `0 1px 2px #0006` | tight and dark, where it touches the page |
| 4 | Glow | `0 8px 24px -6px <own colour> 60%` | its colour bouncing off the page |

Plus a soft top-to-bottom gradient: slightly lighter version of the colour on top, the colour itself below.
Pressed: down 1 px, layers 1, 3 and 4 gone, `inset 0 2px 4px` inside. The flip sells it more than the shine does.

## Use it

1. Copy `scripts/lit-buttons.css`, add `class="lit"`, set `--btn` to the brand colour. Everything else derives from it.
2. Variants: `lit--pale`, `lit--on-dark`, `lit--round`, `lit--icon`. `demo/index.html` shows them all.
3. Yellow and other light colours need dark text: set `--ink`.

## Rules

- One lit button per view: the main action. The rest stay `lit--pale` or plain text, or nothing stands out.
- The light always comes from above, for every raised thing on the page (cards, switches, inputs are the reverse: pressed in).
- Scale the layers in close-ups. In a film at 4x size, 1 px becomes 4 px, 24 px blur becomes 96 px.
- Text needs 4.5:1 against the LIGHTER top of the gradient, not only the base. Run `node scripts/contrast.mjs '#4a48e0' '#ffffff'` (the reel's own `#5b5bf0` only passes for large text).
- Press answers in 50 ms, release eases over 160 ms. In films, hold the pressed state 4 to 6 frames at 60 fps.
- For dials, sliders and hardware panels use `analog-ui/`; for glass use `charles-liquid-glass`; for a light that runs
  round the edge use `metal-light-trace`.

Learned from https://www.instagram.com/reel/DeeuCXtNkjL/ (values shown on screen there; the variants, dark mode,
contrast check and accessibility states are our own).
