#!/bin/bash
# Double-click this file on a Mac to open the panel.
cd "$(dirname "$0")" || exit 1
address="http://127.0.0.1:${PORT:-4747}"
if curl -s -m 2 "$address" | grep -q "<h1>AskReel</h1>"; then open "$address"; echo "AskReel was already open."; exit 0; fi
if ! command -v npm >/dev/null; then echo "Node.js is missing. Install it from https://nodejs.org and open this file again."; read -r -p "Press Enter to close."; exit 1; fi
[ -d node_modules ] || npm install || { read -r -p "The installation failed. Press Enter to close."; exit 1; }
echo "Keep this window open while you use AskReel."
npm start
