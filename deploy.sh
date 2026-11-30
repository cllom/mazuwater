#!/usr/bin/env bash
# Push this static site to GitHub over SSH so Pages can serve it.
set -euo pipefail
cd "$(dirname "$0")"

echo "Checking SSH access to GitHub…"
ssh -T git@github.com 2>&1 | head -1 || true

git add -A
if git diff --cached --quiet; then
  echo "Nothing new to commit."
else
  git commit -m "Update MazuWater static site"
fi

git push -u origin HEAD
echo
echo "Site source: https://github.com/cllom/mazuwater"
echo "After Pages is on (Actions workflow), preview at:"
echo "  https://cllom.github.io/mazuwater/"
