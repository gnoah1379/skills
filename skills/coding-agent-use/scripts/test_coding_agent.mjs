import test from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseResult } from './lib/adapters.mjs';
import yaml from './vendor/js-yaml.cjs';

const entry = fileURLToPath(new URL('./coding_agent.mjs', import.meta.url));
const defaultConfig = fileURLToPath(new URL('../config/default.yaml', import.meta.url));
function cli(...args) { return spawnSync(process.execPath, [entry, ...args], { encoding: 'utf8' }); }
function cliEnv(env, ...args) { return spawnSync(process.execPath, [entry, ...args], { encoding: 'utf8', env: { ...process.env, ...env } }); }
function fixture(fn) {
  const dir = mkdtempSync(join(tmpdir(), 'coding-agent-use-'));
  try { return fn(dir); } finally { rmSync(dir, { recursive: true, force: true }); }
}
function writeJson(path, value) { writeFileSync(path, JSON.stringify(value)); }
function writeConfig(path, value) { writeFileSync(path, yaml.dump(value)); }
function fake(path, body) { writeFileSync(path, `#!/bin/sh\n${body}\n`); chmodSync(path, 0o755); }
function configWith(models, commands = {}) {
  const agents = Object.fromEntries(Object.entries(commands).map(([name, command]) => [name, { adapter: name, command }]));
  return { agents, roles: { work: { description: 'Do one bounded task', fresh_session: false,
    models, instructions: ['Report evidence.'], contract: { required: ['objective'], deliver: ['Result'] } } } };
}
function taskPaths(dir, config) {
  const configFile = join(dir, 'config.yaml');
  const taskFile = join(dir, 'task.json');
  writeConfig(configFile, config);
  writeJson(taskFile, { objective: 'Check one thing' });
  return { configFile, taskFile };
}

test('catalog exposes roles and contracts without agent or model details', () => {
  const proc = cli('catalog', '--config', defaultConfig, '--format', 'json');
  assert.equal(proc.status, 0, proc.stderr);
  const data = JSON.parse(proc.stdout);
  assert.deepEqual(Object.keys(data), ['roles']);
  assert.deepEqual(Object.keys(data.roles.implement), ['description', 'fresh_session', 'required', 'deliver']);
  assert.deepEqual(data.roles.implement.required, ['objective', 'scope', 'acceptance_criteria']);
  assert.doesNotMatch(cli('catalog', '--config', defaultConfig).stdout, /gpt-6|gemini|codex|claude/);
});

test('init-config writes the new schema without overwriting implicitly', () => fixture(dir => {
  const path = join(dir, 'config.yaml');
  const created = cli('init-config', '--output', path, '--format', 'json');
  assert.equal(created.status, 0, created.stderr);
  assert.deepEqual(yaml.load(readFileSync(path, 'utf8')), yaml.load(readFileSync(defaultConfig, 'utf8')));
  assert.notEqual(cli('init-config', '--output', path).status, 0);
}));

test('custom roles validate models, contracts, and obsolete model catalogs', () => fixture(dir => {
  const config = configWith([{ agent: 'codex', model: 'custom-id', reasoning: 'high' }], { codex: 'codex' });
  config.roles.work.contract.required.push('scope');
  const { configFile, taskFile } = taskPaths(dir, config);
  writeJson(taskFile, { objective: 'Check one thing', scope: 'src/parser' });
  const dry = cli('run', '--config', configFile, '--role', 'work', '--task-file', taskFile, '--dry-run', '--format', 'json');
  assert.equal(dry.status, 0, dry.stderr);
  const plan = JSON.parse(dry.stdout);
  assert.equal(plan.models.length, 1);
  assert.equal(plan.models[0].model, 'custom-id');
  assert.ok(plan.models[0].argv.includes('model_reasoning_effort="high"'));
  assert.match(plan.models[0].argv.at(-1), /scope: src\/parser/);
  writeJson(taskFile, { objective: 'Check one thing' });
  assert.match(cli('run', '--config', configFile, '--role', 'work', '--task-file', taskFile, '--dry-run').stderr, /scope/);

  config.roles.work.models[0].agent = 'missing';
  writeConfig(configFile, config);
  assert.match(cli('catalog', '--config', configFile).stderr, /Invalid model/);
  config.roles.work.models[0].agent = 'codex';
  config.agents.codex.models = { old: { id: 'old', description: 'old' } };
  writeConfig(configFile, config);
  assert.match(cli('catalog', '--config', configFile).stderr, /obsolete models/);
  delete config.agents.codex.models;
  config.roles.work.models.push({ ...config.roles.work.models[0] });
  writeConfig(configFile, config);
  assert.match(cli('catalog', '--config', configFile).stderr, /Duplicate model/);
}));

