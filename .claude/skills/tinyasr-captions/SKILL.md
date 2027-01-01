---
name: tinyasr-captions
description: Turn speech in a video or voiceover into captions with the exact time of every word, free and offline, using TinyASR (75 languages). Use when the user wants captions, subtitles, an SRT file, word-by-word pop-up text synced to a voice, a transcript with timings, or asks for TinyASR.
license: Apache-2.0 (TinyASR itself, downloaded by the script, not included here)
---

# Captions with TinyASR

Source: dkaraush/tinyasr. Nothing leaves the computer after the download.

## Set up once

```bash
bash .claude/skills/tinyasr-captions/scripts/setup.sh en /path/outside/the/repo/tinyasr
```

It needs git, Python 3, Rust 1.85 or newer (`cargo`), a C compiler and ffmpeg, and takes about a minute. Use a new, empty folder.
For another language, run it again with that code, such as `hi` or `te`. A few languages need the exact variant both here
and in `--lang`: `uz-Latn` or `uz-Cyrl`, `ku-Kurmanji` or `ku-Sorani`.

## Make captions

```bash
python3 .claude/skills/tinyasr-captions/scripts/captions.py film.mp4 --out captions \
  --home /path/outside/the/repo/tinyasr --fix "UseDistrib=Use Distribb"
```

- `captions.json`: every word as `{"text", "start", "end"}` in seconds. Use this to animate words.
- `captions.srt`: short lines for a video player or editor. `--max-words` sets their length.

## Always read the words before using them

In our trial on 89 seconds of English it took 2.6 seconds, but it misheard some words: "Italyx" for italics,
"seraphont" for serif font, "Men used to" for Menus too. Check brand names first, and correct them with `--fix`, which works
on one word at a time. For a fault across several words, edit `captions.json` by hand and keep the times.

It expects one language per file. By its makers' own tests, about 8 in 100 words are wrong in English and 21 in 100
in Telugu, so other languages need a closer read. Music under the voice can also cause mistakes.

## Show them on screen

Show a word from its `start` until the next word's `start`, so the text never blinks in short gaps. Then check three
points of the film, early, middle and late, against the voice.
