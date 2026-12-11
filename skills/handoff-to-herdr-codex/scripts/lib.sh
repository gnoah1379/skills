#!/usr/bin/env bash
# Shared helpers for the handoff-to-herdr-codex scripts. Source it; do not run it.
set -euo pipefail

die() { echo "error: $*" >&2; exit "${2:-1}"; }

require_hc() {
  command -v hc >/dev/null || die "hc not found on PATH"
  command -v jq >/dev/null || die "jq not found on PATH"
  [[ -n "${HC_TERMINAL_ID:-}" ]] || die "not inside a herdr-core terminal (HC_TERMINAL_ID is empty)"
  hc server status --json >/dev/null 2>&1 || die "herdr-core server is not reachable (hc server status failed)"
}

# Prints the terminal JSON, or exits 3 when it does not exist.
term_json() { hc get "$1" --json 2>/dev/null || die "terminal '$1' not found" 3; }

# Normalizes .status, which is an object {state,...} in `get` and may be a string elsewhere.
status_of() { jq -r '(.status | if type == "object" then .state else . end) // "none"'; }

turn_of() { jq -r '.turn // 0'; }
state_of() { jq -r '.state // "unknown"'; }
label_of() { jq -r --arg k "$1" '.labels[$k] // empty'; }

# Blocks until the terminal reports its next change, or SECS pass. Event driven
# (hc events), so loops built on it neither sleep nor poll.
wait_change() {
  local t="$1" secs="${2:-60}" fd pid
  exec {fd}< <(exec timeout "$secs" hc events --terminal "$t" --json 2>/dev/null)
  pid=$!
  local line end=$((SECONDS + secs))
  read -r -t "$secs" -u "$fd" _ || true   # first line is the current snapshot
  # Return on the first real change; skip the 15 s heartbeats.
  while [[ $SECONDS -lt $end ]] && read -r -t "$((end - SECONDS))" -u "$fd" line; do
    [[ "$line" == *heartbeat* ]] || break
  done
  kill "$pid" 2>/dev/null || true
  exec {fd}<&-
}

# Screen plus history, without blank padding, cut to the last N lines.
screen_tail() { hc read "$1" --lines "$2" 2>&1 | sed -e 's/[[:space:]]*$//' | grep -v '^$' | tail -n "$2" || true; }
