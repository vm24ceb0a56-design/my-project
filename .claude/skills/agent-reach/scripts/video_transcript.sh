#!/usr/bin/env bash
# Download a public video post (Instagram reel, TikTok, X, YouTube...) and print a timestamped transcript.
# Usage: video_transcript.sh <url> [out_dir] [whisper_model]
# Needs: uv, ffmpeg. Installs yt-dlp via `uv tool` on first use; faster-whisper runs in a throwaway uv env.
set -euo pipefail

url="${1:?usage: video_transcript.sh <url> [out_dir] [whisper_model]}"
out="${2:-$(mktemp -d)}"
model="${3:-small}"
mkdir -p "$out"

command -v yt-dlp >/dev/null || [ -x "$HOME/.local/bin/yt-dlp" ] || uv tool install yt-dlp >/dev/null
ytdlp="$(command -v yt-dlp || echo "$HOME/.local/bin/yt-dlp")"

"$ytdlp" --quiet --no-warnings --no-playlist -o "$out/video.%(ext)s" "$url"
video="$(ls "$out"/video.* | head -1)"
ffmpeg -loglevel error -y -i "$video" -ar 16000 -ac 1 "$out/audio.wav"
echo "video: $video" >&2

# Audio is passed as a numpy array: faster-whisper's own decoder breaks with newer PyAV releases.
uv run --quiet --with faster-whisper --with numpy python -I - "$out/audio.wav" "$model" <<'PY' | tee "$out/transcript.txt"
import sys, wave, numpy as np
from faster_whisper import WhisperModel
path, model = sys.argv[1], sys.argv[2]
w = wave.open(path)
audio = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
segments, info = WhisperModel(model, compute_type="int8").transcribe(audio)
print(f"# language: {info.language}")
for s in segments:
    print(f"[{s.start:6.1f}] {s.text.strip()}")
PY
