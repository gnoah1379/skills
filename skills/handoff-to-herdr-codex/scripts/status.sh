#!/usr/bin/env bash
# Usage: status.sh <name> [--lines L] [--git]
# One-shot snapshot for review: terminal summary, screen tail and, with --git, the
# changed files in Codex's working directory and its submodules.
source "$(dirname "$0")/lib.sh"
require_hc
[[ $# -ge 1 ]] || die "usage: status.sh <name> [--lines L] [--git]"
name="$1"; shift; lines=120; git=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --lines) lines="$2"; shift 2 ;;
    --git) git=1; shift ;;
    *) die "unknown argument: $1" ;;
  esac
done
j="$(term_json "$name")"
jq '{name, address, parent, state, status: (.status | if type == "object" then .state else . end),
     turn, exit_code, reason, cwd, labels}' <<<"$j"
echo "----- screen (last $lines lines) -----"
screen_tail "$name" "$lines"
if [[ $git -eq 1 ]]; then
  cwd="$(jq -r '.cwd' <<<"$j")"
  echo "----- git changes under $cwd -----"
  git -C "$cwd" status --short --ignore-submodules=all 2>/dev/null || true
  git -C "$cwd" submodule foreach --quiet 'git status --short | sed "s|^\(...\)|\1$sm_path/|"' 2>/dev/null || true
fi
