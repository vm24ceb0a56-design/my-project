# 20 graphic design styles: field guide

From a "graphic design styles" reel: one poster per style, read at 1 fps across all 27 s.
Use it to **name a direction** before designing ("make it Swiss", "make it Y2K"). Then apply the recipe and don't mix more than two.

| # | Style | Look in the sample | Palette | Type | Web recipe | Good for |
|---|---|---|---|---|---|---|
| 1 | **Minimalism** | One cut-out figure on a red chair, cream paper, tiny caption, one red dot | cream `#efe9df`, black, one accent | small grotesk, lots of air | 70 % empty space; one image; a single accent; 12–14px body, generous line-height | premium products, portfolios |
| 2 | **Maximalism** | "MAXI / MA / LISM" stacked, stickers, patterns, badges everywhere | clashing saturated brights | huge condensed caps, many fonts | layered `position:absolute` stickers, rotated badges, patterned backgrounds, `mix-blend-mode` | festivals, fashion drops, Gen-Z brands |
| 3 | **Futuristic** | Chrome-visor portrait on red/black, "FUTURE VISION" | black, signal red, chrome | wide/techno sans, tracked caps | dark ground, metallic gradients, thin HUD lines, glow | tech launches, events |
| 4 | **Vector art** | Flat-shaded woman with round glasses | 4–5 flat tones (mauve, navy, skin) | simple sans | SVG illustration, no gradients or few, hard shadows as shapes | explainers, editorial illustration |
| 5 | **Collage art** | Torn paper, halftone photo fragments, mismatched faces | muted paper + one bright | cut-out letters | `clip-path` polygons for torn edges, paper texture, halftone (`radial-gradient` dot pattern) | culture, music, zines |
| 6 | **Retro** | "BE KIND / REMEMBER TO REWIND", VHS cassette | black, orange, cream | heavy condensed display, outlined | warm grain, scanlines, rounded 70s/80s type, drop shadows offset as solid colour | nostalgia, food, merch |
| 7 | **Cyberpunk** | Acid-yellow page, "BRAIN MASTER" techno lettering, thin line art, crop marks | acid yellow `#e8f02a`, black | custom techno/glitch display | neon or acid ground, mono micro-labels, crop/registration marks, glitch offsets | gaming, music, dev tools |
| 8 | **Pop art** | Comic burst "POP!", sunburst rays, halftone | primary red/yellow/blue + black outlines | comic display, outlined | `repeating-conic-gradient` rays, dot halftone, thick black strokes | promos, kids, playful brands |
| 9 | **Glassmorphism** | Dark navy, glowing orb, frosted panel "Elevate Your Brand Modernity" | navy, blue-violet glow, white | clean grotesk | `backdrop-filter: blur()`, lit top edge, glow blobs (see `glassy-ui`) | SaaS, fintech, AI |
| 10 | **Clay style** | Soft 3D clay character and blobs on mint, "Be Bold" | pastel mint, coral, cream | rounded bold sans | soft 3D renders or layered `box-shadow` (inset light + outer soft) "claymorphism" | onboarding, kids, friendly apps |
| 11 | **Pixel art** | Desert sunset cowboy in low-res pixels | limited 8–16 colour palette | pixel font | `image-rendering: pixelated`, upscaled sprites, stepped animation `steps()` | games, indie products |
| 12 | **Editorial** | Magazine cover "BROKEN / HOLLOW PRAYER", B&W photo, serif masthead | B&W + one red | high-contrast serif display + small grotesk | big serif headlines, columns, captions, rules, issue numbers | publications, luxury, essays |
| 13 | **Y2K** | Chrome bubble lettering "EMPOWER", sky blue, baggy fit, sticker graphics | baby blue, chrome, silver | bubbly chrome / blobby display | iridescent gradients, star/sparkle stickers, glossy pills | fashion, beauty, music |
| 14 | **Swiss design** | Red field, strict grid, B&W photo, flush-left Helvetica quote | red, black, white | Helvetica/Neue Haas, flush-left, ragged right | 12-col grid, asymmetric blocks, big type vs small, no ornament | corporate, architecture, design studios |
| 15 | **Surreal design** | Girl on a floating island, UFOs in a pale sky | soft natural + dreamy sky | minimal | impossible scale/physics, photo composites, floating objects, soft shadows | campaigns, storytelling |
| 16 | **Bohemian** | Terracotta desert, sun, cacti, arches, textured illustration | terracotta, sand, sage, ochre | soft serif or hand-drawn | warm grain, arches/suns as shapes, earthy palette | wellness, travel, crafts |
| 17 | **Victorian style** | Gothic castle in an ornate botanical frame | deep greens, oxblood, antique gold | blackletter / ornate serif | ornamental borders (SVG), engraved textures, symmetry | heritage, spirits, fantasy |
| 18 | **Graffiti** | Wildstyle spray tag over an urban photo | spray brights on concrete | wildstyle / tag lettering | spray texture, drips, outlined 3D letters, sticker-bomb | streetwear, events |
| 19 | **Aurora** | Black ground, soft pink/orange/violet aurora glow, "AURŌRAE" | black + aurora gradient | thin wide sans | large blurred `radial-gradient` blobs, slow hue drift, grain | AI, music, night brands |
| 20 | **Handwritten** | Red ground, hand-lettered "Prickly pear / a delightfully offbeat handwriting font" | one bold colour + cream | handwriting / marker script | real hand-lettered SVG or a handwriting font; keep body in a clean sans | food, personal brands, packaging |

Rules of use:
- Pick **one primary style** and at most one accent style (e.g. Swiss + Aurora). Write it in the plan before coding.
- Each style has a **type signature**; changing the font alone moves a design 50 % of the way there.
- Combine with `taste`/60-30-10 for colour discipline, `shadows.md` for depth, and `glassy-ui` when the style is Glassmorphism.
