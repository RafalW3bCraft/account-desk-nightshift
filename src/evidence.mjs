import {inspectLog} from './logreview.mjs';
import {scenario} from './matrix.mjs';
import {readFileSync} from 'node:fs';
import {baseline,candidate} from './pins.mjs';

const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

function validRanking(rank) {
  return Array.isArray(rank) && rank.length===5 && new Set(rank).size===5 &&
    rank.every(id=>Number.isInteger(id)&&id>=1&&id<=8&&id!==5);
}

function validateReplay(row,index) {
  const {id,before,after,scope,label}=row;
  if(id!==322528+index || scope!=='controlled') throw new Error('Unexpected replay ID');
  const expected=scenario(id);
  const order=expected.issues.map(issue=>issue.number);
  for(const result of [before,after]){
    if(!equal(order,result.order) || label!==expected.label || result.label!==label ||
       ![result.mobile,result.desktop,result.mcp].every(validRanking)) throw new Error('Incomplete replay');
    const drift=!equal(result.mobile,result.mcp)||!equal(result.desktop,result.mcp);
    if(!equal(result.findings,drift?['ranking']:[])) throw new Error('Inconsistent replay');
  }
  if(!equal(before.mcp,after.mcp)) throw new Error('Different MCP reference');
  return row;
}

export function verifiedReplay(rows) {
  if(rows.length!==32) throw new Error('Missing comparison');
  return rows.map(validateReplay);
}

export function buildReport(rows) {
  const stats=inspectLog(rows);
  const replay=verifiedReplay(JSON.parse(readFileSync(new URL('../replay.json',import.meta.url),'utf8')));
  const events=rows.map(({name,seq,at,payload})=>({
    name,seq,at,stage:payload.key,action:payload.event,next:payload.next?.[0],caseId:payload.id
  }));
  const cases=rows.filter(row=>row.name==='case').map(row=>row.payload);
  const handoffs=rows.filter(row=>row.name==='batch').map(({payload})=>({
    analyst:payload.analyst,reviewer:payload.reviewer
  }));
  return {stats,replay,events,cases,handoffs,baseline,candidate};
}

export function loadReport(){
  const file=new URL('../runs/recovery-sample-2026-12-17.jsonl',import.meta.url);
  return buildReport(readFileSync(file,'utf8').trim().split('\n').map(JSON.parse));
}
