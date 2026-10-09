import { buildCommand, parseResult } from './adapters.mjs';
import { startJob } from './jobs.mjs';
import { formatOf, output, runProcess } from './shared.mjs';
import { selectTask, taskPrompt } from './task.mjs';

const preflightFailure = /model.{0,60}(?:not available|unavailable|unsupported|invalid|unknown|not found|not accessible)|(?:rate.?limit|quota|resource.exhausted|capacity|overloaded)|effort.{0,40}(?:unsupported|invalid)/i;

function noWorkObserved(adapter, stdout, events) {
  if (adapter === 'claude') return !stdout.trim();
  if (adapter === 'codex') return events.every(event => ['thread.started', 'turn.started', 'turn.failed'].includes(event.type));
  return events.every(event => ['init', 'result'].includes(event.event));
}

function fallbackReason(selection, proc, parsed, status, sessionMismatch) {
  if (status !== 'error' || sessionMismatch) return null;
  if (['ENOENT', 'EACCES'].includes(proc.error?.code)) return 'command_unavailable';
  const detail = [proc.stderr, parsed.backend_error, proc.error?.message].filter(Boolean).join('\n');
  if (!preflightFailure.test(detail)) return null;
  if (parsed.final_text) return null;
  if (!noWorkObserved(selection.agent.adapter, proc.stdout ?? '', parsed.events)) return null;
  return 'model_or_capacity_unavailable';
}

function execute(selection, built, options) {
  const proc = runProcess(built.command, built.argv, options);
  const stdout = proc.stdout ?? '';
  const parsed = parseResult(selection.agent.adapter, stdout, options['session-id']);
  const backendSucceeded = parsed.backend_status === 'SUCCESS'
    && (selection.agent.adapter !== 'agy' || Boolean(parsed.final_text));
  const agyCutOff = selection.agent.adapter === 'agy' && /print timeout after \S+ with turn in progress/i.test(proc.stderr ?? '');
  const sessionMismatch = Boolean(options['session-id'] && parsed.session_id && parsed.session_id !== options['session-id']);
  const status = proc.error?.code === 'ETIMEDOUT' || agyCutOff ? 'timeout'
    : proc.status === 0 && backendSucceeded && !sessionMismatch ? 'completed' : 'error';
  const error = sessionMismatch ? `Resume returned session ${parsed.session_id}, expected ${options['session-id']}` : null;
  const reason = fallbackReason(selection, proc, parsed, status, sessionMismatch);
  const meta = { role: selection.roleName, model_index: selection.model_index,
    agent: selection.agentName, model: built.model, ...(built.reasoning === undefined ? {} : { reasoning: built.reasoning }) };
  const result = { status, ...meta, session_id: parsed.session_id, exit_code: proc.status,
    final_text: parsed.final_text, usage: parsed.usage, backend_status: parsed.backend_status ?? null,
    backend_error: parsed.backend_error ?? null, partial: parsed.partial || agyCutOff,
    error, stderr: (proc.stderr || proc.error?.message || '').trim(), events: parsed.events };
  const attempt = { ...meta, status, exit_code: proc.status, fallback_reason: reason };
  return { result, attempt, reason };
}

export function run(config, options) {
  const selected = selectTask(config, options);
  const prompt = taskPrompt(selected.roleName, selected.role, options['task-file']);
  const plans = selected.models.map(selection => ({ selection, built: buildCommand(selection, options, prompt) }));
  const format = formatOf(options);
  if (options['dry-run']) {
    output({ status: 'dry_run', role: selected.roleName, models: plans.map(({ selection, built }) => ({
      model_index: selection.model_index, agent: selection.agentName, model: built.model,
      ...(built.reasoning === undefined ? {} : { reasoning: built.reasoning }), command: built.command, argv: built.argv
    })) }, format);
    return;
  }
  if (options.background) {
    const models = selected.models.map(item => ({ model_index: item.model_index,
      agent: item.agentName, model: item.modelId, ...(item.reasoning === undefined ? {} : { reasoning: item.reasoning }) }));
    output(startJob(options, { role: selected.roleName, models }), format);
    return;
  }
  const attempts = [];
  for (const [index, { selection, built }] of plans.entries()) {
    const { result, attempt, reason } = execute(selection, built, options);
    attempts.push(attempt);
    if (result.status === 'completed' || !selected.fallback || !reason || index === plans.length - 1) {
      output({ ...result, attempts }, format);
      if (result.status !== 'completed') process.exitCode = result.status === 'timeout' ? 124 : result.exit_code || 1;
      return;
    }
  }
}
