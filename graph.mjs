import {defineWorkflow,inputStep,toolStep,agentStep,outputStep} from '@future-agi/omega-core';

export function graph(model) {
  const analyst = {
    id: 'analyst',
    name: 'Analyst',
    model: model.id,
    tools: [],
    instructions: `Summarize browser and MCP drift based only on counts.`
  };

  const reviewer = {
    id: 'reviewer',
    name: 'Reviewer',
    model: model.id,
    tools: [],
    instructions: `Suggest one triage step from analyst notes.`
  };

  return defineWorkflow({
    id: 'parity',
    name: 'Parity',
    steps: [
      inputStep(),
      toolStep('measure', 'measure', {
        arguments: {},
        retry: {maxAttempts: 2, backoffMs: 50}
      }),
      agentStep('analyst', analyst, {input: 'Results {{nodes.measure.content.summary}}'}),
      agentStep('reviewer', reviewer, {input: 'Evidence {{nodes.measure.content.summary}}. Analyst {{nodes.analyst.content}}'}),
      outputStep('final', {inputFrom: 'nodes.reviewer.content'})
    ]
  });
}
