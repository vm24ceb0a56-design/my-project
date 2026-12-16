---
name: menu-safe-area
description: Keeps submenus, mega-menus, nav-bar dropdowns and hover cards open while the pointer travels diagonally toward them, without a sluggish close delay. Uses a "five points" safe area (pointer + the submenu's four corners) plus a 50 ms rest. Use whenever you build hover-opened menus, flyouts, cascading/nested menus, navigation dropdowns or hovercards, or when a submenu closes as the user moves toward it, or when a close delay makes the menu feel laggy.
---

# Menu safe area

Moving the pointer diagonally from "Automation" to its submenu crosses "Integrations". Naive hover opens Integrations and the submenu is gone. Navigation bars do the same with whole dropdowns.

## Three fixes (use the third)
1. **Delay.** Wait about 350–500 ms before closing. It only half works: every deliberate switch now lags too.
2. **Triangle.** Hold while the pointer is inside the triangle from the pointer to the submenu's near edge. It fails when the card sits *below* the link: the pointer leaves the triangle on the way.
3. **Five points.** Connect the pointer to **all four corners** of the submenu and take the convex hull. Every direction and every placement works. Outside the hull you're out immediately, with no delay. When the pointer **stops** inside it, wait just **50 ms** (nobody notices) and the item under it wakes up.

## Use it
`scripts/safe-area.js` (ES module, no deps):

```js
import { safeArea } from './safe-area.js';
const guard = safeArea();
guard.onRest((x, y) => activate(itemAt(x, y)));            // the 50 ms rest wakes the item under the pointer
menu.addEventListener('pointerleave', () => guard.reset()); // reached the submenu: cancel the pending rest
menu.addEventListener('pointermove', (e) => {
  if (openSub && guard.move(e.clientX, e.clientY, openSub.getBoundingClientRect())) return; // heading there: hold
  if (!openSub) guard.move(e.clientX, e.clientY, new DOMRect());                         // keep tracking
  activate(itemAt(e.clientX, e.clientY));
});
```

`move()` tests the new point against the hull of the *previous* point and the four corners, then stores the new point. So the area follows the pointer, and drifting away from the submenu fails the test on the next move.

## Must-haves
- Cancel the rest timer on `pointerleave` of the main menu. Otherwise the last move over an item fires 50 ms after the pointer has reached the submenu and closes it.
- Keyboard and touch don't use any of this: arrow keys / tap open submenus directly. Keep `role="menu"`, `aria-haspopup` and `aria-expanded`.
- The same guard works for nav-bar dropdowns and link hovercards. Pass the open panel's rect.

## Check
- `node scripts/safe-area.test.mjs`: hull tests, including the card-below case.
- `assets/demo.html` (serve the skill folder over HTTP; it's a module). Checked in Chromium for four paths: a diagonal to Templates keeps the submenu; straight down to Security switches at once; moving across Integrations holds; resting there 80 ms wakes Integrations.
