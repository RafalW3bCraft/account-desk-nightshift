import { classify } from '../src/triage.mjs';
import assert from 'node:assert/strict';

const page = {
  ids: [3],
  href: 'url',
  staleBlocked: true
};
const mcp = {
  ids: [3],
  href: 'url'
};
import { test } from 'node:test';
const issues = [{ number:3 }];

test('flag filtering, incomplete results, stale exports and diverging ranks',()=>{
  assert.deepEqual(classify(page,mcp,issues),[]);
  assert.deepEqual(classify(page,null,issues),['incomplete']);
  assert.deepEqual(classify(page,mcp,[{number:3,pull_request:{}}]),['pull-request']);
  assert.deepEqual(classify({...page,staleBlocked:false},mcp,issues),['stale']);
  assert.deepEqual(classify(page,{...mcp,ids:[2]},issues),['ranking']);
  assert.deepEqual(classify(page,{...mcp,href:null},issues),['recommendation']);
});

import { outcome } from '../src/triage.mjs';
test('withhold a clean outcome on missing evidence or persistent drift',()=>{
  assert.equal(outcome([],[]),'Aligned');
  assert.equal(outcome(['ranking'],[]),'Drift resolved');
  assert.equal(outcome(['ranking'],['ranking']),'Review drift');
  assert.equal(outcome([],['incomplete']),'Incomplete');
  assert.equal(outcome(null,[]),'Incomplete');
});
