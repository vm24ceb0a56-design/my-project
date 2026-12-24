---
name: ascii-scenes
description: Turn any picture, video or canvas into a moving scene made of coloured characters (ASCII art), as a film or live on a website where the characters part around the pointer. Use for ASCII art, text-made pictures, terminal or retro looks, an unusual website hero, or a shot that starts on readable letters and pulls back to reveal a picture.
---

# ASCII scenes

`scripts/ascii.js` draws any source as coloured characters on the graphics card. Characters are sorted by how much ink they
really hold in the chosen font, so tones stay true.

```js
import { createAscii } from './ascii.js';
const ascii = await createAscii({ width: 1920, height: 1080, family: 'Mono, monospace' });
ascii.draw(source, { cell: 12 });          // source: image, video or canvas
page.drawImage(ascii.canvas, 0, 0);        // or put ascii.canvas on the page
```

| Option | Does | Start with |
|---|---|---|
| `cell` | character height in px | 12 for a picture, 30 or more when letters should be read |
| `ground`, `glow` | brightness behind the characters, and of the characters | .56, 1.75 |
| `lift` | below 1 opens up a dark picture | .74 for night |
| `reveal` | 0 to 1: characters switch on one by one | first second |
| `pointer: [x, y, r]`, `push` | characters part around a point | r 190, push 60 |
| `mono: { ink, paper }` | two colours only | print, brand colours |

## What makes it look good

- Simple shapes, strong colour, clear light. Fine detail disappears: check the source at 160 px wide first.
- Show the letters early. From far away it can pass for a plain picture, so start close and pull back.
- Put the title into the source so it turns into characters too. Real text (for reading, search and screen readers) stays HTML.
- Keep one source for all seasons or states and blend between them; the characters then change by themselves.

## On a website

Give the canvas a text description, draw one still frame when the visitor prefers reduced motion, stop drawing when the
canvas is off screen, and show the plain picture if WebGL2 is missing. `demo/index.html?live` shows the pointer and the
reduced-motion part. Serve the folder over http; opening the file directly will not load the modules.

## Demo

`demo/ascii-scenes.mp4`: our own painted lakeside (`demo/lake.js`) through summer, autumn, winter and night. The font is
JetBrains Mono (open licence, included). Idea from https://www.instagram.com/reel/DgZTYmzB4i-/ (only its cover and
caption could be seen, so the motion is ours).