test('dry run builds explicit model and reasoning for every backend', () => fixture(dir => {
  const config = configWith([
    { agent: 'codex', model: 'gpt-6-sol', reasoning: 'high' },
    { agent: 'claude', model: 'opus', reasoning: 'high' },
    { agent: 'agy', model: 'gemini-3.8-flash-medium' }
  ], { codex: 'codex', claude: 'claude', agy: 'agy' });
  const { configFile, taskFile } = taskPaths(dir, config);
  const proc = cli('run', '--config', configFile, '--role', 'work', '--task-file', taskFile, '--dry-run', '--format', 'json');
  assert.equal(proc.status, 0, proc.stderr);
  const [codex, claude, agy] = JSON.parse(proc.stdout).models;
  assert.deepEqual([codex.model_index, claude.model_index, agy.model_index], [1, 2, 3]);
  assert.ok(codex.argv.includes('model_reasoning_effort="high"'));
  assert.deepEqual(claude.argv.slice(claude.argv.indexOf('--effort'), claude.argv.indexOf('--effort') + 2), ['--effort', 'high']);
  assert.ok(agy.argv.includes('gemini-3.8-flash-medium'));
  assert.ok(!agy.argv.includes('--effort'));
  assert.equal(agy.reasoning, undefined);
  config.roles.work.models[2].reasoning = 'low';
  writeConfig(configFile, config);
  assert.match(cli('catalog', '--config', configFile).stderr, /model variant medium but reasoning low/);
}));

test('reasoning is omitted from commands unless configured', () => fixture(dir => {
  const config = configWith([
    { agent: 'codex', model: 'gpt-6-sol' },
    { agent: 'claude', model: 'opus' },
    { agent: 'agy', model: 'gemini-3.8-flash-medium' }
  ], { codex: 'codex', claude: 'claude', agy: 'agy' });
  const { configFile, taskFile } = taskPaths(dir, config);
  const proc = cli('run', '--config', configFile, '--role', 'work', '--task-file', taskFile, '--dry-run', '--format', 'json');
  assert.equal(proc.status, 0, proc.stderr);
  const models = JSON.parse(proc.stdout).models;
  assert.ok(models.every(item => !Object.hasOwn(item, 'reasoning')));
  assert.ok(!models[0].argv.includes('-c'));
  assert.ok(!models[1].argv.includes('--effort'));
  assert.ok(!models[2].argv.includes('--effort'));
  config.roles.work.models[0].reasoning = '';
  writeConfig(configFile, config);
  assert.match(cli('catalog', '--config', configFile).stderr, /reasoning must be a nonempty string/);
}));

test('missing primary command falls back and reports the actual session model', () => fixture(dir => {
  const second = join(dir, 'fake-claude');
  fake(second, `printf '%s\\n' '{"type":"result","session_id":"claude-42","is_error":false,"result":"done"}'`);
  const config = configWith([
    { agent: 'codex', model: 'gpt-6-sol', reasoning: 'high' },
    { agent: 'claude', model: 'opus', reasoning: 'high' }
  ], { codex: join(dir, 'missing-codex'), claude: second });
  const { configFile, taskFile } = taskPaths(dir, config);
  const base = ['run', '--config', configFile, '--role', 'work', '--task-file', taskFile];
  const proc = cli(...base, '--format', 'json');
  assert.equal(proc.status, 0, proc.stderr);
  const result = JSON.parse(proc.stdout);
  assert.equal(result.model_index, 2);
  assert.equal(result.agent, 'claude');
  assert.equal(result.session_id, 'claude-42');
  assert.equal(result.attempts[0].fallback_reason, 'command_unavailable');
  assert.equal(result.attempts[1].status, 'completed');
  assert.match(cli(...base, '--session-id', 'claude-42').stderr, /requires --model-index/);
  const resumed = cli(...base, '--session-id', 'claude-42', '--model-index', '2', '--dry-run', '--format', 'json');
  assert.equal(resumed.status, 0, resumed.stderr);
  assert.deepEqual(JSON.parse(resumed.stdout).models[0].argv.slice(-3, -1), ['--resume', 'claude-42']);
  assert.equal(JSON.parse(resumed.stdout).models.length, 1);
}));

