/* obsidian-tasks: task tracking for people and AI agents, inside Obsidian.
 *
 * The engine (src/otask.js) is bundled into this plugin and also built as dist/otask.js, the CLI
 * agents run (`obsidian-tasks ...`). Both use the same code, so task IDs, the vault lock shared with agents,
 * defaults and the task log are the same whoever adds a task.
 * styles.css colours the "… · Board" kanban views and trims the "… · Summary" tables.
 *
 * Source: the obsidian-tasks skill, plugin/ (a Node project: `npm install && npm run build`).
 * The skill's setup.js copies plugin/dist/ into <vault>/.obsidian/plugins/otask/.
 */
"use strict";

const { Plugin, Modal, Notice, Setting, PluginSettingTab, TFile } = require("obsidian");
const path = require("path");
const engine = require("./otask.js");

const DEFAULTS = {
  config: "",          // OTASK_CONFIG, when the install uses a non-default config
  user: "",            // your name in otask (created_by of tasks you add); empty = config's user
  root: "Tasks",
  openAfterCreate: true,
  lastProject: "",
};
const TYPES = ["task", "feature", "bug", "chore", "research", "docs", "epic"];
const PRIORITIES = [["P0", "🔥 P0 critical"], ["P1", "⏫ P1 high"], ["P2", "🔼 P2 medium"], ["P3", "🔽 P3 low"]];
const STATUSES = ["todo", "in-progress", "review", "blocked"];

class OtaskPlugin extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    this.addRibbonIcon("list-plus", "obsidian-tasks: new task", () => this.openNewTask());
    this.addCommand({ id: "new-task", name: "New task", callback: () => this.openNewTask() });
    this.addCommand({
      id: "sync",
      name: "Record edits made in Obsidian (obsidian-tasks sync)",
      callback: async () => {
        try {
          await this.run(["sync"]);
          new Notice("obsidian-tasks: synced");
        } catch (e) {
          new Notice("obsidian-tasks: " + e.message, 10000);
        }
      },
    });
    this.addSettingTab(new OtaskSettingTab(this.app, this));
  }

  /** Path of the CLI shipped next to this plugin (what the `obsidian-tasks` command runs). */
  cliPath() {
    return path.join(this.app.vault.adapter.getBasePath(), this.manifest.dir, "otask.js");
  }

  /** Run an obsidian-tasks command in-process; resolves with its stdout, rejects with its error message. */
  async run(args) {
    const s = this.settings;
    const env = Object.assign({}, process.env);
    if (s.config) env.OTASK_CONFIG = s.config;
    let out = "", err = "";
    const code = await engine.run(args, {
      env, cwd: this.app.vault.adapter.getBasePath(),
      out: (x) => { out += x; }, err: (x) => { err += x; },
    });
    if (code !== 0) throw new Error((err || out || `exit ${code}`).trim().replace(/^obsidian-tasks: /, ""));
    return out;
  }

  async runJson(args) {
    return JSON.parse(await this.run([...args, "--json"]));
  }

  /** Project of the note you are looking at (a project page or one of its tasks), if any. */
  activeProject() {
    const f = this.app.workspace.getActiveFile();
    const m = f && f.path.match(new RegExp("^" + this.settings.root.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "/Projects/([A-Z][A-Z0-9]{1,9})/"));
    return m ? m[1] : "";
  }

  async openNewTask() {
    let projects, labels;
    try {
      [projects, labels] = await Promise.all([this.runJson(["project", "list"]), this.runJson(["label", "list"])]);
    } catch (e) {
      new Notice("obsidian-tasks: " + e.message, 10000);
      return;
    }
    projects = projects.filter((p) => !["done", "archived"].includes(p.status));
    if (!projects.length) {
      new Notice("obsidian-tasks: no active project yet. Create one with: obsidian-tasks project add KEY \"Name\"", 10000);
      return;
    }
    const keys = projects.map((p) => p.key);
    const pick = [this.activeProject(), this.settings.lastProject].find((k) => keys.includes(k)) || keys[0];
    new NewTaskModal(this, projects, labels, pick).open();
  }

  async create(v) {
    const args = ["add", v.title, "-p", v.project, "--for", v.kind, "-t", v.type, "-P", v.priority, "-s", v.status];
    if (this.settings.user) args.push("--as", this.settings.user);
    if (v.assignee) args.push("-a", v.assignee);
    if (v.labels.length) args.push("-l", v.labels.join(","));
    if (v.due) args.push("--due", v.due);
    if (v.parent) args.push("--parent", v.parent);
    if (v.desc) args.push("-d", v.desc);
    const t = await this.runJson(args);
    this.settings.lastProject = v.project;
    await this.saveData(this.settings);
    new Notice(`obsidian-tasks: created ${t.id} · ${t.title}`);
    if (this.settings.openAfterCreate && t.path) {
      const vaultPath = this.app.vault.adapter.getBasePath ? this.app.vault.adapter.getBasePath() : "";
      const rel = t.path.replace(/\\/g, "/").replace(vaultPath.replace(/\\/g, "/") + "/", "");
      for (let i = 0; i < 20; i++) {          // the vault index may lag a moment behind the CLI
        const f = this.app.vault.getAbstractFileByPath(rel);
        if (f instanceof TFile) {
          await this.app.workspace.getLeaf("tab").openFile(f);
          break;
        }
        await new Promise((r) => setTimeout(r, 150));
      }
    }
    return t;
  }
}

