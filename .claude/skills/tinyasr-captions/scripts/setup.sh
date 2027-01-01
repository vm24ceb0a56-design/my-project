#!/usr/bin/env bash
# Download and build TinyASR with the speech model for one language.
# Usage: bash setup.sh [language-code] [target-folder]   (defaults: en, ~/tools/tinyasr)
# Run again with another code to add that language.
set -euo pipefail
COMMIT=388ffb2eb7d3ba39d9c6b39272f2d6a47b1dc454
LANG_CODE="${1:-en}"
DIR="${2:-$HOME/tools/tinyasr}"
HERE="$(cd "$(dirname "$0")" && pwd)"

for tool in git cargo cc gunzip ffmpeg python3; do
  command -v "$tool" >/dev/null || { echo "Missing: $tool" >&2; exit 1; }
done

if [ -e "$DIR" ] && [ ! -f "$DIR/.tinyasr-setup" ] && [ -n "$(ls -A "$DIR")" ]; then
  echo "Folder is not empty and was not made by this script: $DIR" >&2
  exit 1
fi
mkdir -p "$DIR"
DIR="$(cd "$DIR" && pwd)"
# A new version of TinyASR or of words.c needs a new build and fresh models.
STAMP="$COMMIT $(cksum < "$HERE/words.c")"
if [ "$(cat "$DIR/.tinyasr-setup" 2>/dev/null)" != "$STAMP" ]; then
  rm -rf "$DIR/words" "$DIR/data"
  echo "$STAMP" > "$DIR/.tinyasr-setup"
fi

cd "$DIR"
if [ ! -d repo/.git ]; then
  git clone -q --depth 1 --filter=blob:none --no-checkout https://github.com/dkaraush/tinyasr repo
  git -C repo sparse-checkout set --cone src include
fi
git -C repo fetch -q --depth 1 --filter=blob:none origin "$COMMIT"
git -C repo checkout -q "$COMMIT"

# The English model that is also good at Spanish, Italian and Portuguese is the default for "en".
if [ "$LANG_CODE" = en ]; then
  MODEL=en-es-it-pt
else
  MODEL="$(git -C repo ls-tree --name-only "$COMMIT" models/ | sed -n 's#^models/\(.*\)\.tzf\.gz$#\1#p' \
    | awk -v want="${LANG_CODE%%-*}" '{ n = split($0, code, "-"); for (i = 1; i <= n; i++) if (code[i] == want) { print; exit } }')"
fi
[ -n "$MODEL" ] || { echo "No TinyASR model for language: $LANG_CODE" >&2; exit 1; }

mkdir -p data
for file in "$MODEL.tzf" silero_vad.onnx; do
  [ -f "data/$file" ] && continue
  git -C repo show "$COMMIT:models/$file.gz" | gunzip > "data/$file.part"
  mv "data/$file.part" "data/$file"
done

if [ ! -x words ]; then
  (cd repo && cargo build --release --features c-api)
  cc -O2 -Irepo/include "$HERE/words.c" repo/target/release/libtinyasr.a -lpthread -ldl -lm -o words
fi
echo "Ready: $DIR (language $LANG_CODE, model $MODEL)"
