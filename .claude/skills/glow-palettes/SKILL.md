---
name: glow-palettes
description: "The user's house colour system: ten six-shade palettes (Midnight Emerald, Sunset Coral, Arctic Ice, Royal Sapphire, Champagne Gold, Dusty Rose, Cyber Lime, Teal Ocean, Amethyst, Burnt Copper) with exact hex codes, contrast-checked role mapping for dark and light UIs, ready CSS tokens, and the glowing pill look they come from. Use by default whenever choosing colours for anything visual you build here: a web page, app screen, dashboard, chart, slide, poster, thumbnail, motion ad or video, unless the user or the project's own brand names other colours. Triggers on: colour palette, color scheme, pick colors, theme, dark mode, brand colors, accent color, gradient, glow, make it look premium, which colours, Midnight Emerald, Sunset Coral, Arctic Ice, Royal Sapphire, Champagne Gold, Dusty Rose, Cyber Lime, Teal Ocean, Amethyst, Burnt Copper."
---

# Glow palettes

Ten palettes the user saved to design with (from the "10 Color Palettes That Will Level Up Your Designs" carousel by @uiuxaadi). Each is one hue in six steps, shade 1 darkest to shade 6 lightest. Use them, not ad-hoc colours, for anything visual built in this repo. When the project or the user names its own brand colours, those win.

The machine-readable copy is `palettes.json`; drop-in CSS tokens are in `palette.css`. `preview.html` shows all ten in use.

## The palettes

| # | Palette | Mood | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|---|
| 01 | Midnight Emerald | rich, modern green | `#071D16` | `#0E3B2E` | `#174D38` | `#2E7D5B` | `#5EBE97` | `#D6F7E8` |
| 02 | Sunset Coral | warm, modern coral | `#351016` | `#A52E36` | `#E25454` | `#FF806A` | `#FFB29D` | `#FFE5DE` |
| 03 | Arctic Ice | cool, modern blue | `#0B2A3D` | `#104E6F` | `#1E7EA0` | `#4DB6D6` | `#A9E4F7` | `#E6F8FF` |
| 04 | Royal Sapphire | rich, premium blue | `#091747` | `#0D2C8E` | `#1746A2` | `#3B82F6` | `#7DB2FF` | `#E6F0FF` |
| 05 | Champagne Gold | warm, premium neutral | `#2E1A05` | `#5C3311` | `#A66B2E` | `#D1A450` | `#F2D7A4` | `#FFF5E1` |
| 06 | Dusty Rose | soft, modern pink | `#381A27` | `#6E2D40` | `#98546D` | `#C27C92` | `#E7A9BA` | `#F7E4E9` |
| 07 | Cyber Lime | bold, modern neon | `#0B1405` | `#1F3D0D` | `#4A7C0E` | `#8FD728` | `#C7F45B` | `#EAFED6` |
| 08 | Teal Ocean | deep, modern ocean | `#062C30` | `#0B6B6E` | `#0FA3A8` | `#2ED4C7` | `#82ECE4` | `#D9FAF6` |
| 09 | Amethyst | rich, modern purple | `#24103D` | `#4B1E7A` | `#7038A5` | `#A56DE2` | `#D6B6F5` | `#F3E8FF` |
| 10 | Burnt Copper | rich, modern earthy | `#3B1F0E` | `#6A2E14` | `#A14E22` | `#D2693C` | `#E8A067` | `#FCE9D8` |

## Pick one

Pick **one** palette per piece and let it carry everything; mixing two reads as two brands. Choose by mood:

- Finance, SaaS, trust, tech: Royal Sapphire, Arctic Ice, Teal Ocean
- Growth, health, sustainability, "go": Midnight Emerald
- Luxury, premium, hospitality: Champagne Gold, Amethyst
- Food, energy, launches, urgency: Sunset Coral, Burnt Copper
- Beauty, wellness, lifestyle: Dusty Rose
- Gaming, dev tools, crypto, loud: Cyber Lime

