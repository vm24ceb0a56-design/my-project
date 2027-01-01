---
name: website-library
description: The user's own shortlist of fifteen UI, motion, slider, colour and reference sites to pull from whenever a website, landing page, app screen, dashboard or portfolio is planned, designed or built. Read it at the START of any website job, before choosing a layout, animation, chart, loader, transition or background, and when a page looks generic or AI-made.
---

# Website library

The user asked for these to be used on every website. Checked 24 December 2026: all ten open; prices and licences change, so
look again before relying on them. "Free code" means the public repository's licence, not the paid extras.

| Site | Reach for it when you need | Free code | Paid part |
|---|---|---|---|
| https://libraries.dev | glowing borders, thinking orbs, gooey merges, liquid metal, distortion wave between screens, image-generation loader | MIT, free for companies | Pro/Business for the studio and presets; its on-device models need a plan for commercial use |
| https://transitions.dev | how a thing opens, swaps, resizes, counts, shakes; 66 transitions plus a builder | own licence: read it in the repo first | Pro |
| https://beui.dev | playful React parts: bookshelf, dynamic island, wheel picker, magnetic button, particle morph; install with the shadcn CLI | MIT | Pro |
| https://bencho.dev | small interactive blocks: heat map, folding bill, rolling counter, slingshot, eye tracker | MIT; a free account is only for keeping things | EUR 79 a year or EUR 129 once |
| https://uiarc.dev | whole blocks and screens, animated charts, customer galaxy | MIT | Pro |
| https://boardui.com | dashboards: tables, 19 charts, calendars, health and finance cards | MIT | Pro templates |
| https://evilcharts.com | charts that animate in well (Recharts, ECharts, shadcn) | MIT | none seen |
| https://kobra.systems | parts with sound: halftone dots, morphing icons, signature pad, seat map | not checked: no public repo found | Pro |
| https://motionsites.ai | inspiration by trade (food, fashion, cars, SaaS), scroll and 3D heroes | not checked | Unlimited plan, account |
| https://horizonx.so | carousels, orbs, textures, cinematic heroes | not checked | about USD 25 a month |

Source: https://www.instagram.com/reel/DhI2acER___/

### Five more: look at good references before writing a prompt

Checked 29 December 2026, from https://www.instagram.com/reel/Dg9c6GXpAEb/ ("your website doesn't need a better prompt, it
needs better references").

| Site | Reach for it when you need | Free | Paid part |
|---|---|---|---|
| https://www.details.so | real sections of the best sites (hero, footer, services, navigation), searched in plain words; about 3,700 by the reel's count | browsing with a free account | Pro USD 9 a month, Vault with code USD 19 a month; its connection for Claude needs a paid plan |
| https://smooothy.federic.ooo | one very smooth slider: infinite loop, snapping, parallax, own easing; Webflow copy too | MIT: `npm i smooothy`, code at github.com/vallafederico/smooothy (still an early 0.0.x version, so pin it) | none seen |
| https://www.osmo.supply | navigation, page transitions, scroll effects, buttons, easings, for HTML and Webflow | demo vault, and 20 pieces for a newsletter sign-up | from EUR 25 a month |
| https://annnimate.com | 187 GSAP pieces for React, Vue and HTML: card fan, torn paper, mesh bend, text wipe; try the settings live | 22 pieces | from EUR 29 a month, less by the year |
| https://maxibestof.one | colour palettes taken from real sites, with hex codes | not checked: the site blocks automated visits, open it in a browser | not checked |

- Order of work: palette first (maxibestof), then two or three section references
  (details.so), then one moment of motion (the other three).
- A reference is for layout, rhythm and idea. Do not copy another site's text, pictures or logo.
- Code from paid members' areas does not go into this repo unless the user has the plan and its licence allows it.

## How to use it on a job

1. Write one line on what the page must make people feel and do. Pick the ONE moment that deserves a special effect.
2. Open two or three of the sites above that fit it and look at the live piece. Take the idea, rebuild it in the brand's
   type, colour and spacing. A stock block left as it came is what makes pages look alike.
3. Use free code only. Read the licence file, keep the copyright notice, and tell the user before anything needs an account or money.
4. Before installing a package, check its name against the site's own install line, and read what it adds.
5. No React on the project? Rebuild the effect in plain CSS and JS instead of adding React for one part.

## Our own pieces first

These are already in this repo, need no licence, and match the films we sell:

| Need | Use |
|---|---|
| Buttons | `lit-buttons` skill |
| Knobs, sliders, hardware panels | `analog-ui/` |
| Glass over a hero | `charles-liquid-glass` skill |
| Light running round a logo or card edge | `metal-light-trace` skill |
| Interface motion and springs | `living-ui-film/`, `charles-ux-animation` skill |
| What people notice and remember | `design-psychology` skill |
| Direction and taste | `frontend-design`, `design-taste-frontend`, `impeccable` skills |

## Before it ships

Works at 360 px wide, by keyboard, and with reduced motion; text contrast 4.5:1; the special effect does not block the page
from loading; nothing autoplays with sound.