class NewTaskModal extends Modal {
  constructor(plugin, projects, labels, project) {
    super(plugin.app);
    this.plugin = plugin;
    this.projects = projects;
    this.labels = labels;
    this.v = { title: "", project, kind: "human", type: "task", priority: "P2", status: "todo",
               assignee: "", labels: [], due: "", parent: "", desc: "" };
  }

  onOpen() {
    const { contentEl, v } = this;
    this.modalEl.addClass("otask-modal");
    this.titleEl.setText("New task");

    new Setting(contentEl).setName("Title").addText((t) => {
      t.setPlaceholder("What needs to be done?").onChange((x) => (v.title = x));
      t.inputEl.addClass("otask-title");
      setTimeout(() => t.inputEl.focus(), 0);
    });
    new Setting(contentEl).setName("Project").addDropdown((d) => {
      this.projects.forEach((p) => d.addOption(p.key, `${p.key} · ${p.name || ""}`));
      d.setValue(v.project).onChange((x) => { v.project = x; v.parent = ""; this.loadEpics(); });
    });
    new Setting(contentEl).setName("For").setDesc("👤 your own task, or 🤖 work for AI agents (tag #agent)")
      .addDropdown((d) => d.addOption("human", "👤 Me").addOption("agent", "🤖 Agents").setValue(v.kind)
        .onChange((x) => (v.kind = x)));
    new Setting(contentEl).setName("Type · Priority · Status")
      .addDropdown((d) => { TYPES.forEach((t) => d.addOption(t, t)); d.setValue(v.type).onChange((x) => (v.type = x)); })
      .addDropdown((d) => { PRIORITIES.forEach(([k, l]) => d.addOption(k, l)); d.setValue(v.priority).onChange((x) => (v.priority = x)); })
      .addDropdown((d) => { STATUSES.forEach((s) => d.addOption(s, s)); d.setValue(v.status).onChange((x) => (v.status = x)); });
    new Setting(contentEl).setName("Assignee").setDesc("optional: a person or an agent (e.g. claude); 'me' = you")
      .addText((t) => t.onChange((x) => (v.assignee = x.trim())));
    new Setting(contentEl).setName("Due").addText((t) => {
      t.inputEl.type = "date";
      t.onChange((x) => (v.due = x));
    });
    this.epicSetting = new Setting(contentEl).setName("Epic").setDesc("optional parent epic");
    this.epicDropdown = null;
    this.epicSetting.addDropdown((d) => { this.epicDropdown = d; d.onChange((x) => (v.parent = x)); });
    this.loadEpics();

    if (this.labels.length) {
      const ls = new Setting(contentEl).setName("Labels");
      const box = ls.controlEl.createDiv({ cls: "otask-labels" });
      this.labels.filter((l) => l.description !== "(unregistered)").forEach((l) => {
        const chip = box.createEl("button", { text: l.label, cls: "otask-chip", attr: { title: l.description || "" } });
        chip.onclick = (e) => {
          e.preventDefault();
          const i = v.labels.indexOf(l.label);
          if (i >= 0) v.labels.splice(i, 1); else v.labels.push(l.label);
          chip.toggleClass("is-on", i < 0);
        };
      });
    }
    const desc = new Setting(contentEl).setName("Description").setClass("otask-desc");
    desc.addTextArea((t) => { t.setPlaceholder("Markdown, optional").onChange((x) => (v.desc = x)); t.inputEl.rows = 5; });

    const go = new Setting(contentEl);
    go.addButton((b) => b.setButtonText("Cancel").onClick(() => this.close()));
    go.addButton((b) => { this.submitBtn = b; b.setButtonText("Create").setCta().onClick(() => this.submit()); });
    this.scope.register(["Mod"], "Enter", (e) => { e.preventDefault(); this.submit(); });
    contentEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.classList.contains("otask-title")) { e.preventDefault(); this.submit(); }
    });
  }

  async loadEpics() {
    const d = this.epicDropdown;
    if (!d) return;
    d.selectEl.empty();
    d.addOption("", "—");
    try {
      const epics = await this.plugin.runJson(["ls", "-p", this.v.project, "-t", "epic"]);
      epics.forEach((e) => d.addOption(e.id, `${e.id} · ${e.title}`));
    } catch (e) { /* no epics: keep "—" */ }
    d.setValue(this.v.parent || "");
  }

  async submit() {
    if (this.busy) return;
    if (!this.v.title.trim()) {
      new Notice("obsidian-tasks: the title is required");
      return;
    }
    this.busy = true;
    this.submitBtn.setDisabled(true).setButtonText("Creating…");
    try {
      await this.plugin.create(Object.assign({}, this.v, { title: this.v.title.trim() }));
      this.close();
    } catch (e) {
      new Notice("obsidian-tasks: " + e.message, 10000);
      this.submitBtn.setDisabled(false).setButtonText("Create");
      this.busy = false;
    }
  }

  onClose() {
    this.contentEl.empty();
  }
}

class OtaskSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    const s = this.plugin.settings;
    const save = () => this.plugin.saveData(s);
    containerEl.empty();
    containerEl.createEl("p", { text: "Filled in by setup (obsidian-tasks init). Agents use the same engine: the `obsidian-tasks` command runs " + this.plugin.cliPath() });
    new Setting(containerEl).setName("Config file").setDesc("OTASK_CONFIG; empty = the default config (~/.config/otask/config.yaml)")
      .addText((t) => t.setValue(s.config).onChange((x) => { s.config = x.trim(); save(); }));
    new Setting(containerEl).setName("Your name").setDesc("recorded as the creator of tasks you add here; empty = `user` in the config")
      .addText((t) => t.setValue(s.user).onChange((x) => { s.user = x.trim(); save(); }));
    new Setting(containerEl).setName("Open the task after creating it")
      .addToggle((t) => t.setValue(s.openAfterCreate).onChange((x) => { s.openAfterCreate = x; save(); }));
    new Setting(containerEl).setName("Check").setDesc("run `obsidian-tasks env`")
      .addButton((b) => b.setButtonText("Run").onClick(async () => {
        try {
          const out = await this.plugin.run(["env"]);
          new Notice(out.trim(), 15000);
        } catch (e) {
          new Notice("obsidian-tasks: " + e.message, 15000);
        }
      }));
  }
}

module.exports = OtaskPlugin;
