import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {ledger,finish,readCase,persist,saved} from '../src/ledger.mjs';
import {exportLog} from '../src/exportlog.mjs';

test('reopen after a duplicate transaction and export only the public projection',t=>{
  const dir=mkdtempSync(join(tmpdir(),'shift-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,'audit.jsonl');
  const db=ledger(dir);
  try {
    finish(db,4,{findings:[]});
    assert.throws(()=>finish(db,4,{findings:['ranking']}),/UNIQUE/);
    persist(db,'progress',{internal:'private text'},'checkpoint',{index:0});
  } finally { db.close(); }
  const second=ledger(dir);
  try {
    assert.deepEqual(readCase(second,4),{findings:[]});
    assert.equal(saved(second,'progress').internal,'private text');
    exportLog(second,file);
    const text=readFileSync(file,'utf8');
    assert(!text.includes('private text'));
    assert.deepEqual(text.trim().split('\n').map(row=>JSON.parse(row).name),['case','checkpoint']);
  } finally {second.close()}
});
