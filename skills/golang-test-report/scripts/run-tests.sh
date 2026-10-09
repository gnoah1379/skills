#!/usr/bin/env bash
# Run `go test -json` for a Go module and render a self-contained HTML report.
#
# The script only orchestrates: it collects run metadata, streams go test's JSON
# output to a file, optionally measures coverage, then hands everything to
# generate-report.mjs which does the aggregation and rendering.
#
# Exit code mirrors `go test` unless --no-fail is given.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
GENERATOR="$SCRIPT_DIR/generate-report.mjs"

# ---------------------------------------------------------------- defaults
TARGET="./..."
OUT_HTML=""
TITLE=""
COVER=1
RACE=0
COUNT=""
TIMEOUT=""
RUN_FILTER=""
SHORT=0
VERBOSE_TESTS=1
TAGS=""
EXTRA_ARGS=()
BASELINE=""
SUMMARY_OUT=""
JUNIT_OUT=""
KEEP_DIR=""
OPEN=0
NO_FAIL=0
QUIET=0
GO_BIN="${GO_BIN:-go}"
NODE_BIN="${NODE_BIN:-node}"

usage() {
  cat <<'USAGE'
Usage: run-tests.sh [options] [packages]

Runs `go test -json` and writes a single-file HTML report.

The only file written into your project is the HTML report. The JSONL stream,
coverage profile and run metadata live in a temp directory that is removed on
exit (use --keep-artifacts to keep them).

Options:
  -o, --out <file>        HTML output path (default ./test-report.html)
      --title <text>      Report title
      --no-cover          Skip coverage collection (default: coverage on)
      --race              Run with -race
      --count <n>         Pass -count=<n> (use 2+ to surface flaky tests)
      --timeout <dur>     Pass -timeout=<dur> (e.g. 5m)
      --run <regexp>      Pass -run=<regexp>
      --short             Pass -short
      --tags <list>       Pass -tags=<list>
      --no-verbose        Do not pass -v (less output captured, smaller report)
      --baseline <file>   Compare against a previous run's summary JSON
      --summary <file>    Write the machine-readable summary here (for --baseline
                          of a later run); nothing else is written to disk
      --junit <file>      Also write JUnit XML here (for CI)
      --keep-artifacts <dir>
                          Keep JSONL + coverage profile + coverage.html + summary
                          in <dir> instead of discarding the temp directory
      --open              Open the report when done
      --no-fail           Always exit 0, even when tests fail
  -q, --quiet             Less chatter
  -h, --help              This help

Anything after `--` is passed straight to `go test`.

Examples:
  run-tests.sh                                    # -> ./test-report.html, nothing else
  run-tests.sh ./internal/... --count 2           # flaky hunt on one subtree
  run-tests.sh -o docs/reports/npm.html --title "NPM · sprint 12"
  run-tests.sh --summary /tmp/base.json           # then next run:
  run-tests.sh --baseline /tmp/base.json          # ... with deltas
  run-tests.sh --keep-artifacts /tmp/gotest-run   # keep jsonl + coverage.html
USAGE
}

# ------------------------------------------------------------------- args
while [[ $# -gt 0 ]]; do
  case "$1" in
    -o|--out) OUT_HTML="${2:?}"; shift 2 ;;
    --title) TITLE="${2:?}"; shift 2 ;;
    --no-cover) COVER=0; shift ;;
    --race) RACE=1; shift ;;
    --count) COUNT="${2:?}"; shift 2 ;;
    --timeout) TIMEOUT="${2:?}"; shift 2 ;;
    --run) RUN_FILTER="${2:?}"; shift 2 ;;
    --short) SHORT=1; shift ;;
    --tags) TAGS="${2:?}"; shift 2 ;;
    --no-verbose) VERBOSE_TESTS=0; shift ;;
    --baseline) BASELINE="${2:?}"; shift 2 ;;
    --summary) SUMMARY_OUT="${2:?}"; shift 2 ;;
    --junit) JUNIT_OUT="${2:?}"; shift 2 ;;
    --keep-artifacts) KEEP_DIR="${2:?}"; shift 2 ;;
    --open) OPEN=1; shift ;;
    --no-fail) NO_FAIL=1; shift ;;
    -q|--quiet) QUIET=1; shift ;;
    -h|--help) usage; exit 0 ;;
    --) shift; EXTRA_ARGS+=("$@"); break ;;
    -*) echo "unknown flag: $1" >&2; usage >&2; exit 2 ;;
    *) TARGET="$1"; shift ;;
  esac