If nothing points either way, say which one you picked and why in one line. For a second accent (status colours, a chart's second series), borrow shade 4 of one other palette, never a whole second scale.

## Roles

Dark is the palettes' native look. Ratios below are WCAG contrast, measured for all ten.

**Dark UI**

| Role | Shade | Why |
|---|---|---|
| Page background | 1 | |
| Cards, panels, inputs | 2 | |
| Borders, dividers, chart gridlines | 3 | |
| Body text | 6 | 12.8:1 or more on shade 1 |
| Secondary text, links | 5 | 7.0:1 or more on shade 1 |
| Accent: icons, large headings, chart main series, glow | 4 | |
| Primary button | fill 4, text **shade 1** | white on shade 4 fails in 9 of 10 (as low as 1.8:1) |

Exception: in **Midnight Emerald** and **Burnt Copper** shade 4 is too dark for shade-1 text (3.5:1, 4.2:1), so their buttons fill with shade 5. For the same reason, small text in those two palettes uses shade 5, not shade 4; shade 4 is fine for text at 24px+ (or 18.66px+ bold).

**Light UI**

| Role | Shade |
|---|---|
| Page background | 6 |
| Cards | white |
| Body text | 1 |
| Secondary text | 2 (5.7:1 or more on shade 6) |
| Primary button | fill 2, text 6 |
| Tints, borders | 5 |

Never put body text in shade 3 on shade 6: it fails in Sunset Coral (3.1:1) and Teal Ocean (2.8:1).

## The look

The palettes come from one visual style; reach for it on hero sections, posters, thumbnails and motion pieces:

- **Near-black ground** in shade 1, with **soft radial glows** of shade 4 bleeding in from the edges (`radial-gradient(circle at 0 30%, color-mix(in srgb, var(--p-4) 45%, transparent), transparent 40%)`).
- **Stacked pill shapes** (`border-radius: 999px`) running dark to light, each with a soft top highlight (`inset 0 1px 0 rgb(255 255 255 / .25)`) and a drop shadow below.
- **Typography:** bold italic display title with the number or key word in shade 4-5; tiny letter-spaced caps (`letter-spacing: .35em`) for eyebrows and subtitles; a short glowing underline in shade 4 as an ornament.
- Gradients run **within** one palette (shade 2 to 4, or 4 to 6), never across palettes.

## Use it

**CSS:** copy `palette.css` in and set two attributes. Everything reads the role variables, so switching palette or mode is one attribute.

```html
<link rel="stylesheet" href="palette.css">
<html data-palette="royal-sapphire" data-mode="dark">
```

```css
body   { background: var(--bg); color: var(--text); }
.card  { background: var(--surface); border: 1px solid var(--border); }
.muted { color: var(--text-muted); }
.btn   { background: var(--accent); color: var(--on-accent); border-radius: 999px; }
```

Palette ids: `midnight-emerald`, `sunset-coral`, `arctic-ice`, `royal-sapphire`, `champagne-gold`, `dusty-rose`, `cyber-lime`, `teal-ocean`, `amethyst`, `burnt-copper`. Raw shades are `--p-1` to `--p-6`.

**Tailwind:** map the six shades to a colour name (`brand: { 1: '#091747', ... 6: '#E6F0FF' }`) in the theme or `@theme` block, and use `bg-brand-1 text-brand-6`.

**Charts:** sequential data uses shades 2 to 6 of one palette in order; categorical data uses shade 4 of up to five different palettes (Sapphire, Coral, Emerald, Gold, Amethyst read as distinct). Gridlines shade 3 on dark, shade 5 on light.

**Video, motion, images, slides:** take the hex codes straight from the table; backgrounds shade 1 with the glow, type shade 6, highlights shade 4-5.

## Check before you finish

1. One palette, named, used for every colour except a deliberate second accent.
2. No text pairing from outside the role tables; if you invent one, measure it at 4.5:1 (3:1 for 24px+).
3. Buttons: shade-1 text on fill 4 in dark mode (fill 5 for Emerald and Copper), shade-6 text on fill 2 in light mode.
4. No hex value in the work that isn't in the table above, apart from white, black and transparency.
