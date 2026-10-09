# `go test -json` - event model and parsing pitfalls

Verified against Go 1.26; holds from Go 1.24 onwards. Read before changing `generate-report.mjs`.

## Event structure

Every line is one JSON object (`go doc cmd/test2json` is the original wording):

```go
type TestEvent struct {
    Time        time.Time // RFC3339, up to 9-digit fractions; omitted for cached results
    Action      string    // start run pause cont pass bench fail output skip
    Package     string
    Test        string
    Elapsed     float64   // seconds; only on pass/fail/bench
    Output      string
    FailedBuild string
}
```

Build events (`build-output`, `build-fail`) carry `ImportPath` **instead of** `Package`; that path
may have a suffix (`example.com/x [example.com/x.test]`) - split on the first space.

- Package-level events have **no** `Test` field; test events do.
- `Output` is stdout+stderr merged and split arbitrarily. Concatenating all `Output` values
  reproduces the exact output; never assume one event is one line.
- `t.Parallel` interleaves events - group by `(Package, Test)`, not by line order.

## How each situation appears

| Situation | Signal in the stream |
| --- | --- |
| Package without test files | `Action=skip` (or `pass` under `-cover`), no test events, output `?   <pkg>  [no test files]` |
| Replayed from cache | package output contains `\t(cached)` |
| Coverage | package output `coverage: 57.1% of statements`, or `coverage: [no statements]` |
| Test failure | `    file_test.go:20: message` (4-space indent) then `--- FAIL: TestX (0.00s)` |
| Skip reason | the log line immediately before `--- SKIP: TestX` |
| Panic / timeout | `panic: ...` (or `fatal error:`) + `goroutine N [running]:` stack; timeout is `panic: test timed out after 10m0s` |
| Build failure | `build-output` lines + `build-fail` with `ImportPath`, then the package emits `fail` with `FailedBuild` |
| Benchmark | `Action=bench`; the timing line is an `output` event **without** `Test` |
| Flaky | same `(Package, Test)` has both `pass` and `fail` (needs `-count=N`) |

## Pitfalls the generator handles

1. **Framing vs. real logs.** `=== RUN`, `--- PASS/FAIL/SKIP`, `PASS`, `ok  `, `FAIL`, `coverage:`
   come from go itself - `FRAME_RE` classifies them so the report can offer "log only" mode.
2. **Sub-tests are separate streams.** `Test="TestX/sub"`; build the tree by splitting on `/`.
3. **A parent fails only because a sub-test failed.** The failures list keeps the deepest failing
   node per chain and counts the folded parents.
4. **A parent's `Elapsed` is an aggregate**, so the slowest-tests chart uses leaf tests only.
5. **`Time` can be missing** (cached), and a fully cached run has a tiny wall clock without the
   tests being fast.
6. **Packages with no tests report `pass` under `-cover`**, so "no test files" must be detected
   from the absence of test events, not from the status.
7. **`go test` failing before it runs** (bad flag, unknown package) prints plain text, not JSON -
   `run-tests.sh` checks the first lines start with `{` and surfaces the raw error.
8. **Output may contain `</script`**, so the embedded payload escapes `<`, `>`, `&` as `\uXXXX`.

## Debugging a stream

```bash
jq -r .Action run.jsonl | sort | uniq -c              # which actions occur
jq -c 'select(.Test=="TestX")' run.jsonl             # every event for one test
jq -c 'select(.Action=="build-fail" or .FailedBuild)' run.jsonl
```
