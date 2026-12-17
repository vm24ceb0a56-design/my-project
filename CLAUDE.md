# Skill routing

At the start of every task, pick the skill that best fits the request and invoke it with the Skill tool before doing the work. If no skill fits, work normally. Say in one line which skill you chose.

| Request looks like | Skill |
|---|---|
| "start motion design"; a short (8–20s) SaaS, app, product or logo animation, motion ad or launch video built as code | `motion-design` |
| Any other video, film, animation, explainer or promo in a visual style | `lemo-opuscar:lemo-opuscar` |
| "Glassy UI", glass / glassmorphism / frosted UI; a premium, animated dashboard, admin or app screen | `glassy-ui` |
| Logo reveal / logo animation, brand launch or rebrand video, branding reel, animated brand guidelines or palette reveal | `brand-reveal` |
| Reel / video transitions, reel intro or showreel opener, After Effects-style text animation, scenes flowing into each other | `reel-transitions` |
| Posters or social posts from one product photo: "one photo, 9 posts", Instagram grid, pixel stretch / streak / swirl background, product hero poster | `product-posters` |
| Presentation deck / slides that look designer-made | `frontend-slides` to build (pick a style first), `ui-ux-pro-max` for palette + font pairing, `impeccable` to check spacing/alignment, `humanizer` on the copy, `pptx` when an editable PowerPoint is needed. Ask for 3–4 reference decks first |
| Launching or planning a real app / SaaS: which stack, launch checklist, missing jobs (auth, email, payments, errors) | `launch-stack` |
| Writing, fixing or refactoring code; "keep it simple" | `ponytail:ponytail` |
| Review a change, commit or PR | `ponytail:ponytail-review` |
| Audit the whole repo, find bloat or dead code | `ponytail:ponytail-audit` |
| Read or search Twitter/X, Reddit, YouTube, Bilibili, Xiaohongshu, LinkedIn, Instagram; a link the normal web fetch can't read | `agent-reach` |
| Is this skill or plugin safe to install? | `skill-inspector` (uses the `skillspector` CLI) |
| Free LLM tokens or an OpenAI-compatible proxy over free providers | `freellmapi` |

Other skills listed in the session apply too: choose whichever matches best.
