#!/usr/bin/env bash
# Usage: scripts/ship.sh <issue> "<conventional title>" "<summary markdown>"
# Commits everything on the current branch, opens a PR into dev that closes the issue,
# squash-merges it after the local checks pass, and prints "pr=<n> sha=<sha>".
set -euo pipefail
issue=$1; title=$2; summary=$3
branch=$(git rev-parse --abbrev-ref HEAD)
npm run check >/tmp/gat-check.log 2>&1 || { tail -40 /tmp/gat-check.log; exit 1; }
git add -A
git commit -q -m "$title" -m "Closes #$issue"
git push -q -u origin "$branch" 2>/dev/null
body=$(printf '%s\n\nCloses #%s\n\n### Checks\n- [x] `npm run check` (lint, typecheck, tests, build) passes locally\n' "$summary" "$issue")
url=$(gh pr create -B dev -H "$branch" -t "$title" -b "$body" -l task -m "$(gh issue view "$issue" --json milestone -q .milestone.title)")
n=${url##*/}
gh pr merge "$n" --squash --delete-branch >/dev/null 2>&1
git checkout -q dev && git pull -q
sha=$(gh pr view "$n" --json mergeCommit -q .mergeCommit.oid)
info=$(gh pr view "$n" --json createdAt,mergedAt,headRefName -q '"created=\(.createdAt) merged=\(.mergedAt) branch=\(.headRefName)"')
echo "pr=$n sha=${sha:0:7} url=$url $info"
