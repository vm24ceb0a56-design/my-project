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

`src/App.tsx` is Lantern Line, a fictional night train from Amsterdam to Vienna, built from five of these libraries:

- Aceternity UI `text-flipping-board`: the departures board in the hero
- Spell UI `light-rays`: the platform-lamp glow, loaded lazily because it uses three.js
- Magic UI `marquee`: the scrolling list of stops
- Smooth UI `number-flow`: the travellers stepper
- Cult UI `texture-button`: the booking button

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

Local fixes to library code:
- `smoothui/number-flow`: the digits used `text-foreground` on `bg-primary`, which made them
  invisible. They now use `text-primary-foreground`.