done

log() { [[ "$QUIET" == "1" ]] || echo "$@"; }
die() { echo "error: $*" >&2; exit 2; }

command -v "$GO_BIN" >/dev/null 2>&1 || die "go not found in PATH (set GO_BIN)"
command -v "$NODE_BIN" >/dev/null 2>&1 || die "node not found in PATH (set NODE_BIN)"
[[ -f "$GENERATOR" ]] || die "generator not found: $GENERATOR"

# Outside a module `go list -m` still prints "command-line-arguments" and GOMOD
# is /dev/null, so check both before running anything.
GOMOD_PATH="$("$GO_BIN" env GOMOD 2>/dev/null)"
[[ -n "$GOMOD_PATH" && "$GOMOD_PATH" != "/dev/null" && -f "$GOMOD_PATH" ]] ||
  die "not inside a Go module (no go.mod found from $(pwd)); cd into the module first"
MODULE="$("$GO_BIN" list -m 2>/dev/null | head -n1)"
[[ -n "$MODULE" && "$MODULE" != "command-line-arguments" ]] ||
  die "cannot determine the module path (go list -m returned '${MODULE:-empty}')"

OUT_HTML="${OUT_HTML:-test-report.html}"
mkdir -p "$(dirname "$OUT_HTML")" || die "cannot create $(dirname "$OUT_HTML")"

