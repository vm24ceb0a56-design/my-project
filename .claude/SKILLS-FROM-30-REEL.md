# The "30 Claude Skills In 2027" reel: what is in this repo

Checked on 28 December 2026 against every branch. Nothing here runs by itself: no hooks, background services or settings were added.
Third-party skills run with Claude's full permissions, so skim one before you lean on it.

**Count:** 4 added (1 of them in part), 22 already here, 2 only on older branches, 2 link only.

## Added

| # | Name | What it does | Source and commit | Licence | Where |
|---|---|---|---|---|---|
| 18 | Stageshow | Builds realistic fake app screens and cursor demos for websites and promos | [benjitaylor/skills](https://github.com/benjitaylor/skills) `299140f` | MIT | `.claude/skills/stageshow` |
| 24 | Prompt Master | Writes a ready-to-paste prompt for another AI tool, such as an image or video maker | [nidhinjs/prompt-master](https://github.com/nidhinjs/prompt-master) `b9f82f6` | MIT | `.claude/skills/prompt-master` |
| 23 | AI Job Search | Rates job posts, tailors a CV and cover letter, prepares interviews | [ai-job-search-dev/ai-job-search](https://github.com/ai-job-search-dev/ai-job-search) `1f9f4ec` | MIT, fonts OFL 1.1 | `ai-job-search/` |
| 13 | Open Montage (part) | GSAP website animation, plus 2D character animation | See below | See below | 13 skills in `.claude/skills` |

### Notes on the added ones

- **Stageshow:** the real app icons in `assets/app-icons.ts` aren't covered by its licence, so plain placeholder icons replace them. Brand logos in `kit/brands` belong to their owners; `SOURCES.md` there lists the terms. The preview and filming scripts need its npm packages, which are not installed.
- **AI Job Search:** it has its own folder because its files point at each other by path. Start Claude Code inside `ai-job-search/`, then run `/setup`. Its search skill is named `job-scraper` here, because this repo already has a `scrape` skill, so use `/job-scraper` where its text says `/scrape`. Its permission settings, tests and artwork were left out. Its `.gitignore` keeps the CV, tracker and notes it makes for you out of git, but `/setup` also writes your details into tracked files such as its `CLAUDE.md`, so keep this repo private.
- **Open Montage:** this is a full video app under AGPL-3.0. 37 of its skills were already here. The 13 added are the ones that work without the app:
  - `gsap-core`, `gsap-frameworks`, `gsap-performance`, `gsap-plugins`, `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-utils`, taken from their maker, [greensock/gsap-skills](https://github.com/greensock/gsap-skills) `aed9cfd`, MIT.
  - `canvas-procedural-animation`, `character-animation-qa`, `character-rigging`, `pose-library-design`, `svg-character-animation`, from [OpenMontageInc/OpenMontage](https://github.com/OpenMontageInc/OpenMontage) `cdf36a0`. Each file says MIT while the project says AGPL-3.0, so the AGPL text is kept beside them. Their descriptions were put in quotes so Claude Code can read them.
  - Left out: skills that need the app, a paid video or voice service, or that repeat HyperFrames.

## Link only

| # | Name | What it does | Source | Licence | Why it isn't copied |
|---|---|---|---|---|---|
| 11 | Craft Anything | Studies an app or website and rebuilds a version of it | [storytold/craft-anything](https://github.com/storytold/craft-anything) `cd7cd13` | MIT or Apache-2.0 | It is a computer app. Its one skill file does nothing until the app is installed. |
| 21 | Get Done | Plans and builds software in stages. The reel's name is a polite form of "Get Shit Done", now called GSD Core | [open-gsd/gsd-core](https://github.com/open-gsd/gsd-core) `f48ee5f` | MIT | Its 73 skills need its own tool, set up by its installer or plugin, which also switches on scripts that run by themselves. |

Both are optional and need your own decision to install.

## Only on older branches

| # | Name | What it does | Source | Licence | Branches |
|---|---|---|---|---|---|
| 5 | Agent Skills | 26 software engineering skills | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | MIT | `ccr-b3c9ad4a-8zrhaa` |
| 10 | Superpowers | 15 skills for planning, testing and reviewing code | [obra/superpowers](https://github.com/obra/superpowers) | MIT | `ccr-5ce59522-iwojmv`, `ccr-b3c9ad4a-8zrhaa` |

Commit `87fe596f` (12 December) removed both from master to keep one skill per job. They were not put back.

## Already here

| # | Name | What it does | Source | In this repo |
|---|---|---|---|---|
| 1 | Karpathy Skills | Careful, simple coding habits | [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) | `karpathy-guidelines` |
| 2 | Anthropic Skills | Documents, slides, art and web pages | [anthropics/skills](https://github.com/anthropics/skills) | 16 of 19 skills |
| 3 | Claude Mem | Memory between sessions | [thedotmack/claude-mem](https://github.com/thedotmack/claude-mem) | 10 helper skills such as `make-plan`; the memory service itself is not installed |
| 4 | Agent Reach | Reads social media and video sites | [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach) | `agent-reach` |
| 6 | Graphify | Maps a folder of files as a graph | [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | `graphify` |
| 7 | Ponytail | Keeps code short | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | plugin in `settings.json` |
| 8 | Everything Claude Code | A very large coding toolkit | [affaan-m/ECC](https://github.com/affaan-m/ECC) | 323 of 329 skills |
| 9 | Matt Pocock Skills | Planning and engineering habits | [mattpocock/skills](https://github.com/mattpocock/skills) | 30 skills; the 9 missing are unfinished drafts |
| 12 | Diagram Design | Clean diagrams | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | `diagram-design` |
| 14 | Hyper Frames | Video from code | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | 9 skills |
| 15 | Archify | Interactive diagrams | [tt-a1i/archify](https://github.com/tt-a1i/archify) | `archify`, `archify-pr` |
| 16 | Impeccable | Polishes page design | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | `impeccable` |
| 17 | Taste Skill | Art direction for pages | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `design-taste-frontend` |
| 19 | Hallmark | Pages that don't look AI-made | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | `hallmark` |
| 20 | I Have ADHD | Short, action-first answers | [ayghri/i-have-adhd](https://github.com/ayghri/i-have-adhd) | `i-have-adhd` |
| 22 | Last 30 Days | What people said about a topic lately | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | `last30days` |
| 25 | Humanizer | Removes AI-sounding writing | [blader/humanizer](https://github.com/blader/humanizer) | `humanizer` |
| 26 | Marketing Skills | Copy, ads, pricing and launches | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | 48 of 53 skills |
| 27 | Headroom | Cuts AI usage in apps you build | [headroomlabs-ai/headroom](https://github.com/headroomlabs-ai/headroom) | `headroom` |
| 28 | Career Ops | Finds jobs and tracks applications | [career-ops-hq/career-ops](https://github.com/career-ops-hq/career-ops) | `career-ops` |
| 29 | Understand Anything | Explains a codebase as a map | [KnowifyLab/Understand-Anything](https://github.com/KnowifyLab/Understand-Anything) | 9 skills |
| 30 | Claude SEO | Search ranking checks | [AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo) | 29 of 30 skills |

These were left exactly as they are. Commits for the ones installed with the skills tool are in `skills-lock.json`; some have newer versions at the source.
