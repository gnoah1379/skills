import { resolve } from 'node:path';
import { fail, isObject } from './shared.mjs';

export function buildCommand(sel, options, prompt) {
  const { agent, role } = sel;
  const argv = [];
  const model = sel.modelId;
  const reasoning = sel.reasoning;
  const session = options['session-id'];
  if (role.fresh_session && session) fail(`Role ${sel.roleName} requires a fresh session`);
  if (agent.adapter === 'codex') {
    argv.push('exec');
    if (session) argv.push('resume', session);
    argv.push('--json', '--model', model);
    if (reasoning !== undefined) argv.push('-c', `model_reasoning_effort="${reasoning}"`);
    if (options.cwd && !session) argv.push('-C', resolve(options.cwd));
    argv.push(prompt);
  } else if (agent.adapter === 'claude') {
    argv.push('-p', '--output-format', 'json', '--model', model);
    if (reasoning !== undefined) argv.push('--effort', reasoning);
    if (session) argv.push('--resume', session);
    argv.push(prompt);
  } else {
    if (session) argv.push('--conversation', session);
    argv.push('--disable-slash-commands', '--output-format', 'stream-json', '--model', model);
    argv.push('-p', prompt);
  }
  return { command: agent.command, argv, model, reasoning };
}

function parseJsonLines(value) {
  return value.split(/\r?\n/).filter(Boolean).map(line => { try { return JSON.parse(line); } catch { return { type: 'raw', text: line }; } });
}
function collectId(value) {
  if (Array.isArray(value)) { for (const item of value) { const id = collectId(item); if (id) return id; } }
  else if (isObject(value)) {
    for (const key of ['thread_id', 'session_id', 'sessionId']) if (typeof value[key] === 'string') return value[key];
    for (const item of Object.values(value)) { const id = collectId(item); if (id) return id; }
  }
  return null;
}
export function parseResult(adapter, stdout, priorSession) {
  const events = parseJsonLines(stdout);
  if (adapter === 'agy') {
    const terminal = events.filter(x => x?.event === 'result' && isObject(x.result)).at(-1)?.result
      ?? (events.length === 1 && isObject(events[0]) && typeof events[0].status === 'string' ? events[0] : null);
    const partial = events.filter(x => x?.event === 'step_update' && x.step_update?.step_type === 'agent_response' && typeof x.step_update.text_delta === 'string')
      .map(x => x.step_update.text_delta).join('');
    const final = typeof terminal?.response === 'string' && terminal.response.trim() ? terminal.response.trim() : partial.trim();
    const sessionId = terminal?.conversation_id || events.find(x => typeof x?.conversation_id === 'string' && x.conversation_id)?.conversation_id || priorSession || null;
    return { session_id: sessionId, final_text: final, usage: terminal?.usage ?? null, backend_status: terminal?.status ?? null, backend_error: terminal?.error ?? null, partial: !terminal || terminal.status !== 'SUCCESS' || !terminal.response, events };
  }
  if (adapter === 'codex') {
    const messages = events.filter(x => x.type === 'item.completed' && x.item?.type === 'agent_message' && typeof x.item.text === 'string');
    const completed = events.filter(x => x.type === 'turn.completed');
    const failed = events.filter(x => x.type === 'turn.failed').at(-1);
    return { session_id: collectId(events) ?? priorSession ?? null, final_text: messages.at(-1)?.item.text ?? '', usage: completed.at(-1)?.usage ?? null,
      backend_status: failed ? 'ERROR' : completed.length ? 'SUCCESS' : null, backend_error: failed?.error?.message ?? failed?.error ?? null, events };
  }
  let payload;
  let claudeEvents = events;
  try { payload = JSON.parse(stdout.trim()); claudeEvents = [payload]; }
  catch { payload = events.at(-1); }
  const final = [payload?.result, payload?.text, payload?.output].find(x => typeof x === 'string');
  return { session_id: collectId(payload) ?? collectId(claudeEvents) ?? priorSession ?? null, final_text: final ?? stdout.trim(), usage: payload?.usage ?? null,
    backend_status: payload?.is_error === true ? 'ERROR' : payload?.type === 'result' ? 'SUCCESS' : null,
    backend_error: payload?.is_error === true ? (payload?.result ?? payload?.error ?? 'Claude reported an error') : null, events: claudeEvents };
}