# Everything except the HTML report is scratch: keep it out of the project.
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/gotest-report.XXXXXX")" || die "cannot create temp dir"
cleanup() {
  if [[ -n "$KEEP_DIR" ]]; then
    mkdir -p "$KEEP_DIR" && cp -R "$WORK_DIR/." "$KEEP_DIR/" 2>/dev/null &&
      log "artifacts: $KEEP_DIR"
  fi
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

JSONL="$WORK_DIR/go-test.jsonl"
COVER_PROFILE="$WORK_DIR/coverage.out"
COVER_FUNC="$WORK_DIR/coverage-func.txt"
SUMMARY="$WORK_DIR/summary.json"
META_JSON="$WORK_DIR/run-meta.json"

# --------------------------------------------------------------- go test
GO_ARGS=(test -json)
[[ "$VERBOSE_TESTS" == "1" ]] && GO_ARGS+=(-v)
[[ -n "$COUNT" ]] && GO_ARGS+=("-count=$COUNT")
[[ -n "$TIMEOUT" ]] && GO_ARGS+=("-timeout=$TIMEOUT")
[[ -n "$RUN_FILTER" ]] && GO_ARGS+=("-run=$RUN_FILTER")
[[ -n "$TAGS" ]] && GO_ARGS+=("-tags=$TAGS")
[[ "$SHORT" == "1" ]] && GO_ARGS+=(-short)
[[ "$RACE" == "1" ]] && GO_ARGS+=(-race)
if [[ "$COVER" == "1" ]]; then
  GO_ARGS+=(-cover "-coverprofile=$COVER_PROFILE" -covermode=atomic)
fi
[[ ${#EXTRA_ARGS[@]} -gt 0 ]] && GO_ARGS+=("${EXTRA_ARGS[@]}")
GO_ARGS+=("$TARGET")

GO_VERSION="$("$GO_BIN" version | awk '{print $3}')"
GOOS_VAL="$("$GO_BIN" env GOOS)"
GOARCH_VAL="$("$GO_BIN" env GOARCH)"
GIT_BRANCH="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || true)"
GIT_COMMIT="$(git rev-parse --short HEAD 2>/dev/null || true)"
GIT_DIRTY=0
if [[ -n "$GIT_COMMIT" ]] && [[ -n "$(git status --porcelain 2>/dev/null)" ]]; then GIT_DIRTY=1; fi
# Show the temp scratch path as <tmp> so the report header stays readable.
COMMAND_LINE="${GO_BIN} ${GO_ARGS[*]//$WORK_DIR/<tmp>}"

log "→ $COMMAND_LINE"
START_TS=$(date +%s)
"$GO_BIN" "${GO_ARGS[@]}" >"$JSONL" 2>&1
TEST_EXIT=$?
END_TS=$(date +%s)
WALL=$((END_TS - START_TS))

if [[ ! -s "$JSONL" ]]; then
  die "go test produced no output (exit $TEST_EXIT); check the module and flags"
fi
# A go command that fails before running tests (bad flag, missing package) writes
# plain text instead of JSON events; surface that instead of an empty report.
if ! head -n 5 "$JSONL" | grep -q '^{'; then
  echo "error: go test did not produce JSON events. First lines:" >&2
  head -n 10 "$JSONL" >&2
  exit 2
fi

# -------------------------------------------------------------- coverage
GEN_ARGS=()
if [[ "$COVER" == "1" && -s "$COVER_PROFILE" ]]; then
  if "$GO_BIN" tool cover -func="$COVER_PROFILE" >"$COVER_FUNC" 2>/dev/null; then
    GEN_ARGS+=(--cover-func "$COVER_FUNC")
  fi
  GEN_ARGS+=(--cover-profile "$COVER_PROFILE")
  if [[ -n "$KEEP_DIR" ]]; then
    "$GO_BIN" tool cover -html="$COVER_PROFILE" -o "$WORK_DIR/coverage.html" 2>/dev/null || true
  fi
fi

# ---------------------------------------------------------------- render
cat >"$META_JSON" <<META
{
  "goVersion": "$GO_VERSION",
  "goos": "$GOOS_VAL",
  "goarch": "$GOARCH_VAL",
  "gitBranch": "${GIT_BRANCH:-}",
  "gitCommit": "${GIT_COMMIT:-}",
  "gitDirty": "$GIT_DIRTY",
  "command": "$(printf '%s' "$COMMAND_LINE" | sed 's/\\/\\\\/g; s/"/\\"/g')",
  "cwd": "$(pwd)",
  "wallSeconds": "$WALL"
}
META

[[ -n "$TITLE" ]] && GEN_ARGS+=(--title "$TITLE")
[[ -n "$BASELINE" && -f "$BASELINE" ]] && GEN_ARGS+=(--baseline "$BASELINE")
[[ -n "$JUNIT_OUT" ]] && { mkdir -p "$(dirname "$JUNIT_OUT")"; GEN_ARGS+=(--junit "$JUNIT_OUT"); }
[[ "$QUIET" == "1" ]] && GEN_ARGS+=(--quiet)

# The summary always goes to the temp dir; --summary also copies it out.
"$NODE_BIN" "$GENERATOR" \
  --input "$JSONL" \
  --output "$OUT_HTML" \
  --module "$MODULE" \
  --meta-json "$META_JSON" \
  --summary-json "$SUMMARY" \
  "${GEN_ARGS[@]}"
GEN_EXIT=$?
[[ $GEN_EXIT -eq 0 ]] || die "report generation failed (exit $GEN_EXIT)"

# Loud warning when the run produced no tests at all: usually a build error or a
# --run filter that matched nothing, both of which are easy to miss in a report.
TESTS_RUN="$("$NODE_BIN" -e 'try{const t=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).totals||{};process.stdout.write(String(t.tests??"?"))}catch(e){process.stdout.write("?")}' "$SUMMARY" 2>/dev/null)"
if [[ "$TESTS_RUN" == "0" ]]; then
  echo "warning: no tests ran. Check the Failures section of the report (build error, or --run matched nothing)." >&2
fi

if [[ -n "$SUMMARY_OUT" ]]; then
  mkdir -p "$(dirname "$SUMMARY_OUT")" && cp "$SUMMARY" "$SUMMARY_OUT" && log "summary:  $SUMMARY_OUT"
fi

if [[ "$OPEN" == "1" ]]; then
  if command -v open >/dev/null 2>&1; then open "$OUT_HTML"
  elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$OUT_HTML"
  fi
fi

log "go test exit: $TEST_EXIT"
[[ "$NO_FAIL" == "1" ]] && exit 0
exit $TEST_EXIT
