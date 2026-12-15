#!/usr/bin/env bash
# Usage: scripts/release.sh <version, e.g. 0.2.0> "<release name>" "<one-line goal>"
# Bumps the version on dev, opens "Release vX.Y.Z" from dev into main, merges it with a merge
# commit, tags it, publishes a GitHub release and closes the milestone. Prints pr, tag and url.
set -euo pipefail
v=$1; name=$2; goal=$3
git checkout -q dev && git pull -q
prev=$(git describe --tags --abbrev=0 origin/main 2>/dev/null || echo "")
npm version "$v" --no-git-tag-version >/dev/null
git add -A && git commit -q -m "chore(release): v$v"
git push -q origin dev
notes=$(git log ${prev:+$prev..}dev --no-merges --pretty='- %s' | grep -v 'chore(release)' || true)
body=$(printf '## v%s — %s\n\n%s\n\n### Changes\n%s\n' "$v" "$name" "$goal" "$notes")
url=$(gh pr create -B main -H dev -t "Release v$v" -b "$body" -l release -m "v$v")
n=${url##*/}
gh pr merge "$n" --merge >/dev/null
git fetch -q origin
git tag -a "v$v" origin/main -m "v$v — $name"
git push -q origin "v$v"
rurl=$(gh release create "v$v" --title "v$v — $name" --notes "$body" --verify-tag)
ms=$(gh api "repos/{owner}/{repo}/milestones?state=all" -q ".[] | select(.title==\"v$v\") | .number")
gh api -X PATCH "repos/{owner}/{repo}/milestones/$ms" -f state=closed >/dev/null
merged=$(gh pr view "$n" --json mergedAt -q .mergedAt)
echo "pr=$n url=$url merged=$merged release=$rurl"
