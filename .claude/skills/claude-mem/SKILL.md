---
name: claude-mem
description: Install, try or explain Claude-Mem, the plugin that gives Claude Code memory across sessions. Use when the user asks for Claude-Mem, long-term memory between chats, or why Claude forgets earlier sessions. It is not switched on in this repo.
license: Apache-2.0 (Claude-Mem itself, downloaded, not included here)
---

# Claude-Mem

Not switched on here on purpose. Tell the user these points before installing it, then let them decide:

- It records what happens in every session: prompts, tool calls and their results.
- Its anonymous usage analytics are on by default. `npx claude-mem telemetry disable` turns them off.
- It updates itself by default. To stop that, set `CLAUDE_MEM_AUTO_UPDATE` to `false` in `~/.claude-mem/settings.json`.
- It uses extra Claude usage to summarise each session.
- Memory is kept in `~/.claude-mem` on that computer. A cloud session's computer is wiped, so it only helps on the
  user's own computer. Syncing between devices is a paid extra.

## Install on the user's own computer

The user runs this themselves, in their own terminal:

```bash
DO_NOT_TRACK=1 npx claude-mem install
npx claude-mem telemetry disable
```

Then restart Claude Code.

## Try it safely first

```bash
bash .claude/skills/claude-mem/scripts/trial.sh /path/outside/the/repo/claude-mem-trial
```

This starts only the memory store, with no link to any chat. In a second terminal:

```bash
curl -X POST localhost:37955/api/memory/save -H 'Content-Type: application/json' \
  -d '{"text":"Films are reviewed before they are pushed.","title":"Review rule","project":"trial"}'
curl 'localhost:37955/api/search?query=reviewed&project=trial&format=json'
```
