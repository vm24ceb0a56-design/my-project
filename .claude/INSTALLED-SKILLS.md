# Installed skill packs and MCP servers

Installed from the repos listed in the @aiagently "100 Things to Install in Claude" post, using `npx skills add` (pinned in `skills-lock.json`).
Third-party skills run with full agent permissions; review before trusting them.

## Skill packs (.claude/skills)
- Design: ui-ux-pro-max-skill (not design-system: name clash), taste-skill, impeccable, archify, Understand-Anything, diagram-design
- Research: Agent-Reach, last30days-skill, graphify
- Office: ponytail, anthropics/skills (no docx/pdf/pptx/xlsx/skill-creator: already built in), caveman (commit/compress/review/help only)
- SEO: claude-seo (hub renamed `claude-seo`), claude-blog, geo-seo-claude
- Marketing: marketingskills (no seo-audit/ads: name clash), humanizer, ericosiu/ai-marketing-skills (16 picked)
- Ads: claude-ads (tapanshah/ads-audit-claude skipped: duplicate of claude-ads)
- Social: social-media-skills, hyperframes, remotion-dev/skills, vyralcontent/content-skills
- Automation: n8n-skills, browser-use (browser-use, remote-browser, qa)
- Growth: knowledge-work-plugins (25 sales/finance/support picked), hormozi-ai-skill, wondelai/skills (21 picked)

- Motion: motion-design (uploaded Motion Design skill pack; renders code-built ads to 4K with Node, Python, ffmpeg and Chrome)

## From the @reputeforge "30 Things to Install in Claude" post

Most of the 30 were here already. Added:
- superpowers (obra/superpowers 522986d, MIT): 14 skills. Left out `using-superpowers`, which asks to run before every reply and
  would compete with the routing table in CLAUDE.md; only its `references/` folder is kept, because other skills link to it.
- BMAD Method (bmad-code-org/BMAD-METHOD 2047f07, see `bmad/LICENSE` and `bmad/TRADEMARK.md`): core tools, method, founder and
  creative modules. Needs `uv`. Say "bmad setup" once per project before using it.
- PPT Master (hugohe3/ppt-master d30c0e2, MIT): one skill, about 85 MB. Before first use:
  `pip install -r .claude/skills/ppt-master/requirements.txt`.

- GSD Core (@opengsd/gsd-core 1.26.0, MIT): 73 `/gsd-*` commands, 36 `gsd-*` agents and `.claude/gsd-core/`. Written by its own
  installer in a separate folder, then copied here. Its hooks (about 20 scripts that run by themselves) and its settings are NOT
  installed; the parts that depend on them, such as autopause and agent isolation checks, are off. `/gsd-update` would add them.
  It asks for Node 24; its tool was tried on Node 22 and ran.

More, added in a small form:
- `openmontage` (OpenMontageInc/OpenMontage cdf36a0, AGPL-3.0): a full app of about 900 MB, so the skill downloads it when needed.
- `claude-mem` (thedotmack/claude-mem 49cca10, Apache-2.0): how to try or install it. NOT switched on: it records every session
  and its analytics are on by default.
- `agent-skills-spec` (agentskills/agentskills 83021e2): the format guides and the checker, with `check_all.py` for the whole repo.
- `tinyasr-captions` (dkaraush/tinyasr 388ffb2, Apache-2.0; from the @techinsixty post): speech in a video to captions with the time
  of every word. Our own scripts; TinyASR is downloaded and built when needed.

iDroid (tiann/iDroid) is a phone app: see `guides/idroid.md`.

## MCP servers (.mcp.json), keyless
playwright, context7, shopify-dev-mcp

## Not installed: need your API key or account
Stripe agent-toolkit, Meta Ads, Google Ads, Facebook Ads, Google Analytics, Resend, PostHog, ElevenLabs,
Firecrawl, Exa, Composio, DataForSEO, Search Console (mcp-gsc), Google Workspace MCP, n8n-mcp (needs an n8n instance),
Ryze open-seo-mcp-skills (repo would not clone).

## Not installed: apps or agents, not skills
Twenty CRM, Activepieces, Postiz, karpathy/llm-council, msitarzewski/agency-agents, VoltAgent subagents.
