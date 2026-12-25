# Open resources

Openly available material that covers what the fourteen books teach. Licences were read from each project's
own page or file on 25 December 2026; check again before copying anything, since projects change licences.
Nothing here is a copy of any of the books.

"Reuse" says what we may do: **vendor** (copy code into the repo, keep the licence notice), **quote** (short
excerpts with attribution), **link** (read only, no licence for reuse).

## Timing, easing and springs

| Resource | Licence | Covers | Reuse |
|---|---|---|---|
| [bezier-easing](https://github.com/gre/bezier-easing) (npm `bezier-easing`) | MIT | CSS-compatible cubic-bezier easing in JS | Vendor. Our `cubicBezier` in `motion-kit.mjs` does the same job, so not vendored |
| [Robert Penner's easing equations](https://doc.qt.io/qt/qtcore-attribution-easing.html) (attribution page in Qt docs) | BSD 3-clause | The standard quad, cubic, back, elastic and bounce curves | Vendor with notice. Our versions are written from the maths |
| [Material Design 3 motion tokens](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md) | Apache-2.0 (repository) | Easing curves and a 50 to 1000 ms duration ladder | Numbers used in 01 |
| [Carbon motion package](https://github.com/carbon-design-system/carbon/tree/main/packages/motion) (`@carbon/motion`) | Apache-2.0 | Productive and expressive curves, 70 to 700 ms durations | Numbers used in 01 |
| [react-spring spring configs](https://react-spring.dev/common/configs) | MIT (library) | Named spring presets (tension, friction) | Numbers used in 02 |
| [Twelve basic principles of animation](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation) | CC BY-SA 4.0 | Overview of the classic principles | Quote with attribution |
| [Motion Canvas](https://github.com/motion-canvas/motion-canvas) | MIT | TypeScript library and editor for code-driven animation; its source is a good reference for tweening and timelines | Link; vendor parts if ever needed |
| [Manim (Community Edition)](https://github.com/ManimCommunity/manim) | MIT | Python engine for explanatory animations; rate functions and scene timing | Link |

## Storytelling and editing

| Resource | Licence | Covers | Reuse |
|---|---|---|---|
| [Blender Studio open films](https://studio.blender.org/films/) and [remixing terms](https://studio.blender.org/remixing/) | CC-BY (generally; each asset states its own) | Real storyboards, animatics, style frames and production files from short films | Study and reuse with credit to Blender Foundation |
| [Pixar in a Box: The art of storytelling](https://pixar.com/pixar-in-a-box) (Khan Academy) | Free to watch; not openly licensed | Story structure, character, story spine, pitching | Link only |
| [Murch's Rule of Six (UT Austin course wiki)](https://wikis.utexas.edu/display/rtf318/Murch%27s+Rule+of+Six) | No licence stated | Summary of the six criteria and weights | Link; 03 restates the idea in our words |

## Compositing and colour

| Resource | Licence | Covers | Reuse |
|---|---|---|---|
| [W3C Compositing and Blending Level 1](https://www.w3.org/TR/compositing-1) | W3C Software and Document License (permissive) | Porter-Duff operators, blend mode formulas, premultiplied maths | Quote formulas freely with attribution |
| [W3C CSS Color Module Level 4](https://www.w3.org/TR/css-color-4/) | W3C Software and Document License | sRGB transfer functions and colour conversion sample code | Code may be reused with notice |
| [Alvy Ray Smith, "Alpha and the History of Digital Compositing"](https://www.alvyray.com/Memos/CG/Microsoft/7_alpha.pdf) | Free to read; no reuse licence stated | Why premultiplied alpha is the right model | Link |
| [Porter and Duff, "Compositing Digital Images" (1984)](https://graphics.pixar.com/library/Compositing/) | ACM/Pixar copyright, free to read | The original operator algebra | Link |
| [EBU R 95 safe areas](https://tech.ebu.ch/docs/r/r095.pdf) | Free EBU publication | Action and graphics safe margins for 16:9 | Numbers used in 07 |

## Kinetic typography, type and grids

| Resource | Licence | Covers | Reuse |
|---|---|---|---|
| [Splitting.js](https://github.com/shshaw/Splitting) | MIT | Splits text into chars, words, lines with index CSS variables | Vendor for HTML renders if needed (not needed for Canvas) |
| [web.dev: Building split text animations](https://web.dev/articles/building/split-text-animations) | Text CC-BY 4.0, code Apache-2.0 | Letter and word splitting, staggers with CSS variables, reduced-motion handling | Quote and reuse code with attribution |
| [MDN: Variable fonts guide](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_fonts/Variable_fonts_guide) | MDN content licence (CC BY-SA; code samples CC0) | Registered axes, `font-variation-settings` | Quote with attribution |
| [opentype.js](https://github.com/opentypejs/opentype.js) | MIT | Glyph metrics, kerning and outlines in JS; already vendored as `vendor/opentype.module.js` | In use |
| [modular-scale (Sass)](https://github.com/Team-Sass/modular-scale) | MIT | Named type-scale ratios | Numbers used in 06 |
| [The Elements of Typographic Style Applied to the Web](https://webtypography.net/) by Richard Rutter ([source](https://github.com/clagnut/webtypography)) | Own licence in the repo, not a standard one | Bringhurst's principles worked through for screens | Link; read the LICENSE file before quoting |
| [Grid (graphic design), Wikipedia](https://en.wikipedia.org/wiki/Grid_(graphic_design)) | CC BY-SA 4.0 | History and anatomy of typographic grids | Quote with attribution |
| [Google Fonts repository](https://github.com/google/fonts) | Mostly SIL OFL 1.1, some Apache-2.0 | Source of open fonts, including variable fonts | Vendor fonts with their licence file |

## Fonts already in the repo

`Inter`, `Archivo Black`, `Instrument Serif`, `JetBrains Mono` and `Playfair Display` are all open fonts
(SIL OFL 1.1). The OFL requires its licence text to travel with the font files. The `fonts/` folders in
`fx-elements` and `demand-clip` include `OFL-PlayfairDisplay.txt` only; the other four licence files should be
added from each family's folder in the Google Fonts repository.

## Books with no open equivalent

No open-licensed text covers these books the way they do. The guides in this folder restate the general
craft in our own words, and the resources above cover parts of each:

- *The Animator's Survival Kit* (Richard Williams) and *Timing for Animation* (Whitaker and Halas): nothing
  open covers drawn timing charts and spacing in depth. Closest: the twelve principles article and spring and
  easing references.
- *Designing Interface Animation* (Val Head): design-system motion specs (Material, Carbon) cover the numbers,
  not the reasoning.
- *Animated Storytelling* (Liz Blazer) and *Design for Motion* (Austin Shaw): Blender Studio's open
  production files show the process; Pixar in a Box is free but not open.
- *In the Blink of an Eye* (Walter Murch): only summaries of the rule of six.
- *Motion Graphic Design* (Jon Krasner): no open equivalent found.
- *The Art and Science of Digital Compositing* (Ron Brinkmann): the W3C spec and Smith's memo cover the
  maths; colour pipelines and keying have no open book-length treatment found.
- *Transforming Type* (Barbara Brownie): no open equivalent; web.dev and Splitting.js cover technique only.
- *Thinking with Type* (Ellen Lupton) and *The Elements of Typographic Style* (Robert Bringhurst):
  webtypography.net covers much of Bringhurst for screens.
- *Grid Systems in Graphic Design* (Müller-Brockmann), *Making and Breaking the Grid* (Samara), *Grid
  Systems* (Elam): only the Wikipedia overview.
