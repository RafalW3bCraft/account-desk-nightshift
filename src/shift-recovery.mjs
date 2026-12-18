import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';

const id='test-'+randomUUID().slice(0,16);
function attempt(interrupt) {
  const child=spawn(process.execPath,['src/shift.mjs',id,'sample'],{stdio:['ignore','pipe','inherit']});
  const lines=createInterface({input:child.stdout});
  lines.on('line',line=>{
    console.log(line);
    if(interrupt && line.includes('"next":["reviewer"]')) child.kill('SIGKILL');
  });
  return new Promise((resolve,reject)=>{
    child.once('error',reject);
    child.once('close',(code,signal)=>{
      console.log({code,signal});
      resolve(signal??code);
    });
  });
}
assert.equal(await attempt(true),'SIGKILL');
assert.equal(await attempt(false),0);
const events=readFileSync('runs/'+id+'.jsonl','utf8').trim().split('\n').map(JSON.parse);
const checkpoints=events.filter(e=>e.name==='checkpoint');
for(const stage of ['measure','analyst','reviewer']){
  assert.equal(checkpoints.filter(e=>e.payload.next.includes(stage)).length,1,stage);
}
assert.equal(events.filter(e=>e.name==='case').length,8);
assert.equal(events.filter(e=>e.name==='resume').length,1);
assert.equal(events.at(-1).payload.uninterrupted,false);
console.log('Recovered the native Omega workflow. No completed probe or analyst repeated.');
