#!/usr/bin/env bash
# Start only Claude-Mem's memory store, cut off from your Claude chats and logins, analytics off.
# Usage: bash trial.sh <folder>     Stop with Ctrl+C. Delete <folder> to remove everything.
set -euo pipefail
COMMIT=49cca10182ae44e64a6064c76c9c81d0634b055c
DIR="${1:?Give a folder outside the repo}"
PORT="${PORT:-37955}"
command -v bun >/dev/null || { echo "Missing: bun" >&2; exit 1; }

mkdir -p "$DIR/home"
DIR="$(cd "$DIR" && pwd)"
if [ ! -d "$DIR/src/.git" ]; then
  git init -q "$DIR/src"
  git -C "$DIR/src" remote add origin https://github.com/thedotmack/claude-mem
fi
git -C "$DIR/src" fetch -q --depth 1 origin "$COMMIT"
git -C "$DIR/src" checkout -q "$COMMIT"

echo "Memory store on http://localhost:$PORT"
exec env -i HOME="$DIR/home" PATH="$PATH" DO_NOT_TRACK=1 CLAUDE_MEM_TELEMETRY=0 \
  CLAUDE_MEM_DATA_DIR="$DIR/home/data" CLAUDE_MEM_SKIP_SHELL_RC=1 \
  CLAUDE_MEM_WORKER_PORT="$PORT" CLAUDE_MEM_CHROMA_ENABLED=false \
  bun "$DIR/src/plugin/scripts/worker-service.cjs" --daemon
