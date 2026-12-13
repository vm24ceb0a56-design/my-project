# Workspace map

One agent, organized by folders. Read the `CLAUDE.md` in a folder before working in it.

| Folder | What goes there |
|---|---|
| `context/` | Stable knowledge about me, goals and preferences. Read first. |
| `projects/` | One subfolder per project (code lives here). |
| `inbox/` | Raw notes, links and files to process. |
| `outputs/` | Finished deliverables. |
| `mods/` | Claude interface mods (keep in place). |
| `.claude/` | Skills, agents, rules, commands. |

Put new work in the right folder; don't create new top-level folders without asking.

# Skill routing

At the start of every task, pick the skill that best fits the request and invoke it with the Skill tool before doing the work. If no skill fits, work normally. Say in one line which skill you chose.

| Request looks like | Skill |
|---|---|
| A video, film, animation, explainer or promo in a visual style | `lemo-opuscar:lemo-opuscar` |
| Writing, fixing or refactoring code; "keep it simple" | `ponytail:ponytail` |
| Review a change, commit or PR | `ponytail:ponytail-review` |
| Audit the whole repo, find bloat or dead code | `ponytail:ponytail-audit` |
| Read or search Twitter/X, Reddit, YouTube, Bilibili, Xiaohongshu, LinkedIn, Instagram; a link the normal web fetch can't read | `agent-reach` |
| Is this skill or plugin safe to install? | `skill-inspector` (uses the `skillspector` CLI) |
| Free LLM tokens or an OpenAI-compatible proxy over free providers | `freellmapi` |

Other skills listed in the session apply too: choose whichever matches best.
