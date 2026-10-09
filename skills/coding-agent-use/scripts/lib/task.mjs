import { expandHome, fail, isObject, own, readJson } from './shared.mjs';

export function selectTask(config, options) {
  if (options.agent) fail('run selects the agent from role models; remove --agent');
  const roleName = options.role;
  if (!own(config.roles, roleName)) fail(`Unknown role: ${roleName ?? '(missing)'}. Run catalog.`);
  const role = config.roles[roleName];
  if (role.fresh_session && options['session-id']) fail(`Role ${roleName} requires a fresh session`);
  if (options['session-id'] && !options['model-index']) fail('Resume requires --model-index <number> from the original result');
  let selectedIndex = null;
  if (options['model-index'] !== undefined) {
    selectedIndex = Number(options['model-index']);
    if (!Number.isSafeInteger(selectedIndex) || selectedIndex < 1 || selectedIndex > role.models.length)
      fail(`--model-index must be between 1 and ${role.models.length} for role ${roleName}`);
  }
  const choices = selectedIndex === null ? role.models.map((model, index) => ({ model, index: index + 1 }))
    : [{ model: role.models[selectedIndex - 1], index: selectedIndex }];
  const models = choices.map(({ model, index }) => ({
    roleName, role, model_index: index, agentName: model.agent, agent: config.agents[model.agent],
    modelId: model.model, reasoning: model.reasoning
  }));
  return { roleName, role, models, fallback: selectedIndex === null && !options['session-id'] };
}

export function taskPrompt(roleName, role, path) {
  if (!path) fail('run requires --task-file with a JSON task object');
  const task = readJson(expandHome(path));
  if (!isObject(task)) fail('Task file must contain a JSON object');
  for (const field of role.contract.required) {
    if (typeof task[field] !== 'string' || !task[field].trim()) fail(`Task is missing required field for ${roleName}: ${field}`);
  }
  const sections = [`ROLE: ${roleName}`, `PURPOSE: ${role.description}`];
  if (role.instructions.length) sections.push(`ROLE INSTRUCTIONS\n${role.instructions.map(x => `- ${x}`).join('\n')}`);
  sections.push(`TASK\n${Object.entries(task).map(([key, value]) => `${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`).join('\n\n')}`);
  if (role.contract.deliver.length) sections.push(`DELIVER\n${role.contract.deliver.map(x => `- ${x}`).join('\n')}`);
  return sections.join('\n\n');
}
