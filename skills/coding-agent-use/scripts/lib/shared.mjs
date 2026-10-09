import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

export function fail(message) { throw new Error(message); }
export function expandHome(path) { return path.startsWith('~/') ? resolve(homedir(), path.slice(2)) : resolve(path); }
export function own(object, key) { return Object.prototype.hasOwnProperty.call(object, key); }
export function isObject(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
export function keys(value, label) {
  if (!isObject(value) || Object.keys(value).length === 0) fail(`${label} must be a nonempty object`);
  return Object.keys(value);
}
export function readJson(path) {
  try { return JSON.parse(readFileSync(path, 'utf8')); }
  catch (error) { fail(`Cannot read JSON ${path}: ${error.message}`); }
}
export function formatOf(options) {
  const format = options.format ?? 'text';
  if (!['text', 'json'].includes(format)) fail('--format must be text or json');
  return format;
}
export function output(value, format) {
  if (format === 'json') { process.stdout.write(`${JSON.stringify(value, null, 2)}\n`); return; }
  if (typeof value === 'string') { process.stdout.write(`${value}\n`); return; }
  const lines = [];
  for (const [key, item] of Object.entries(value)) {
    if (item === null || item === undefined || item === '') continue;
    if (key === 'events') continue;
    if ((key === 'models' || key === 'attempts') && Array.isArray(item)) {
      lines.push(`${key}:`);
      for (const entry of item) {
        const label = `  ${entry.model_index}. ${entry.agent}/${entry.model}${entry.reasoning ? ` (${entry.reasoning})` : ''}`;
        lines.push(key === 'attempts' ? `${label}: ${entry.status}${entry.fallback_reason ? `; fallback: ${entry.fallback_reason}` : ''}` : label);
        if (entry.command) lines.push(`    command: ${entry.command}`);
        if (entry.argv) lines.push(`    argv: ${JSON.stringify(entry.argv)}`);
      }
      continue;
    }
    if (key === 'final_text' || key === 'output') { lines.push(`\n${key}:\n${item}`); continue; }
    lines.push(`${key}: ${typeof item === 'object' ? JSON.stringify(item) : item}`);
  }
  process.stdout.write(`${lines.join('\n')}\n`);
}
export function runProcess(command, argv, options = {}) {
  const timeout = Number(options.timeout ?? 1800);
  if (!Number.isSafeInteger(timeout) || timeout < 1) fail('--timeout must be a positive integer in seconds');
  return spawnSync(command, argv, { cwd: options.cwd ? resolve(options.cwd) : undefined, encoding: 'utf8', timeout: timeout * 1000, maxBuffer: 64 * 1024 * 1024 });
}
