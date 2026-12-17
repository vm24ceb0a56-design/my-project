---
name: agent-reach
description: >
  Read-only access to platform content: search, read posts, view comments, fetch subtitles, stock quotes and jobs.
  Use when the user mentions or pastes a link from Xiaohongshu, Bilibili, Twitter/X, Reddit,
  YouTube (subtitles, transcripts), video posts/reels to transcribe, GitHub, V2EX, Xueqiu/stock quotes, LinkedIn/Boss Zhipin jobs,
  Instagram, Facebook or Xiaoyuzhou podcasts; or says "search / look up / read this link" and your built-in
  web search or fetch is unavailable, fails, or misses the body;
  or wants to install, add/remove a platform, log in/out, check status, update or uninstall Agent Reach.
  Does not: post, comment, like, message or any other write; never logs in for the user or asks for passwords.
  Prefer your own tools for public content; Reach fills the gaps.
metadata:
  homepage: https://github.com/Panniantong/Agent-Reach
  version: "1.6.2"
---

# Agent Reach

One command for every platform: `agent-reach`. Read-only; prints one JSON object by default.

## Choosing a route

1. **Check for Agent Reach MCP first**: before acting, inspect the current session's tool list for mounted `agent-reach` MCP tools (such as `search`, `read`, `creator_inspect`, `people_resolve`, `trend_scan`).
2. **MCP mounted and covers the target platform → use MCP directly**: call the MCP tools right away. Do **not** announce "using the agent-reach skill", read `references/*.md`, or run local `agent-reach` / `opencli` shell commands.
3. **MCP not installed, or target local channel / private session is outside MCP coverage → use this local skill**: say "using the agent-reach skill (channel X)" first (once invoked, these rules apply for the whole session), then route as follows:
   - For public content, use your own search/read tools first (optionally `site:domain`). Check body text, comments and subtitles separately; when they are enough, answer directly without adding channels or logging in.
   - Use Reach when your tools are unavailable, the result lacks what the user needs, or the user wants a site action a channel declares. Unsure of actions and params? Run `agent-reach channels`.
   - An added channel (a default one, or one added with `add`) sends search/read straight to its site tool. For channels not added yet, search/read first try anonymous public web access; results mark it with `backend: public-web`. `--backend public-web` limits to public web; `--backend <backend>` picks a site tool.
   - A platform name or link only identifies the source; it never triggers install or login by itself.
   - Snippets, page shells, comment counts and subtitle track lists are not body text, comments or subtitles; say which you have. If the user skips login, still deliver the public results already gathered.

```bash
agent-reach channels                      # actions and params per channel
agent-reach <channel> <action> [args]     # e.g. agent-reach bilibili search "rust async" --limit 5
agent-reach read <url>                    # picks the channel from the URL
```

## Results and errors

- `ok: true` → content in `items`; each has `title / url / author / published_at / text`, upstream data in `raw`.
- `ok: false` → branch on `error.code` and follow `error.hint`:

| error.code | What to do |
|---|---|
| `NEED_SETUP` | Missing dependency or key. Run `agent-reach add <channel>` as hinted; for a key, the user provides it, then `agent-reach configure <key>` |
| `NEED_LOGIN` | Keep existing results and tell the user login is needed; `agent-reach login <channel>` opens the browser and the user logs in themselves. Never log in for them or ask for a password |
| `UPSTREAM_BROKEN` | This platform is temporarily not working; `message` is what was reported. Tell the user which platform is unavailable and roughly why, by platform name, without naming tools; run `agent-reach update` once, after they agree, only if the message points to an outdated tool; never retry in a loop |
| `TIMEOUT` | Check the failed stage and channel status (`agent-reach doctor --text`); do not retry or reopen windows in a loop |
| `RATE_LIMITED` | The platform rate-limited; Reach paused the channel. Wait `retry_after_seconds`; do not switch backends |
| `PLATFORM_BLOCKED` | The platform wants verification (captcha/risk check). Stop; the user resolves it on the official page. Do not switch accounts or backends |
| `BUSY` | The browser stayed full for the 2-minute wait in line, or the user has a login window open. Retry later, or after the user says they are logged in; do not close the window or switch profiles |
| `NOT_FOUND` | Content does not exist; check the link or ID |
| `BAD_INPUT` | Wrong arguments; run `agent-reach channels` for usage |

On `PLATFORM_BLOCKED`, `RATE_LIMITED`, `NEED_LOGIN` or `BUSY`, stop this attempt; do not retry with other accounts, backends or browsers. A network failure or a failure on one machine does not mean "the platform requires login".

## Login and the dedicated browser

All browser channels share one dedicated browser (CloakBrowser preferred, falling back to installed Chrome). It runs headless by default, closes after 10 idle minutes and reopens on the next call. Calls may run in parallel, including from subagents: up to 2 per platform and 4 in total run at once, the rest wait in line, and two searches on the same platform start at least 10 seconds apart.

The first time a site is used, if the user's Chrome is connected to the OpenCLI extension, that site's login is copied once into the dedicated browser and reused afterwards; only that site is copied and the source browser is untouched. Only when the login has expired or there is no source to copy from does the user run `agent-reach login <channel>` and log in themselves. Refreshing, choosing a source and logging out are in [Sessions](references/sessions.md): read it when the user wants to log in, log out or switch accounts, or on `NEED_LOGIN`.

## Video posts: getting what is said

