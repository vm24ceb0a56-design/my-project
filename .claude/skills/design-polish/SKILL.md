---
name: design-polish
description: Quick 20-point pre-publish checklist for a web UI (alignment lines, meta/preview image, 24+ fps, one gray temperature, no wrapping buttons, eased gradients, middle-truncated file names, slashed zeros, grouped fades, highlights, palette status colors, five font sizes, focus ring, no sideways scroll, no image-swap flash, no thin small text, urgency in words, svh, tinted shadows, hanging quotes). Use for a fast ship-check before publishing; for a full scored, frame-by-frame pass use charles-polish.
metadata:
  source: Charles Liu's "20 Design Polish Tips to Give Claude" prompt (sheet sent via @charles.unemployed's Instagram reel Dg2mDu4Rx75). His note says the prompt's frame is Niki Aroca's. Tips come from charles-polish, charles-design-principles, MDN, Apple, Vercel and web.dev.
---

# Design polish

I don't want this vibe-coded site to look vibe-coded. Go through all 20, fix what fails, and report each as pass / fixed / n/a. For the exact values behind a tip, read `charles-design-principles` (and `charles-polish` for motion and states).

1. **Use fewer alignment lines.** "Off" is usually one stray line.
2. **Add meta tags and a preview image.** A search result or a shared link shows a real title, a description and a picture (`<title>`, description, `og:*`, `twitter:card`, 1200×630 image, favicon).
3. **Don't let animations drop below 24 fps.** Motion stays smooth instead of stuttering: animate only `transform` and `opacity`.
4. **Keep all grays one temperature.** One cool gray in a warm page feels wrong even when nobody can say why.
5. **Never let button text wrap.** Buttons stop breaking onto two lines on small phones.
6. **Use eased gradients, not linear ones.** No hard line where a fade ends, on any gradient: a color band fading into the page, a hero background, an overlay.
7. **Truncate file names in the middle, not the end.** Files that start the same stop looking identical: the version and file type at the end still show.
8. **Use slashed zeros in codes.** Nobody misreads 0 and O in a code or key (`font-variant-numeric: slashed-zero`).
9. **Fade overlapping things as one group.** Stacked avatars and cards stop showing through each other mid-fade.
10. **Let highlights stick out past the text.** The selected row's icon and text stay on the same line as the rest.
11. **Match status colors to my palette.** Success and error colors stop looking borrowed from a template.
12. **Use five font sizes at most.** A calmer page with a clear order.
13. **Never remove the focus ring.** Keyboard users keep their place.
14. **Make sure nothing scrolls sideways.** A long link can't push the whole page sideways on a phone.
15. **Stop image swaps from flashing.** Image swaps stop flashing the background mid-swap.
16. **No thin fonts on small text.** Small text stays readable.
17. **Show urgency in words, not just red.** A due date can't be missed.
18. **Switch to svh so pages don't jump.** Full-screen sections fit the phone and hold still when the address bar hides on scroll.
19. **Tint shadows on colored backgrounds.** Shadows stop looking like gray smudges on color.
20. **Hang quote marks outside the text.** A quote's lines share one clean edge.

## Check

Look at the result, don't assume: screenshot desktop and a 375px-wide phone (Playwright is available), tab through the page for focus rings, and check `document.documentElement.scrollWidth <= innerWidth` on mobile.
