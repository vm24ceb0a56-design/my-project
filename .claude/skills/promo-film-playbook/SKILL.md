---
name: promo-film-playbook
description: The plan for making a company's promo, brand, launch or product film with the effects already built in this repo - brief, storyboard, which effect to use for which moment, build, checks, versions and delivery. Use at the START of any promo video, brand film, client film, launch film, ad or logo reveal, when choosing effects or transitions, and before sending a film to a client.
---

# Promo film playbook

One idea, one look, one peak, one ending. The effects below are strong enough that the danger is using too many.

## 1. Brief first (half an hour that saves days)

Copy `templates/BRIEF.md` to the project and fill it with the client's own words. Do not start on effects until these are known:
who watches, the one thing they remember, what they do next, and what may be claimed. Ask for the logo as SVG.

## 2. Choose one world

Not sure, or people disagree? Make three boards with `moodboard` and let the client pick before anything is designed.

Pick ONE row as the film's world. Take at most two guests from other rows, for the peak and the ending.

| The brand is | World | Made with |
|---|---|---|
| premium, engineered, dark | light forging metal, one gold or cold rim | `metal-light-trace`, `red-brand-film/` |
| software, calm, clever | living interface: parts spring, stretch and link | `living-ui-film/`, `interface-lyric-film/`, `lit-buttons` |
| AI, night, deep glow | glass, blue light, waves, velvet | `signal-film/`, `song-finder-film/`, `glow-and-gloss` |
| loud, young, street | colour panels, tiles, huge type | `ninja-card-film/`, `lime-brand-film/`, `popup-collage-fx` |
| made by hand, warm | paper, thread, stamps, light table | `handmade-brand-film/`, `first-hoodie-film/`, `engraved-lines` |
| product you can hold | parts float apart, x-ray, type behind the object | `maker-film/`, `mockup.cjs` in `motion-tools` |
| energy, sport, games | fire, slash, smoke, impact frames | `fire-hurricane/`, `wall-punch-film/`, `smoke-and-slash-fx`, `keyhole-intro/` |
| place, travel, story | day and night windows, drawn lines, characters | `window-cuts`, `engraved-lines`, `ascii-scenes` |
| fashion | 14 cuts and treatments for real footage | `fashion-edit-fx` |

## 3. Pick the moments

| Moment | Strong choices |
|---|---|
| First 2 seconds | a word that builds itself (`song-finder-film` letters), extreme close-up that pulls back (`ascii-scenes`), an object lit from black (`metal-light-trace`) |
| Shot to shot | the shape stays and becomes the next thing: `brand-reel-transitions` has them measured |
| Explaining | link lines and floating parts (`maker-film`), a real screen on a device (`motion-tools`) |
| Any named effect | 20 ready calls with measured timing (pop in, count up, flip, stamp, liquid wipe): `twenty-motion-effects` |
| Using the product | a pointer that leads the eye: `cursor-effects` |
| The peak | burst with matching glare (`song-finder-film`), slash and smoke (`smoke-and-slash-fx`), dive through the logo (`lime-brand-film`) |
| Sound | five layers per hit, silence before the biggest one: `layered-sound` |
| Rest | one held picture with a slow push; the peak needs quiet before it |
| Logo | outline traced by light, then filled (`metal-light-trace`), streaks that draw it (`brand-reveal-film`) |
| Last 2 seconds | logo, one line, one action; hold long enough to read twice |

Colour, placement and type: `design-psychology`. Free device mockups and loops: `motion-tools`.

## 4. Build

1. Storyboard as stills made with the real logo and colours. Show it. Nothing is animated until the client says yes.
2. One page per film: `render(t)` draws any moment from the time alone, so any frame can be checked and nothing drifts.
   Method and renderer: `reel-replicate`.
3. One maker per scene or film, one checker who did not make it (`reel-builder`, `match-checker`).
4. Curves stay smooth: position, speed AND bend continue across every join. A sudden change of slope reads as cheap.
5. Never stop dead: after its main move every thing keeps a small drift.
6. Look at stills at the start, middle and end of every transition before any full render.

## 5. Check

```bash
python3 scripts/check_film.py film.mp4
```

It finds single wrong frames, black gaps, freezes, unsafe flashing, wrong colour tags and missing sound. Then by eye:

- [ ] Muted, on a phone, at arm's length: is it clear what this is within 3 seconds?
- [ ] Every word spelled right, every number provable, every link and handle opened
- [ ] Logo exactly as the client sent it: shape, colour, space
- [ ] Key frames scored with `frame-check`; anything below 4 is fixed
- [ ] No real person, brand, song or footage without written permission
- [ ] Our own reference reels are inspiration only: no shot, slogan or character of theirs is left in a client film

## 6. Deliver

| Version | For | Note |
|---|---|---|
| 1920x1080 or 3840x2160, 60 fps, H.264, crf 16 | website, stage, sales | the master; keep the project folder |
| 1080x1920 | Reels, Shorts, TikTok | lay out again, do not crop; keep text off the top 14% and bottom 20% |
| 1080x1350 | feed | often the most seen |
| 6 second cut | ads | peak and logo only |
| Poster frame | thumbnail, email | pick the peak, not frame 1 |

- Bake no captions into the master; deliver a version with them. Export sound at about -14 LUFS, peaks under -1 dB.
- Send the client one link, one question ("Is this the feeling?") and the date you need the answer.
- Two rounds of changes are included; write that down before starting.
