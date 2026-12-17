import {consult} from './agents.mjs';
import {journal} from './state.mjs';

export async function review(dir, evidence, onEvent) {
  const step = journal(dir,onEvent);
  const analyst = await step('analyst', () => consult('analyst', evidence));
  const reviewer = await step('reviewer', () => consult('reviewer', { evidence, analysis: analyst.text }));
  return { analyst, reviewer };
}
