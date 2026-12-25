---
name: moodboard
description: Choose the look of a brand, promo film, website or campaign BEFORE designing anything - turn the strategy into three clearly different moodboards (3x3 picture grids with a one-line feeling and the colours taken from the pictures), let the client pick one, then hold every later choice against it. Use when someone says "moodboard", "look and feel", "what should it look like", "make it premium / fun / clean", "give me directions", at the start of any client film or brand job, or when people disagree about style.
---

# Moodboard

"Premium" means racing red and carbon to one person and quiet earth tones to another. A moodboard ends that argument before
work starts: a feeling becomes pictures everyone can point at.

## Steps

1. **Strategy first, five short answers.** Audience, position (why them and not the rest), story, product, personality.
   Missing answers: ask the client. A board made without them is decoration.
2. **One sentence of feeling.** The mission in everyday words, such as "every painful day should feel like a Sunday". Then ask
   the useful question: *what does that actually feel like?*
3. **Three boards that disagree.** Three honest answers to that question, not three shades of one. Change the time of day,
   the energy, the material and the temperature. The reel's example, all "Sunday":

   | Board | Feeling | Colour | Material and type |
   |---|---|---|---|
   | lazy Sunday | playful | bright yellows | bold type |
   | slow Sunday morning | calm, nowhere to be | soft blues | crumpled sheets, light type |
   | cosy Sunday night | a little indulgence | deep burgundy | warm textures |

4. **Nine pictures each**, so every board covers: a place, a person or gesture, a material close-up, an object, light, a
   colour field, type, a detail, and one surprise. No picture may fit on two boards.
5. **Build the sheet** (Python with Pillow):

   ```bash
   python3 scripts/board.py boards.json boards.png
   ```

   It crops to the grid, adds the name and line, and prints the main colours of each board as hex codes.
6. **The client picks one.** Ask "which one is the brand on a normal day?", not "which do you like?". A mix of two is allowed
   only as "this board, with that one thing from the other". Write down the reason in the client's words.
7. **Use it as a judge.** Three logo or style-frame concepts come from the chosen board only. Later, put every frame next to
   it: if it would not belong on the board, change the frame.

## For a promo film

Do this between the brief and the storyboard (`promo-film-playbook`, steps 1 and 2). Each board should also name a film world
from the playbook and one second of motion, because films are chosen by movement as much as by colour: "blue light, slow
glass" is a different film from "ink, impact frames". Stills from the films in this repo work well as pictures.

## Pictures

- Best: the client's own photos, our own renders, pictures with a free licence.
- Pictures from the web are for a private talk with the client only. Never put them in the finished work or publish the
  board with them, and never copy another brand's design: take the light, the material, the mood.
- `examples/boards.json` with `examples/boards.png` shows the format, made from stills of films in this repo.

Source of the method: a reel by an agency about brand moodboards, https://www.instagram.com/reel/DhVVJ1Txw3q/
