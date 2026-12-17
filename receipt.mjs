import {verifyReport} from './facts.mjs';

export function preflight(result,mode) {
  verifyReport(result);
  const rows=[...result.live,...result.controlled];
  if(rows.some(r=>r.findings.length) || !result.before.every(r=>r.findings.includes('ranking')) ||
     (!result.regression?.passed && mode!=='sample')) throw new Error('Preflight needs review. Inspect the morning report before continuing.');
  return {tirion:result.regression?.passed?'verified':'review',hash:result.hash,at:result.at,analyst:result.analysis.analyst.trace,reviewer:result.analysis.reviewer.trace};
}

export function receipt(steps) {
  function trace(id) {
    const row=steps.find(step=>step.nodeId===id);
    if(row?.status!=='succeeded' || !row.runtimeTraceId ||
       typeof row.output?.content!=='string' || !row.output.content.trim()) {
      throw new Error('Missing Omega evidence for '+id);
    }
    return row.runtimeTraceId;
  }
  const analyst=trace('analyst');
  const reviewer=trace('reviewer');
  if(analyst===reviewer) throw new Error('Duplicate agent trace');
  return {analyst,reviewer};
}
