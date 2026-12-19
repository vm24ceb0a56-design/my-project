# Skill routing

At the start of every task, pick the skill that best fits the request and invoke it with the Skill tool before doing the work. If no skill fits, work normally. Say in one line which skill you chose.

| Request looks like | Skill |
|---|---|
| "start motion design"; a short (8–20s) SaaS, app, product or logo animation, motion ad or launch video built as code | `motion-design` |
| Any other video, film, animation, explainer or promo in a visual style | `lemo-opuscar:lemo-opuscar` |
| Choosing colours for any page, screen, chart, slide, poster, thumbnail or video; "colour palette", "theme", "dark mode" | `glow-palettes` (house colours: use by default unless the project names its own brand colours) |
| Writing, fixing or refactoring code; "keep it simple" | `ponytail:ponytail` |
| Review a change, commit or PR | `ponytail:ponytail-review` |
| Audit the whole repo, find bloat or dead code | `ponytail:ponytail-audit` |
| Read or search Twitter/X, Reddit, YouTube, Bilibili, Xiaohongshu, LinkedIn, Instagram; a link the normal web fetch can't read | `agent-reach` |
| Is this skill or plugin safe to install? | `skill-inspector` (uses the `skillspector` CLI) |
| Free LLM tokens or an OpenAI-compatible proxy over free providers | `freellmapi` |

Other skills listed in the session apply too: choose whichever matches best.
