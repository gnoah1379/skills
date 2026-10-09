import { existsSync, mkdirSync, copyFileSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from '../vendor/js-yaml.cjs';
import { expandHome, fail, isObject, keys } from './shared.mjs';

const defaultPath = fileURLToPath(new URL('../../config/default.yaml', import.meta.url));
const adapters = new Set(['codex', 'claude', 'agy']);

export function configPath(options) {
  if (options.config) return expandHome(options.config);
  if (process.env.CODING_AGENT_USE_CONFIG) return expandHome(process.env.CODING_AGENT_USE_CONFIG);
  const personal = expandHome('~/.config/coding-agent-use/config.yaml');
  return existsSync(personal) ? personal : defaultPath;
}

export function loadConfig(options) {
  const path = configPath(options);
  if (!path.endsWith('.yaml')) fail(`Config must be a YAML file: ${path}`);
  let config;
  try { config = yaml.load(readFileSync(path, 'utf8')); }
  catch (error) { fail(`Cannot read YAML ${path}: ${error.message}`); }
  if (!isObject(config)) fail(`Config must be a YAML mapping: ${path}`);
  const agentNames = keys(config.agents, 'agents');
  const roleNames = keys(config.roles, 'roles');
  for (const name of agentNames) {
    const agent = config.agents[name];
    if (!isObject(agent) || !adapters.has(agent.adapter) || typeof agent.command !== 'string' || !agent.command.trim())
      fail(`Invalid agent ${name}: adapter must be codex, claude, or agy and command must be a string`);
    if (Object.hasOwn(agent, 'models')) fail(`Agent ${name} uses obsolete models; move model choices into each role`);
  }
  for (const name of roleNames) {
    const role = config.roles[name];
    if (!isObject(role) || typeof role.description !== 'string' || !Array.isArray(role.instructions) || !role.instructions.every(x => typeof x === 'string'))
      fail(`Invalid description or instructions for role ${name}`);
    if (typeof role.fresh_session !== 'boolean') fail(`fresh_session must be boolean for role ${name}`);
    if (!Array.isArray(role.models) || role.models.length === 0) fail(`Role ${name} needs a nonempty models array`);
    const seen = new Set();
    for (const [index, model] of role.models.entries()) {
      if (!isObject(model) || typeof model.agent !== 'string' || !Object.hasOwn(config.agents, model.agent)
        || typeof model.model !== 'string' || !model.model.trim()
        || (Object.hasOwn(model, 'reasoning') && (typeof model.reasoning !== 'string' || !model.reasoning.trim())))
        fail(`Invalid model ${index + 1} for role ${name}: agent must exist, model must be nonempty, and reasoning must be a nonempty string when set`);
      const signature = JSON.stringify([model.agent, model.model, model.reasoning ?? null]);
      if (seen.has(signature)) fail(`Duplicate model ${index + 1} for role ${name}`);
      seen.add(signature);
      if (config.agents[model.agent].adapter === 'agy' && model.reasoning !== undefined) {
        const variant = model.model.match(/-(low|medium|high|thinking)$/)?.[1];
        if (variant && variant !== model.reasoning)
          fail(`AGY model ${index + 1} for role ${name} uses model variant ${variant} but reasoning ${model.reasoning}`);
      }
    }
    if (!isObject(role.contract) || !Array.isArray(role.contract.required) || !role.contract.required.every(x => typeof x === 'string' && x))
      fail(`Invalid required contract fields for role ${name}`);
    if (!Array.isArray(role.contract.deliver) || !role.contract.deliver.every(x => typeof x === 'string'))
      fail(`Invalid deliver contract for role ${name}`);
  }
  return config;
}

export function initConfig(options) {
  const path = expandHome(options.output ?? '~/.config/coding-agent-use/config.yaml');
  if (!path.endsWith('.yaml')) fail(`Config output must end in .yaml: ${path}`);
  if (existsSync(path) && !options.force) fail(`Config already exists: ${path}. Use --force to overwrite.`);
  mkdirSync(dirname(path), { recursive: true });
  copyFileSync(defaultPath, path);
  return { status: 'created', path };
}
