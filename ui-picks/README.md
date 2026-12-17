# ui-picks

A Vite + React + Tailwind v4 + shadcn project with six component libraries set up as
shadcn registries. You pick a component by name and the CLI copies its real source
into `src/components`. After that the code is yours to edit.

## Pick a component

```bash
cd ui-picks
npx shadcn@latest add @magicui/marquee
npx shadcn@latest add @aceternity/text-flipping-board
npx shadcn@latest add @cult/texture-button @smoothui/number-flow @spell/light-rays
```

| Namespace     | Library       | Site               |
|---------------|---------------|--------------------|
| `@magicui`    | Magic UI      | magicui.design     |
| `@aceternity` | Aceternity UI | ui.aceternity.com  |
| `@cult`       | Cult UI       | cult-ui.com        |
| `@smoothui`   | Smooth UI     | smoothui.dev       |
| `@spell`      | Spell UI      | spell.sh           |
| `@8bitcn`     | 8bitcn        | 8bitcn.com         |

The registries are set in `components.json`. [CATALOG.md](CATALOG.md) lists every
installable name.

These libraries can't be installed this way:
- Park UI is built on Ark UI and Panda CSS, not shadcn.
- Craftwork and Planes are paid libraries with no public registry.

## The demo site

Lantern Line, a fictional night train from Amsterdam to Vienna. Each section lives in
`src/sections/` and is built around components from these libraries:

| Section | Components | What moves |
|---|---|---|
| Hero | Aceternity `text-flipping-board`, `stars-background`, `shooting-stars`; Magic UI `text-animate`; Spell UI `light-rays` | Board flips into the timetable, headline blurs in word by word, stars twinkle and shoot, nav shrinks to a pill on scroll |
| Route strip | Magic UI `scroll-based-velocity` | Station names drift and speed up with your scroll |
| Journey | Aceternity `timeline`, `stars-background` | Amber line fills as you scroll; the sky turns from dusk to dawn and a sun rises at Vienna |
| Cabins | Aceternity `3d-card`, Smooth UI `number-flow`, Magic UI `number-ticker` | Cards tilt under the finger or cursor with layers at different depths and a moving glare; each has an illustrated cabin interior with passing lights in the window; the chosen card stays lifted; berths light up per traveller; total rolls to the new price |
| Booking | Cult UI `texture-button`, Magic UI `confetti` (canvas-confetti) | Confetti from the button and a ticket printing out of a slot |
| Footer | Aceternity `text-hover-effect` | Outlined LANTERN draws itself in and glows under the cursor or finger |

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

Local changes to library code (it's copied in, so it's ours to fix):
- `smoothui/number-flow`: digits were invisible (`text-foreground` on `bg-primary`).
- `aceternity/timeline`: removed the demo heading text and white background, re-measures on resize, amber colors.
- `aceternity/text-hover-effect`: amber gradient, thicker strokes, touch support.
- `magicui/text-animate`: spaces between words were inline blocks, which indented wrapped lines.
- `aceternity/3d-card`: pointer events so touch tilts it, an `isLifted` prop for the selected card, a `CardGlare` layer, reduced-motion guard.
- Strict TypeScript fixes in `stars-background`, `timeline`, `text-hover-effect`, `3d-card`.
