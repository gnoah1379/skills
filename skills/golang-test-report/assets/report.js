/* ==========================================================================
   Go test report - renderer.
   All aggregation happens in the generator (Python); this file only renders
   the precomputed payload and handles filtering, deep links and theming.
   ========================================================================== */
(function () {
  "use strict";

  var DATA = JSON.parse(document.getElementById("report-data").textContent);
  var M = DATA.meta, T = DATA.totals;
  var byId = {};
  DATA.tests.forEach(function (t) { byId[t.id] = t; });

  // ---------------------------------------------------------------- helpers
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }
  function q(id) { return document.getElementById(id); }
  function num(n) { return (n === null || n === undefined) ? "—" : Number(n).toLocaleString("en-US"); }
  function secs(v) {
    if (v === null || v === undefined) return "—";
    if (v === 0) return "0.00s";
    if (v < 0.001) return (v * 1000).toFixed(2) + "ms";
    if (v < 1) return (v * 1000).toFixed(0) + "ms";
    if (v < 60) return v.toFixed(2) + "s";
    var m = Math.floor(v / 60);
    return m + "m" + (v - m * 60).toFixed(0) + "s";
  }
  function pct(v, digits) { return v === null || v === undefined ? "—" : v.toFixed(digits === undefined ? 1 : digits) + "%"; }

  var LABEL = { pass: "Pass", fail: "Fail", skip: "Skip", flaky: "Flaky", buildfail: "Build fail", notests: "No tests", bench: "Bench" };
  function pill(status, extraCls) {
    var cls = LABEL[status] ? status : "muted";
    return el("span", "pill " + cls + (extraCls ? " " + extraCls : ""), LABEL[status] || status || "—");
  }
  function show(id, on) { var n = q(id); if (n) n.hidden = !on; }

  // Output line classification: go's own framing, t.Log locations, panics, stacks.
  function isFrame(l) { return /^\s*(===\s|---\s|ok\s{2}|\?\s{3}|PASS$|FAIL$|SKIP$|FAIL\s|coverage:)/.test(l); }
  function lineClass(l) {
    if (/^(panic|fatal error):/.test(l)) return "ln-panic";
    if (/^(goroutine\s|\s*\/|\t\/|created by\s|\s*[\w./]+\.go:\d+\s\+0x)/.test(l)) return "ln-stack";
    if (isFrame(l)) return "ln-frame";
    if (/\[Error\]|\bERROR\b|\bFAIL\b/.test(l)) return "ln-error";
    if (/\[Warn(ing)?\]|\bWARN\b/.test(l)) return "ln-warn";
    if (/^\s{2,}[\w./-]+\.go:\d+:/.test(l)) return "ln-loc";
    return "ln";
  }
  function outputPre(lines, mode, cls) {
    var shown = mode === "log" ? lines.filter(function (l) { return !isFrame(l); }) : lines;
    var pre = el("pre", "out" + (cls ? " " + cls : ""));
    if (!shown.length) {
      pre.appendChild(el("span", "ln-none", lines.length
        ? "No test-owned log lines — " + lines.length + " go test framing line(s) only."
        : "No output."));
      return pre;
    }
    shown.forEach(function (l, i) {
      pre.appendChild(el("span", lineClass(l), l));
      if (i < shown.length - 1) pre.appendChild(document.createTextNode("\n"));
    });
    return pre;
  }
  function copyBtn(text, label) {
    var b = el("button", "ghost", label || "Copy");
    b.type = "button";
    b.addEventListener("click", function () {
      var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = label || "Copy"; }, 1200); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
      } else { legacyCopy(text, done); }
    });
    return b;
  }
  function legacyCopy(text, done) {
    try {
      var ta = el("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); done();
    } catch (e) { /* selection fallback: the text is already user-selectable */ }
  }

  // ------------------------------------------------------------------- meta
  (function renderHeader() {
    q("title-line").textContent = M.title;
    var sub = q("subtitle");
    sub.textContent = "";
    sub.appendChild(document.createTextNode("Module "));
    sub.appendChild(el("code", null, M.module || "—"));
    if (M.command) {
      sub.appendChild(document.createTextNode(" · "));
      sub.appendChild(el("code", null, M.command));
    }

    var rows = [
      ["Started", M.startedAt || "—", false],
      ["Duration", M.wallSeconds !== null ? secs(M.wallSeconds) : "—", false],
      ["Go", (M.goVersion || "—") + (M.goos ? " · " + M.goos + "/" + M.goarch : ""), false],
      ["Git", M.gitCommit ? (M.gitBranch || "?") + " @ " + M.gitCommit + (M.gitDirty ? " (dirty)" : "") : "—", false],
      ["Host", (M.host || "—") + (M.cpus ? " · " + M.cpus + " CPU" : ""), false],
      ["Cache", T.pkgCached ? T.pkgCached + "/" + T.pkgWithTests + " packages from cache" : "", false]
    ];
    var envBox = q("env");
    rows.filter(function (r) { return r[1] && r[1] !== "—"; }).forEach(function (r) {
      var d = el("div");
      d.appendChild(el("div", "k", r[0]));
      d.appendChild(el("div", "v" + (r[2] ? " wrap-ok" : ""), r[1]));
      d.title = r[0] + ": " + r[1];
      envBox.appendChild(d);
    });

    var glyph = q("glyph");
    var bad = T.failed > 0 || T.buildFailures > 0;
    glyph.textContent = bad ? "✕" : "✓";
    if (bad) glyph.classList.add("is-fail");
    document.title = (bad ? "✕ " : "✓ ") + M.title;
  })();

  // ---------------------------------------------------------------- verdict
  (function renderVerdict() {
    var v = q("verdict"), bad = T.failed > 0 || T.buildFailures > 0, warn = !bad && (T.flaky > 0 || T.skipped > 0);
    if (bad) v.classList.add("is-fail"); else if (warn) v.classList.add("is-warn");
    q("v-badge").textContent = bad ? "FAIL" : warn ? "PASS*" : "PASS";
    var parts = [];
    if (T.buildFailures) parts.push(T.buildFailures + " package(s) failed to build");
    if (T.failed) parts.push(T.failed + " failed");
    if (T.flaky) parts.push(T.flaky + " flaky");
    if (T.skipped) parts.push(T.skipped + " skipped");
    q("v-title").textContent = bad
      ? parts.join(" · ")
      : "All " + num(T.tests) + " tests passed" + (warn ? " (" + parts.join(" · ") + ")" : "");
    var sub = num(T.tests) + " tests across " + T.pkgWithTests + " package(s)"
      + (T.pkgNoTests ? " (+" + T.pkgNoTests + " with no test files)" : "")
      + " · pass rate " + pct(T.passRate)
      + " · total test time " + secs(T.testTimeSum);
    if (T.coverage !== null && T.coverage !== undefined) sub += " · coverage " + pct(T.coverage);
    if (T.pkgCached) sub += " · " + T.pkgCached + " package(s) replayed from the build cache, so elapsed comes from that earlier run";
    q("v-sub").textContent = sub;
  })();

  // ------------------------------------------------------------------ tiles
  (function renderTiles() {
    var B = DATA.baseline;
    function delta(key, invert) {
      if (!B || !B.totals || B.totals[key] === undefined || B.totals[key] === null) return null;
      var d = T[key] - B.totals[key];
      if (Math.abs(d) < 0.05) return el("span", "delta flat", "±0");
      var worse = invert ? d < 0 : d > 0;
      var txt = Number.isInteger(d) ? String(d) : d.toFixed(1);
      return el("span", "delta " + (worse ? "up" : "down"), (d > 0 ? "+" : "") + txt);
    }
    var tiles = [
      { k: "Tests", v: num(T.tests), s: T.topLevel + " top-level · " + T.subtests + " sub-tests", c: "", d: delta("tests", true) },
      { k: "Pass rate", v: pct(T.passRate), s: num(T.passed) + " passed", c: "t-pass", d: delta("passRate", true) },
      { k: "Failed", v: num(T.failed), s: T.buildFailures ? T.buildFailures + " build failure(s)" : (T.failed ? "needs attention" : "none"), c: "t-fail", d: delta("failed") },
      { k: "Flaky", v: num(T.flaky), s: T.flaky ? "mixed pass/fail" : "none", c: "t-flaky", d: delta("flaky") },
      { k: "Skipped", v: num(T.skipped), s: T.skipped ? "reasons listed below" : "none", c: "t-skip", d: delta("skipped") },
      { k: "Packages", v: num(T.packages), s: T.pkgWithTests + " with tests · " + T.pkgNoTests + " without", c: "", d: null },
      { k: "Duration", v: secs(M.wallSeconds), s: "test elapsed sum " + secs(T.testTimeSum), c: "", d: null }
    ];
    if (T.coverage !== null && T.coverage !== undefined) {
      tiles.splice(5, 0, { k: "Coverage", v: pct(T.coverage), s: T.covPkgs + " package(s) measured", c: "", d: delta("coverage", true) });
    }
    var box = q("tiles");
    tiles.forEach(function (t) {
      var d = el("div", "tile " + t.c);
      d.appendChild(el("div", "k", t.k));
      var v = el("div", "v", t.v);
      if (t.d) v.appendChild(t.d);
      d.appendChild(v);
      d.appendChild(el("div", "s", t.s));
      box.appendChild(d);
    });
  })();

  // --------------------------------------------------------------- failures
  function failureCard(t, kind) {
    var card = el("details", "fail-card" + (kind === "build" ? " build" : kind === "flake" ? " flake" : ""));
    card.open = true;
    var s = el("summary");
    s.appendChild(pill(kind === "build" ? "buildfail" : t.status));
    s.appendChild(el("span", "f-name", t.name));
    s.appendChild(el("span", "f-pkg", t.pkgShort));
    var meta = el("div", "f-meta");
    if (t.attempts > 1) meta.appendChild(el("span", null, t.attempts + " runs"));
    if (t.loc) meta.appendChild(el("span", null, t.loc));
    meta.appendChild(el("span", null, secs(t.elapsed)));
    s.appendChild(meta);
    card.appendChild(s);

    var body = el("div", "fail-body");
    if (t.reason) {
      var r = el("div", "f-row");
      r.appendChild(el("span", "lbl", "Reason"));
      r.appendChild(el("span", "val", t.reason));
      body.appendChild(r);
    }
    if (t.statuses && t.statuses.length > 1) {
      var a = el("div", "f-row");
      a.appendChild(el("span", "lbl", "Result"));
      a.appendChild(el("span", "val", t.statuses.join(" → ")));
      body.appendChild(a);
    }
    if (t.repro) {
      var rp = el("div", "repro");
      rp.appendChild(el("span", "lbl", "Repro"));
      rp.appendChild(el("code", null, t.repro));
      rp.appendChild(copyBtn(t.repro, "Copy"));
      var link = el("a", "anchor", "#permalink");
      link.href = "#t=" + encodeURIComponent(t.id);
      link.style.opacity = "1";
      rp.appendChild(link);
      body.appendChild(rp);
    }
    body.appendChild(el("div", "out-label", kind === "build" ? "Build output" : "Output"));
    body.appendChild(outputPre(t.lines || [], "raw"));
    card.appendChild(body);
    return card;
  }

  (function renderFailures() {
    var host = q("failures-list"), n = 0;
    (DATA.buildFailures || []).forEach(function (b) {
      host.appendChild(failureCard({
        id: "build::" + b.name, name: b.name, pkgShort: "build failed", status: "buildfail",
        elapsed: null, attempts: 1, lines: b.lines, repro: b.repro, loc: b.loc, reason: b.reason
      }, "build"));
      n++;
    });
    DATA.failures.forEach(function (id) { host.appendChild(failureCard(byId[id])); n++; });
    var all = (DATA.buildFailures || []).map(function (b) { return b.repro; })
      .concat(DATA.failures.map(function (id) { return byId[id].repro; }))
      .filter(Boolean);
    var slot = q("copy-all-repro");
    if (slot && all.length) slot.replaceWith(copyBtn(all.join("\n"), "Copy all repro commands"));
    else if (slot) slot.hidden = true;
    show("sec-failures", n > 0);
    q("nav-failures").hidden = n === 0;
    q("failures-count").textContent = n + " item(s)" +
      (T.failuresFolded ? " (+" + T.failuresFolded + " parent test(s) failing only because a sub-test failed)" : "");
  })();

  (function renderFlaky() {
    var host = q("flaky-list");
    DATA.flaky.forEach(function (id) { host.appendChild(failureCard(byId[id], "flake")); });
    show("sec-flaky", DATA.flaky.length > 0);
    q("nav-flaky").hidden = DATA.flaky.length === 0;
  })();

  (function renderSkipped() {
    var rows = DATA.skipped.map(function (id) { return byId[id]; });
    show("sec-skipped", rows.length > 0);
    q("nav-skipped").hidden = rows.length === 0;
    if (!rows.length) return;
    var tb = q("skipped-body");
    rows.forEach(function (t) {
      var tr = el("tr");
      var td = el("td", "mono name", t.name);
      td.title = t.name;
      tr.appendChild(td);
      tr.appendChild(el("td", "mono", t.pkgShort));
      tr.appendChild(el("td", null, t.reason || "—"));
      tr.appendChild(el("td", "num", secs(t.elapsed)));
      tb.appendChild(tr);
    });
  })();

  (function navCounts() {
    [["nav-failures", (DATA.failures || []).length + (DATA.buildFailures || []).length],
     ["nav-flaky", DATA.flaky.length],
     ["nav-skipped", DATA.skipped.length]].forEach(function (pair) {
      var a = q(pair[0]);
      if (!a || !pair[1]) return;
      a.appendChild(el("span", "n", pair[1]));
    });
  })();

  // --------------------------------------------------------------- coverage
  (function renderCoverage() {
    var cov = DATA.coverage;
    var has = cov && cov.packages && cov.packages.length;
    show("sec-coverage", !!has);
    q("nav-coverage").hidden = !has;
    if (!has) return;
    q("coverage-meta").textContent = "Overall " + pct(cov.overall) + (cov.mode ? " · mode " + cov.mode : "") +
      (cov.functions && cov.functions.length ? " · " + cov.functions.length + " functions" : "");
    var host = q("coverage-bars");
    cov.packages.slice().sort(function (a, b) { return (a.pct === null) - (b.pct === null) || a.pct - b.pct; }).forEach(function (p) {
      var row = el("div", "bar-row");
      var nm = el("div", "nm", p.short || p.name);
      nm.title = p.name;
      row.appendChild(nm);
      var track = el("div", "track");
      var fill = el("span", p.pct === null ? "" : p.pct >= 80 ? "good" : p.pct >= 50 ? "warn" : "bad");
      fill.style.width = (p.pct === null ? 0 : Math.max(1, p.pct)) + "%";
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(el("div", "val", p.pct === null ? "n/a" : pct(p.pct)));
      host.appendChild(row);
    });
    if (cov.functions && cov.functions.length) {
      var worst = cov.functions.filter(function (f) { return f.pct < 100; })
        .sort(function (a, b) { return a.pct - b.pct; }).slice(0, 25);
      if (worst.length) {
        var tb = q("cov-func-body");
        worst.forEach(function (f) {
          var tr = el("tr");
          tr.appendChild(el("td", "mono name", f.func));
          var loc = el("td", "mono", f.file + ":" + f.line);
          loc.title = f.file + ":" + f.line;
          tr.appendChild(loc);
          tr.appendChild(el("td", "num" + (f.pct === 0 ? " zero" : ""), pct(f.pct)));
          tb.appendChild(tr);
        });
        q("cov-func-wrap").hidden = false;
      }
    }
  })();

  // --------------------------------------------------------------- packages
  var sortState = { key: "name", dir: 1 };
  function renderPackages() {
    var tb = q("pkg-body");
    tb.textContent = "";
    var rows = DATA.packages.slice().sort(function (a, b) {
      var k = sortState.key, av, bv;
      if (k === "name") { av = a.short; bv = b.short; }
      else if (k === "status") { av = a.status; bv = b.status; }
      else if (k === "coverage") { av = a.coverage === null ? -1 : a.coverage; bv = b.coverage === null ? -1 : b.coverage; }
      else if (k === "pass" || k === "fail" || k === "flaky" || k === "skip") { av = a.counts[k]; bv = b.counts[k]; }
      else { av = a[k] === null || a[k] === undefined ? -1 : a[k]; bv = b[k] === null || b[k] === undefined ? -1 : b[k]; }
      if (typeof av === "string") return sortState.dir * av.localeCompare(bv);
      return sortState.dir * (av - bv);
    });
    rows.forEach(function (p) {
      var tr = el("tr");
      var name = el("td", "mono name");
      var a = el("a", null, p.short);
      a.href = "#t=" + encodeURIComponent(p.name + "::");
      a.title = p.name;
      name.appendChild(a);
      tr.appendChild(name);

      var st = el("td");
      st.appendChild(pill(p.buildFail ? "buildfail" : p.status));
      if (p.cached) { var c = pill("muted", "tiny"); c.textContent = "cached"; c.title = "Replayed from go test's build cache"; st.appendChild(document.createTextNode(" ")); st.appendChild(c); }
      tr.appendChild(st);

      [["top", p.top], ["subtests", p.subtests], ["pass", p.counts.pass], ["fail", p.counts.fail],
       ["flaky", p.counts.flaky], ["skip", p.counts.skip]].forEach(function (pair) {
        tr.appendChild(el("td", "num" + (pair[1] ? "" : " zero"), pair[1] ? num(pair[1]) : "—"));
      });
      tr.appendChild(el("td", "num", p.coverage === null ? "—" : pct(p.coverage)));
      tr.appendChild(el("td", "num", secs(p.elapsed)));
      tb.appendChild(tr);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll("#pkg-table thead th"), function (th) {
    th.addEventListener("click", function () {
      var k = th.getAttribute("data-key");
      if (!k) return;
      sortState.dir = sortState.key === k ? -sortState.dir : (k === "name" || k === "status" ? 1 : -1);
      sortState.key = k;
      Array.prototype.forEach.call(document.querySelectorAll("#pkg-table thead th"), function (o) { o.removeAttribute("aria-sort"); });
      th.setAttribute("aria-sort", sortState.dir === 1 ? "ascending" : "descending");
      renderPackages();
    });
  });
  renderPackages();

  // ----------------------------------------------------------------- timing
  (function renderTiming() {
    var host = q("slowest"), max = DATA.slowest.length ? DATA.slowest[0].elapsed : 0;
    DATA.slowest.forEach(function (s) {
      var t = byId[s.id] || s;
      var row = el("div", "bar-row");
      var nm = el("div", "nm");
      var a = el("a", null, t.name);
      a.href = "#t=" + encodeURIComponent(t.id);
      nm.appendChild(a);
      nm.appendChild(el("span", "pkg", "  " + t.pkgShort));
      nm.title = t.name + " — " + t.pkg;
      row.appendChild(nm);
      var track = el("div", "track");
      var fill = el("span");
      fill.style.width = (max > 0 ? Math.max(1.5, (s.elapsed / max) * 100) : 0) + "%";
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(el("div", "val", secs(s.elapsed)));
      host.appendChild(row);
    });
    var dbox = q("dist"), dmax = 0;
    DATA.distribution.forEach(function (b) { dmax = Math.max(dmax, b.count); });
    DATA.distribution.forEach(function (b) {
      var d = el("div");
      d.appendChild(el("div", "b-k", b.label));
      d.appendChild(el("div", "b-v", num(b.count)));
      var bar = el("div", "b-bar");
      bar.style.width = (dmax ? Math.max(2, (b.count / dmax) * 100) : 0) + "%";
      d.appendChild(bar);
      dbox.appendChild(d);
    });
  })();

  // --------------------------------------------------------------- baseline
  (function renderBaseline() {
    var B = DATA.baseline;
    show("sec-baseline", !!B);
    q("nav-baseline").hidden = !B;
    if (!B) return;
    q("baseline-meta").textContent = "vs " + B.name + (B.when ? " (" + B.when + ")" : "");
    var groups = [
      ["New failures", B.newFailures, "fail"],
      ["Fixed", B.fixed, "pass"],
      ["New tests", B.newTests, "muted"],
      ["Gone", B.removedTests, "muted"]
    ];
    var host = q("baseline-groups");
    groups.forEach(function (g) {
      var box = el("div", "card pad");
      var h = el("div", "sec-head");
      h.appendChild(el("h2", null, g[0]));
      h.appendChild(el("span", "hint", g[1].length + " test(s)"));
      box.appendChild(h);
      if (!g[1].length) { box.appendChild(el("div", "hint", "None")); }
      else {
        var ul = el("div");
        g[1].slice(0, 40).forEach(function (nameOrId) {
          var t = byId[nameOrId];
          var line = el("div", "bar-row");
          var nm = el("div", "nm", t ? t.name : nameOrId);
          nm.title = t ? t.pkg + " · " + t.name : nameOrId;
          line.appendChild(nm);
          line.appendChild(el("div"));
          line.appendChild(el("div", "val", t ? secs(t.elapsed) : ""));
          ul.appendChild(line);
        });
        if (g[1].length > 40) ul.appendChild(el("div", "hint", "… and " + (g[1].length - 40) + " more"));
        box.appendChild(ul);
      }
      host.appendChild(box);
    });
    if (B.slower && B.slower.length) {
      var tb = q("slower-body");
      B.slower.forEach(function (s) {
        var tr = el("tr");
        tr.appendChild(el("td", "mono name", s.name));
        tr.appendChild(el("td", "num", secs(s.before)));
        tr.appendChild(el("td", "num", secs(s.after)));
        tr.appendChild(el("td", "num", "+" + (s.factor).toFixed(1) + "×"));
        tb.appendChild(tr);
      });
      q("slower-wrap").hidden = false;
    }
  })();

  // ------------------------------------------------------------- test tree
  var filter = "all", logMode = "raw", renderCap = 400, capped = false;
  var testsWithLog = DATA.tests.filter(function (t) { return t.hasLog; }).length;
  var childrenOf = {};
  DATA.tests.forEach(function (t) {
    var key = t.parent === null ? "@" + t.pkg : t.parent;
    (childrenOf[key] = childrenOf[key] || []).push(t);
  });

  function statusMatch(t) {
    if (filter === "all") return true;
    if (filter === "log") return t.hasLog;
    if (filter === "fail") return t.status === "fail";
    if (filter === "flaky") return t.status === "flaky";
    if (filter === "skip") return t.status === "skip";
    return true;
  }
  function subtreeMatch(t, needle) {
    var self = statusMatch(t) && (!needle || t.name.toLowerCase().indexOf(needle) !== -1);
    if (self) return true;
    return (childrenOf[t.id] || []).some(function (c) { return subtreeMatch(c, needle); });
  }

  function nodeRow(t, depth, needle, forceOpen) {
    var kids = (childrenOf[t.id] || []).filter(function (c) { return subtreeMatch(c, needle); });
    var hasBody = kids.length > 0 || (t.lines && t.lines.length > 0);
    var wrap;

    if (!hasBody) {
      wrap = el("div", "leaf d" + depth);
      wrap.id = "n-" + t.dom;
      wrap.appendChild(pill(t.status));
      var nm0 = el("div", "t-name", t.short);
      nm0.title = t.name;
      wrap.appendChild(nm0);
      wrap.appendChild(metaBox(t));
      return wrap;
    }

    wrap = el("details", "node d" + depth);
    wrap.id = "n-" + t.dom;
    if (forceOpen === true || (forceOpen === undefined && (needle || filter !== "all") && depth < 3)) wrap.open = true;
    var s = el("summary");
    s.appendChild(el("span", "caret", "▶"));
    s.appendChild(pill(t.status));
    var nm = el("span", "t-name", t.short);
    nm.title = t.name;
    s.appendChild(nm);
    if (t.hasLog) { var lg = pill("log", "tiny"); lg.textContent = "log"; lg.title = "Test has its own log output"; s.appendChild(lg); }
    s.appendChild(metaBox(t, kids.length));
    wrap.appendChild(s);

    var body = el("div", "kids");
    kids.forEach(function (c) { body.appendChild(nodeRow(c, depth + 1, needle, forceOpen)); });
    if (t.lines && t.lines.length) {
      var lbl = el("div", "out-label", kids.length ? "Output (this test)" : "Output");
      if (t.repro) { lbl.appendChild(copyBtn(t.repro, "copy repro")); }
      body.appendChild(lbl);
      body.appendChild(outputPre(t.lines, logMode, "tight"));
    }
    wrap.appendChild(body);
    return wrap;
  }
  function metaBox(t, kidCount) {
    var m = el("div", "t-meta");
    if (t.attempts > 1) { var a = pill("muted", "tiny"); a.textContent = t.attempts + "×"; a.title = t.attempts + " runs (-count)"; m.appendChild(a); }
    if (kidCount) m.appendChild(el("span", "t-el", kidCount + " sub"));
    m.appendChild(el("span", "t-el", secs(t.elapsed)));
    var link = el("a", "anchor", "#");
    link.href = "#t=" + encodeURIComponent(t.id);
    link.title = "Link to this test";
    link.addEventListener("click", function (e) { e.stopPropagation(); });
    m.appendChild(link);
    return m;
  }

  function renderTree(forceOpen, showAll) {
    var host = q("tree");
    host.textContent = "";
    var needle = q("q").value.trim().toLowerCase();
    var shownTests = 0, shownPkgs = 0, budget = showAll ? Infinity : renderCap;
    capped = false;

    DATA.packages.forEach(function (p) {
      if (!p.tests) return;
      var roots = (childrenOf["@" + p.name] || []).filter(function (t) { return subtreeMatch(t, needle); });
      var pkgHit = needle && p.name.toLowerCase().indexOf(needle) !== -1;
      if (pkgHit) roots = (childrenOf["@" + p.name] || []).filter(statusMatch);
      if (!roots.length) return;
      if (shownTests >= budget) { capped = true; return; }
      shownPkgs++;

      var d = el("details", "pk");
      d.id = "n-" + p.dom;
      if (forceOpen === true || (forceOpen === undefined && (needle || filter !== "all"))) d.open = true;
      var s = el("summary");
      s.appendChild(el("span", "caret", "▶"));
      s.appendChild(pill(p.buildFail ? "buildfail" : p.status));
      s.appendChild(el("span", "sname", p.short));
      if (p.cached) { var c = pill("muted", "tiny"); c.textContent = "cached"; s.appendChild(c); }
      s.appendChild(el("span", "cnt", roots.length + " test · " + secs(p.elapsed) +
        (p.coverage === null ? "" : " · cov " + pct(p.coverage))));
      d.appendChild(s);

      if (p.output && p.output.length) {
        d.appendChild(el("div", "out-label", "Package output"));
        d.appendChild(outputPre(p.output, logMode, "tight"));
      }
      roots.forEach(function (t) {
        if (shownTests >= budget) { capped = true; return; }
        d.appendChild(nodeRow(t, 1, needle, forceOpen));
        shownTests++;
      });
      host.appendChild(d);
    });

    if (!shownTests) host.appendChild(el("div", "empty", "No tests match the current filter."));
    q("tree-count").textContent = shownTests + "/" + T.topLevel + " top-level tests · " + shownPkgs + " package(s)" +
      (testsWithLog ? " · " + testsWithLog + " with log" : "") +
      (capped ? " · render limited" : "");
    q("show-all").hidden = !capped;
  }

  var fbtns = {
    all: q("f-all"), fail: q("f-fail"), flaky: q("f-flaky"), skip: q("f-skip"), log: q("f-log")
  };
  Object.keys(fbtns).forEach(function (k) {
    if (!fbtns[k]) return;
    fbtns[k].addEventListener("click", function () {
      filter = k;
      Object.keys(fbtns).forEach(function (j) { if (fbtns[j]) fbtns[j].setAttribute("aria-pressed", String(j === k)); });
      renderTree();
    });
  });
  var mbtns = { raw: q("m-raw"), log: q("m-log") };
  Object.keys(mbtns).forEach(function (k) {
    mbtns[k].addEventListener("click", function () {
      logMode = k;
      Object.keys(mbtns).forEach(function (j) { mbtns[j].setAttribute("aria-pressed", String(j === k)); });
      renderTree();
    });
  });
  var timer = null;
  q("q").addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { renderTree(); }, 110);
  });
  q("expand").addEventListener("click", function () { renderTree(true); });
  q("collapse").addEventListener("click", function () { renderTree(false); });
  q("show-all").addEventListener("click", function () { renderTree(undefined, true); });
  if (T.failed > 0 || T.flaky > 0) { filter = "fail"; if (fbtns.fail) { fbtns.fail.setAttribute("aria-pressed", "true"); fbtns.all.setAttribute("aria-pressed", "false"); } }
  renderTree();

  // ------------------------------------------------------------- deep links
  function openTo(id) {
    var t = byId[id];
    var domId = null;
    if (t) {
      // open every ancestor so the target is visible
      var chain = [], cur = t;
      while (cur) { chain.push(cur); cur = cur.parent ? byId[cur.parent] : null; }
      var pkg = DATA.packages.filter(function (p) { return p.name === t.pkg; })[0];
      if (pkg) { var pn = q("n-" + pkg.dom); if (pn) pn.open = true; }
      chain.reverse().forEach(function (n) { var e = q("n-" + n.dom); if (e && e.tagName === "DETAILS") e.open = true; });
      domId = "n-" + t.dom;
    } else {
      var pkgName = id.replace(/::$/, "");
      var p = DATA.packages.filter(function (x) { return x.name === pkgName; })[0];
      if (p) { var e2 = q("n-" + p.dom); if (e2) { e2.open = true; domId = "n-" + p.dom; } }
    }
    if (!domId) return;
    var target = q(domId);
    if (!target) return;
    target.scrollIntoView({ block: "center" });
    target.classList.add("target-flash");
    setTimeout(function () { target.classList.remove("target-flash"); }, 1500);
  }
  function handleHash() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (h.indexOf("t=") !== 0) return;
    var id = h.slice(2);
    filter = "all";
    Object.keys(fbtns).forEach(function (j) { if (fbtns[j]) fbtns[j].setAttribute("aria-pressed", String(j === "all")); });
    q("q").value = "";
    renderTree(false);
    openTo(id);
  }
  window.addEventListener("hashchange", handleHash);
  if (location.hash.indexOf("#t=") === 0) handleHash();

  // ------------------------------------------------------------------ theme
  (function theme() {
    var btn = q("theme"), modes = ["auto", "light", "dark"], cur = 0;
    try { var st = localStorage.getItem("gtr-theme"); if (st) cur = Math.max(0, modes.indexOf(st)); } catch (e) { }
    function apply() {
      var m = modes[cur];
      if (m === "auto") document.documentElement.removeAttribute("data-theme");
      else document.documentElement.setAttribute("data-theme", m);
      btn.textContent = m === "auto" ? "◐ Auto" : m === "light" ? "☀ Light" : "☾ Dark";
      btn.title = "Theme: " + m;
      try { localStorage.setItem("gtr-theme", m); } catch (e) { }
    }
    btn.addEventListener("click", function () { cur = (cur + 1) % modes.length; apply(); });
    apply();
  })();

  // ------------------------------------------------------------- scrollspy
  (function scrollspy() {
    var links = Array.prototype.slice.call(document.querySelectorAll("nav.jump a"));
    var targets = links.map(function (a) { return q(a.getAttribute("href").slice(1)); }).filter(Boolean);
    if (!("IntersectionObserver" in window) || !targets.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-70px 0px -70% 0px" });
    targets.forEach(function (t) { io.observe(t); });
  })();

  // ------------------------------------------------------------- shortcuts
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") {
      if (e.key === "Escape") { e.target.value = ""; renderTree(); e.target.blur(); }
      return;
    }
    if (e.key === "/") { e.preventDefault(); q("q").focus(); }
    else if (e.key === "f" && fbtns.fail) { fbtns.fail.click(); q("sec-tests").scrollIntoView(); }
    else if (e.key === "a") { fbtns.all.click(); }
    else if (e.key === "e") { q("expand").click(); }
    else if (e.key === "c") { q("collapse").click(); }
    else if (e.key === "t") { q("theme").click(); }
  });
})();
