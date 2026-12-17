import {continuity} from './continuity.mjs';
import {scenario} from './matrix.mjs';
import {baseline,candidate} from './pins.mjs';

function check(value,reason) {
  if(!value) throw new Error('Invalid evidence: '+reason);
}

export function inspectLog(rows) {
  const timing=continuity(rows);
  const start=rows[0];
  const finish=rows.at(-1);
  check(start.name==='start' && finish.name==='finish','missing run boundary');
  for(const name of ['start','finish','preflight']) {
    check(rows.filter(row=>row.name===name).length===1,name);
  }
  const mode=start.payload.mode;
  check(start.payload.baseline===baseline && start.payload.candidate===candidate,'target revision');
  check(['sample','overnight'].includes(mode) && finish.payload.mode===mode,'mode');
  const caseRows=rows.filter(row=>row.name==='case');
  const batchRows=rows.filter(row=>row.name==='batch');
  const size=mode==='sample'?8:32;
  check(caseRows.length>0 && caseRows.length===finish.payload.completed,'case count');
  check(batchRows.length*size===caseRows.length && batchRows.length===finish.payload.batches,'batch count');
  let mismatches=0;
  for(const [id,{payload}] of caseRows.entries()) {
    const input=scenario(id);
    check(payload.id===id && payload.label===input.label,'case order');
    check(payload.order.join(',')===input.issues.map(i=>i.number).join(','),'case input');
    check(Array.isArray(payload.findings),'no findings field');
    if(payload.findings.length) mismatches++;
    else {
      const expected=payload.mcp.join(',');
      check(payload.mcp.length===5 && payload.mobile.join(',')===expected &&
        payload.desktop.join(',')===expected,'unreported ranking drift');
    }
  }
  const traces=new Set();
  for(const [index,row] of batchRows.entries()) {
    const batch=row.payload;
    check(batch.index===index && batch.size===size,'batch sequence');
    const group=caseRows.slice(index*size,(index+1)*size);
    check(group.at(-1).seq<row.seq && group.filter(r=>r.payload.findings.length).length===batch.drift,'batch drift');
    for(const trace of [batch.analyst,batch.reviewer]) {
      check(typeof trace==='string' && trace.length>0 && !traces.has(trace),'missing or reused trace');
      traces.add(trace);
    }
  }
  check(finish.payload.mismatches===mismatches && finish.payload.uninterrupted===!timing.resumed,'finish totals');
  const preflight=rows.find(row=>row.name==='preflight').payload;
  return {...timing,mode,revision:start.payload.revision,cases:caseRows.length,batches:batchRows.length,
    mismatches,traces:traces.size,tirion:preflight.tirion,seconds:finish.payload.seconds};
}

export function checkWindow(rows,revision) {
  const log=inspectLog(rows);
  check(log.mode==='overnight' && !log.resumed && log.tirion==='verified','requires uninterrupted overnight evidence');
  check(!rows.some(row=>['error','failure'].includes(row.name)),'failed stages');
  check(/^[a-f0-9]{40}$/.test(revision) && log.revision===revision,'revision');
  const gate=rows.find(row=>row.name==='sonar')?.payload;
  check(gate?.status==='OK' && gate.project==='RafalW3bCraft_account-desk-nightshift' &&
    gate.branch==='main' && gate.gate==='Sonar way' && gate.revision===revision &&
    Boolean(gate.analysisId),'missing main gate');
  check(log.seconds>=21600 && log.duration>=21600000 && log.maxGap<=300000,'duration or unexplained gap');
  check(rows[0].at>='2026-12-16T18:31:00.000Z' && rows.at(-1).at<='2026-12-23T18:29:00.000Z','outside event');
  return log;
}