test('model preflight error falls back, but work already started stops the chain', () => fixture(dir => {
  const first = join(dir, 'fake-codex');
  const second = join(dir, 'fake-claude');
  const marker = join(dir, 'second-ran');
  fake(first, `printf '%s\\n' 'model unavailable' >&2\nexit 1`);
  fake(second, `touch '${marker}'\nprintf '%s\\n' '{"type":"result","session_id":"claude-2","result":"fallback done"}'`);
  const config = configWith([
    { agent: 'codex', model: 'gpt-6-sol', reasoning: 'high' },
    { agent: 'claude', model: 'opus', reasoning: 'high' }
  ], { codex: first, claude: second });
  const { configFile, taskFile } = taskPaths(dir, config);
  const base = ['run', '--config', configFile, '--role', 'work', '--task-file', taskFile, '--format', 'json'];
  const fallback = cli(...base);
  assert.equal(fallback.status, 0, fallback.stderr);
  assert.equal(JSON.parse(fallback.stdout).attempts.length, 2);
  assert.equal(JSON.parse(fallback.stdout).attempts[0].fallback_reason, 'model_or_capacity_unavailable');
  assert.ok(existsSync(marker));

  rmSync(marker);
  fake(first, `printf '%s\\n' '{"type":"thread.started","thread_id":"t1"}' '{"type":"item.started","item":{"type":"command_execution"}}' '{"type":"turn.failed","error":{"message":"model unavailable"}}'\nexit 1`);
  const stopped = cli(...base);
  assert.equal(stopped.status, 1);
  assert.equal(JSON.parse(stopped.stdout).attempts.length, 1);
  assert.equal(JSON.parse(stopped.stdout).backend_error, 'model unavailable');
  assert.ok(!existsSync(marker));
}));

test('fallback can select another model on the same agent and requires terminal success', () => fixture(dir => {
  const command = join(dir, 'fake-codex');
  fake(command, `case "$*" in\n  *gpt-6-sol*) printf '%s\\n' 'model unavailable' >&2; exit 1 ;;\n  *) printf '%s\\n' '{"type":"thread.started","thread_id":"same-agent"}' '{"type":"item.completed","item":{"type":"agent_message","text":"done"}}' '{"type":"turn.completed"}' ;;\nesac`);
  const config = configWith([
    { agent: 'codex', model: 'gpt-6-sol', reasoning: 'high' },
    { agent: 'codex', model: 'gpt-6-astra', reasoning: 'high' }
  ], { codex: command });
  const { configFile, taskFile } = taskPaths(dir, config);
  const base = ['run', '--config', configFile, '--role', 'work', '--task-file', taskFile, '--format', 'json'];
  const result = cli(...base);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).model, 'gpt-6-astra');
  assert.equal(JSON.parse(result.stdout).attempts.length, 2);
  fake(command, `printf '%s\\n' '{"type":"thread.started","thread_id":"no-terminal"}'`);
  const incomplete = cli(...base, '--model-index', '2');
  assert.equal(incomplete.status, 1);
  assert.equal(JSON.parse(incomplete.stdout).status, 'error');
}));

test('AGY preflight backend error can fall back, while partial output cannot', () => fixture(dir => {
  const first = join(dir, 'fake-agy');
  const second = join(dir, 'fake-codex');
  fake(first, `printf '%s\\n' '{"event":"init","conversation_id":"conv-1"}' '{"event":"result","result":{"status":"ERROR","error":"model unavailable","response":""}}'`);
  fake(second, `printf '%s\\n' '{"type":"thread.started","thread_id":"t2"}' '{"type":"item.completed","item":{"type":"agent_message","text":"done"}}' '{"type":"turn.completed"}'`);
  const config = configWith([
    { agent: 'agy', model: 'gemini-3.8-flash-high', reasoning: 'high' },
    { agent: 'codex', model: 'gpt-6-sol', reasoning: 'high' }
  ], { agy: first, codex: second });
  const { configFile, taskFile } = taskPaths(dir, config);
  const base = ['run', '--config', configFile, '--role', 'work', '--task-file', taskFile, '--format', 'json'];
  const fallback = cli(...base);
  assert.equal(fallback.status, 0, fallback.stderr);
  assert.equal(JSON.parse(fallback.stdout).agent, 'codex');
  fake(first, `printf '%s\\n' '{"event":"init","conversation_id":"conv-1"}' '{"event":"step_update","step_update":{"step_type":"agent_response","text_delta":"partial work"}}' '{"event":"result","result":{"status":"ERROR","error":"model unavailable","response":""}}'`);
  const stopped = cli(...base);
  assert.equal(stopped.status, 1);
  assert.equal(JSON.parse(stopped.stdout).attempts.length, 1);
  assert.equal(JSON.parse(stopped.stdout).final_text, 'partial work');
}));

