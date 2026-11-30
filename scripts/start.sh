#!/usr/bin/env bash
# Tobbyo Academy on this computer (macOS, Linux). On a Mac, double-click scripts/start.command; in a terminal: ./scripts/start.sh
# Checks Node.js, installs the packages the first time (and when package.json changes), then starts the development
# server and opens the browser. Ctrl+C (or closing the window) stops it.
set -euo pipefail
cd "$(dirname "$0")/.."

fail() { printf '\n\033[31m%s\033[0m\n\n' "$1"; read -r -p "Press Enter to close " _ || true; exit 1; }

# A Mac app (double-click) does not read the shell's PATH: look where Node.js is usually installed too.
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin:$HOME/.volta/bin"
if [ -s "$HOME/.nvm/nvm.sh" ] && ! command -v node >/dev/null 2>&1; then . "$HOME/.nvm/nvm.sh"; fi

command -v node >/dev/null 2>&1 || fail "Node.js was not found. Install the LTS version (22.18 or newer) from https://nodejs.org/ (or: brew install node) and open this window again."
v="$(node -p 'process.versions.node')"
node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&b>=18)?0:1)' || fail "Node.js $v is too old: 22.18 or newer is needed. Update it from https://nodejs.org/ (LTS) or with: brew upgrade node"

stamp=.dev/installed.txt
want="$(node -e 'process.stdout.write(require("crypto").createHash("sha256").update(require("fs").readFileSync("package.json")).digest("hex"))')"
have="$(cat "$stamp" 2>/dev/null || true)"
if [ ! -d node_modules ] || [ "$have" != "$want" ]; then
  echo "[academy] installing packages (only the first time)..."
  npm install --no-audit --no-fund || fail "Installing the packages failed (see the messages above)."
  mkdir -p .dev && printf '%s' "$want" > "$stamp"
fi

exec npm run dev
