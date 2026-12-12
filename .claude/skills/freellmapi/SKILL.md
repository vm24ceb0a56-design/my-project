---
name: freellmapi
description: Run FreeLLMAPI (github.com/tashfeenahmed/freellmapi), a self-hosted router that pools free tiers from dozens of LLM providers behind one OpenAI-compatible endpoint. Use when the user wants free LLM tokens, an OpenAI-compatible proxy over free providers, or to point an app or SDK at FreeLLMAPI.
---

# FreeLLMAPI

1. If `~/freellmapi` is missing, `git clone --depth 1 https://github.com/tashfeenahmed/freellmapi ~/freellmapi`.
2. With Docker running, follow the repo README's Docker quick start. Without Docker: `cd ~/freellmapi && npm ci && npm run build && npm run dev`.
3. Open http://localhost:3001. The user adds their own provider keys on the **Keys** page; never ask for keys in chat or write them into files.
4. Point any OpenAI SDK at the server with the unified key shown on the Keys page.

Read the README in the clone for current ports, env vars and options before changing anything.
