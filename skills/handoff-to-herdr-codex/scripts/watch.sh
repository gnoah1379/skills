#!/usr/bin/env bash
# Usage: watch.sh <name> [--send TEXT | --send-file FILE] [--since-turn N]
#                 [--checkin-minutes M] [--lines L]
#
# Run it with Claude Code's Bash tool in the background (run_in_background: true).
# It blocks until Codex needs attention, prints one JSON event line plus the tail of
# the screen, and exits; that exit is what re-invokes Claude. Events / exit codes:
#   turn-done 0     Codex finished a turn newer than the last one reported
#   blocked 9       a dialog needs the user (never auto-approve)
#   error 10        Codex reported an error status
#   exited 11       the Codex program ended
#   checkin 12      still working after the check-in period; read, then re-arm
#   send-failed 13  --send text did not start a new turn
#   idle 14         nothing in flight and no unreported turn (use --send)
#   not-found 3     the terminal does not exist
# With --send, the text is sent first (Codex must be idle/done), so one background
# command covers "follow up, then wait for the result".
source "$(dirname "$0")/lib.sh"
require_hc

[[ $# -ge 1 ]] || die "usage: watch.sh <name> [options]"
name="$1"; shift
since="" checkin_s=3600 lines=80 send=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --send) send="$2"; shift 2 ;;
    --send-file) send="$(cat "$2")"; shift 2 ;;
    --since-turn) since="$2"; shift 2 ;;
    --checkin-minutes) checkin_s=$(( $2 * 60 )); shift 2 ;;
    --checkin-seconds) checkin_s="$2"; shift 2 ;;
    --lines) lines="$2"; shift 2 ;;
    *) die "unknown argument: $1" ;;
  esac
done

started=$SECONDS
report() {  # report EVENT CODE [NOTE]
  local event="$1" code="$2" note="${3:-}" j
  j="$(hc get "$name" --json 2>/dev/null || echo '{}')"
  if [[ "$event" == turn-done ]]; then
    hc label "$name" "handoff.seen=$(turn_of <<<"$j")" --json >/dev/null 2>&1 || true
    j="$(hc get "$name" --json 2>/dev/null || echo '{}')"
  fi
  jq -c --arg event "$event" --arg note "$note" --argjson elapsed $((SECONDS - started)) \
    '{event: $event, name, address, state, status: (.status | if type == "object" then .state else . end),
      turn, seen: .labels["handoff.seen"], exit_code, reason, elapsed_s: $elapsed, brief: .labels["handoff.brief"], note: $note}' <<<"$j"
  echo "----- screen (last $lines lines) -----"
  screen_tail "$name" "$lines"
  exit "$code"
}

j="$(hc get "$name" --json 2>/dev/null)" || { echo "{\"event\":\"not-found\",\"name\":\"$name\"}"; exit 3; }
[[ -n "$since" ]] || since="$(label_of handoff.seen <<<"$j")"
[[ -n "$since" ]] || since=0

if [[ -n "$send" ]]; then
  [[ "$(state_of <<<"$j")" == live ]] || report exited 11 "cannot send: Codex is not running"
  st="$(status_of <<<"$j")"
  case "$st" in
    working) die "Codex is still working; wait for this turn first (watch.sh without --send)" ;;
    blocked) report blocked 9 "cannot send while a dialog is open" ;;
  esac
  since="$(turn_of <<<"$j")"
  hc send "$name" "$send" --json >/dev/null || report send-failed 13 "hc send failed"
  # Confirm the text started a turn; a dropped send must not leave us waiting forever.
  deadline=$((SECONDS + 45))
  while :; do
    j="$(term_json "$name")"
    st="$(status_of <<<"$j")"
    [[ "$(state_of <<<"$j")" != live ]] && report exited 11
    [[ "$(turn_of <<<"$j")" -gt "$since" || "$st" == working ]] && break
    [[ "$st" == blocked ]] && report blocked 9
    [[ "$st" == error ]] && report error 10
    [[ $SECONDS -ge $deadline ]] && report send-failed 13 "no new turn 45s after send; read the screen before resending"
    wait_change "$name" 5
  done
fi

deadline=$((SECONDS + checkin_s))
if [[ -z "$send" ]]; then
  # Nothing in flight: report at once instead of sitting until the check-in.
  st="$(status_of <<<"$j")"
  if [[ "$(state_of <<<"$j")" == live && "$st" != working && "$st" != blocked && "$st" != error \
        && "$(turn_of <<<"$j")" -le "$since" ]]; then
    report idle 14 "no turn in flight and nothing new since turn $since; send a follow-up with --send"
  fi
fi
while :; do
  j="$(hc get "$name" --json 2>/dev/null)" || { echo "{\"event\":\"not-found\",\"name\":\"$name\"}"; exit 3; }
  state="$(state_of <<<"$j")"; st="$(status_of <<<"$j")"; turn="$(turn_of <<<"$j")"
  [[ "$state" != live ]] && report exited 11
  case "$st" in
    blocked) report blocked 9 ;;
    error) report error 10 ;;
    working) ;;
    *) [[ "$turn" -gt "$since" ]] && report turn-done 0 ;;
  esac
  remaining=$((deadline - SECONDS))
  [[ $remaining -le 0 ]] && report checkin 12 "still $st after ${checkin_s}s; re-arm watch.sh if progress looks fine"
  if [[ "$st" == working ]]; then
    # hc wait returns when the turn stops; it also returns early on a message to the
    # caller, so fall back to an event wait when it comes back without a change.
    t0=$SECONDS
    hc wait "$name" --timeout "$(( remaining < 300 ? remaining : 300 ))" --json >/dev/null 2>&1 || true
    [[ $((SECONDS - t0)) -lt 2 ]] && wait_change "$name" 60
  else
    wait_change "$name" "$(( remaining < 300 ? remaining : 300 ))"
  fi
done
