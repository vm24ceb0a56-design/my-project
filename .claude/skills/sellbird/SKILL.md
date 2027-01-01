---
name: sellbird
description: Set up and run Sellbird (github.com/ethanplusai/sellbird, formerly Harvey), the open-source outreach app that finds companies, finds who decides, verifies emails, writes personal cold emails and handles replies on the user's Claude or ChatGPT plan. Use when the user says "sellbird", "set up Sellbird for me", or wants an agent that finds customers and runs cold outreach for them continuously. For writing a single cold email or sequence, use cold-email.
---

# Sellbird

Sellbird is a separate app. This skill installs a reviewed version of it and guides the setup.

## Where it runs

On the user's own computer. It needs their signed-in Claude Code (Pro or Max) or Codex, their mailbox, and a machine that stays on. In a temporary cloud session, stop after explaining this and give the user the commands below.

## Install

Needs Python 3.11 or newer. If `~/sellbird` already exists, look at it first; never overwrite it.

```bash
git clone https://github.com/ethanplusai/sellbird ~/sellbird
cd ~/sellbird
git checkout b9787e43dd06f75fb000b42aab8cd611fd93abb4   # 0.5.0, the version that was reviewed
python3 -m venv .venv && source .venv/bin/activate && pip install -e .
```

On Windows, activate with `.venv\Scripts\activate`. Before moving to a newer version, read its `CHANGELOG.md` and the diff.

## Set up

Read `~/sellbird/CLAUDE.md` for the full setup guide and `~/sellbird/docs/` for details. Ask one thing at a time.

1. What do they sell, and who is the ideal customer? Then `sellbird train https://their-site.com`.
2. `cp .env.example .env`. The user types their own keys into it. Never ask for keys in chat, and never commit `.env`, `sellbird.local.yaml` or `data/`.
3. They need a mailbox (Gmail, Microsoft 365 or SMTP) and an email checker (Reoon has a free tier).
4. Set `compliance.postal_address` in the config: US law requires it in cold email.
5. `sellbird signals --confirm free`, then `sellbird discover` (free, from OpenStreetMap).
6. `sellbird dashboard` opens the app, `sellbird run` starts the loop. The user opens the private link themselves; don't read or repeat its token.

`sellbird connect` adds Sellbird to their Claude or Codex settings. Show them the change and let them say yes.

## Rules

- **Keep approval on** (`channels.email.require_approval: true`). Only the user turns on autopilot or approves an email.
- **Use a separate sending domain** with SPF, DKIM and DMARC, and warm it up for 2 to 4 weeks. Start at 10 to 20 emails a day.
- **Leave LinkedIn off.** Its automation breaks LinkedIn's terms and can get the account restricted.
- Check the rules for the recipient's country (`docs/deliverability.md`). Some, such as Germany, want consent first.
- Honour every opt-out. If someone asks whether they are talking to an AI, answer truthfully.
- Say what a paid search costs before running it.
- `sellbird sending pause` stops all sending.

## Check each draft

Before the user approves, compare each email with the "why this person" note:

- The opening names one true, checkable fact about that business.
- Cut generic lines such as "I'd love to explore how we could help elevate your brand's online presence". They read as AI-written.
- One short, easy question at the end.

## Licence

Sellbird is AGPL-3.0, by Voyage Studios LLC and contributors. Its code is not copied into this repo. Offering a modified version to others over a network means sharing that source.
