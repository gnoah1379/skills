#!/usr/bin/env bash
# Usage: launch.sh --name N --brief FILE [--model M] [--effort E] [--cwd DIR] [--hidden] [--outlive]
# Starts Codex in a herdr-core terminal with the brief as its first prompt, then waits
# until Codex has actually started its first turn. Exit codes:
#   0 started (turn >= 1 or working)   9 blocked (dialog needs the user)
#   4 not started after the boot wait  other: launch error
# Notes to the parent are disabled (--no-notify): watch.sh is the completion signal,
# so hc never types <hc> tags into the Claude prompt while the user is typing.
# HANDOFF_CODEX_BIN overrides the codex executable (an absolute path; hc does not use the caller PATH).
source "$(dirname "$0")/lib.sh"
require_hc

name="" brief="" model="gpt-6-luna" effort="xhigh" cwd="$PWD" hidden=0 outlive=0 boot=90
while [[ $# -gt 0 ]]; do
  case "$1" in
    --name) name="$2"; shift 2 ;;
    --brief) brief="$2"; shift 2 ;;
    --model) model="$2"; shift 2 ;;
    --effort) effort="$2"; shift 2 ;;
    --cwd) cwd="$2"; shift 2 ;;
    --hidden) hidden=1; shift ;;
    --outlive) outlive=1; shift ;;
    --boot-timeout) boot="$2"; shift 2 ;;
    *) die "unknown argument: $1" ;;
  esac
done
[[ -n "$name" && -n "$brief" ]] || die "--name and --brief are required"
[[ -f "$brief" ]] || die "brief not found: $brief"
brief="$(realpath "$brief")"
if hc get "$name" --json >/dev/null 2>&1 && [[ "$(hc get "$name" --json | state_of)" == live ]]; then
  die "a live terminal named '$name' already exists"
fi

args=(run --json --bg --no-notify --name "$name" --cwd "$cwd"
  --label "handoff.brief=$brief" --label "handoff.model=$model" --label "handoff.effort=$effort"
  --label "handoff.seen=0")
if [[ $hidden -eq 0 ]]; then
  self="$(term_json "$HC_TERMINAL_ID")"
  space="$(label_of herdr.space <<<"$self")"; tab="$(label_of herdr.tab <<<"$self")"
  [[ -n "$space" ]] && args+=(--label "herdr.space=$space")
  [[ -n "$tab" ]] && args+=(--label "herdr.tab=$tab")
fi
[[ $outlive -eq 1 ]] && args+=(--outlive-parent)

prompt="Đọc handoff brief tại $brief và thực hiện đúng theo đó. Bắt đầu bằng việc tóm tắt lại mục tiêu trong một câu."
hc "${args[@]}" -- "${HANDOFF_CODEX_BIN:-codex}" --no-daemon -m "$model" -c "model_reasoning_effort=$effort" "$prompt" >/dev/null

# Wait for the first turn. A fresh Codex can report idle/turn 0 while booting.
deadline=$((SECONDS + boot))
while :; do
  j="$(term_json "$name")"
  st="$(status_of <<<"$j")"; turn="$(turn_of <<<"$j")"; state="$(state_of <<<"$j")"
  if [[ "$state" != live ]]; then
    echo "launch: Codex exited during boot (reason=$(jq -r '.reason' <<<"$j"))"
    hc read "$name" --lines 40 || true
    exit 5
  fi
  if [[ "$st" == blocked ]]; then
    echo "launch: BLOCKED — a dialog needs the user. Screen:"
    hc read "$name" --lines 0 || true
    exit 9
  fi
  if [[ "$turn" -ge 1 || "$st" == working ]]; then
    jq -c '{event: "started", address, name, turn, status: (.status | if type == "object" then .state else . end), brief: .labels["handoff.brief"]}' <<<"$j"
    exit 0
  fi
  [[ $SECONDS -ge $deadline ]] && break
  wait_change "$name" 10
done
echo "launch: Codex has not started a turn after ${boot}s (status=$st turn=$turn). Screen:"
hc read "$name" --lines 0 || true
exit 4
