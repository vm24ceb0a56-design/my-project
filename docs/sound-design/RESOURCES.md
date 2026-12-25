# Open resources for the five sound design books

Meghana listed five copyrighted books as the knowledge base for the showcase clip's sound effects. None of them is copied here. This file lists openly readable or openly licensed material that covers the same ground, with the licence I could confirm for each (read 2026-12-25).

| Book's topic | Open resource | Licence / terms | What it gives us |
|---|---|---|---|
| Farnell, *Designing Sound* (physical models, practicals) | [Designing Sound in SuperCollider](https://en.wikibooks.org/wiki/Designing_Sound_in_SuperCollider) (Wikibooks) | Wikibooks site licence (CC BY-SA); I could not read this book's own footer to confirm the version | Ports of Farnell's practicals as runnable code: bouncing ball (fig 30.2), bubbles (35.5 to 35.9), fire and "woosh" (34.x), telephone bell striker click (29.12), alarms, DTMF, drinks can, wooden door |
| Farnell, *Designing Sound* | [Code examples page](https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/8375/designing_sound.zip/index.html) hosted on MIT Press's content server | No licence stated. Read for reference only; nothing copied or vendored | The book's own Pure Data patches, chapter by chapter. Practical 20 (clocks) shows the tick recipe: high-passed noise into band-passed "metal click" filters, roughly 10 ms exponential decays |
| Roads, *Microsound* (grains, density, fusion) | [Barry Truax, Granular Synthesis](https://www.sfu.ca/~truax/gran.html) (SFU) | Free to read, no licence stated | Grain length under 50 ms, typically 10 to 30 ms; densities from hundreds to thousands per second; steeper grain attacks widen the spectrum; one grain alone is just a click |
| Roads, *Microsound* | Wikipedia, "Granular synthesis" | CC BY-SA | Background and terms |
| Farnell ch. 3 to 5 (modes, resonators) | [Julius O. Smith, Physical Audio Signal Processing](https://ccrma.stanford.edu/~jos/pasp) (CCRMA) | Free to read online; copyright J. O. Smith, no reuse licence | Modal synthesis, resonator banks, struck strings and bars, percussion. Our modal click is a small parallel bank of decaying sines, as described there |
| Somberg, *Game Audio Programming* (procedural impacts) | [Sound Design Toolkit (SDT)](https://github.com/SkAT-VG/SDT) | GPL-3.0 (so we read it, we don't copy code into this repo) | C library plus Pd/Max externals for physically based collision, rubbing, rolling, scraping, dripping, wind, explosions, engines |
| Viers, *Sound Effects Bible* (library of hard effects) | [Kenney UI Audio](https://www.kenney.nl/assets/ui-audio) (50 files) and [Kenney Interface Sounds](https://github.com/Calinou/kenney-interface-sounds) (100 WAVs) | CC0 | Reference clicks, switches and rollovers to compare our synth against, or to drop in directly |
| Viers | [51 UI sound effects](https://opengameart.org/content/51-ui-sound-effects-buttons-switches-and-clicks) (OpenGameArt, by Kenney) | CC0 | 38 switches, 6 rollovers, 5 clicks, 2 mouse clicks, WAV |
| Case and Day, *Designing with Sound* (earcons, fatigue) | [Google Assistant earcon guidelines](https://developers.google.com/assistant/conversation-design/earcons) | CC BY 4.0 (text), Apache 2.0 (code) | Keep earcons brief, use few distinct sounds, one meaning per sound every time, use sparingly, test for misreadings, keep the set on brand |
| Case and Day | [Material Design 2 sound pages](https://m2.material.io/design/sound/applying-sound-to-ui.html) | Google site terms | Hero, decorative and feedback roles for UI sound. The page needs JavaScript, so I could only confirm the roles through a summary article, not the numbers |

## Not vendored

No CC0 samples are copied in. The synth in `audio/sfx/` makes every sound from scratch, and the Kenney packs are easy to download if a recorded click is wanted later.

## Gaps

- Somberg's *Game Audio Programming* has no open code release that I could find, so the "timed ADSR for repeated clicks" and "velocity-driven collision" ideas are written from general practice and marked as starting values.
- The Viers naming taxonomy and 3-layer impact stacking come from Meghana's pasted summary and common post-production practice; I found no open text by Viers to check against.
- Case and Day's interval rules (pitch steps for counters) have no open source I could read; the pitch-step rules in the tables are our own starting values.
