# Adapter reference

Config controls how many named agents exist. Each agent selects one built-in CLI adapter. Adding a new named Codex, Claude, or AGY agent requires only config; integrating a different CLI requires changes in `scripts/lib/adapters.mjs` and adapter validation in `scripts/lib/config.mjs`.

The CLI entrypoint is `scripts/coding_agent.mjs`. Config loading and validation live in `scripts/lib/config.mjs`; task selection and prompt construction in `task.mjs`; backend arguments and result parsing in `adapters.mjs`; discovery commands in `catalog.mjs`; task execution in `run.mjs`; background job state and control in `jobs.mjs`.

| Adapter | Invocation | Resume |
| --- | --- | --- |
| `codex` | `codex exec --json` | `codex exec resume <id>` |
| `claude` | `claude -p --output-format json` | `--resume <id>` |
| `agy` | `agy -p --output-format stream-json` | `--conversation <id>` |

The runner leaves each CLI's permission and sandbox mode at its own configured default. Role instructions guide the requested work but do not change backend permissions.

Every role model supplies a model ID, passed as `--model`. When configured, reasoning maps to Codex's `-c model_reasoning_effort="..."` or Claude Code's `--effort`. AGY sends only `--model` and checks a model's effort suffix against configured reasoning when both exist.

Codex JSONL, Claude JSON, and AGY stream JSON are parsed for final text, usage, and session IDs when present. A terminal success event is required for completion; partial response text is preserved on interrupted AGY runs. An AGY print timeout is reported as `timeout` even if its envelope says `SUCCESS`. If a resumed run returns a different conversation ID, the runner reports an error. Missing telemetry is returned as `null`, not guessed. Model fallback occurs only on recognizable preflight failures and is recorded in `attempts`.
