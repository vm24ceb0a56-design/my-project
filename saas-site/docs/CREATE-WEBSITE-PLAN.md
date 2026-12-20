# Create Website Plan

## Context
Started 2026-12-19, via the ToggleOps `create-website` op (job_9963e7237dcd).

- Product: Reelglass, a **concept / portfolio** SaaS that turns product screenshots into 12-second, beat-synced launch reels with glass motion design. Fictional: no real customers, results or testimonials exist, so none may appear on the page (Rule 8).
- Primary conversion goal: **start a free trial** (Starter tier, 3 reels).
- Scope: **single landing page**, `saas-site/` (static HTML/CSS/JS, no build step). Colours from the house `glow-palettes` skill (Royal Sapphire + Cyber Lime 4).
- Existing proof assets: none, apart from the example reel itself (`ai-replace-reel/`), which is real work.
- Craft: high (the page is a portfolio piece; design phases run fully).
- Mode: all phases, the user decides at each checkpoint.

## Phase Status
| Phase | Skill | Status | Artifact | Date |
|---|---|---|---|---|
| 1 | one-page-marketing | done | MARKETING.md, CUSTOMER.md | 2026-12-19 |
| 2 | storybrand-messaging | done | POSITIONING.md, WEBSITE.md | 2026-12-19 |
| 3 | made-to-stick | done | POSITIONING.md, WEBSITE.md | 2026-12-19 |
| 4 | top-design | pending | DESIGN.md | |
| 5 | web-typography | pending | DESIGN.md | |
| 6 | refactoring-ui | pending | DESIGN.md | |
| 7 | ux-heuristics | pending | DESIGN.md | |
| 8 | cro-methodology | pending | WEBSITE.md, EXPERIMENTS.md | |
| 9 | scorecard-marketing | skipped: one direct CTA (free trial) is enough for a single landing page | WEBSITE.md, MARKETING.md | 2026-12-19 |
| 10 | steve-jobs-design-review | pending (GATE) | WEBSITE.md | |
Statuses: pending · in-progress · awaiting-evidence · done · deferred: <reason> · skipped: <reason>

Skill mode: phases 1-3 use the installed skills (`one-page-marketing`, `storybrand-messaging`, `made-to-stick`). `top-design`, `web-typography`, `refactoring-ui`, `ux-heuristics`, `cro-methodology` and `steve-jobs-design-review` are not installed: those phases run from the playbook's Brief (fallback), unless the user installs them.

