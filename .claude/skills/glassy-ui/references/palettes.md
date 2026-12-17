# 60 / 30 / 10 palettes

From a reel about colour on product design (the same keyboard and product pages shown in three
palettes). 60% main, 30% second, 10% loud. "The 10% is what you remember": with only the 60 and
30 a design looks clean but sleepy; the 10 wakes it up.

| Name | 60% main | 30% second | 10% loud | Mood |
|---|---|---|---|---|
| Oat & forest | Oat Milk `#EEE5D4` | Forest Green `#1D4A35` | Tomato Red `#F2462E` | warm, crafted, calm with a kick |
| Navy & powder | Midnight Navy `#131D38` | Powder Blue `#ADC7E9` | Sunflower Yellow `#FFC20D` | night, technical, awake |
| Blush & ink | Blush Pink `#F3C3C8` | Charcoal Ink `#2A2A2F` | Fresh Mint `#22E3A2` | soft, playful, a whole mood |

### Product-page set (reel DhDF61DIUpt, sampled at 1 fps)

Same rule, built in three beats per page: the 60 swatch alone on an empty card → add the 30 and the page appears fully in 60 + 30 (product in grey/black) → add the 10 and **only the product, one headline word and the button** recolour to it → a close-up payoff shot in the same three colours. The scene ground is a perspective grid floor tinted with the page's 60.

| Page | 60% main | 30% second | 10% loud | 10% lands on |
|---|---|---|---|---|
| Espresso "PRESSURE, PERFECTED." | Deep Teal `#0C262E` | Black `#090909` | Orange `#FE7215` | the machine body, "PERFECTED.", nav button |
| Jacket "VANTA" | Bone `#E9E7E3` | Ink `#141414` | Cobalt `#1D4EFC` | a disc behind the jacket, button |
| Headphones "Hear nothing else." | Butter `#F1DA72` | Black `#101010` | Violet `#6D47FD` | the headphones, the stat panel |

(Under `design-taste-frontend` violet stays banned: swap that 10 for cobalt or rose there.)

How the reel spends each 10%: the word that matters in the headline ("What's **inside**",
"Type **loud**"), a few keys on the product, the gauge needle, the active dot in the pager, the
one chip. Never a whole panel.

**How the keyboard reel presents it (1 fps, 21 frames):** each colour drops in as a frosted swatch card (name, %, CMYK / RGB / HEX) stacked on the previous one, over a satin-fabric 3D ground dyed that colour. The product page under the stack is first blank in the 60, then shows everything in 60 + 30, then the 10 lands on the headline word and a few keys. The caption word for the 10 is set in the 10 colour ("Add **tomato red**"). Finale: three rows, a page thumbnail plus proportion bars sized exactly 60 / 30 / 10, with a "10% loud" tag in a red→green gradient. Copy this structure for any palette or theme explainer.

## In a glassy UI

| Role | 60 | 30 | 10 |
|---|---|---|---|
| Ground + sheet tint | yes | | |
| Chrome, ink, solid pill | | yes | |
| Active pill, chart data, focus ring, one headline word | | | yes |

- Dark 60 (navy): ground navy, sheet a frosted powder blue, yellow for data and the pill.
- Light 60 (oat, blush): ground the 60 with a soft glow of the 30, chrome the 30 at 70% opacity,
  ink the 30, accent the 10.
- Keep text contrast 4.5:1 against the lightest spot behind it; a loud 10 (yellow, mint) is for
  fills and marks, rarely for text on light grounds.

## In video and motion work

The same split works for a frame: 60% the backdrop and surface, 30% the type and product, 10% the
one thing the eye should land on. Bring the 10 in last (a beat after the cut) so it lands as the
payoff, the way the reel adds the loud colour after "nice but sleepy".

## Luxury palettes (four-tone)

From a reel, "Colour palettes that scream luxury" (brand boards, Dec 2026). The pattern behind all
five: **two deep tones of one hue family, a near-black, and a warm off-white.** No saturated
accent; luxury comes from depth, restraint and a lot of off-white space. Hard cuts between boards,
no motion: the stillness is part of it.

| Brand | Deep 1 | Deep 2 | Dark | Light | Feel |
|---|---|---|---|---|---|
| Sprezza | `#0C2B22` | `#3C554E` | `#000000` | `#F9F7F2` | bottle green, tailoring, quiet money |
| Ontology | `#643100` | `#974900` | `#CA6302` | `#EFE8D6` | amber, perfume, warm skin |
| Fathum | `#162323` | `#376769` | `#E0EAE9` (pale) | `#FFFFFF` | deep teal, calm, clinical-premium |
| Hallway | `#0F0F0F` | `#6D6D6D` | `#FCFCF5` | `#F2F2F2` | monochrome, architecture, editorial |
| Endosia | `#FF5024` | `#CC7240` | `#262422` | `#F4F3EF` | burnt orange on charcoal, bold-luxe |

As a glassy theme: the off-white is the ground and card (the `mono` theme's structure), the darkest
deep tone is chrome, ink and the solid pill, the second deep tone is the data colour. Fathum maps
straight onto `ocean`'s structure in a quieter key. For the 60/30/10 split, use off-white 60, deep 1
30, and the brightest of the set (Ontology's `#CA6302`, Endosia's `#FF5024`) as the 10.
