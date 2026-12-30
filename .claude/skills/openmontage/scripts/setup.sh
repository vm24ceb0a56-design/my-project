#!/usr/bin/env bash
# Download and install OpenMontage at the version tried for this repo.
# Usage: bash setup.sh [target-folder]   (default: ~/tools/OpenMontage)
set -euo pipefail
COMMIT=cdf36a075870201b164c1d865c00dbf7243c9ac0
DIR="${1:-$HOME/tools/OpenMontage}"

for tool in git node npm uv ffmpeg; do
  command -v "$tool" >/dev/null || { echo "Missing: $tool" >&2; exit 1; }
done

if [ ! -d "$DIR/.git" ]; then
  mkdir -p "$DIR"
  git -C "$DIR" init -q
  git -C "$DIR" remote add origin https://github.com/OpenMontageInc/OpenMontage
fi
git -C "$DIR" fetch -q --depth 1 origin "$COMMIT"
git -C "$DIR" checkout -q "$COMMIT"

cd "$DIR"
[ -d .venv ] || uv venv -q .venv
uv pip install -q --python .venv/bin/python -r requirements.txt
(cd remotion-composer && npm install --no-audit --no-fund --silent)
echo "Ready: $DIR (about 900 MB)"
