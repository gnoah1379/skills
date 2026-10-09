import { spawn, spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { configPath } from './config.mjs';
import { expandHome, fail, formatOf, output } from './shared.mjs';

const entry = fileURLToPath(new URL('../coding_agent.mjs', import.meta.url));

function workspace(options) {
  const cwd = resolve(options.cwd ?? process.cwd());
  if (!existsSync(cwd) || !statSync(cwd).isDirectory()) fail(`Workspace directory not found: ${cwd}`);
  return cwd;
}
function jobDirectory(options) {
  const stateRoot = process.env.XDG_STATE_HOME && process.env.XDG_STATE_HOME.startsWith('/')
    ? process.env.XDG_STATE_HOME : join(homedir(), '.local', 'state');
  const key = createHash('sha256').update(workspace(options)).digest('hex').slice(0, 16);
  return join(stateRoot, 'coding-agent-use', key);
}
function jobPaths(options, id) {
  if (!/^[0-9a-f-]{36}$/.test(id)) fail(`Invalid job ID: ${id}`);
  const dir = jobDirectory(options);
  return { dir, record: join(dir, `${id}.job.json`), result: join(dir, `${id}.result.json`), error: join(dir, `${id}.stderr.log`) };
}
function readJob(options, id) {
  const paths = jobPaths(options, id);
  if (!existsSync(paths.record)) fail(`Job not found in this workspace: ${id}`);
  return { ...JSON.parse(readFileSync(paths.record, 'utf8')), paths };
}
function alive(pid) {
  if (!Number.isInteger(pid) || pid < 1) return false;
  try { process.kill(pid, 0); return true; }
  catch (error) { return error.code === 'EPERM'; }
}
function readResult(path) {
  if (!existsSync(path)) return null;
  try { return JSON.parse(readFileSync(path, 'utf8')); }
  catch { return null; }
}
function currentStatus(job) {
  if (job.status === 'cancelled') return 'cancelled';
  const result = readResult(job.paths.result);
  if (result) return result.status ?? 'error';
  return alive(job.pid) ? 'running' : 'error';
}

export function startJob(options, meta) {
  const cwd = workspace(options);
  const id = randomUUID();
  const paths = jobPaths({ cwd }, id);
  mkdirSync(paths.dir, { recursive: true });
  const args = [entry, 'run', '--config', configPath(options), '--role', options.role, '--task-file', expandHome(options['task-file']),
    '--cwd', cwd, '--format', 'json'];
  if (options['model-index']) args.push('--model-index', options['model-index']);
  if (options['session-id']) args.push('--session-id', options['session-id']);
  if (options.timeout) args.push('--timeout', options.timeout);
  const stdout = openSync(paths.result, 'w');
  const stderr = openSync(paths.error, 'w');
  let child;
  try {
    child = spawn(process.execPath, args, { cwd, detached: true, stdio: ['ignore', stdout, stderr], windowsHide: true });
  } finally {
    closeSync(stdout);
    closeSync(stderr);
  }
  if (!child.pid) fail('Could not start background worker');
  child.unref();
  writeFileSync(paths.record, JSON.stringify({ id, cwd, pid: child.pid, role: meta.role,
    models: meta.models, status: 'running', started_at: new Date().toISOString() }));
  return { status: 'running', job_id: id, role: meta.role, models: meta.models, cwd };
}

export function jobStatus(options) {
  const dir = jobDirectory(options);
  const ids = options['job-id'] ? [options['job-id']]
    : existsSync(dir) ? readdirSync(dir).filter(name => name.endsWith('.job.json')).map(name => name.slice(0, -9)) : [];
  const jobs = ids.map(id => {
    const job = readJob(options, id);
    return { job_id: id, status: currentStatus(job), role: job.role, models: job.models, started_at: job.started_at };
  }).sort((a, b) => b.started_at.localeCompare(a.started_at)).slice(0, 20);
  if (formatOf(options) === 'json') output({ jobs }, 'json');
  else output(jobs.length ? jobs.map(job => `${job.job_id}  ${job.status}  ${job.role}  ${job.started_at}`).join('\n') : 'No jobs for this workspace.', 'text');
}

export function jobResult(options) {
  const id = options['job-id'];
  if (!id) fail('result requires --job-id');
  const job = readJob(options, id);
  const status = currentStatus(job);
  if (status === 'running') return output({ job_id: id, status }, formatOf(options));
  if (status === 'cancelled') return output({ job_id: id, status }, formatOf(options));
  const result = readResult(job.paths.result);
  if (result) return output({ job_id: id, ...result }, formatOf(options));
  const stderr = existsSync(job.paths.error) ? readFileSync(job.paths.error, 'utf8').trim() : '';
  output({ job_id: id, status, stderr }, formatOf(options));
}

export function cancelJob(options) {
  const id = options['job-id'];
  if (!id) fail('cancel requires --job-id');
  const job = readJob(options, id);
  const status = currentStatus(job);
  if (status !== 'running') fail(`Job ${id} is already ${status}`);
  if (process.platform === 'win32') {
    const result = spawnSync('taskkill', ['/PID', String(job.pid), '/T', '/F'], { encoding: 'utf8' });
    if (result.status !== 0) fail(`Could not cancel job ${id}: ${result.stderr || result.error?.message || 'taskkill failed'}`);
  } else {
    try { process.kill(-job.pid, 'SIGTERM'); }
    catch (error) { if (error.code !== 'ESRCH') throw error; }
  }
  const { paths, ...record } = job;
  writeFileSync(paths.record, JSON.stringify({ ...record, status: 'cancelled', cancelled_at: new Date().toISOString() }));
  output({ job_id: id, status: 'cancelled' }, formatOf(options));
}
