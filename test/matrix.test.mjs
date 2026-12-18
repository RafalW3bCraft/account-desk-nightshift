import test from 'node:test';
import assert from 'node:assert/strict';
import {scenario,limit} from '../src/matrix.mjs';

test('distinct controlled cases cover ties, labels, PR filtering and top five cutoff',()=>{
  const uniqueIssues = new Set();
  for(let id=0;id<1600;id++){
    const result=scenario(id);
    assert.equal(result.issues.length,8);
    assert.equal(result.issues.filter(issue=>issue.pull_request).length,1);
    assert.equal(result.commits.length,0);
    const jsonString=JSON.stringify(result.issues);
    assert(!uniqueIssues.has(jsonString));
    uniqueIssues.add(jsonString);
  }
  assert.throws(()=>scenario(-1),RangeError);
  assert.throws(()=>scenario(limit),RangeError);
  assert.equal(scenario(limit-1).issues.length,8);
});