test('semantic backend errors and timeout do not silently complete or fall back', () => fixture(dir => {
  const first = join(dir, 'fake-claude');
  const config = configWith([{ agent: 'claude', model: 'opus', reasoning: 'high' }], { claude: first });
  const { configFile, taskFile } = taskPaths(dir, config);
  const base = ['run', '--config', configFile, '--role', 'work', '--task-file', taskFile, '--format', 'json'];
  fake(first, `printf '%s\\n' '{"type":"result","is_error":true,"result":"model unavailable"}'`);
  const error = cli(...base);
  assert.equal(error.status, 1);
  assert.equal(JSON.parse(error.stdout).backend_status, 'ERROR');
  assert.equal(JSON.parse(error.stdout).attempts.length, 1);
  fake(first, `printf '%s\\n' '{"event":"result","result":{"status":"SUCCESS","response":"incomplete"}}'\nprintf '%s\\n' 'Print timeout after 30s with turn in progress' >&2`);
  config.agents.claude.adapter = 'agy';
  config.roles.work.models[0] = { agent: 'claude', model: 'gemini-3.8-flash-high', reasoning: 'high' };
  writeConfig(configFile, config);
  const timedOut = cli(...base);
  assert.equal(timedOut.status, 124);
  assert.equal(JSON.parse(timedOut.stdout).status, 'timeout');
}));

test('AGY parser retains partial response and detects resumed session mismatch', () => fixture(dir => {
  const partial = parseResult('agy', '{"event":"init","conversation_id":"conv-2"}\n{"event":"step_update","step_update":{"step_type":"agent_response","text_delta":"half an answer"}}\n', null);
  assert.equal(partial.final_text, 'half an answer');
  assert.equal(partial.session_id, 'conv-2');
  assert.equal(partial.partial, true);
  const first = join(dir, 'fake-agy');
  fake(first, `printf '%s\\n' '{"event":"result","result":{"conversation_id":"wrong","status":"SUCCESS","response":"done"}}'`);
  const config = configWith([{ agent: 'agy', model: 'gemini-3.8-flash-high', reasoning: 'high' }], { agy: first });
  const { configFile, taskFile } = taskPaths(dir, config);
  const proc = cli('run', '--config', configFile, '--role', 'work', '--task-file', taskFile,
    '--session-id', 'expected', '--model-index', '1', '--format', 'json');
  assert.equal(proc.status, 1);
  assert.match(JSON.parse(proc.stdout).error, /expected expected/);
}));

test('background jobs run the role models and support status, result, and cancel', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'coding-agent-use-jobs-'));
  const env = { XDG_STATE_HOME: join(dir, 'state') };
  let pendingId = null;
  try {
    const command = join(dir, 'fake-codex');
    const config = configWith([{ agent: 'codex', model: 'gpt-6-sol', reasoning: 'high' }], { codex: command });
    const { configFile, taskFile } = taskPaths(dir, config);
    const base = ['--config', configFile, '--role', 'work', '--task-file', taskFile, '--cwd', dir];
    fake(command, `sleep 0.2\nprintf '%s\\n' '{"type":"thread.started","thread_id":"job-thread"}' '{"type":"item.completed","item":{"type":"agent_message","text":"job done"}}' '{"type":"turn.completed"}'`);
    const started = cliEnv(env, 'run', ...base, '--background', '--format', 'json');
    assert.equal(started.status, 0, started.stderr);
    const id = JSON.parse(started.stdout).job_id;
    assert.ok(id);
    const listed = cliEnv(env, 'status', '--cwd', dir, '--format', 'json');
    assert.ok(JSON.parse(listed.stdout).jobs.some(job => job.job_id === id));
    let finished;
    for (let attempt = 0; attempt < 30; attempt++) {
      const fetched = cliEnv(env, 'result', '--cwd', dir, '--job-id', id, '--format', 'json');
      finished = JSON.parse(fetched.stdout);
      if (finished.status !== 'running') break;
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    assert.equal(finished.status, 'completed');
    assert.equal(finished.final_text, 'job done');
    assert.equal(finished.model_index, 1);
    fake(command, 'sleep 10');
    const second = cliEnv(env, 'run', ...base, '--background', '--format', 'json');
    pendingId = JSON.parse(second.stdout).job_id;
    const cancelled = cliEnv(env, 'cancel', '--cwd', dir, '--job-id', pendingId, '--format', 'json');
    assert.equal(JSON.parse(cancelled.stdout).status, 'cancelled');
    const after = cliEnv(env, 'result', '--cwd', dir, '--job-id', pendingId, '--format', 'json');
    assert.equal(JSON.parse(after.stdout).status, 'cancelled');
    pendingId = null;
  } finally {
    if (pendingId) cliEnv(env, 'cancel', '--cwd', dir, '--job-id', pendingId);
    rmSync(dir, { recursive: true, force: true });
  }
});
