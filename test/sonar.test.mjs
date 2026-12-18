import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {sameAnalysis} from '../src/sonar.mjs';
import {baseline,candidate} from '../src/pins.mjs';

test('reject mismatched analysis identifiers or revisions',()=>{
  const record={key:'identifier',revision:baseline};
  assert.equal(sameAnalysis(record,{...record},baseline),true);
  assert.equal(sameAnalysis(record,{...record,key:'changed'},baseline),false);
  assert.equal(sameAnalysis(record,{...record,revision:candidate},baseline),false);
  assert.equal(sameAnalysis(record,record,candidate),false);
  assert.equal(sameAnalysis(null,record,baseline),false);
  assert.equal(sameAnalysis({}, {}, undefined),false);
});

test('gate CLI withholds success on invalid input and prints fixed messages',()=>{
  const result=spawnSync(process.execPath,['src/sonar.mjs','short'],{encoding:'utf8'});
  assert.equal(result.status,1);
  assert.equal(result.stdout,'');
  assert.equal(result.stderr.trim(),'Unable to verify the main revision and quality gate.');
});
