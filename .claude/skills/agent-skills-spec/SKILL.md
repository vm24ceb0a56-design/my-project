---
name: agent-skills-spec
description: The official Agent Skills file format (agentskills.io) with its checker. Use when a skill does not load or trigger, when checking that a SKILL.md header is valid, when making a skill work in other agents besides Claude Code, or when asked to check all skills in a repo. For writing a new skill from scratch use skill-creator.
license: Apache-2.0 (checker) and the licence in references/LICENSE (guides)
---

# Agent Skills format

Source: agentskills/agentskills at commit 83021e2.

## Check every skill

```bash
uv run .claude/skills/agent-skills-spec/scripts/check_all.py .claude/skills
```

The script separates real faults ("Broken header", exit 1) from the format's stricter wishes, which Claude Code ignores.
The usual real fault is a colon followed by a space inside an unquoted `description`: put the whole description in
double quotes. The checker's own authors call it a demonstration, so treat it as a hint.

## Read when needed

| Question | File |
|---|---|
| Which fields and folder names are allowed? | `references/specification.md` |
| How should the instructions be written? | `references/best-practices.md` |
| The skill does not trigger | `references/optimizing-descriptions.md` |
| Does the skill really help? | `references/evaluating-skills.md` |
| Shipping scripts with a skill | `references/using-scripts.md` |
