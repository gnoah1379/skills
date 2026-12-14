#!/usr/bin/env node
/* Install or update otask on this machine (Windows, macOS, Linux). Needs Node.js >= 18, nothing else.

    node setup.js --list-vaults            # show Obsidian vaults found here, change nothing
    node setup.js --vault PATH [options]   # install / update

otask is an Obsidian plugin; this skill's plugin/ is its source (a Node project) and plugin/dist/
the built plugin, committed so installing needs only Node. Setup
  1. runs `otask init` from plugin/dist/: copies the plugin into <vault>/.obsidian/plugins/otask/
     and turns it on, creates the task folder and the config;
  2. puts an `otask` command on PATH that runs the vault's copy (<plugin>/otask.js), the CLI agents use;
  3. runs a health check.
Re-run it after updating the skill to update the vault's plugin. It never deletes tasks and keeps
the existing config unless an option overrides it. After changing the plugin's source, rebuild
first: cd plugin && npm install && npm run build
*/
"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const util = require("util");
const { spawnSync } = require("child_process");

const HERE = __dirname;
const SRC = path.join(HERE, "plugin", "dist", "otask.js");   // built by `npm run build` in plugin/
const IS_WIN = process.platform === "win32";
const NODE = process.execPath;
const MARK = "otask launcher (written by obsidian-tasks setup.js)";

const step = (m) => console.log(`\n== ${m}`);
function fail(m) {
  console.error(`setup: ${m}`);
  process.exit(1);
}

const HELP = `
options:
  --vault PATH     Obsidian vault folder (auto-detected when there is exactly one)
  --root NAME      folder inside the vault (default "Tasks")
  --agent NAME     default agent name for CLI calls on this machine (default claude)
  --user NAME      your name: owner of your own tasks and of edits made in Obsidian (default: login name)
  --human NAME     another person (not an agent) who can own tasks; repeatable
  --bin DIR        where to put the otask command (default ~/.local/bin)
  --force-link     replace an existing otask command that is not ours
  --add-to-path    Windows: append --bin to the user PATH
  --list-vaults    only list vaults, change nothing`;

