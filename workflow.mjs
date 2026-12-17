import {verifyProbe} from './proof.mjs';
import {requestPlan} from './action.mjs';
import { readFileSync } from 'node:fs';
import { candidate, baseline as original } from './pins.mjs';
import { journal } from './state.mjs';
import { collect } from './collect.mjs';
import { audit } from './driver.mjs';
import { review } from './dispatch.mjs';
import { createHash } from 'node:crypto';

const fixture = {commits:[],issues:[
  {number:41,title:'Unknown'},
  {number:42,title:'Assigned',assignees:[{}]},
  {number:43,title:'Available',assignees:[]}
]};

const categories = rows => [...new Set(rows.flatMap(row => row.findings))];
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

export async function run(dir, browser, root, baseline, onEvent, gate=null) {
  const step = journal(dir,onEvent);
  const snapshot = await step('snapshot', collect);
  const sources = ['action','agents','model','sonar','proof','collect','dispatch','driver','pins','probe','state','triage','workflow'].map(
    name => readFileSync(new URL('./'+name+'.mjs',import.meta.url),'utf8'));
  const hash = digest([process.env.SHIFT_MODEL||"local",gate,snapshot, fixture, original, candidate, sources, readFileSync('regression.md','utf8')]);
  const binding = await step('inputs', () => hash);
  if (binding !== hash) throw new Error('Input snapshot changed. Use a fresh run name.');
  const live = await step('public', () => audit(browser, root, snapshot));
  const before = await step('baseline', () => audit(browser, baseline, fixture));
  const controlled = await step('controlled', () => audit(browser, root, fixture));
  const drift = categories(before).find(value=>value==='ranking');
  const order = drift ? await step('tirion',()=>requestPlan(drift)) : null;
  const regression = await step('regression',async()=>{
    if (!order) return null;
    const map = new Map(['unknown','assigned','unassigned'].map((key,i)=>[key,fixture.issues[i]]));
    const replay = {commits:[],issues:order.map(key=>map.get(key))};
    const rows = await audit(browser,root,replay);
    const passed = rows.every(row=>row.findings.length===0 && row.page.ids.join(',')==='43,42,41');
    return {rows,passed};
  });
  const proof = await step('verification',verifyProbe);
  if (!proof?.verified) throw new Error('Unverified browser probe');
  const analysis = await review(dir, {
    proof,runnerGate:gate,
    extraCase:regression?.passed ? 'passed' : 'needs review',
    publicFindings:categories(live),
    controlledBefore:categories(before),
    controlledAfter:categories(controlled),
    testCondition:'An issue has unknown assignment alongside assigned and explicitly unassigned issues.'
  },onEvent);
  return { gate, at:snapshot.at, hash, live, before, controlled, proof, regression, analysis };
}
