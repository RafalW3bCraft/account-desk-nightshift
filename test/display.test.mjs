import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dashboardGate, gateLabel} from '../public/display.mjs';
import {readGate} from '../src/sonar.mjs';

const noCall=()=>assert.fail('No request expected');
const noEvidence='Check unavailable';
test('do not query a different revision for an unidentifiable deployment',async()=>{
  for(const value of [undefined,null,'','main','0'.repeat(39),'x'.repeat(40),'A'.repeat(40)]){
    await assert.rejects(dashboardGate({RENDER:'true',RENDER_GIT_COMMIT:value},noCall,noCall),/revision/i);
  }
});
test('an unavailable or rejected gate stays unverified',async()=>{
  const sha='a'.repeat(40);
  const env={RENDER:'true',RENDER_GIT_COMMIT:sha};
  await assert.rejects(dashboardGate(env,()=>{throw new Error('offline')},noCall),/offline/);
  for(const receipt of [null,{}, {revision:sha,status:'ERROR'},{revision:'b'.repeat(40),status:'NONE'}]){
    await assert.rejects(dashboardGate(env,()=>receipt,noCall),/evidence/i);
    assert.equal(gateLabel(receipt),noEvidence);
  }
  assert.equal(gateLabel(undefined),noEvidence);
  await assert.rejects(dashboardGate({},readGate,async()=>null),/revision/i);
});
