import { fail, formatOf, output, own, runProcess } from './shared.mjs';

export function catalog(config, options) {
  const data = { roles: Object.fromEntries(Object.entries(config.roles).map(([name, item]) => [name, {
    description: item.description, fresh_session: item.fresh_session,
    required: item.contract.required, deliver: item.contract.deliver
  }])) };
  if (formatOf(options) === 'json') return output(data, 'json');
  const lines = ['Roles:', ...Object.entries(data.roles).map(([name, item]) => `  ${name}${item.fresh_session ? ' [fresh session]' : ''}: ${item.description}\n    required: ${item.required.join(', ') || '(none)'}\n    deliver: ${item.deliver.join('; ') || '(none)'}`)];
  output(lines.join('\n'), 'text');
}

export function doctor(config, options) {
  const names = options.agent ? [options.agent] : Object.keys(config.agents);
  for (const name of names) if (!own(config.agents, name)) fail(`Unknown agent: ${name}`);
  const results = names.map(name => {
    const command = config.agents[name].command;
    const proc = runProcess(command, ['--version'], { timeout: 10 });
    return { agent: name, command, installed: !proc.error, version: (proc.stdout || proc.stderr || '').trim().split('\n')[0] || null, exit_code: proc.status };
  });
  if (formatOf(options) === 'json') output({ agents: results }, 'json');
  else output(results.map(x => `${x.agent}: ${x.installed ? (x.version ?? 'installed') : `not found (${x.command})`}`).join('\n'), 'text');
  if (results.some(x => !x.installed)) process.exitCode = 1;
}
