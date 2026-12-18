import {test} from 'node:test';
import assert from 'node:assert/strict';
import {verifyRows,verifyReport} from '../src/facts.mjs';

test('missing viewports and contradictory comparisons never count as alignment',()=>{
  const choice={ids:[],href:null};
  const rows=[375,1280].map(width=>({width,page:{...choice,staleBlocked:true},mcp:choice,findings:[]}));
  verifyRows(rows);
  assert.throws(()=>verifyRows(rows.slice(0,1)),/widths/);
  assert.throws(()=>verifyReport({before:rows,controlled:rows,live:rows}),/Incomplete/);
  rows[0].page.href='unexpected';
  assert.throws(()=>verifyRows(rows),/Inconsistent/);
});
