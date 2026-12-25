---
name: ai-slop-check
description: The 20 signs that AI built a website (arrow on every button, cream background, one italic word, sparkles, glowing blob, tiny label over every heading, "now in beta" pill, three icon cards, coloured left line, blinking green dot, 01/02/03, dots between words, everything fading in, card in card, fancy serif, typewriter letters, squeezed letters, made-up numbers, two-word sentences, "seamless"), what to do instead, and a script that opens the page and points at each one. Use on EVERY website, landing page, app screen, dashboard or portfolio, twice - before choosing a look, and before showing the result - and whenever a page looks generic, templated, vibe-coded or AI-made.
---

# AI slop check

None of these 20 is wrong by itself. They are signs because they arrive without a reason. So the rule is not "never", it is:

> **Leave it out. Put it in only when you can say, in one sentence about THIS product, why it sits well here.**

"It looks modern", "it adds polish" and "it guides the eye" fit any product, so they are not reasons. Expect zero to two on a page.

## Use it twice

1. **Before designing.** Read the table. Write down the look you were about to choose and cross out whatever is on the list. What replaces it
   comes from the product: its material, its words, its real screens.
2. **Before showing anyone.** Run the check, then look at the screenshots yourself:
   ```bash
   NODE_PATH=$(npm root -g) node .claude/skills/ai-slop-check/scripts/check.mjs <page.html | url> [--shots <folder>]
   ```
   For each sign it prints OK, FOUND (with the element and its text) or KEPT. Fix each FOUND, or keep it on purpose with a sentence in
   `slop-reasons.json` next to the page (for a URL: `--reasons <file>`):
   ```json
   { "15": "The client's own logo and packaging are set in this serif, so the headings match the box." }
   ```
   It exits 1 while anything is unexplained, and 2 when the page could not be checked (that is not a pass). Never write a reason just to turn it green: that is the mistake again, with paperwork.
   A clean run does not prove that the page is good. It only means that these 20 are gone.

Tell the user in the hand-over which signs were found, which were fixed and which were kept, with the reason.

## The 20

| # | Sign | Instead | Sits well when |
|---|---|---|---|
| 1 | Arrow on every button | Say what happens: "Book a table" | One link really leads onward: next page, other site, download |
| 2 | Cream background | White or a neutral tinted from the product; colour from its photographs | The brand's own paper, packaging or shop is that colour |
| 3 | One word in italics (or another colour) in the headline | One style; let the sentence carry the stress | It is a title, a foreign word or a real quote |
| 4 | Little sparkles | Name what the AI does: "Drafts the reply" | The product sells something that sparkles |
| 5 | Glowing blob behind the title | The product itself, large: a photo or a real screen | Light is the subject: lamps, stage, space |
| 6 | Tiny label on top of every headline | Delete it; the heading says it | It holds facts the heading lacks: date, place, chapter |
| 7 | "Now in beta" pill | Nothing, or the news as a normal sentence | It is true today, and it changes what the visitor does |
| 8 | Three icons in three cards | The main feature big with a real view; the rest a plain list | There are three real, equal things to compare |
| 9 | Coloured line on the left | Space and weight; a tint for a true warning | A quotation, or a colour code with a legend |
| 10 | Blinking green dot | "Open until 22:00", said in words | Live data that is wired up and can turn red |
| 11 | 01, 02, 03 | The step's name | Order matters and people refer to step 2 |
| 12 | Dots between words | Separate lines, or one written sentence | Metadata in a dense list: "4 min, 12 March" |
| 13 | Everything fades in on scroll | Content simply there; motion as an answer to a tap | One moment that explains something |
| 14 | Card inside a card inside a card | One surface; space and headings group the rest | One level: a real object (ticket, photo) on a panel |
| 15 | Fancy serif font | A face chosen from the product's world, tested with its real words | Books, press, law, food with a history, the brand's own face |
| 16 | Typewriter letters | The text face | Code, terminals, serial numbers, a real typewriter |
| 17 | Letters squeezed together | 0 to -0.02em; at most -0.03em on very large type | A drawn logo |
| 18 | Made-up numbers | A number the client can prove, with source and date; else none | It is real |
| 19 | Two-word sentences ("Ship faster. Think bigger.") | One full sentence with a noun only this product has | A real slogan that the brand already uses |
| 20 | "Seamless" and its family (effortless, unlock, elevate, supercharge) | What it does, for whom, how long it takes | Clothing without seams |

Removing signs leaves an empty page, not a good one. For what goes in their place, use `hallmark` or `frontend-design` for a new page and
`charles-unslop` for an existing one, and take parts from `website-library`. Do not swap one trend for the next one (grain, glass, bento, neon).

## What the script cannot see

- It checks one page, at one width, as it stands after loading. Run it for each page and each state that matters.
- It guesses from styles. A FOUND can be wrong: look at the element before changing it. An OK can be wrong too: images and canvas are not read.
- Number 18 lists every big round claim. Only a person knows which are true: ask the client.
- Signs 2 and 15 are about taste. If the client's brand says cream and serif, the brand wins.

`examples/slop.html` has all 20, `examples/clean.html` is the same bakery without them, `examples/ordinary.html` is full of innocent
lookalikes and `examples/other-ways.html` writes signs the Tailwind and icon-font way. `NODE_PATH=$(npm root -g) node scripts/test.mjs` checks all four.

List of signs: aimn.dev, "20 signs AI built your website", https://www.instagram.com/reel/DhWgMSFK_Xi/ . The "instead" and "sits well" columns are our own.
