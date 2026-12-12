# agent-dashboard

A Claude Code mod that opens an **Agents** pane beside the chat. Every subagent the session starts gets a row showing its task description, its agent type, how many tools it has called, how long it has run, and what it is doing right now (the tool call it is making, such as `Bash: npm test` or `Read: src/app.ts`). Each row has a status: **Running**, **Waiting**, **Done** or **Failed**. When an agent finishes, the row shows the first line of its report.

The pane opens when the session starts. To reopen it, run `/agent-dashboard`.

## Install

Copy this folder anywhere and start Claude Code with `claude --plugin-dir /path/to/agent-dashboard`. You can also put it in your mods folder and turn it on.
