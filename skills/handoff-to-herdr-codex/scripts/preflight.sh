#!/usr/bin/env bash
# Usage: preflight.sh [desired-name]
# Checks the herdr-core environment and prints JSON with the caller terminal, its
# Herdr space/tab labels and a free terminal name derived from desired-name.
source "$(dirname "$0")/lib.sh"
require_hc

want="${1:-codex-task}"
want="$(echo "$want" | tr 'A-Z' 'a-z' | tr -c 'a-z0-9_\n-' '-' | sed 's/--*/-/g; s/^-//; s/-$//' | cut -c1-28)"
[[ -n "$want" ]] || want="codex-task"

self="$(term_json "$HC_TERMINAL_ID")"
taken="$(hc ls --json | jq -r '.terminals[].name // empty')"
name="$want"; n=2
while grep -qx -- "$name" <<<"$taken"; do name="${want}-${n}"; n=$((n + 1)); done

jq -n --arg self "$HC_TERMINAL_ID" --arg name "$name" \
  --arg space "$(label_of herdr.space <<<"$self")" --arg tab "$(label_of herdr.tab <<<"$self")" \
  '{self: $self, name: $name, space: $space, tab: $tab}'
