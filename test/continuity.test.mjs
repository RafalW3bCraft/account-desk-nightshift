import {test} from 'node:test';
import assert from 'node:assert/strict';
import {continuity} from '../src/continuity.mjs';

test('sequence, time and restart checks reject invalid chronology',()=>{
  const one={seq:1,at:new Date(5000).toISOString()};
  const two={seq:2,at:new Date(5500).toISOString(),name:'resume'};
  assert.deepEqual(continuity([one,two]),{maxGap:500,duration:500,resumed:true});
  assert.throws(()=>continuity([one,one]),/sequence/);
  assert.throws(()=>continuity([one,{...two,at:'na'}]),/Invalid/);
  assert.throws(()=>continuity([one,{...two,at:new Date(0).toISOString()}]),/backwards/);
});
