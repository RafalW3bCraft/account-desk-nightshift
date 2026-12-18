import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

function launch(runName, interrupt) {
  const child = spawn(process.execPath, ['src/cli.mjs', runName], {
    stdio: ['ignore', 'pipe', 'inherit']
  });
  let stdout = '';
  child.stdout.on('data', (data) => {
    process.stdout.write(data);
    stdout += data;
    if (interrupt && stdout.includes('"key":"reviewer","event":"start"')) {
      child.kill('SIGKILL');
    }
  });
  return new Promise((resolve,reject)=>{
    child.once('error',reject);
    child.once('exit', (code, signal) => {
      console.log({code,signal});
      resolve(signal ?? code);
    });
  });
}

const id = 'test-' + randomUUID();
assert.equal(await launch(id,true),'SIGKILL');
assert.equal(await launch(id,false),0);
const events = readFileSync('.state/'+id+'/events.jsonl','utf8').trim().split('\n').map(JSON.parse);
const stages = ['snapshot','inputs','public','baseline','controlled','tirion','regression','verification','analyst'];
for(const key of stages) {
  assert.deepEqual(events.filter(e=>e.key===key).map(e=>e.event),['start','done','reuse']);
}
assert.deepEqual(events.filter(e=>e.key==='reviewer').map(e=>e.event),['start','start','done']);
console.log('Verified recovery. All completed stages reused. Only the interrupted reviewer retried.');
