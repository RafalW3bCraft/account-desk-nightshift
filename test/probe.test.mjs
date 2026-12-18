import test from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {inspectPage,inspectMcp} from '../src/probe.mjs';

const root = process.env.DESK_ROOT;
const missing = {number:41, title:'Unknown'};
const assigned = {number:42,title:'Owned',assignees:[{}]};
const open = {number:43,title:'Available',assignees:[]};
const github = 'https://github.com/RafalW3bCraft/account-desk';
test('Account Desk public handoff replay', {skip:!root && 'Set DESK_ROOT to the target checkout'}, async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM});
  t.after(()=>browser.close());
  for(const [name,issues,expected] of [
    ['known',[assigned,open],43],
    ['priority',[open,{...assigned,labels:[{name:'urgent'}]}],42],
    ['pr',[{...assigned,pull_request:{}},open],43],
    ['empty',[],null],
    ['omitted',[missing,assigned,open],43],
    ['incomplete',null,null]
  ]) {
    const snapshot={issues,commits:[]};
    const mcp = await inspectMcp(root,snapshot);
    if (issues) assert.equal(mcp.href,expected ? github+'/issues/'+expected : null);
    else assert.equal(mcp,null);
    for (const width of [375,1280]) {
      const page=await inspectPage(browser,root,snapshot,width);
      assert(page.staleBlocked);
      if (!issues) assert.equal(page.href,github);
      else if (name==='omitted' && process.env.DESK_BASELINE==='1') {
        assert.equal(page.href,github+'/issues/41');
      } else {
        assert.deepEqual(page.ids,mcp.ids);
        assert.equal(page.href,mcp.href);
      }
    }
  }
});
