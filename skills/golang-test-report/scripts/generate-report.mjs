#!/usr/bin/env node
/**
 * Turn `go test -json` output into a single self-contained HTML report.
 *
 * Input is the newline-delimited JSON stream that `go test -json` writes. The
 * event schema is the one Go documents for its JSON test output:
 * Time / Action / Package / Test / Elapsed / Output / FailedBuild, plus the
 * build-output / build-fail events that carry ImportPath instead of Package.
 *
 * All aggregation happens here; assets/report.js only renders the payload.
 *
 * Usage: generate-report.mjs --input run.jsonl --output test-report.html
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));

// --------------------------------------------------------------------------- //
// Patterns
// --------------------------------------------------------------------------- //

const TERMINAL = new Set(["pass", "fail", "skip", "bench"]);

// go's own framing lines inside a test's output stream.
const FRAME_RE = /^\s*(===\s|---\s|ok\s{2}|\?\s{3}|PASS$|FAIL$|SKIP$|FAIL\s|coverage:)/;
const LOC_RE = /^\s*([\w./+-]+\.go):(\d+):\s?(.*)$/;
const COVER_PKG_RE = /^coverage:\s+([\d.]+)% of statements/;
const COVER_NONE_RE = /^coverage:\s+\[no statements\]/;
const CACHED_RE = /\t\(cached\)/;
const PANIC_RE = /^(panic|fatal error):/;
const COVER_FUNC_RE = /^(?<file>.+?):(?<line>\d+):\s+(?<fn>\S+)\s+(?<pct>[\d.]+)%$/;
const COVER_TOTAL_RE = /^total:\s+\(statements\)\s+([\d.]+)%$/;
const RUN_ESCAPE_RE = /([.+*?()|[\]{}^$\\])/g;

const DIST_BUCKETS = [
  ["< 1ms", 0, 0.001],
  ["1–10ms", 0.001, 0.01],
  ["10–100ms", 0.01, 0.1],
  ["0.1–1s", 0.1, 1],
  ["1–10s", 1, 10],
  ["≥ 10s", 10, Infinity],
];

// --------------------------------------------------------------------------- //
// Parsing
// --------------------------------------------------------------------------- //

function newTest(pkg, name) {
  return { pkg, name, output: [], statuses: [], elapsed: null };
}

function newPackage(name) {
  return {
    name, output: [], status: null, elapsed: null, tests: new Map(),
    cached: false, coverage: null, failedBuild: null,
  };
}

function parseStream(file) {
  const run = {
    packages: new Map(),
    builds: new Map(),
    buildFailed: new Set(),
    events: 0,
    lines: 0,
    parseErrors: [],
    tMin: null,
    tMax: null,
    firstIso: null,
  };
  const text = fs.readFileSync(file, "utf8");
  const lines = text.split("\n");

  lines.forEach((raw, idx) => {
    const line = raw.replace(/\r$/, "");
    if (!line.trim()) return;
    run.lines++;
    if (!line.trimStart().startsWith("{")) {
      run.parseErrors.push([idx + 1, line]);
      return;
    }
    let ev;
    try {
      ev = JSON.parse(line);
    } catch {
      run.parseErrors.push([idx + 1, line]);
      return;
    }
    run.events++;
    applyEvent(run, ev);
  });
  return run;
}

function applyEvent(run, ev) {
  const action = ev.Action || "";
  const ts = ev.Time ? Date.parse(ev.Time) : NaN;
  if (!Number.isNaN(ts)) {
    run.tMin = run.tMin === null ? ts : Math.min(run.tMin, ts);
    run.tMax = run.tMax === null ? ts : Math.max(run.tMax, ts);
    if (run.firstIso === null) run.firstIso = ev.Time;
  }

  // Build events identify the package through ImportPath, not Package.
  if (action === "build-output" || action === "build-fail") {
    const ip = ev.ImportPath || "?";
    if (!run.builds.has(ip)) run.builds.set(ip, []);
    if (action === "build-output" && ev.Output) run.builds.get(ip).push(ev.Output);
    if (action === "build-fail") run.buildFailed.add(ip);
    return;
  }

  const pkgName = ev.Package;
  if (!pkgName) return;
  let pkg = run.packages.get(pkgName);
  if (!pkg) {
    pkg = newPackage(pkgName);
    run.packages.set(pkgName, pkg);
  }

  if (ev.Test) {
    let test = pkg.tests.get(ev.Test);
    if (!test) {
      test = newTest(pkgName, ev.Test);
      pkg.tests.set(ev.Test, test);
    }
    if (action === "output") {
      if (ev.Output) test.output.push(ev.Output);
    } else if (TERMINAL.has(action)) {
      test.statuses.push(action);
      if (typeof ev.Elapsed === "number") {
        test.elapsed = test.elapsed === null ? ev.Elapsed : Math.max(test.elapsed, ev.Elapsed);
      }
    }
    return;
  }

  // Package-level event.
  if (action === "output") {
    const out = ev.Output || "";
    pkg.output.push(out);
    if (CACHED_RE.test(out)) pkg.cached = true;
    const m = COVER_PKG_RE.exec(out.trim());
    if (m) pkg.coverage = parseFloat(m[1]);
    // "coverage: [no statements]" leaves coverage null on purpose.
    else COVER_NONE_RE.exec(out.trim());
  } else if (TERMINAL.has(action)) {
    pkg.status = action;
    if (typeof ev.Elapsed === "number") pkg.elapsed = ev.Elapsed;
    if (ev.FailedBuild) pkg.failedBuild = ev.FailedBuild;
  }
}

// --------------------------------------------------------------------------- //
// Aggregation helpers
// --------------------------------------------------------------------------- //

function splitLines(chunks) {
  const text = chunks.join("").replace(/\r\n/g, "\n").replace(/\r/g, "");
  const lines = text.split("\n");
  while (lines.length && lines[lines.length - 1].trim() === "") lines.pop();
  return lines;
}

const isFrame = (line) => FRAME_RE.test(line);
const logLines = (lines) => lines.filter((l) => !isFrame(l));

function testStatus(statuses) {
  if (!statuses.length) return "unknown";
  const hasFail = statuses.includes("fail");
  const hasPass = statuses.includes("pass") || statuses.includes("bench");
  if (hasFail && hasPass) return "flaky";
  if (hasFail) return "fail";
  if (statuses.includes("bench")) return "bench";
  if (statuses.every((s) => s === "skip")) return "skip";
  return "pass";
}

function relPkg(pkg, module) {
  if (module && pkg === module) return ".";
  if (module && pkg.startsWith(module + "/")) return "./" + pkg.slice(module.length + 1);
  return pkg;
}

function shortPkg(pkg, module) {
  if (module && pkg === module) return module.split("/").pop();
  if (module && pkg.startsWith(module + "/")) return pkg.slice(module.length + 1);
  return pkg;
}

function reproCmd(pkg, test, module) {
  const target = relPkg(pkg, module);
  if (!test) return `go test -count=1 -v ${target}`;
  const parts = test.split("/").map((p) => "^" + p.replace(RUN_ESCAPE_RE, "\\$1") + "$");
  return `go test -count=1 -run '${parts.join("/")}' -v ${target}`;
}

function reasonFor(status, lines) {
  const logs = logLines(lines);
  for (const line of logs) if (PANIC_RE.test(line.trim())) return line.trim();
  for (const line of logs) {
    const m = LOC_RE.exec(line);
    if (m && m[3].trim()) return m[3].trim();
  }
  for (const line of logs) if (line.trim()) return line.trim();
  if (status === "fail" && lines.some((l) => l.trim().startsWith("--- FAIL"))) {
    return "failed with no detailed log";
  }
  return null;
}

function locationFor(lines) {
  for (const line of logLines(lines)) {
    const m = LOC_RE.exec(line);
    if (m) return `${m[1]}:${m[2]}`;
  }
  return null;
}

function inferModule(run) {
  const names = [...run.packages.keys()];
  if (!names.length) return null;
  if (names.length === 1) return names[0];
  const parts = names.map((n) => n.split("/"));
  const common = [];
  for (let i = 0; i < parts[0].length; i++) {
    const seg = parts[0][i];
    if (parts.every((p) => p[i] === seg)) common.push(seg);
    else break;
  }
  return common.length >= 2 ? common.join("/") : null;
}

function fmtLocal(iso) {
  if (!iso) return null;
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return iso;
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

// --------------------------------------------------------------------------- //
// Payload
// --------------------------------------------------------------------------- //

function buildPayload(run, opts, metaExtra) {
  const module = opts.module || inferModule(run);
  let domSeq = 0;
  const nextDom = () => "x" + ++domSeq;

  const testsOut = [];
  const packagesOut = [];
  const failures = [];
  const flaky = [];
  const skipped = [];
  const slowest = [];
  const totals = {
    tests: 0, passed: 0, failed: 0, skipped: 0, flaky: 0, unknown: 0,
    subtests: 0, topLevel: 0, benchmarks: 0,
    packages: run.packages.size, pkgWithTests: 0, pkgNoTests: 0,
    pkgFailed: 0, pkgCached: 0, buildFailures: 0, testTimeSum: 0,
  };

  for (const pkg of run.packages.values()) {
    const counts = { pass: 0, fail: 0, skip: 0, flaky: 0, bench: 0, unknown: 0 };
    let nTop = 0;
    let nSub = 0;
    const pkgDom = nextDom();

    for (const test of pkg.tests.values()) {
      const lines = splitLines(test.output);
      const logs = logLines(lines);
      const status = testStatus(test.statuses);
      const depth = (test.name.match(/\//g) || []).length;
      const parent = depth ? test.name.slice(0, test.name.lastIndexOf("/")) : null;
      const id = pkg.name + "::" + test.name;

      testsOut.push({
        id,
        dom: nextDom(),
        pkg: pkg.name,
        pkgShort: shortPkg(pkg.name, module),
        name: test.name,
        short: depth ? test.name.slice(test.name.lastIndexOf("/") + 1) : test.name,
        parent: parent ? pkg.name + "::" + parent : null,
        depth,
        status,
        statuses: test.statuses,
        attempts: test.statuses.length,
        elapsed: test.elapsed,
        hasLog: logs.length > 0,
        lines,
        loc: locationFor(lines),
        reason: ["fail", "skip", "flaky", "unknown"].includes(status) ? reasonFor(status, lines) : null,
        repro: reproCmd(pkg.name, test.name, module),
      });

      counts[status in counts ? status : "unknown"]++;
      if (depth) nSub++; else nTop++;
      if (test.elapsed) {
        totals.testTimeSum += test.elapsed;
        slowest.push({ id, elapsed: test.elapsed });
      }
      if (status === "fail") failures.push(id);
      else if (status === "flaky") flaky.push(id);
      else if (status === "skip") skipped.push(id);
    }

    const hasTests = pkg.tests.size > 0;
    let status = pkg.status;
    // No test events at all: go reports "skip" normally and "pass" under -cover.
    if (!hasTests && (status === "skip" || status === "pass")) status = "notests";
    if (pkg.failedBuild) status = "buildfail";

    packagesOut.push({
      name: pkg.name,
      short: shortPkg(pkg.name, module),
      dom: pkgDom,
      status,
      elapsed: pkg.elapsed,
      cached: pkg.cached,
      coverage: pkg.coverage,
      counts,
      tests: nTop + nSub,
      top: nTop,
      subtests: nSub,
      buildFail: Boolean(pkg.failedBuild),
      output: splitLines(pkg.output),
      repro: reproCmd(pkg.name, null, module),
    });

    totals.tests += nTop + nSub;
    totals.topLevel += nTop;
    totals.subtests += nSub;
    totals.passed += counts.pass + counts.bench;
    totals.failed += counts.fail;
    totals.skipped += counts.skip;
    totals.flaky += counts.flaky;
    totals.unknown += counts.unknown;
    totals.benchmarks += counts.bench;
    if (hasTests) totals.pkgWithTests++; else totals.pkgNoTests++;
    if (pkg.cached) totals.pkgCached++;
    if (status === "fail") totals.pkgFailed++;
    if (pkg.failedBuild) totals.buildFailures++;
  }

  // Build failures are first-class report entries, not just failed packages.
  const buildFailures = [...run.buildFailed].map((ip) => {
    const lines = splitLines(run.builds.get(ip) || []);
    const pkgId = ip.split(" ")[0];
    return {
      name: pkgId,
      importPath: ip,
      lines,
      loc: locationFor(lines),
      reason: (lines.find((l) => l.includes(".go:")) || lines[0] || "").trim() || null,
      repro: `go vet ${relPkg(pkgId, module)}`,
    };
  }).sort((a, b) => a.name.localeCompare(b.name));
  if (buildFailures.length) {
    totals.buildFailures = Math.max(totals.buildFailures, buildFailures.length);
  }

  // A failing parent whose subtest also failed adds no information: keep the
  // deepest failing node in each chain and count the parents we folded away.
  const failingSet = new Set(failures);
  const parentsWithFailingChild = new Set();
  for (const id of failingSet) {
    const t = testsOut.find((x) => x.id === id);
    let parent = t && t.parent;
    while (parent) {
      parentsWithFailingChild.add(parent);
      const p = testsOut.find((x) => x.id === parent);
      parent = p && p.parent;
    }
  }
  const leafFailures = failures.filter((id) => !parentsWithFailingChild.has(id));
  totals.failuresFolded = failures.length - leafFailures.length;

  const denom = totals.tests - totals.skipped;
  totals.passRate = denom > 0 ? Math.round((10000 * totals.passed) / denom) / 100 : 0;

  const parentIds = new Set(testsOut.map((t) => t.parent).filter(Boolean));
  const leafSlowest = slowest.filter((s) => !parentIds.has(s.id));
  leafSlowest.sort((a, b) => b.elapsed - a.elapsed);
  const distribution = DIST_BUCKETS.map(([label, lo, hi]) => ({
    label,
    count: testsOut.filter((t) => t.elapsed !== null && t.elapsed >= lo && t.elapsed < hi).length,
  }));

  const coverage = buildCoverage(packagesOut, opts, module);
  totals.coverage = coverage ? coverage.overall : null;
  totals.covPkgs = packagesOut.filter((p) => p.coverage !== null).length;

  const wall = run.tMin !== null && run.tMax !== null ? (run.tMax - run.tMin) / 1000 : null;
  const meta = {
    title: opts.title || ("Test report · " + (module ? module.split("/").pop() : "go test")),
    module,
    command: metaExtra.command || null,
    startedAt: fmtLocal(run.firstIso),
    generatedAt: fmtLocal(new Date().toISOString()),
    wallSeconds: wall !== null ? Math.round(wall * 1000) / 1000 : (metaExtra.wallSeconds ?? null),
    goVersion: metaExtra.goVersion || null,
    goos: metaExtra.goos || null,
    goarch: metaExtra.goarch || null,
    gitBranch: metaExtra.gitBranch || null,
    gitCommit: metaExtra.gitCommit || null,
    gitDirty: metaExtra.gitDirty === "1" || metaExtra.gitDirty === "true" || metaExtra.gitDirty === true,
    host: metaExtra.host || os.hostname(),
    cpus: metaExtra.cpus || os.cpus().length || null,
    cwd: metaExtra.cwd || process.cwd(),
    sourceName: path.basename(opts.input),
    jsonlLines: run.lines,
    eventCount: run.events,
    parseErrors: run.parseErrors.length,
    flags: metaExtra.flags || null,
  };

  const payload = {
    meta,
    totals,
    packages: packagesOut,
    tests: testsOut,
    failures: leafFailures,
    allFailures: failures,
    flaky,
    skipped,
    buildFailures,
    slowest: leafSlowest.slice(0, opts.topSlow),
    distribution,
    coverage,
    baseline: null,
  };
  payload.baseline = buildBaseline(payload, opts);
  return payload;
}

function buildCoverage(packagesOut, opts, module) {
  const pkgs = packagesOut
    .filter((p) => p.coverage !== null)
    .map((p) => ({ name: p.name, short: p.short, pct: p.coverage }));
  const functions = [];
  let overall = null;
  let mode = null;

  if (opts.coverFunc && fs.existsSync(opts.coverFunc)) {
    for (const raw of fs.readFileSync(opts.coverFunc, "utf8").split("\n")) {
      const line = raw.replace(/\t/g, " ").replace(/\s{2,}/g, " ").trim();
      const tot = COVER_TOTAL_RE.exec(line);
      if (tot) {
        overall = parseFloat(tot[1]);
        continue;
      }
      const m = COVER_FUNC_RE.exec(line);
      if (m) {
        functions.push({
          file: module ? shortPkg(m.groups.file, module) : m.groups.file,
          line: Number(m.groups.line),
          func: m.groups.fn,
          pct: parseFloat(m.groups.pct),
        });
      }
    }
  }
  if (opts.coverProfile && fs.existsSync(opts.coverProfile)) {
    const head = fs.readFileSync(opts.coverProfile, "utf8").split("\n", 1)[0].trim();
    if (head.startsWith("mode:")) mode = head.slice(5).trim();
  }
  if (overall === null && pkgs.length) {
    overall = Math.round((pkgs.reduce((a, p) => a + p.pct, 0) / pkgs.length) * 100) / 100;
  }
  if (!pkgs.length && overall === null) return null;
  return { overall, mode, packages: pkgs, functions };
}

function buildBaseline(payload, opts) {
  if (!opts.baseline || !fs.existsSync(opts.baseline)) return null;
  let base;
  try {
    base = JSON.parse(fs.readFileSync(opts.baseline, "utf8"));
  } catch {
    return null;
  }
  const baseTests = base.tests || {};
  const now = new Map(payload.tests.map((t) => [t.id, t]));
  const bad = (s) => s === "fail" || s === "flaky" || s === "unknown";

  const newFailures = [...now.values()]
    .filter((t) => bad(t.status) && !bad((baseTests[t.id] || {}).status || "pass"))
    .map((t) => t.id).sort();
  const fixed = Object.keys(baseTests)
    .filter((id) => bad(baseTests[id].status) && now.has(id) && !bad(now.get(id).status)).sort();
  const newTests = [...now.keys()].filter((id) => !(id in baseTests)).sort();
  const removedTests = Object.keys(baseTests).filter((id) => !now.has(id)).sort();

  const slower = [];
  for (const t of now.values()) {
    const before = (baseTests[t.id] || {}).elapsed;
    const after = t.elapsed;
    if (before && after && after > Math.max(0.1, before * 2)) {
      slower.push({ name: t.name, before, after, factor: after / before });
    }
  }
  slower.sort((a, b) => b.factor - a.factor);

  return {
    name: path.basename(opts.baseline),
    when: (base.meta && base.meta.generatedAt) || base.generatedAt || null,
    totals: base.totals || {},
    newFailures,
    fixed,
    newTests,
    removedTests,
    slower: slower.slice(0, 20),
  };
}

// --------------------------------------------------------------------------- //
// Rendering
// --------------------------------------------------------------------------- //

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function safeJson(obj) {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

const NAV = [
  ["sec-summary", "Summary", ""],
  ["sec-failures", "Failures", "nav-failures"],
  ["sec-flaky", "Flaky", "nav-flaky"],
  ["sec-skipped", "Skipped", "nav-skipped"],
  ["sec-coverage", "Coverage", "nav-coverage"],
  ["sec-packages", "Packages", ""],
  ["sec-timing", "Timing", ""],
  ["sec-baseline", "Baseline", "nav-baseline"],
  ["sec-tests", "Tests", ""],
];

function renderHtml(payload, css, js, template) {
  const nav = NAV.map(([sid, label, nid]) =>
    `        <a href="#${sid}"${nid ? ` id="${nid}"` : ""}>${escapeHtml(label)}</a>`).join("\n");

  return template
    .replace("/*__CSS__*/", () => css)
    .replace("__NAV__", () => nav)
    .replace("/*__DATA__*/", () => safeJson(payload))
    .replace("/*__JS__*/", () => js);
}

