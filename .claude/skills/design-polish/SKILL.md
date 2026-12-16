---
name: design-polish
description: Final pre-publish polish pass for a web UI — a 17-point checklist (alignment edges, meta/OG tags, frame rate, single-hue shades, one-line buttons, eased gradients, slashed zeros, grouped fades, contrasting highlights, design-system tokens, focus rings, no horizontal scroll, no thin small text, non-color urgency, svh heights, tinted shadows, hanging quotes). Use when the user asks to polish, finish or ship-check a site or page before publishing.
metadata:
  source: Transcribed from the Instagram reel "17 Design Polish Tips to Give Claude (Before you publish)" by @charles.unemployed (instagram.com/reel/Dg2mDu4Rx75). Not the author's private "polish skill", which is only sent by DM.
---

# Design polish

Run this after the page works, before publishing. Go through every item, fix what fails, and report each as pass / fixed / n/a.

1. **Fewer alignment lines.** Content in a block shares one left edge. Icon, title, subtitle, list and button should not each start at a different x. One stray edge is what looks off.
2. **Meta tags + preview image.** `<title>`, `meta description`, `og:title`, `og:description`, `og:image` (1200×630), `twitter:card=summary_large_image`, favicon.
3. **24 fps or more.** Animations run at 60 fps: animate only `transform` and `opacity`, no stepped/throttled JS loops. Below 24 fps motion looks choppy.
4. **All shades the same hue.** Tints, borders and text in a colored area come from one hue (vary lightness/chroma, e.g. in `oklch`), not unrelated grays or hues.
5. **Buttons on one line.** Button labels never wrap: `white-space: nowrap`, short labels, and let buttons stack or go full width on small phones instead.
6. **Eased gradients.** Fades to a color use several stops on an ease curve (or a scrim with many stops), not a straight two-stop linear fade that leaves a hard line.
7. **Slashed zeros in code.** Codes, IDs, keys and numbers people copy use `font-variant-numeric: slashed-zero` (and `tabular-nums` where they align), so nobody mixes up 0 and O.
8. **Fade overlaps as a group.** Overlapping items (avatar stacks, layered cards) fade/animate their container's `opacity`, not each item's, or the overlaps show through.
9. **Highlights stick out.** The active/selected state has clear contrast and sits on the same edges as its siblings, so the active row doesn't jump sideways.
10. **Use my design system.** Every color, space, radius, font size and shadow comes from the project's tokens/variables. No one-off hex values or magic pixel numbers.
11. **Keep the focus ring.** Never `outline: none` without a replacement. Use a visible `:focus-visible` style on every interactive element.
12. **Nothing scrolls sideways.** No horizontal overflow at 320px: wrap long URLs/words (`overflow-wrap: anywhere`), `max-width: 100%` on media, check fixed widths.
13. **No thin small text.** No light/thin weights (≤300) below ~18px; small text uses regular weight or heavier, since thin strokes vanish at small sizes.
14. **Urgency in words.** Status and errors never rely on color alone. Pair red/green with a word, icon or label ("Overdue", "Card declined"), since not everyone can see red.
15. **Full screens in svh.** Full-height sections use `100svh` (or `dvh` where it should resize), not `100vh`, which mobile browser bars overflow.
16. **Tint shadows on color.** Shadows on a colored background are a darker shade of that color, not gray/black, which look dirty.
17. **Hang the quote marks.** Opening quote marks hang outside the text edge (`hanging-punctuation: first` plus a negative text-indent fallback), so every line starts on one edge.

## Check

Look at the result, don't assume: screenshot desktop and a 375px-wide phone (Playwright is available), tab through the page for focus rings, and check `document.documentElement.scrollWidth <= innerWidth` on mobile.
