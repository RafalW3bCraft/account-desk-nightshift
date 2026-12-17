import {lock} from './bind.mjs';
import {chromium} from 'playwright-core';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {ledger} from './ledger.mjs';
import {baseline,candidate,checkPin} from './pins.mjs';
import {runShift} from './sweep.mjs';

const [id,mode] = process.argv.slice(2);
if(!id || !/^[a-z0-9-]{1,40}$/.test(id)) throw new Error('Invalid shift name');
if(mode!=='sample' && mode!=='overnight') throw new Error('Choose sample or overnight');
const unlock = lock('.state');
let db,browser;
try {
  checkPin(process.env.DESK_ROOT,candidate);
  checkPin(process.env.DESK_BEFORE,baseline);
  const dir = '.state/shift-'+id;
  mkdirSync(dir,{recursive:true,mode:0o700});
  process.env.OMEGA_TOOL_JOURNAL_DIR = join(dir,'tools');
  db=ledger(dir);
  browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  await runShift({db,browser,id,mode,dir});
} finally {
  try { await browser?.close(); } finally { try { db?.close(); } finally { unlock(); } }
}
