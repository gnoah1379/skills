#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

if ! branch="$(git symbolic-ref --quiet --short HEAD)"; then
  echo "Check out a branch before syncing." >&2
  exit 1
fi

remote="$(git config --get "branch.$branch.remote" || true)"
upstream="$(git config --get "branch.$branch.merge" || true)"
if [[ -z "$remote" || "$remote" == "." || "$upstream" != refs/heads/* ]]; then
  echo "Branch '$branch' needs an upstream branch on a Git remote before syncing." >&2
  exit 1
fi

git fetch -- "$remote"
git pull --ff-only --no-rebase -- "$remote" "$upstream"
git push -- "$remote" "HEAD:$upstream"
