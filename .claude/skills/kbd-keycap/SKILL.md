---
name: kbd-keycap
description: Styles a keyboard key from one `<kbd>` tag (no extra markup, no images) that scales at any size, sits inside running text without breaking lines, and recolours from a single colour with CSS relative colour and contrast-color(). Use whenever you show keyboard shortcuts, keycaps, hotkey hints, "Press ⌘K" text, command palette hints or docs with key combos, or when keys look pixel-sized, misaligned in text, or need a theme colour.
---

# Keycap from one `<kbd>`

Three layers on one tag: a `linear-gradient` face, a `border-bottom` lip, a `box-shadow` ring. Three details make it hold up.

```css
kbd {
  --face: #2f3136;                                   /* the only colour you set */
  --light: clamp(0, (l - 0.65) * 100, 1);            /* 0 on dark faces, 1 on light ones */
  --lip:  oklch(from var(--face) calc(l - 0.08 - 0.09 * var(--light)) c h);
  --dish: oklch(from var(--face) calc(l + 0.08 - 0.03 * var(--light)) c h);
  --text: contrast-color(var(--face));               /* white on dark, black on light */

  font: inherit;
  font-size: 0.875em;
  vertical-align: 0.08em;
  display: inline-block; min-width: 1.5em; padding: 0 0.35em; line-height: 1.4; text-align: center;
  color: var(--text);
  background: linear-gradient(var(--dish), var(--face));
  border-radius: 0.3em;
  border-bottom: max(1px, 0.2em) solid var(--lip);
  box-shadow:
    0 min(-1px, -0.06em) #ffffff29,                  /* top highlight */
    0 0 0 max(1px, 0.06em) #ffffff29;                /* ring */
}
```

## 1. No pixels
Every size is in `em`, so the key scales with its text (12px to 96px). Clamp the hairlines with `max(1px, …)` / `min(-1px, …)`: at 12px, `0.06em` is 0.7px and the ring vanishes.

## 2. In the text
At `1em` the key is taller than the line, so keys on consecutive lines touch. `font-size: 0.875em` makes it fit; the smaller letter then sits about 1px low, and `vertical-align: 0.08em` centres it on the text.

## 3. Any colour
Every shade comes from `--face` through relative colour (`oklch(from …)`); `--light` tones the lip and dish down on light faces. `contrast-color()` picks the legend colour. To restyle, set only `--face`: `kbd.danger { --face: #d73337 }`.

## Notes
- `--light` uses the `l` channel, which only exists inside `oklch(from …)`; that's fine because a custom property is substituted as text before it's evaluated.
- `contrast-color()` is new. Where it's unsupported, put a plain `color` declaration before the `var(--text)` one, or wrap that line in `@supports (color: contrast-color(red))`.
- Use one `<kbd>` per key, e.g. `<kbd>Shift</kbd> <kbd>K</kbd>`. Don't nest kbd elements for the combo.
- `assets/demo.html` shows the five sizes, the sentence and five face colours.
