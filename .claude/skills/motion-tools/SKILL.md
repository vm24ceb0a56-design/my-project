---
name: motion-tools
description: Free motion and mockup tools Claude can drive itself, with ready scripts - turn pictures into looping card films (LoopShots) and put screenshots on 3D phones, laptops and monitors as PNG or MP4 (Mockup Studio) - plus a checked list of 13 motion tools with their real limits, watermarks and licences. Use when a video, ad, promo, showreel or website needs a device mockup, a carousel or gallery loop, a quick CSS animation, or when the user asks which motion tool to use or whether one is really free.
---

# Motion tools

Our own code comes first: it has no limits, no watermark and full control (`reel-replicate`, `brand-reel-transitions`,
`metal-light-trace`, the films in this repo). Reach for a tool below when it gives a finished piece faster.

## The two Claude can drive, start to finish

Both are by Design Minis: no account, no watermark, everything runs inside the browser so the pictures are not uploaded. Their terms
(16 September 2026) say the exported files are yours to use, commercially too. Ask for one export at a time; the terms ask
people not to hammer the site.

```bash
export NODE_PATH=$(npm root -g)
# up to 12 pictures -> looping film, 30 fps; size and length come with the look; can take over 10 minutes on a busy machine
node scripts/loopshots.cjs "Coverflow" out.mp4 a.jpg b.jpg c.jpg
# a picture on a 3D device: .png for a still (use this one), .mp4 for a 5 s clip that does NOT move
node scripts/mockup.cjs Phone Graphite screen.jpg out.png 1080p 9:16
```

- LoopShots looks include Coverflow, Card Cloud, Mosaic Scroll, Tunnel, Grid Focus, Cascade, Alternating, Wave Ribbon.
  The full list is in the left column of https://designminis.com/loopshots. Tested: Coverflow (1080x1350, 18 s) and
  Card Cloud (1080x1440, 15 s; it crops to squares on black, so use bright pictures with the subject in the middle).
- Mockup Studio scenes: Phone = Studio, Graphite, Lilac, Mint. Laptop = Cloud, Sand, Graphite. Display and Retro computer have five each.
- Match the picture to the screen: about 9:19.5 for the phone, 16:10 for the laptop, or the sides are cut off.
- Its light, camera, depth of field and keyframes are on the page. The mp4 from the script holds one
  still view for 5 seconds (checked), so for a moving camera set keyframes on the page by hand, or export a 4x PNG and
  move it in our own film.
- `SHOT=ui.png` before the command saves a picture of the page, to see what went wrong after a site change.

## All 13 from the user's list, opened and checked 24 December 2026

| Tool | Good for | What free really gives |
|---|---|---|
| designminis.com/loopshots | gallery and carousel loops | everything, no account |
| designminis.com/mockup-studio | 3D device mockups, up to 4K 60 fps | everything, no account |
| animista.net | ready CSS keyframes to copy | the code |
| app.theladybug.app | image, video and 3D effects | editor opens without an account; Pro exists |
| bloop.wtf | motion presets (Russian site) | runs on donations |
| animos.app | about 80 app-promo templates | 720p; commercial rights are only in PRO, so NOT for client work |
| swashmotion.com | text and UI moves with a sound for each | 720p, watermark |
| whoosh.tools | 56 presets for launch clips | 720p, watermark, sign-in |
| butter.video | quick edits | 720p, watermark |
| mckp.live | live device embeds | 3 projects, "Made with" mark |
| ultramock.io | mockups through its own connector | 1 video and 5 pictures a week, 720p, watermark, sign-in |
| doppio.design | designs into motion reels, knobs instead of keyframes | some templates; paid from USD 12 a month, needs sign-in |
| meltkit.com | melting gradient backgrounds | nothing: USD 19 desktop app |

Prices and limits change: open the pricing page again before promising anything. Never sign up, pay or connect an account
without the user's yes. A watermark means it is not for a client film.

Many more in the same directory: https://designminis.com (171 tools, filter by Motion, Effects, 3D, Backgrounds).

## Working habits that make films better

From Boris Cherny's notes on using Claude Code, turned into rules for this repo:

1. Give Claude a way to check its work. For film: stills beside the reference, a scan for odd frames, a flash count.
2. Say what the result must be, not each step. "The logo is forged from light, 6 seconds, ends on the address."
3. Write down taste once. A `DESIGN.md` with the client's colours, fonts, words to avoid and three films they like saves ten rounds.
4. Ask for the harder version first. Cut back after seeing it.

Sources: https://www.instagram.com/p/DhNykcXiKJG/ (tools), https://www.instagram.com/p/DhUOJr-kVE5/ (habits)
