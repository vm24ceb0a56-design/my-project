# Installed skill packs and MCP servers

Installed from the repos listed in the @aiagently "100 Things to Install in Claude" post, using `npx skills add` (pinned in `skills-lock.json`).
Third-party skills run with full agent permissions; review before trusting them.

## Skill packs (.claude/skills)
- Design: ui-ux-pro-max-skill (not design-system: name clash), taste-skill, impeccable, archify, Understand-Anything, diagram-design
- Research: Agent-Reach, last30days-skill, graphify
- Office: obra/superpowers, ponytail, anthropics/skills (no docx/pdf/pptx/xlsx/skill-creator: already built in), caveman (commit/compress/review/help only)
- SEO: claude-seo (hub renamed `claude-seo`), claude-blog, geo-seo-claude
- Marketing: marketingskills (no seo-audit/ads: name clash), humanizer, ericosiu/ai-marketing-skills (16 picked)
- Ads: claude-ads (tapanshah/ads-audit-claude skipped: duplicate of claude-ads)
- Social: social-media-skills, hyperframes, remotion-dev/skills, vyralcontent/content-skills
- Automation: n8n-skills, browser-use (browser-use, remote-browser, qa)
- Growth: knowledge-work-plugins (25 sales/finance/support picked), hormozi-ai-skill, wondelai/skills (21 picked)

- Motion: motion-design (uploaded Motion Design skill pack; renders code-built ads to 4K with Node, Python, ffmpeg and Chrome)

## MCP servers (.mcp.json), keyless
playwright, context7, shopify-dev-mcp

## Not installed: need your API key or account
Stripe agent-toolkit, Meta Ads, Google Ads, Facebook Ads, Google Analytics, Resend, PostHog, ElevenLabs,
Firecrawl, Exa, Composio, DataForSEO, Search Console (mcp-gsc), Google Workspace MCP, n8n-mcp (needs an n8n instance),
Ryze open-seo-mcp-skills (repo would not clone).

## Not installed: apps or agents, not skills
Twenty CRM, Activepieces, Postiz, karpathy/llm-council, msitarzewski/agency-agents, VoltAgent subagents,
claude-mem (plugin with a background worker; its memory would be wiped with each cloud container).

## The "30 Claude Skills In 2027" reel
Added: stageshow, prompt-master, 8 gsap skills, 5 character animation skills, and `ai-job-search/` (its own folder).
Sources, licences and the status of all 30: [SKILLS-FROM-30-REEL.md](SKILLS-FROM-30-REEL.md)
