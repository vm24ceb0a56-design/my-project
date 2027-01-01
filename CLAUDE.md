# Skill routing

At the start of every task, pick the skill that best fits the request and invoke it with the Skill tool before doing the work. If no skill fits, work normally. Say in one line which skill you chose.

| Request looks like | Skill |
|---|---|
| "start motion design"; a short (8–20s) SaaS, app, product or logo animation, motion ad or launch video built as code | `motion-design` |
| Any other video, film, animation, explainer or promo in a visual style | `lemo-opuscar:lemo-opuscar` |
| "score this frame"; judging or comparing images, stills, renders or video frames | `frame-check` |
| Writing, fixing or refactoring code; "keep it simple" | `ponytail:ponytail` |
| Review a change, commit or PR | `ponytail:ponytail-review` |
| Audit the whole repo, find bloat or dead code | `ponytail:ponytail-audit` |
| Read or search Twitter/X, Reddit, YouTube, Bilibili, Xiaohongshu, LinkedIn, Instagram; a link the normal web fetch can't read | `agent-reach` |
| Is this skill or plugin safe to install? | `skill-inspector` (uses the `skillspector` CLI) |
| Free LLM tokens or an OpenAI-compatible proxy over free providers | `freellmapi` |
| Any website, landing page, app screen, dashboard or portfolio | `ai-slop-check` before designing and again before showing it, together with the design skill that fits |

Other skills listed in the session apply too: choose whichever matches best.

Websites: none of the 20 signs in `ai-slop-check` goes on a page unless it sits well there for a reason about that product. That is rare. Run its script on every finished page, and tell the user what was found and what was kept.

# Delegation

For every task beyond a quick answer or a small edit, give the work to the agent that fits, then check what comes back. Few focused agents, never a crowd: one agent per separate deliverable, at most 3 at once.

| Work | Agent |
|---|---|
| Rebuild a reel or clip in code | `reel-builder`, one per reel |
| Judge a replica against its reference | `match-checker`; send its fixes back to the same builder until it says MATCH, at most 3 rounds |
| Find something across the repo | `Explore` |
| Review code that was just written | `code-reviewer` |

Tell the agent its goal, its input files, the one folder it may write in, and what "done" means. Films go to the user for review before they are added to `fx-elements/` or pushed.
