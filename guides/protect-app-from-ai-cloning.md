# Protect your app from AI cloning

Notes from a reel by jahanzaib.ai (22 Dec 2026):
https://www.instagram.com/reel/DhQi0rYKttS/

> Status: these are the reel's claims, taken from sampled frames and an automatic
> transcript. The tool's repo has not been reviewed or tested.

## The tool: BLA

Repo name shown in the reel: `qybaihe/bla` on GitHub. MIT license, 9,027 stars on screen.

| Topic | What the reel says |
|---|---|
| How it works | Plants decoys, drains the bot's budget, leads it into dead ends |
| Test result | Copy bot got stuck or came back empty on 9 of 13 file types |
| Not marked as stopped | WASM, Go, EVM, Flutter |
| Trade-off | App runs the same, but files get bigger |
| Limit | A determined agent still gets through, at 2-3x the cost |

## Our advice (not from the reel)

BLA slows copying; it does not prevent it. Nothing stops someone rebuilding
screens and features just by looking at them. Do these first:

- [ ] Keep secrets and API keys out of shipped code.
- [ ] Keep pricing rules and valuable logic on the server.
- [ ] Do not publish source maps.
- [ ] Minify production builds and strip comments.

## Before using BLA

- [ ] Review the repo and its install scripts; it rewrites the code you ship.
- [ ] Try it on a copy of a build, never the only one.
- [ ] Run the full test suite on the protected build.
- [ ] Compare file size and load time before and after.
