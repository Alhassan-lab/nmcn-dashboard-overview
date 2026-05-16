#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -d .git ]] && [[ ! -f .git/config ]]; then
  echo "Removing broken empty .git directory..."
  rm -rf .git
fi

if [[ ! -d .git ]]; then
  git init -b main
fi

git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/Alhassan-lab/nmcn-dashboard-overview.git

git add -A
git status

if ! git diff --cached --quiet; then
  git commit -m "$(cat <<'EOF'
Initial commit: NMCN dashboard overview

Next.js app with mock data, ratings, zone champions, and exports.
EOF
)"
fi

git push -u origin main