For a public video post (Instagram reel, TikTok, X video, Facebook video, or YouTube without subtitles), the page and caption rarely hold the content: it is spoken. When the user wants what the video says, and `agent-reach` is missing or returns only a login wall, caption or page shell, transcribe it with the script in this skill's folder:

```bash
scripts/video_transcript.sh "<url>" <scratch_dir>
```

It downloads with yt-dlp (installed via `uv tool` on first use), extracts audio with ffmpeg and prints a timestamped faster-whisper transcript, also saved as `transcript.txt` in that folder. Use model `medium` as the third argument for accented or noisy audio.

- Works for public posts only; a private or login-only post fails, and that is where you stop: no cookies, no login.
- Whisper mishears jargon (e.g. "nplusmon" for N+1, "connection polling" for pooling). Correct the obvious ones and mark corrections as guesses.
- A transcript of one stray line ("Thank you for watching!", "Subtitles by ...") on a music-only reel is Whisper inventing words over silence: the content is on screen, so read the frames instead.
- On-screen text is not in the transcript. If it matters, pull frames (`ffmpeg -i video.mp4 -vf fps=1/3 f_%02d.jpg`) and read them, or say you did not check.
- **Image carousels (`/p/` posts):** yt-dlp only handles video and fails with "No video formats found"; gallery-dl needs a login. Open the post in the Playwright browser, click the "Next" button through every slide while collecting each `img` with `naturalWidth >= 1000` (the carousel only keeps nearby slides loaded, so collect as you go), then download those image URLs and read them.
- **Reel that yt-dlp can't fetch ("Instagram sent an empty media response"):** the page still plays it from a `blob:` URL. Open the reel in the Playwright browser, start the `<video>` (muted) and wait ~6 s, then list `performance.getEntriesByType('resource')` names containing `.mp4`, strip `&bytestart=…&byteend=…`, and de-duplicate. You get separate streams (two video qualities plus one AAC audio). curl each, check them with ffprobe, then `ffmpeg -i video.mp4 -i audio.mp4 -c copy out.mp4`. The caption and author are in the `og:title` / `og:description` meta tags.
- When the user asks to "remember" the points, save them to a notes file in the repo and commit; the session itself does not persist.

## Platform notes

- Xiaohongshu read returns text descriptions only; never claim to understand the images or video.
- When a Boss Zhipin search result has `salary_encoded=true`, never guess the salary digits; read the job link for the readable salary in the detail.
- What each platform offers publicly and what Reach adds is in [Capability scope](references/capabilities.md): read it when the user asks "what can it get / is it complete" or you need to judge completeness.

## Channels

| channel | level | actions | login |
|---|---|---|---|
| github | default | search, read | - |
| twitter | experimental | search, profile, tweets, thread | `agent-reach login twitter` |
| youtube | default | read, search, subtitle, transcribe | - |
| reddit | optional | search, read, subreddit | Browser path only, if required |
| facebook | experimental | search, profile | `agent-reach login facebook` |
| instagram | experimental | search, profile, posts | `agent-reach login instagram` |
| bilibili | default | search, read, hot, subtitle | `agent-reach login bilibili` |
| xiaohongshu | optional | search, read, comments | `agent-reach login xiaohongshu` |
| linkedin | optional | jobs, read | `agent-reach login linkedin` |
| boss | optional | search, read | `agent-reach login boss` |
| v2ex | default | hot, node, read, user | - |
| xueqiu | optional | quote, search, hot_posts, hot_stocks | `agent-reach login xueqiu` |
| xiaoyuzhou | optional | transcribe | - |
| web | default | search, read | - |

`default` channels are installed by default and can be removed; updates never add a removed one back. The `login` column is the authentication entry point, not a prerequisite for public content.

## After installation

After `agent-reach setup`, show `result.installation_report.markdown` to the user as is: no additions, removals, reordering, extra greeting or tables. The program generates it.

## When the user wants to manage Agent Reach

| User says | You run |
|---|---|
| Add a platform | `agent-reach add <channel>`; dependencies install automatically. Tell the user only what they must do (log in or provide a key) |
| Remove a platform | `agent-reach remove <channel>` |
| Log in / login expired | `agent-reach login <channel>`; the user logs in themselves in the window that opens |
| Log out | `agent-reach logout <channel>` |
| Status / what works | `agent-reach doctor --text`; for a live test `agent-reach check <channel> --text` |
| Upgrade / update | `agent-reach update` |
| Uninstall | show `agent-reach uninstall --dry-run` first, then `agent-reach uninstall` once they confirm |
| Another AI should use it | `agent-reach skill link <that AI's skills folder>`; `agent-reach skill` shows where it is placed now |
| An AI should not get it user-wide (e.g. registered per project) | `agent-reach skill unlink <that AI's skills folder>`; setup and update no longer put it back |

Troubleshooting, browser maintenance and uninstall details are in [Maintenance](references/maintenance.md): read it when an update fails, the browser will not start, or the user wants to uninstall.

## When there is a new version

Any result with `meta.update` means a newer version exists. Mention it once per conversation, in the user's language and plain words:

1. Agent Reach has a new version (`meta.update.latest`).
2. What changed: 1 to 3 short points from `meta.update.notes`.
3. Ask whether to update; run `agent-reach update` only after the user agrees.

## Red lines

- Read only. Never post, comment, like or message.
- Never log in for the user; never ask for or print passwords, cookies or other credentials.
- Ordinary queries never change dependencies or update automatically.
