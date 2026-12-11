#!/usr/bin/env bash
# Usage: cleanup.sh <name>
# Kills and removes a Codex terminal, only when the caller started it.
source "$(dirname "$0")/lib.sh"
require_hc
[[ $# -eq 1 ]] || die "usage: cleanup.sh <name>"
j="$(term_json "$1")"
parent="$(jq -r '.parent // empty' <<<"$j")"
[[ "$parent" == "$HC_TERMINAL_ID" ]] || die "'$1' belongs to '${parent:-nobody}', not $HC_TERMINAL_ID; not touching it"
[[ "$(state_of <<<"$j")" == live ]] && hc kill "$1" --json >/dev/null
hc rm "$1" --json
