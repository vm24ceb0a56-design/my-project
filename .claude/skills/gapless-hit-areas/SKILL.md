---
name: gapless-hit-areas
description: Removes dead zones between links in a gapped list (sidebar, nav, menu, settings list) so hover never flickers and a click in the gap still opens a link. Use whenever you build or fix a vertical nav or link list with `gap`, margins or spacing between items, when hover "blinks" moving down a sidebar, or when clicks between items do nothing. Apply it by default to every sidebar you write.
---

# Gapless hit areas

A `gap` between links is space that belongs to no link. Moving the pointer down a sidebar, the hover state drops out in every gap (it blinks), and a click there does nothing. Give each gap to the link below it with an invisible `::before`.

```css
ul {
  --gap: 0.25rem;
  display: grid;
  gap: var(--gap);
}
li > a { position: relative; }   /* anchor for the pseudo-element */
li + li > a::before {            /* every link but the first */
  content: "";
  position: absolute;
  inset-inline: 0;
  bottom: 100%;                  /* sits right above the link */
  height: var(--gap);            /* exactly fills the gap */
}
```

## Rules
- The gap size lives in one variable, used for both `gap` and the pseudo `height`, so they never drift apart.
- The link must be `display: block` (or flex) so it spans the row; `inset-inline: 0` makes the hit strip as wide as the link.
- Gaps between groups (a section label, a divider) are *not* covered: `li + li` only matches siblings in the same list. Keep it that way, a click on a section gap should do nothing.
- The pseudo-element has no background, so hover styles show only on the link itself; the hit area grows, the look does not.
- If the link already uses `::before` for something else, use `::after` instead.
- Horizontal lists: swap to `inset-block: 0; right: 100%; width: var(--gap)`.

## Check
`assets/demo.html` is a sidebar with the fix. To verify any page: `document.elementFromPoint(x, y)` at the vertical middle of each gap must return the link below it.
