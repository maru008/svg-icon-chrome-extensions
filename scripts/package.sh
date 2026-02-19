#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT_DIR/dist"
STAGE_DIR="$DIST_DIR/stage"
ZIP_PATH="$DIST_DIR/extension.zip"

if ! command -v zip >/dev/null 2>&1; then
  echo "Error: 'zip' command is required." >&2
  exit 1
fi

REQUIRED_FILES=(
  "manifest.json"
  "popup.html"
  "popup.css"
  "popup.js"
  "icons/icon16.png"
  "icons/icon48.png"
  "icons/icon128.png"
)

for rel in "${REQUIRED_FILES[@]}"; do
  if [[ ! -f "$ROOT_DIR/$rel" ]]; then
    echo "Error: missing required file: $rel" >&2
    exit 1
  fi
done

rm -rf "$STAGE_DIR"
mkdir -p "$STAGE_DIR/icons" "$DIST_DIR"

cp "$ROOT_DIR/manifest.json" "$STAGE_DIR/"
cp "$ROOT_DIR/popup.html" "$STAGE_DIR/"
cp "$ROOT_DIR/popup.css" "$STAGE_DIR/"
cp "$ROOT_DIR/popup.js" "$STAGE_DIR/"
cp "$ROOT_DIR/icons/icon16.png" "$STAGE_DIR/icons/"
cp "$ROOT_DIR/icons/icon48.png" "$STAGE_DIR/icons/"
cp "$ROOT_DIR/icons/icon128.png" "$STAGE_DIR/icons/"

rm -f "$ZIP_PATH"
(
  cd "$STAGE_DIR"
  zip -r "$ZIP_PATH" . >/dev/null
)

rm -rf "$STAGE_DIR"

echo "Created $ZIP_PATH"
