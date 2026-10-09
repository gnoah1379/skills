---
name: golang-test-report
description: Run `go test -json` and render a self-contained single-file HTML test report (verdict, KPIs, failure cards with repro commands, flaky/skip detection, coverage, package table, timing, baseline diff, searchable test tree with full output); can also emit JUnit XML. Use when the user asks for a Go test report, an HTML test result summary, a coverage report or a CI test artifact - or wants a report rebuilt from an existing `go test -json` JSONL file.
allowed-tools: Bash, Read, Edit, Write
---

# Go test report

## Run it

```bash
cd <go-module>
bash ~/.claude/skills/golang-test-report/scripts/run-tests.sh
```

Writes exactly one file: `./test-report.html` (self-contained; CSS, JS and data inlined). The JSONL
stream, coverage profile and metadata live in a temp dir and are deleted on exit.

The script prints the summary (tests / packages / coverage / FAIL list) to stdout - **report back
from that**, no need to open the HTML. Exit code mirrors `go test`.

Frequently useful flags (`--help` lists all):

```bash
run-tests.sh ./internal/...        # limit scope          --count 2          # expose flaky tests
run-tests.sh --race --timeout 5m   # race detector        --run 'TestNPM'    # filter tests
run-tests.sh --no-cover            # faster               --no-fail          # don't fail the session
run-tests.sh -o docs/reports/npm.html --title "NPM Manager - sprint 12"
run-tests.sh -- -tags integration  # everything after `--` goes to go test

run-tests.sh --summary /tmp/base.json     # then: --baseline /tmp/base.json to diff two runs
run-tests.sh --junit /tmp/junit.xml       # CI
run-tests.sh --keep-artifacts /tmp/run    # keep jsonl + coverage
```

`--summary`, `--junit` and `--keep-artifacts` are the only ways to get extra files, and each needs
an explicit path.

Rebuild from an existing stream (e.g. downloaded from CI):

```bash
node ~/.claude/skills/golang-test-report/scripts/generate-report.mjs \
  --input run.jsonl --output test-report.html --module github.com/org/repo --title "CI #482"
```

## Rules

- **Never hand-write or edit a generated report** - it is overwritten on the next run. Change
  `assets/report.{html,css,js}` and regenerate.
- Report text is **English**, even when the conversation is in another language.
- `cached` packages replay an earlier run: say so, their elapsed values are not this run's timings.
  `--count 1` forces real timings.
- `flaky` requires one test to both pass and fail in the same stream - normally `--count 2`.
- When failures exist, quote the failing test names, `file:line` and repro commands from stdout.
- The HTML lands in the project: `.gitignore` it, or write it to a reports dir with `-o`.
- Check stdout for `warning:` lines (unparsed events, or no tests ran) before reporting success.

## Changing the report

```
scripts/run-tests.sh          # go test -json (+ coverage) -> HTML
scripts/generate-report.mjs   # JSONL -> HTML (+ summary JSON, JUnit XML); Node >= 18, no deps
assets/report.{html,css,js}   # template with placeholders (__NAV__, /*__CSS__*/, /*__DATA__*/, /*__JS__*/)
references/go-test-json.md    # event schema + parsing pitfalls - read before touching the generator
```

- Aggregate in `generate-report.mjs`; `report.js` only renders the precomputed payload.
- Sections that can be empty are hidden (`show("sec-...", n > 0)`) along with their nav entry - a
  green report must not show empty tables.
- No CDN, no fonts, no fetch, no build step: everything is inlined and editable directly.
- Don't invent numbers: pass rate excludes skipped tests, flaky is separate from pass, build
  failures are separate from test failures, packages without test files never count as passing, and
  coverage has no pass/fail threshold unless the user supplies one.
- Verify a change: report renders, totals add up (`tests = pass + fail + flaky + skip`), and the
  browser console is clean (`google-chrome --headless=new --dump-dom <file>`).