## Key Decisions
| Date | Phase | Decision | Rationale |
|---|---|---|---|
| 2026-12-19 | Intake | Concept piece; no invented proof | User choice; Rule 8 |
| 2026-12-19 | Intake | Primary goal: start free trial | User choice; matches the free Starter tier |
| 2026-12-19 | Intake | Single landing page; Phase 9 skipped | User choice |
| 2026-12-19 | Intake | User signs off at every checkpoint | User choice |
| 2026-12-19 | 1 | Niche: solo SaaS founders who ship weekly | Highest PVP (24/30) |
| 2026-12-19 | 2 | One-liner: "Reelglass turns your app's screenshots into a 12-second launch reel that cuts on the beat, so every feature you ship gets seen." | Most repeatable with problem + result |
| 2026-12-19 | 2 | H1: "Your launch, cut to the beat."; one direct CTA "Start free" | Clear beats clever; one primary action |
| 2026-12-19 | 3 | Hook: "713 frames, rendered in under 2 minutes."; honest making-of story; all numbers from the example reel | User choice; Rule 8 |
| 2026-12-19 | 1 | USP: screenshots to a 12 s reel where every cut lands on the beat; watermark on free reels | User approved as written |
| 2026-12-20 | Redesign | Rebuilt the page: light editorial in Sunset Coral, WebGL lens and interference glow removed, beat map synced to the reel as the signature | User: previous version "not good"
| 2026-12-20 | Hero | Hero plays the element reel (elements.mp4, newest build); interaction layer: custom cursor, metallic button glare, lifting cards, scroll progress + rail | User requests; rainbow glare tried and dropped at user request
| 2026-12-20 | Hero split | Hero is a full screen of its own; the monitor and timeline moved to a separate "The example" section that slides up over it as a sheet. Intros replay each time a part comes back on screen | User: "shift the video tile down, separate it from home page"; animations should repeat when scrolling back up
| 2026-12-20 | Backdrops | Six hero backdrops, switchable live and remembered (backdrop.js, ?bg=): Silk, Marble, Groove (default), Ink cuts, Giant word, Beat engine. Paper Shaders vendored from the charles-hero-effects kit (Apache-2.0, LICENSE and NOTICE kept in kit/vendor). Rules taken from the skills: effects only in the backdrop, never over the type, and strips and ink thin out near the copy (charles-hero-effects); three or more directions rendered side by side (charles-unreasonable-craft); one bold idea on a calm field (frontend-design); a named generative movement for Ink cuts (algorithmic-art). Groove is the default because its turning record grooves are the beat made visible and leave the headline on a calm field. Comparison: docs/backdrops-desktop.jpg, docs/backdrops-phone.jpg | User: background "doesn't look that good", try other options, take inspiration from the skills
| 2026-12-20 | Groove only, transitions | Kept Groove as the one hero backdrop (switcher and the other five removed, along with unused vendor files); it now surges on every forward cut of the reel. Self-critique of the page found hard cuts and missing states, fixed in motion.js and motion.css with named tokens in styles.css (charles-ux-animation): word-masked headings, band and final call that open from inset as you scroll, nav marker on the current section, phone menu, per-digit price roll, sliding toggle thumb, grid-rows FAQ expander, signup label morph and error shake, press scale .97, hover only on fine pointers, fades under reduced motion. Added favicon, theme-color and OG tags | User: keep what's better, critique yourself, add good animation and transition effects
| 2026-12-20 | Brand colours | Recoloured to the user's brand, black and white with a powdered violet-blue (logo reads as a black hole): new Event Horizon palette in palette.css (#0B0B10 #4B48B5 #7476D6 #A0A5EE #C7CAF6 #EDEEFD), black buttons, logo mark and final call, grey secondary text, violet italics, violet record grooves in the hero. Contrast: #4B48B5 on the page 6.9:1, grey text 7.1:1, light text on black 17:1. Layout and motion unchanged. The example reel (elements.mp4) keeps its own colours | User: "my company symbol is more of like blackhole... black and white theme... powdered violet or blue colour"
| 2026-12-20 | Moodboard: graphite, silver, spheres | The pure black read as harsh. Swapped it for graphite #1D1C24 on a silver ground (#ECECF2 mixed with white), with an electric violet #5B3FE6 → #7B5CFF for buttons, the logo and the Pro card, as in the user's slides. The black story band and final call became silver panels. Added the moodboard's soft 3D spheres with their cast shadows and thin white orbit rings whose ball rides the curve 1:1 with scroll: a corner orbit in the story band, a long arc over How it works, and a big sphere with a ring behind the final call. Contrast: graphite on silver 14:1, violet 5.4:1, white on violet 6.4:1 | User: "the black is kinda off"; moodboard of light slides with violet badges, spheres and the curves they follow
| 2026-12-20 | Spheres move on scroll | Every sphere now drifts with scroll at its own depth (data-depth, px across a section's pass; small spheres nearest, the sphere behind the final call farthest back) and each orbit ball travels a longer stretch of its curve (up to 200°), with a larger ball. All 1:1 with scroll; still under reduced motion | User: "can we have those balls move as we scroll?"
| 2026-12-20 | Spring feel | From the user's easing reel (ease-out vs spring): the orbit balls and spheres now chase their scroll position on a spring (stiffness 90, damping 0.55: ~11% past, settled in about a second), and the Monthly/Yearly knob springs to its side (--ease-spring, a linear() spring at damping 0.65, ~7% past, 520ms). Entrances, menus and the FAQ keep ease-out. Still under reduced motion. Clip: docs/reelglass-spring.mp4 | User sent the reel "Same toggle, 3 different feels"
| 2026-12-20 | Reel type and ornaments, on a golden grid | Type taken from the last act of elements.mp4: Playfair Display (bold headings, black italic for the accent words, spaced caps for plan names, black italic step numbers), JetBrains Mono for violet tag eyebrows and small labels, Inter for body. Ornaments from the same reel: four-point sparkles, an italic caps ticker band, a graphite drop band that turns the stakes line it crosses to paper, a barcode and a dot grid. Alignment per the user ("use fib"): the drop band stands on the golden line (.382) of the text column, φ⁻⁵ (.09) of it wide, and runs into the ticker as one T; the ticker is 89px with 34px caps, 34px gaps and 21px stars (55/21/21/13 on phones); stakes padding 89/55; the dot grid runs from the .618 line to the column edge on a 21px step; sparkles sit on golden fractions (.09 .146 .236 .382 .618 .764 .854) at 34/21/13px, × .618 on phones. On phones the stakes dot grid and sparkles drop out because the line fills the column. |
| 2026-12-20 | Original type back, reel fonts as accents | The user preferred the original type: Instrument Serif headings and Instrument Sans body are back everywhere (sizes, brand, prices, steps, FAQ, hero). The reel fonts stay only as accents: Playfair italic caps in the ticker band, Playfair spaced caps for the plan names, and JetBrains Mono in the violet section tags. Bands, sparkles and the golden grid are unchanged; sparkles inside text sections are hidden on phones, where the copy fills the column. |

## Next Actions
- [x] Phase 1: niche and USP approved
- [x] Phase 2: one-liner and H1 locked
- [x] Phase 3: hook, rewrites and story approved
- [x] Apply Phases 1-3 copy to index.html
- [ ] Phase 4: user approves the signature moment and colour system (user, next)
