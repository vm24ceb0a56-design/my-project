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

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- graphify-out/ is gitignored (graph.json is ~150 MB, over GitHub's file limit), so a fresh cloud session has no graph. When a codebase question comes up and graphify-out/graph.json is missing, run `pip install -q graphifyy && graphify update .` in the background (AST-only, ~3 min, no API key) and use normal search until it finishes.