function writeJunit(payload, file) {
  const esc = escapeHtml;
  const byPkg = new Map();
  for (const t of payload.tests) {
    if (!byPkg.has(t.pkg)) byPkg.set(t.pkg, []);
    byPkg.get(t.pkg).push(t);
  }
  const tt = payload.totals;
  const out = ['<?xml version="1.0" encoding="UTF-8"?>'];
  out.push(`<testsuites name="go test" tests="${tt.tests}" failures="${tt.failed + tt.flaky}" skipped="${tt.skipped}" time="${tt.testTimeSum.toFixed(3)}">`);
  for (const pkg of payload.packages) {
    const tests = byPkg.get(pkg.name) || [];
    const fails = tests.filter((t) => ["fail", "flaky", "unknown"].includes(t.status)).length;
    const skips = tests.filter((t) => t.status === "skip").length;
    out.push(`  <testsuite name="${esc(pkg.name)}" tests="${tests.length}" failures="${fails}" skipped="${skips}" time="${(pkg.elapsed || 0).toFixed(3)}">`);
    if (pkg.buildFail) {
      out.push(`    <testcase name="[build]" classname="${esc(pkg.name)}" time="0">`);
      out.push(`      <failure message="build failed">${esc(pkg.output.join("\n"))}</failure>`);
      out.push("    </testcase>");
    }
    for (const t of tests) {
      out.push(`    <testcase name="${esc(t.name)}" classname="${esc(t.pkg)}" time="${(t.elapsed || 0).toFixed(3)}">`);
      if (["fail", "flaky", "unknown"].includes(t.status)) {
        out.push(`      <failure message="${esc((t.reason || t.status).slice(0, 400))}">${esc(t.lines.join("\n"))}</failure>`);
      } else if (t.status === "skip") {
        out.push(`      <skipped message="${esc((t.reason || "skipped").slice(0, 400))}"/>`);
      }
      out.push("    </testcase>");
    }
    out.push("  </testsuite>");
  }
  out.push("</testsuites>");
  fs.writeFileSync(file, out.join("\n") + "\n");
}

