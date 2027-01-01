"""Turn the speech in a video or audio file into timed captions.

Usage: python3 captions.py talk.mp4 [--lang en] [--out captions] [--fix "wrong=right"] [--max-words 4]
Writes <out>.json (every word with start and end in seconds) and <out>.srt (short caption lines).
"""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

SAMPLE_RATE = "16000"
MAX_GAP_SECONDS = 0.6
DEFAULT_HOME = Path.home() / "tools" / "tinyasr"


def find_model(home: Path, lang: str) -> Path:
    """Model files are named by plain languages; a code such as uz-Cyrl lives in the "uz" file."""
    base = lang.split("-")[0]
    for model in sorted((home / "data").glob("*.tzf")):
        if base in model.stem.split("-"):
            return model
    sys.exit(f"No model for '{lang}' in {home}. Run: bash setup.sh {lang} {home}")


def transcribe(media: Path, home: Path, lang: str) -> list[dict]:
    model = find_model(home, lang)
    with tempfile.TemporaryDirectory() as folder:
        audio = Path(folder) / "audio.f32"
        subprocess.run(
            ["ffmpeg", "-v", "error", "-i", str(media), "-vn", "-ac", "1", "-ar", SAMPLE_RATE, "-f", "f32le", str(audio)],
            check=True,
        )
        threads = str(min(4, os.cpu_count() or 1))
        result = subprocess.run(
            [str(home / "words"), str(model), str(home / "data" / "silero_vad.onnx"), lang, threads, str(audio)],
            check=True, capture_output=True, text=True,
        )
    return [word for line in result.stdout.splitlines() for word in json.loads(line) if word["text"].strip()]


def apply_fixes(words: list[dict], fixes: list[str]) -> list[dict]:
    """Replace misheard words, keeping the punctuation around them and their times."""
    pairs = []
    for fix in fixes:
        wrong, separator, right = fix.partition("=")
        if not separator or not wrong.strip():
            sys.exit(f"Write fixes as wrong=right, not: {fix}")
        pairs.append((re.compile(rf"(?<!\w){re.escape(wrong.strip())}(?!\w)", re.IGNORECASE), right.strip()))
    fixed = []
    for word in words:
        text = word["text"]
        for pattern, right in pairs:
            text = pattern.sub(lambda _match, right=right: right, text)
        fixed.append({**word, "text": text})
    return fixed


def ends_sentence(word: dict) -> bool:
    return word["text"].rstrip("»\"'”").endswith((".", "!", "?", "।", "。"))


def group_lines(words: list[dict], max_words: int) -> list[list[dict]]:
    """Split into short lines. A line may run one word over so a sentence never leaves a single word behind."""
    lines: list[list[dict]] = []
    for word in words:
        previous = lines[-1] if lines else None
        starts_new = (
            previous is None
            or len(previous) >= max_words + ends_sentence(word)
            or word["start"] - previous[-1]["end"] > MAX_GAP_SECONDS
            or ends_sentence(previous[-1])
        )
        if starts_new:
            lines.append([word])
        else:
            previous.append(word)
    return lines


def srt_time(seconds: float) -> str:
    total = round(seconds * 1000)
    return f"{total // 3600000:02}:{total // 60000 % 60:02}:{total // 1000 % 60:02},{total % 1000:03}"


def to_srt(lines: list[list[dict]]) -> str:
    blocks = [
        f"{number}\n{srt_time(line[0]['start'])} --> {srt_time(line[-1]['end'])}\n{' '.join(w['text'] for w in line)}\n"
        for number, line in enumerate(lines, 1)
    ]
    return "\n".join(blocks)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("media", type=Path)
    parser.add_argument("--lang", default="en")
    parser.add_argument("--out", type=Path, default=Path("captions"))
    parser.add_argument("--fix", action="append", default=[], metavar="WRONG=RIGHT")
    parser.add_argument("--max-words", type=int, default=4)
    parser.add_argument("--home", type=Path, default=DEFAULT_HOME, help="folder made by setup.sh")
    args = parser.parse_args()
    if not args.media.is_file():
        sys.exit(f"File not found: {args.media}")
    if args.max_words < 1:
        sys.exit("--max-words must be 1 or more")
    try:
        words = transcribe(args.media, args.home, args.lang)
    except subprocess.CalledProcessError as error:
        sys.exit(f"{Path(error.cmd[0]).name} failed: {error.stderr or 'see the message above'}")
    except FileNotFoundError as error:
        sys.exit(f"Missing program: {error.filename}. Run setup.sh first.")
    if not words:
        sys.exit("No speech found.")
    words = apply_fixes(words, args.fix)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    Path(f"{args.out}.json").write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
    Path(f"{args.out}.srt").write_text(to_srt(group_lines(words, args.max_words)), encoding="utf-8")
    print(" ".join(word["text"] for word in words))


if __name__ == "__main__":
    main()
