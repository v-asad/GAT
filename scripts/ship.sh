#!/usr/bin/env bash
# Usage: scripts/ship.sh <issue> "<conventional title>" "<summary markdown>"
# Commits everything on the current branch, opens a PR into dev that closes the issue,
# squash-merges it after the local checks pass, and prints "pr=<n> sha=<sha>".
set -euo pipefail
issue=$1; title=$2; summary=$3
branch=$(git rev-parse --abbrev-ref HEAD)
npm run check >/tmp/gat-check.log 2>&1 || { tail -40 /tmp/gat-check.log; exit 1; }
git add -A
git commit -q -m "$title (#$issue)" -m "Closes #$issue" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -q -u origin "$branch" 2>/dev/null
body=$(printf '%s\n\nCloses #%s\n\n### Checks\n- [x] `npm run check` (lint, typecheck, tests, build) passes locally\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\n' "$summary" "$issue")
url=$(gh pr create -B dev -H "$branch" -t "$title" -b "$body" -l task -m "$(gh issue view "$issue" --json milestone -q .milestone.title)")
n=${url##*/}
gh pr merge "$n" --squash --delete-branch >/dev/null 2>&1
git checkout -q dev && git pull -q
sha=$(gh pr view "$n" --json mergeCommit -q .mergeCommit.oid)
echo "pr=$n sha=$sha url=$url"
