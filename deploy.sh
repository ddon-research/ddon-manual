#!/usr/bin/env bash
# Builds the site and pushes the build to the gh-pages branch of origin, which GitHub Pages
# serves at https://ddon-research.github.io/ddon-manual/ (Settings > Pages > Deploy from a
# branch: gh-pages, / (root)). No GitHub Actions: the build runs here.
# usage: ./deploy.sh [--no-push]   (--no-push: build and commit the branch, push nothing)
set -euo pipefail
for tool in git npm node; do
  command -v "$tool" >/dev/null || { echo "deploy.sh: $tool is not on PATH" >&2; exit 2; }
done
cd "$(dirname "$0")"
push=1
[[ "${1:-}" == "--no-push" ]] && push=0

npm ci --no-fund --no-audit
npm run build

source_rev=$(git rev-parse --short HEAD)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -r build/. "$work/"
touch "$work/.nojekyll"
git -C "$work" init -q -b gh-pages
git -C "$work" add -A
git -C "$work" commit -q -m "Deploy the manual site from $source_rev"
if [[ $push -eq 1 ]]; then
  git -C "$work" push --force "$(git remote get-url origin)" gh-pages:gh-pages
  echo "deploy.sh: pushed gh-pages from $source_rev"
else
  echo "deploy.sh: built gh-pages from $source_rev in $work (not pushed)"
fi
