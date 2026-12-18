import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReport, serve} from '../src/console.mjs';
import {readGate} from '../src/sonar.mjs';
const rows=readFileSync('runs/recovery-sample-2026-12-17.jsonl','utf8').trim().split('\n').map(JSON.parse);

test('report keeps restart evidence separate from an uninterrupted run', () => {
  const report=buildReport(rows);
  assert.equal(report.stats.resumed,true);
  assert.equal(report.stats.mode,'sample');
  assert.equal(report.cases.length,8);
  assert.equal(report.stats.batches,1);
  assert.equal(report.stats.duration,65724);
  assert.throws(()=>buildReport(rows.slice(1)));
  assert.throws(()=>buildReport(rows.slice(0,-1)));
});

test('requires a complete SHA before a Sonar request', async () => {
  await assert.rejects(readGate('main'),/SHA/);
  await assert.rejects(readGate(null),/SHA/);
});

test('dashboard exposes public evidence, handles missing data and rejects writes', async t=>{
  let ready=false;
  const app=serve(()=>buildReport(ready?rows:[]));
  await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
  t.after(()=>app.close());
  const url='http://127.0.0.1:'+app.address().port;
  const get=(route,opts)=>fetch(url+route,opts);
  assert.equal((await get('/api/report')).status,503);
  ready=true;
  assert.equal((await (await get('/api/report')).json()).stats.cases,8);
  assert.equal((await get('/healthz')).status,200);
  assert.equal((await get('/')).status,200);
  for(const asset of ['/console.css','/client.mjs','/display.mjs','/steel.css','/steel-ui.mjs','/steel-core.mjs']){
    assert.equal((await get(asset)).status,200,asset);
  }
  assert.equal((await get('/api/report',{method:'POST'})).status,405);
  assert.equal((await get('/.state/')).status,404);
});

test('controlled comparison fails closed on missing or altered results',async()=>{
  const {verifiedReplay}=await import('../src/evidence.mjs');
  const data=buildReport(rows).replay;
  assert.throws(()=>verifiedReplay(data.slice(1)),/Missing/);
  data[0].after.desktop[0]=5;
  assert.throws(()=>verifiedReplay(data),/Incomplete/);
});
