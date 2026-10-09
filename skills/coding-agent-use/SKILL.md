---
name: coding-agent-use
description: Delegate a bounded coding task to an external coding-agent CLI using role-configured models and task contracts. Use for repository exploration, diagnosis, implementation, testing, or independent review when external delegation is requested or useful.
---

# Coding Agent Use

Use the runner to delegate one bounded coding task. The YAML config defines agents and roles. Each role contains an ordered list of models with their agent and optional reasoning.

## Choose and run

1. Run `node /path/to/coding-agent-use/scripts/coding_agent.mjs catalog` to see role purposes and required task fields. Use `--config <path>` when the user has a project-specific config.
2. Choose the role by its configured purpose. The runner selects its configured models in order. Check CLI availability with `doctor` if needed.
3. Write a small JSON task file containing the role's required fields and relevant context. The objective and scope must come from the current request; config supplies the contract template, not the facts of the task.
4. Run the task and inspect `status`, `attempts`, `final_text`, and any session ID. A zero process exit code alone does not prove the requested outcome was achieved.
5. Resume a known session only with its returned `model_index`: pass both `--session-id <id>` and `--model-index <index>`. Use a new session when `fresh_session` is configured.

```bash
node /path/to/coding-agent-use/scripts/coding_agent.mjs run \
  --role implement \
  --cwd /path/to/repo --task-file /tmp/task.json
```

Default output is readable text. Add `--format json` when another program needs structured fields or backend events. `--dry-run` shows each model's generated command and prompt before execution.

For a long task, add `--background`. The runner returns a job ID immediately. Use `status --cwd <repo>` to list jobs, `result --cwd <repo> --job-id <id>` to retrieve output, and `cancel --cwd <repo> --job-id <id>` to stop a running job. Job records live under the user's state directory, grouped by workspace.

The runner always passes the selected model. It passes reasoning to Codex or Claude only when configured; AGY receives only the model ID. A fallback is attempted only after a command or model/capacity failure with no evidence that work began. Timeouts and task failures stop the chain. Every attempted model appears in the result.

## Configuration

The runner uses `--config`, then `CODING_AGENT_USE_CONFIG`, then `~/.config/coding-agent-use/config.yaml`, then the bundled default. Generate an editable full config with:

```bash
node /path/to/coding-agent-use/scripts/coding_agent.mjs init-config
```

Read [configuration](references/config.md) when adding or changing agents, role models, or contracts. Read [adapters](references/adapters.md) only when changing CLI integration. The runner enforces configured task fields; keep the task itself narrow and grounded in the user's request.