function writeSummary(payload, file) {
  const m = payload.meta;
  const doc = {
    meta: {
      module: m.module, startedAt: m.startedAt, generatedAt: m.generatedAt,
      wallSeconds: m.wallSeconds, goVersion: m.goVersion, gitBranch: m.gitBranch,
      gitCommit: m.gitCommit, command: m.command,
    },
    totals: payload.totals,
    packages: Object.fromEntries(payload.packages.map((p) =>
      [p.name, { status: p.status, elapsed: p.elapsed, coverage: p.coverage }])),
    tests: Object.fromEntries(payload.tests.map((t) =>
      [t.id, { status: t.status, elapsed: t.elapsed, attempts: t.attempts }])),
  };
  fs.writeFileSync(file, JSON.stringify(doc, null, 1) + "\n");
}

// --------------------------------------------------------------------------- //
// CLI
// --------------------------------------------------------------------------- //

const USAGE = `Build an HTML report from \`go test -json\` output.

Usage: generate-report.mjs --input <run.jsonl> [options]

Options:
  -i, --input <file>      JSONL stream produced by \`go test -json\` (required)
  -o, --output <file>     HTML file to write (default: test-report.html)
      --title <text>      Report title
      --module <path>     Go module path (shortens package names, builds repro cmds)
      --meta K=V          Extra metadata, repeatable. Known keys: goVersion, goos,
                          goarch, gitBranch, gitCommit, gitDirty, command, host,
                          cpus, cwd, wallSeconds, flags
      --meta-json <file>  JSON file with the same keys
      --cover-func <file> Output of \`go tool cover -func=<profile>\`
      --cover-profile <f> Coverage profile (only its mode line is read)
      --baseline <file>   summary.json from a previous run, for delta reporting
      --summary-json <f>  Write a machine-readable summary (next run's --baseline)
      --junit <file>      Also write JUnit XML for CI
      --assets <dir>      Directory holding report.css / report.js / report.html
      --top-slow <n>      How many slow tests to chart (default 20)
      --quiet             Print only the output path
  -h, --help              Show this help
`;