function parseArgs(argv) {
  let v;
  try {
    v = util.parseArgs({
      args: argv,
      options: {
        vault: { type: "string" }, root: { type: "string" }, agent: { type: "string" }, user: { type: "string" },
        human: { type: "string", multiple: true, default: [] },
        bin: { type: "string", default: path.join(os.homedir(), ".local", "bin") },
        "force-link": { type: "boolean" }, "add-to-path": { type: "boolean" }, "list-vaults": { type: "boolean" },
        help: { type: "boolean", short: "h" },
      },
    }).values;
  } catch (e) {
    fail(`${e.message} (see --help)`);
  }
  if (v.help) {
    console.log(fs.readFileSync(__filename, "utf8").split("*/")[0].replace(/^#!.*\n\/\* ?/, "") + HELP);
    process.exit(0);
  }
  return { ...v, forceLink: v["force-link"], addToPath: v["add-to-path"], listVaults: v["list-vaults"] };
}

function otask(script, args, capture = false) {
  const r = spawnSync(NODE, [script, ...args], { stdio: capture ? "pipe" : "inherit", encoding: "utf8" });
  if (r.error) fail(String(r.error));
  return r;
}

/** True when `p` is a command we may replace: one of ours (old symlink, launcher) or a dangling link. */
function isOurs(p) {
  try {
    if (fs.lstatSync(p).isSymbolicLink()) {
      const t = fs.readlinkSync(p);
      return !fs.existsSync(path.resolve(path.dirname(p), t)) || /otask(\.py|\.js)?$/.test(t);
    }
    return fs.readFileSync(p, "utf8").includes(MARK);
  } catch {
    return false;
  }
}

function installCommand(engine, binDir, force, addToPath) {
  fs.mkdirSync(binDir, { recursive: true });
  const write = (p, body, mode) => {
    if ((fs.existsSync(p) || isLink(p)) && !force && !isOurs(p)) {
      console.log(`⚠ ${p} exists and is not otask's launcher; leaving it (use --force-link to replace).\n` +
                  `  You can always run: node "${engine}" ...`);
      return;
    }
    if (isLink(p) || fs.existsSync(p)) fs.unlinkSync(p);
    fs.writeFileSync(p, body, { encoding: "utf8", mode });
    console.log(`wrote ${p}`);
  };
  // A launcher (not a symlink) so the command works even where `node` is not on PATH (nvm, GUI shells).
  if (IS_WIN) {
    write(path.join(binDir, "otask.cmd"), `@echo off\r\nrem ${MARK}\r\n"${NODE}" "${engine}" %*\r\n`);
    const n = NODE.replace(/\\/g, "/"), e = engine.replace(/\\/g, "/");
    write(path.join(binDir, "otask"), `#!/bin/sh\n# ${MARK}\nexec "${n}" "${e}" "$@"\n`);   // Git Bash
  } else {
    write(path.join(binDir, "otask"),
      `#!/bin/sh\n# ${MARK}\n# Runs the otask CLI shipped in the vault's Obsidian plugin.\n` +
      `if [ -x "${NODE}" ]; then exec "${NODE}" "${engine}" "$@"; fi\nexec node "${engine}" "$@"\n`, 0o755);
  }
  const onPath = (process.env.PATH || "").split(path.delimiter).filter(Boolean)
    .some((p) => path.resolve(p.replace(/^~/, os.homedir())) === path.resolve(binDir));
  if (onPath) return;
  if (IS_WIN && addToPath) {
    const ps = "$p=[Environment]::GetEnvironmentVariable('Path','User'); " +
      `if (-not ($p -split ';' -contains '${binDir}')) { [Environment]::SetEnvironmentVariable('Path', ($p.TrimEnd(';') + ';${binDir}'), 'User') }`;
    spawnSync("powershell", ["-NoProfile", "-Command", ps], { stdio: "inherit" });
    console.log(`added ${binDir} to your user PATH (open a new terminal to pick it up)`);
  } else if (IS_WIN) {
    console.log(`⚠ ${binDir} is not on PATH. Re-run with --add-to-path, or add it in\n` +
                "  Settings → System → About → Advanced system settings → Environment Variables → Path");
  } else {
    const profile = (process.env.SHELL || "").endsWith("zsh") ? "~/.zshrc" : "~/.bashrc";
    console.log(`⚠ ${binDir} is not on PATH. Add this line to ${profile}:\n    export PATH="${binDir}:$PATH"`);
  }
}

function isLink(p) {
  try { return fs.lstatSync(p).isSymbolicLink(); } catch { return false; }
}

function main() {
  const a = parseArgs(process.argv.slice(2));

  step("1/4 Node.js");
  const major = Number(process.versions.node.split(".")[0]);
  if (major < 18) fail(`Node.js ${process.versions.node} is too old: otask needs 18 or newer (https://nodejs.org)`);
  console.log(`node ${process.version} (${NODE})`);
  if (!fs.existsSync(SRC)) fail(`missing ${SRC}: the plugin is not built. Run: cd "${path.join(HERE, "plugin")}" && npm install && npm run build`);

  if (a.listVaults) {
    step("Obsidian vaults on this machine");
    process.exit(otask(SRC, ["vaults"]).status || 0);
  }

  step("2/4 Install the otask plugin and the task folder in the vault (otask init)");
  const init = ["init"];
  for (const [flag, val] of [["--vault", a.vault], ["--root", a.root], ["--agent-default", a.agent], ["--user", a.user]]) {
    if (val) init.push(flag, val);
  }
  for (const h of a.human) init.push("--human", h);
  const r = otask(SRC, [...init, "--json"], true);
  if (r.status !== 0) {
    process.stderr.write(r.stderr || r.stdout || "");
    process.exit(1);
  }
  const info = JSON.parse(r.stdout);
  console.log(`✔ vault ${info.vault}, root ${info.root}/ (config ${info.config})`);
  console.log(`  you: ${info.user} (👤 tasks) · default agent: ${info.agent} (🤖 tasks, tag #agent)` +
              (info.humans && info.humans.length ? ` · people: ${info.humans.join(", ")}` : ""));
  console.log(`  plugin: ${info.plugin_dir}`);
  console.log(`  dashboard: ${info.dashboard}`);
  for (const w of info.warnings || []) console.log(`  ⚠ ${w}`);
  const engine = path.join(info.plugin_dir, "otask.js");
  if (!info.plugin_installed || !fs.existsSync(engine)) {
    fail(`the plugin was not installed into ${info.plugin_dir}. Is ${info.vault} an Obsidian vault (has .obsidian/)?`);
  }

  step("3/4 otask command");
  installCommand(engine, path.resolve(a.bin.replace(/^~/, os.homedir())), a.forceLink, a.addToPath);

  step("4/4 Check");
  otask(engine, ["env"]);
  console.log(`
Done. Next steps:
  • In Obsidian: Settings → Community plugins → make sure community plugins are on and "otask" is
    enabled (if Obsidian was open during setup, toggle it off/on or restart Obsidian).
  • Open the dashboard printed above (Tasks/Dashboard by default).
  • Add a task in Obsidian: ➕ ribbon icon, or Command palette → "otask: New task".
  • Create a project:  otask project add KEY "Name" -d "description" --repo <path-to-repo>
  • Inside that repo:  otask project link KEY
  • Your own task:     otask add "Call the vendor" -p KEY --for human
    Task for agents:   otask add "Write unit tests" -p KEY --for agent   (tagged #agent)
  • Your view:         otask brief --as <your name>
  • Everything in Obsidian is a Base view: adding, editing or dragging tasks updates it live.
    \`otask sync\` records timestamps/logs for edits made in Obsidian (any otask command does it too).
  • Other agents (Codex, …) use the same CLI with OTASK_AGENT=<name> or --as <name>.
  • If \`otask\` is not found yet: node "${engine}" <command>
  • After updating the skill, run this setup again to update the vault's plugin.
  Guide: ${path.join(HERE, "README.md")}`);
}

main();
