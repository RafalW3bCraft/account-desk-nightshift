import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measureBatch} from '../src/batch.mjs';
import {receipt} from '../src/receipt.mjs';

test('retry an interrupted batch without repeating completed probes',async()=>{
  const store=new Map();
  const calls=[];
  let fail=true;
  const batch=()=>measureBatch(0,4,id=>store.get(id),(id,data)=>store.set(id,data),async id=>{
    calls.push(id);
    if(id===2 && fail) throw new Error('interrupted');
    return {mcp:[id],findings:id===1?['ranking','source']:[]};
  });
  await assert.rejects(batch(),/interrupted/);
  fail=false;
  const result=JSON.parse((await batch()).summary);
  assert.deepEqual(calls,[0,1,2,2,3]);
  assert.equal(result.drift,1);
  assert.deepEqual(result.categories,['ranking','source']);
});

test('missing traces cannot certify an agent handoff',()=>{
  assert.throws(()=>receipt([]),/Missing Omega/);
});
