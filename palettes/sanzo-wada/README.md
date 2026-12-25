# Sanzo Wada colour combinations

All 348 colour combinations (2, 3 and 4 colours each) built from 159 colours, from
**A Dictionary of Color Combinations** by Sanzo Wada (1883–1967), published by Seigensha.
The combinations are Sanzo Wada's work; please credit him when you use them.

## File

`sanzo-wada.json` has two lists:

- `colors`: 159 entries with `id`, `name`, `hex`, `rgb`, `cmyk` and `swatch` (book chapter, 0–5)
- `combinations`: 348 entries with `id` (the book's number, 1–348), `colors` (names) and `hex`

Example, pulling combination 42 in JavaScript:

```js
const data = require('./sanzo-wada.json');
const palette = data.combinations.find(c => c.id === 42).hex;
```

## Source and licence

Data comes from Matt DesLauriers' open dataset
[mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations)
(MIT licence, copyright 2020 Matt DesLauriers, see `LICENSE-dataset.md`), which builds on the data
first compiled by Dain M. Blodorn Kim ([dblodorn/sanzo-wada](https://github.com/dblodorn/sanzo-wada)).
Hex and RGB values are converted from the book's CMYK (SWOP v2 to sRGB), so they can differ a little
from the printed swatches.

Only the colour values and combination lists are here; no part of the book itself is included.
