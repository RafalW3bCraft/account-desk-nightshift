import {lock} from './bind.mjs';
import {chromium} from 'playwright-core';
import {writeFileSync,renameSync,readFileSync} from 'node:fs';
import {run} from './workflow.mjs';
import {render} from './report.mjs';
import {baseline,candidate,checkPin} from './pins.mjs';

const id = process.argv[2];
if (!id || !/^[a-z0-9-]{1,48}$/.test(id)) throw new Error('Expected a lowercase run name');
const dir = '.state/'+id;
const unlock = lock('.state');
let browser;
try {
  checkPin(process.env.DESK_BEFORE,baseline);
  checkPin(process.env.DESK_ROOT,candidate);
  browser = await chromium.launch({executablePath:process.env.CHROMIUM});
  const result = await run(dir,browser,process.env.DESK_ROOT,process.env.DESK_BEFORE);
  const events = readFileSync(dir+'/events.jsonl','utf8').trim().split('\n').map(JSON.parse);
  const report = render(result,events);
  writeFileSync(dir+'/report.tmp',report,{mode:0o600,flush:true});
  renameSync(dir+'/report.tmp',dir+'/report.html');
  console.log('Morning report saved to '+dir+'/report.html');
  console.log('Human review required. SonarQube status unverified.');
} finally {
  try { await browser?.close(); } finally { unlock(); }
}
