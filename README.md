# my-project

A ready-made Claude Code setup: 900 skills, 99 commands and 72 agents in one repo, plus a few small motion and design demos. Copy it to your own GitHub account, open it with your own Claude account, and Claude can use all of it.

A skill is a folder of instructions that Claude reads when a task needs it, like writing a landing page, checking SEO or making a short animation.

## What you need

- A GitHub account
- A Claude account on a paid plan that includes Claude Code (Pro, Max, Ultra or Team, or an Enterprise seat with Claude Code)

You pay for your own usage. Nothing here is connected to anyone else's account.

## Step 1: Make your own copy

1. Sign in to GitHub and open this repo.
2. Click **Fork** at the top right.
3. Make sure **Copy the master branch only** is ticked. The other branches are large.
4. Click **Create fork**.

## Step 2: Open it in Claude

### In the browser or on your phone (nothing to install)

1. Go to [claude.ai/code](https://claude.ai/code) and sign in to Claude.
2. Connect your GitHub account when it asks.
3. Pick your copy of `my-project` in the repository selector near the message box.
4. Type what you want and send it.

### On your computer

You need [Git](https://git-scm.com/downloads) and about 700 MB of free space.

1. Install Claude Code.

   Mac, Linux or WSL:

   ```bash
   curl -fsSL https://claude.ai/install.sh | bash
   ```

   Windows PowerShell:

   ```powershell
   irm https://claude.ai/install.ps1 | iex
   ```

2. Open a new terminal and download your copy. Put your GitHub username in place of `YOUR-USERNAME`.

   ```bash
   git clone --depth 1 https://github.com/YOUR-USERNAME/my-project
   cd my-project
   claude
   ```

3. Sign in to Claude when it asks. It will also ask whether you trust this folder, and whether to use the servers listed in `.mcp.json`. Those need [Node.js](https://nodejs.org), and you can say no to them.

## Step 3: Try it

Type `/skills` to see what is loaded. Then ask in plain words, or start your message with a skill's name:

| Type this | What it does |
|---|---|
| `/motion-design` | Makes a short product or logo animation, step by step |
| `/frame-check` | Scores an image or video frame and says what to fix |
| `/copywriting` | Writes or improves the text on a web page |
| `/humanizer` | Makes AI-sounding text read naturally |
| `/seo` | Checks a website for search problems |
| `/diagram-design` | Draws flowcharts, timelines and other diagrams |

With this many skills, Claude may not always pick the right one by itself. Typing the name always works.

## Use only one skill

To use a skill in all your projects on your computer, copy its folder:

```bash
mkdir -p ~/.claude/skills
cp -r .claude/skills/humanizer ~/.claude/skills/
```

## What is in here

| Folder or file | What it holds |
|---|---|
| `.claude/skills` | The 900 skills |
| `.claude/commands`, `.claude/agents` | 99 commands and 72 agents |
| `CLAUDE.md` | Tells Claude which skill to pick for common tasks |
| `.mcp.json` | Three optional servers that need no key: Playwright, Context7 and Shopify Dev |
| `mods/agent-dashboard` | A Claude Code pane that shows what each agent is doing |
| `demand-clip`, `eclipse-orb`, `fx-elements`, `keyhole-intro` | Motion demos made with code, each with a finished video |
| `rune-test` | A small trading risk calculator written in Rust |
| `site-trial`, `skills-demo` | Web page demos |

## Other branches

These hold extras that are not in `master`:

- [Colour palettes](https://github.com/vm24ceb0a56-design/my-project/tree/claude/project-thread-umhnov/palettes/sanzo-wada): 348 colour combinations by Sanzo Wada, as a data file
- [Motion guides](https://github.com/vm24ceb0a56-design/my-project/tree/claude/project-thread-qemkxu/docs/motion-craft): notes on timing, springs and editing
- [Sound design notes](https://github.com/vm24ceb0a56-design/my-project/tree/claude/sound-design-ref/docs/sound-design): tables for matching sounds to motion
- [Component picker](https://github.com/vm24ceb0a56-design/my-project/tree/ccr-1c6dde06-j70r6l/ui-picks): a React project for trying interface components
- [15 more skills](https://github.com/vm24ceb0a56-design/my-project/tree/claude/reel-30-skills/.claude/skills)

## Before you use it

- **Safety:** most skills come from other people, and some run scripts on your computer. Read a skill's folder before you rely on it.
- **Keys:** some skills need an API key or account of your own. Never save keys in this repo, because a public copy shows them to everyone.
- **Licences:** skills, fonts and data belong to their authors and keep their own licences. Many skills have no licence file here, so check the original source before you share or sell anything built from them. `skills-lock.json` lists the source of 350 skills.