function parseArgs(argv) {
  const opts = {
    input: null, output: "test-report.html", title: null, module: null,
    meta: [], metaJson: null, coverFunc: null, coverProfile: null,
    baseline: null, summaryJson: null, junit: null, assets: null,
    topSlow: 20, quiet: false,
  };
  const need = (i, flag) => {
    if (i + 1 >= argv.length) {
      console.error(`error: ${flag} needs a value`);
      process.exit(2);
    }
    return argv[i + 1];
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    switch (a) {
      case "-h": case "--help": process.stdout.write(USAGE); process.exit(0); break;
      case "-i": case "--input": opts.input = need(i, a); i++; break;
      case "-o": case "--output": opts.output = need(i, a); i++; break;
      case "--title": opts.title = need(i, a); i++; break;
      case "--module": opts.module = need(i, a); i++; break;
      case "--meta": opts.meta.push(need(i, a)); i++; break;
      case "--meta-json": opts.metaJson = need(i, a); i++; break;
      case "--cover-func": opts.coverFunc = need(i, a); i++; break;
      case "--cover-profile": opts.coverProfile = need(i, a); i++; break;
      case "--baseline": opts.baseline = need(i, a); i++; break;
      case "--summary-json": opts.summaryJson = need(i, a); i++; break;
      case "--junit": opts.junit = need(i, a); i++; break;
      case "--assets": opts.assets = need(i, a); i++; break;
      case "--top-slow": opts.topSlow = Number(need(i, a)); i++; break;
      case "--quiet": opts.quiet = true; break;
      default:
        if (a.startsWith("-")) {
          console.error(`error: unknown flag ${a}\n`);
          process.stdout.write(USAGE);
          process.exit(2);
        }
        if (!opts.input) opts.input = a;
    }
  }
  if (!opts.input) {
    console.error("error: --input is required\n");
    process.stdout.write(USAGE);
    process.exit(2);
  }
  return opts;
}

