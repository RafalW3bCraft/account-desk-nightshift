import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {loadReport} from './evidence.mjs';
import {respond} from '../public/steel-core.mjs';
import {serve} from './console.mjs';
import {baseline,candidate,checkPin} from './pins.mjs';

const execute=promisify(execFile);
async function suite(root,original) {
  const env={...process.env,DESK_ROOT:root,DESK_BASELINE:original?'1':'0'};
  delete env.NVIDIA_API_KEY;
  const {stdout}=await execute(process.execPath,['--test','--test-reporter=tap','test/*.test.mjs'],{env,timeout:120000});
  const count=Number(stdout.match(/^# pass (\d+)$/m)?.[1]);
  if(!count || !/^# skipped 0$/m.test(stdout))throw new Error('Incomplete suite');
  return count;
}

export function findings(rows) {
  if(!Array.isArray(rows)||!rows.length)throw new Error('Missing findings');
  return rows.filter(row=>row.findings.length>0).length;
}
function summarize(id) {
  const ledger=JSON.parse(readFileSync('.state/'+id+'/journal.json','utf8'));
  const results=new Map(ledger.map(item=>[item.key,item.result]));
  const analyst=results.get('analyst'), reviewer=results.get('reviewer');
  if(!analyst?.trace || !reviewer?.trace || analyst.trace===reviewer.trace ||
    !results.get('regression')?.passed || !results.get('verification')?.verified)throw new Error('Incomplete run');
  return {id,publicDrift:findings(results.get('public')),before:findings(results.get('baseline')),
    after:findings(results.get('controlled')),advice:reviewer.text.slice(0,420),order:results.get('tirion')};
}
export async function checkLocal(progress) {
  requireLocal();
  progress('Verifying target files');
  checkPin(process.env.DESK_BEFORE,baseline);
  checkPin(process.env.DESK_ROOT,candidate);
  progress('Building Night Shift');
  await execute(process.execPath,['src/build.mjs'],{timeout:60000});
  progress('Testing the original');
  const original=await suite(process.env.DESK_BEFORE,true);
  progress('Testing the review branch');
  const review=await suite(process.env.DESK_ROOT,false);
  const id='steel-'+randomUUID();
  progress('Running browser probes, Tirion and Omega');
  const env={...process.env,DESK_BASELINE:'0'};
  delete env.NVIDIA_API_KEY;
  await execute(process.execPath,['src/cli.mjs',id],{timeout:360000,env});
  progress('Checking the journal');
  return {...summarize(id),original,review};
}
function requireLocal() {
  if(process.env.RENDER || (process.env.SHIFT_MODEL||'local')!=='local')throw new Error('Local only');
}
async function discuss(row) {
  requireLocal();
  const {consult}=await import('./agents.mjs');
  const evidence={controlled:true,caseId:row.id,
    observation:respond('Explain case '+row.id,loadReport(),null).body};
  const analyst=await consult('analyst',evidence);
  const reviewer=await consult('reviewer',{...evidence,analysis:analyst.text});
  if(analyst.trace===reviewer.trace)throw new Error('Missing agent handoff');
  return {suggestion:reviewer.text.slice(0,420),caseId:row.id};
}
export function sameOrigin(origin,port) {
  try {
    const parsed=new URL(origin);
    return parsed.origin===origin && parsed.protocol==='http:' &&
      parsed.hostname==='127.0.0.1' && parsed.port===String(port);
  } catch {
    return false;
  }
}
function allowed(req) {
  const host='127.0.0.1:'+req.socket.localPort;
  return req.socket.remoteAddress==='127.0.0.1' && req.headers.host===host &&
    sameOrigin(req.headers.origin,req.socket.localPort) && req.headers['x-steel'] &&
    req.headers['content-length']==='0' && !req.headers['transfer-encoding'];
}
export function localOnly(run=checkLocal) {
  let busy=false;
  let stage='Ready';
  const handle=async (req,res,send)=>{
    if(req.method!=='POST' || !allowed(req))return send(res,403,{error:'Local checks only'});
    if(busy)return send(res,409,{error:'Already running'});
    busy=true;
    try{
      const command=req.headers['x-steel'];
      const row=loadReport().replay.find(item=>'case-'+item.id===command);
      if(!row && command!=='verify')return send(res,403,{error:'Select a recorded case'});
      stage=row?'Consulting Omega':'Starting checks';
      const result=row?await discuss(row):await run(value=>{stage=value; console.log(stage);});
      send(res,200,result);
    }catch{
      send(res,503,{error:stage+' did not finish. Check the local setup and runner log.'});
    }finally{
      busy=false;
    }
  };
  handle.progress=()=>({stage:busy?stage:null});
  return handle;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  if(process.env.RENDER)throw new Error('Studio requires a local machine');
  serve(undefined,localOnly()).listen(3030,'127.0.0.1',()=>console.log('Steel at http://127.0.0.1:3030'));
}
