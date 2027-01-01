---
name: brand-guidelines-deck
description: Build a complete 14-page visual brand guidelines deck (PDF plus one PNG per page) from one small brand file - logo, logomark, clearspace, typeface, type sizes, colours, imagery, pattern, social posts, page banners, mockups, business card, billboard and merch. Use whenever the user asks for brand guidelines, a brand book, a brand deck, a style guide PDF, an identity presentation, or wants to show or hand over a logo on real things, even if they only say "make the brand look finished". Not for tone of voice or written messaging (use `brand`), and not for finding out what a brand should be (use `brand-discovery`).
---

# Brand guidelines deck

One `brand.json` in, a 14-page 1920 x 1080 PDF out. The order tells a story: the logo, the rules for it, the type, the colours, then all of it on real things. A client believes a logo when they see it on a sign, so never drop the last five pages.

## Steps

1. **Collect the parts.** Logo mark as a one-colour SVG, the name, four colours, a font you may embed, up to six photos, a two-line headline, a short line for each post. If the user has only a name, design the mark first and show it before building the deck.
2. **Copy `examples/voldra/`** to the user's folder and edit `brand.json`. Paths in it are relative to that file.
3. **Build:** `NODE_PATH=$(npm root -g) node <skill>/scripts/build.mjs <brand.json> <output folder>`. It takes a few seconds. `--only 6,12` rebuilds single pages (and a PDF of only those).
4. **Read `checks.txt`,** then open `overview.png` and every page in `pages/`. The script finds text that does not fit and logos with weak contrast. Only looking finds an ugly crop, a dull photo or a pattern that has lost its shape.
5. **Deliver** `guidelines.pdf`, and say which photos and lines are samples.

## brand.json

| Key | What it is |
|---|---|
| `colors` | `light`, `accent`, `dark`, `black`: each a `name` and a `hex`. Light is the panel colour, accent is used least. |
| `mark` | SVG whose `viewBox` fits the drawing tightly. Every fill becomes one colour. It is never stretched. |
| `wordmark` | `text`, `font`, `weight`, `stretch` (font width in %), `tracking` in em, `capHeight` (capital height as a share of the font size: read it from the font, Inter .727, Archivo .686), `markHeight` and `gap` in capital heights. |
| `typeface` | Shown name, CSS family, the weights to show, and the `scale`: seven lines of `name`, `px`, `tracking` in em. Tighter as it gets larger. |
| `fonts` | Files to embed. Use fonts whose licence allows it and keep the licence next to them. |
| `pattern` | One piece cut from the mark: `box` (x, y, w, h) and `path`. Pick a piece with a step, slope or curve. A plain rectangle gives plain stripes. |
| `photos` | Six files, in this order of shape: tall, square, square, tall, wide, tall. 1 is also the first post, 2 the banners and billboard, 5 the second post. Leave the list out and the imagery page shows labelled empty frames. |
| `copy` | `tagline`, `headline` (two short lines), `handle`, `imagery` (the photo rule in one or two sentences), three `posts` of two lines, `big` (a few characters, such as a time or a price). |
| `person` | The sample person on the business card. |

The logo colour on each background is chosen by contrast (at least 3:1), so a pale accent never ends up on a pale panel.

## What makes it look expensive

- **One layout, fourteen times.** Title top left, explanation bottom left, panels on the right from 38.8% to 98% of the width. The empty left side is the point: do not fill it.
- **Two weights and one grey** for all page text.
- **The pattern comes from the logo.** One piece repeated, each copy wider than the last. The same shapes then cut the photo on banners, posts and billboard, which ties unrelated pictures together.
- **Explanations say why** in one or two sentences. Edit the `note` texts in `scripts/pages.mjs` when a rule does not suit the brand.

## Honest use

- The sign, phone, roof, billboard and clothes are drawn. Say so, or replace them with the client's own photos.
- No invented numbers shown as facts. A `big` line with a figure needs a source from the client.
- Check a new name and mark against trademark registers before anyone pays for signs.
- Use `.example` addresses and made-up people until the client gives real ones.

## Files

`scripts/build.mjs` (reads, checks, renders), `pages.mjs` (the fourteen pages), `mockups.mjs` (the drawn scenes), `kit.mjs` (logo, contrast, pattern, perspective), `deck.css` (all page styling). `kit.mjs`'s `onto()` places flat art on any four corners, which is how a photographed sign or screen can take the logo.
