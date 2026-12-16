---
name: tab-inverted-corners
description: Draws the curved, concave ("inverted") corners where a selected tab flows into its panel, browser-tab or folder-tab style, with a crisp 1px border ring and the first-tab edge case handled. Use whenever you build tabs that are joined to the panel below, "folder tabs", "Chrome-style tabs", a tab with flared or rounded outer corners at the base, or when such corners look jagged, the border breaks, or the first tab leaves a stray curve.
---

# Tab inverted corners

The selected tab and the panel share one colour and one border. Where they meet, the corner curves *outward*. Build each curve from one `radial-gradient` on a `--r`-sized pseudo-element: transparent inside the circle, the tab colour outside. Mirror it for the other side.

Assumes: the tab has `position: relative` and sits on the panel's top edge (panel pulled up 1px so the tab covers its top border), `--r` is the panel radius, `--surface` the tab/panel colour, `--edge` the border colour.

## 1. Curve
```css
background: radial-gradient(circle at var(--x) 0, transparent var(--r), var(--surface) 0);
```

## 2. Border
The plain curve breaks the border ring. Add the edge between transparent and surface.

## 3. Pixels
Hard colour stops alias. Soften each stop with a 0.2px blend:
```css
[aria-selected="true"] {
  &::before, &::after {
    content: "";
    position: absolute; bottom: 0;
    width: var(--r); height: var(--r);
    background: radial-gradient(
      circle at var(--x) 0,
      transparent calc(var(--r) - 1.2px),
      var(--edge) calc(var(--r) - 0.8px) calc(var(--r) - 0.2px),
      var(--surface) calc(var(--r) + 0.2px));
  }
  &::before { right: 100%; --x: 0%; }
  &::after  { left: 100%;  --x: 100%; }
}
```
Keep `right: 100%` / `left: 100%` exactly: positioned against the padding box, the pseudo overlaps the tab's 1px side border, so the curve continues it and hides the border stub below the curve. Offsetting by the border width leaves a visible vertical tick.

## 4. First tab (the one almost everyone misses)
With the first tab selected the left curve hangs outside the panel. Square the panel's corner and drop that curve:
```css
.tabs:has([role="tab"]:first-child[aria-selected="true"]) {
  [role="tabpanel"] { border-top-left-radius: 0; }
  [aria-selected="true"]::before { content: none; }
}
```
Do the same for the last tab on the right if the tab row can reach the panel's right edge.

## Notes
- The tab needs `border-bottom: 0`, `z-index: 1` and the same `--surface` background, so it covers the panel's top border.
- Keep real tab semantics (`role="tablist"`, `role="tab"`, `aria-selected`, `role="tabpanel"`) and a visible `:focus-visible` ring; the styling hangs off `aria-selected` so state and look cannot diverge.
- `assets/demo.html` shows a middle tab and a first tab selected.
