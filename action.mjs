import {promisify} from 'node:util';
import {execFile as execute} from 'node:child_process';
const execFile=promisify(execute);
export async function requestPlan(finding) {
  if (finding !== 'ranking' && finding !== 'recommendation') {
    throw new Error('Invalid finding');
  }

  try {
    const env = {...process.env,TIRION_OFFLINE:'1'};
    delete env.NVIDIA_API_KEY;
    const result = await execFile('tirion', [
      '--mode', 'build',
      '--instructions-file','regression.md',
      '--deny-tool', '*',
      '--prompt-permission-mode', 'fail-on-ask',
      '--max-output-tokens', '360',
      '--prompt', `Generate a new ${finding} test. Return only a JSON array with three elements in your preferred order, each of "assigned", "unknown", "unassigned" exactly once. No code or commentary.`
    ], { timeout: 120000, env });
    return validateOrder(result.stdout);
  } catch {
    throw new Error('Tirion failed. Check local model and CLI configuration.');
  }
}

export function validateOrder(text) {
  let order;
  try {
    order = JSON.parse(text.trim().replace(/^```(?:json|javascript)?/,'').replace(/```$/,''));
  } catch {
    return null;
  }
  if (!Array.isArray(order) || order.length !== 3 || !['unknown','assigned','unassigned'].every(key=>order.includes(key))) return null;
  if (order.join(',') === 'unknown,assigned,unassigned') return null;
  return order;
}
