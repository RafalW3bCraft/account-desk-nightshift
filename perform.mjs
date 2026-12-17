import {AgentWorkflowRunner, OmegaRuntime, ProviderRegistry, ToolRegistry, tool} from '@future-agi/omega-core';

export async function perform({model, measure, workflow:{workflow,agents}, onCheckpoint, checkpoint, input}) {
  const tools = new ToolRegistry();
  tools.register(tool({name: 'measure', description: 'Compare issue priority', inputSchema: {}, execute: measure}));

  const runtime = new OmegaRuntime({tools, providers: new ProviderRegistry().register(model)});

  const runner = new AgentWorkflowRunner({runtime, agents, onCheckpoint});

  return checkpoint ? runner.resume(workflow, {input}, {checkpoint}) : runner.run(workflow, {input});
}