function collectMeta(opts) {
  const meta = {};
  if (opts.metaJson && fs.existsSync(opts.metaJson)) {
    Object.assign(meta, JSON.parse(fs.readFileSync(opts.metaJson, "utf8")));
  }
  for (const item of opts.meta) {
    const eq = item.indexOf("=");
    if (eq > 0) {
      const key = item.slice(0, eq).trim();
      const val = item.slice(eq + 1);
      if (val !== "") meta[key] = val;
    }
  }
  if (meta.cpus !== undefined) meta.cpus = Number(meta.cpus) || null;
  if (meta.wallSeconds !== undefined) meta.wallSeconds = Number(meta.wallSeconds) || null;
  return meta;
}

function main(argv) {
  const opts = parseArgs(argv);
  if (!fs.existsSync(opts.input)) {
    console.error(`error: input not found: ${opts.input}`);
    return 2;
  }
  const assetsDir = opts.assets || path.join(HERE, "..", "assets");
  let css, js, template;
  try {
    css = fs.readFileSync(path.join(assetsDir, "report.css"), "utf8");
    js = fs.readFileSync(path.join(assetsDir, "report.js"), "utf8");
    template = fs.readFileSync(path.join(assetsDir, "report.html"), "utf8");
  } catch (err) {
    console.error(`error: cannot read assets in ${assetsDir}: ${err.message}`);
    return 2;
  }

  const t0 = Date.now();
  const run = parseStream(opts.input);
  const payload = buildPayload(run, opts, collectMeta(opts));

  const outDir = path.dirname(path.resolve(opts.output));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(opts.output, renderHtml(payload, css, js, template));

  if (opts.summaryJson) writeSummary(payload, opts.summaryJson);
  if (opts.junit) writeJunit(payload, opts.junit);

  const t = payload.totals;
  if (opts.quiet) {
    console.log(path.resolve(opts.output));
  } else {
    const kb = (fs.statSync(opts.output).size / 1024).toFixed(0);
    console.log(`report:   ${path.resolve(opts.output)} (${kb} KB, ${((Date.now() - t0) / 1000).toFixed(2)}s)`);
    console.log(`tests:    ${t.tests} total · ${t.passed} pass · ${t.failed} fail · ${t.flaky} flaky · ${t.skipped} skip · pass rate ${t.passRate.toFixed(1)}%`);
    console.log(`packages: ${t.packages} (${t.pkgWithTests} with tests, ${t.pkgNoTests} without test files, ${t.buildFailures} build failures, ${t.pkgCached} cached)`);
    if (t.coverage !== null) console.log(`coverage: ${t.coverage.toFixed(1)}% (${t.covPkgs} packages)`);
    if (run.parseErrors.length) {
      console.error(`warning:  ${run.parseErrors.length} line(s) could not be parsed (first at line ${run.parseErrors[0][0]})`);
    }
    for (const id of payload.allFailures.slice(0, 10)) console.log(`  FAIL  ${id}`);
    for (const b of payload.buildFailures.slice(0, 10)) console.log(`  BUILD ${b.name}`);
  }
  return 0;
}

process.exit(main(process.argv.slice(2)));
