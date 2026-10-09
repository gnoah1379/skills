# Configuration

The config is YAML. The bundled starter is [`config/default.yaml`](../config/default.yaml). A personal or explicit config replaces it. Resolution order: `--config`, `CODING_AGENT_USE_CONFIG`, `~/.config/coding-agent-use/config.yaml`, bundled default. Config paths must end in `.yaml`.

## Sections

- `agents.<name>`: `adapter` (`codex`, `claude`, or `agy`) and executable `command`.
- `roles.<name>`: `description`, `fresh_session`, `instructions`, `models`, and `contract`.
- `roles.<name>.models`: an ordered list. Each entry has `agent` (a configured agent name), `model` (CLI model ID or alias), and optional `reasoning`. The first entry is preferred; later entries are fallbacks. An effort label such as `high` applies within its CLI and is not a cross-agent capability rank.
- `roles.<name>.contract.required`: required task-object keys. `deliver`: requested outputs.

For example:

```yaml
agents:
  codex:
    adapter: codex
    command: codex
  claude:
    adapter: claude
    command: claude

roles:
  repair-tests:
    description: Repair only failing test code
    fresh_session: false
    instructions:
      - Edit test files only and run the focused suite.
    models:
      - agent: codex
        model: gpt-6-sol
        reasoning: high
      - agent: claude
        model: opus
    contract:
      required: [objective, test_paths, acceptance_criteria]
      deliver: [Changed test files, Test commands and results]
```

The runner always sends the selected model ID. It sends reasoning to Codex or Claude only when configured. AGY receives only the model ID; if AGY reasoning is configured and the model ID has a recognized effort suffix, the values must agree. Role instructions guide the task but do not set backend permissions. `fresh_session: true` rejects `--session-id`.

Fallback is attempted only when the command cannot start or a model/capacity failure is reported before any work is observed. Timeouts, task failures, and failures after work began stop the chain. Results include every attempt and the selected `model_index`. To resume, pass `--session-id <id> --model-index <model_index>`; resume uses exactly one model. Keep model order stable while sessions from that role remain in use. `--model-index <number>` can also select one model for a new session.

Older JSON or TOML configs and `agents.<name>.models` catalogs need conversion to YAML `roles.<name>.models` entries. Remove obsolete `profiles`, `default_model`, and role `access` fields. `init-config --output <path.yaml>` creates a fresh template at a new path.

## Task files

`run` accepts `--task-file <path>` containing a JSON object. Required keys come from the selected role's contract; extra keys provide context. For example:

```json
{
  "objective": "Fix the request validation bug",
  "scope": "src/validation and its tests",
  "acceptance_criteria": "Invalid IDs return 400; focused tests pass",
  "constraints": "Keep the public API unchanged"
}
```

Run `catalog` after editing config to see roles and required fields. Use `catalog --format json` for structured output and `doctor` to check configured commands. Model availability depends on the installed CLI and account.
