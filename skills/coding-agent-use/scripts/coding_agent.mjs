#!/usr/bin/env node
import { catalog, doctor } from './lib/catalog.mjs';
import { initConfig, loadConfig } from './lib/config.mjs';
import { cancelJob, jobResult, jobStatus } from './lib/jobs.mjs';
import { run } from './lib/run.mjs';
import { fail, formatOf, output, own } from './lib/shared.mjs';

function parseArgs(argv) {
  const [command, ...rest] = argv;
  if (!command || ['help', '-h', '--help'].includes(command)) return { command: 'help', options: {} };
  const options = {};
  const flags = new Set(['dry-run', 'force', 'background']);
  const allowed = new Set(['config', 'agent', 'role', 'task-file', 'session-id', 'model-index', 'cwd', 'format', 'timeout', 'output', 'job-id', ...flags]);
  for (let i = 0; i < rest.length; i++) {
    const token = rest[i];
    if (!token.startsWith('--')) fail(`Unexpected argument: ${token}`);
    const key = token.slice(2);
    if (!allowed.has(key) || own(options, key)) fail(`Unknown or repeated option: ${token}`);
    if (flags.has(key)) options[key] = true;
    else {
      if (i + 1 >= rest.length || rest[i + 1].startsWith('--')) fail(`Missing value for ${token}`);
      options[key] = rest[++i];
    }
  }
  return { command, options };
}

function main() {
  const { command, options } = parseArgs(process.argv.slice(2));
  if (command === 'help') {
    output('Usage: node scripts/coding_agent.mjs <catalog|doctor|init-config|run|status|result|cancel> [options]\nRun catalog to see roles and required task fields.\nRun requires --role and --task-file; the role selects an agent and model, plus reasoning when configured. Use --model-index <number> to select a model or resume its session. --background returns a job ID; status/result/cancel use --job-id and --cwd. Config files use YAML. Default output is text; use --format json for structured output.', 'text');
    return;
  }
  if (command === 'init-config') return output(initConfig(options), formatOf(options));
  if (command === 'status') return jobStatus(options);
  if (command === 'result') return jobResult(options);
  if (command === 'cancel') return cancelJob(options);
  const config = loadConfig(options);
  if (command === 'catalog') return catalog(config, options);
  if (command === 'doctor') return doctor(config, options);
  if (command === 'run') return run(config, options);
  fail(`Unknown command: ${command}`);
}

try { main(); } catch (error) { process.stderr.write(`Error: ${error.message}\n`); process.exitCode = 2; }
