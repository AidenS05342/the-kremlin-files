#!/usr/bin/env bash
# Compile the Twee source in src/ into index.html with Tweego.
set -euo pipefail
cd "$(dirname "$0")/.."
TWEEGO="tools/tweego/tweego"
if [ ! -x "$TWEEGO" ]; then
  echo "Tweego not found at $TWEEGO — see README (Build)." >&2
  exit 1
fi
# scripts/head.html adds the favicon to <head>, so browsers do not request /favicon.ico.
TWEEGO_PATH="tools/tweego/storyformats" "$TWEEGO" --head=scripts/head.html -o index.html src
echo "Built index.html"

# Also export a single Twee 3 file for importing into the Twine 2 editor.
mkdir -p twine
TWEEGO_PATH="tools/tweego/storyformats" "$TWEEGO" -d -o twine/the-kremlin-files.twee src
echo "Exported twine/the-kremlin-files.twee (Twine 2: Library → Import)"
