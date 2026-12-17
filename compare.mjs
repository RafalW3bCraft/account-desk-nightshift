import {chromium} from 'playwright-core';
import {scenario,limit} from './matrix.mjs';
import {observe} from './observe.mjs';
import {baseline,candidate,checkPin} from './pins.mjs';

const [start,count]=process.argv.slice(2).map(Number);
if(!Number.isSafeInteger(start)||start<0||!Number.isSafeInteger(count)||count<1||count>64||start+count>limit){
  throw new RangeError('Supply a starting ID and count between 1 and 64 within the matrix.');
}
checkPin(process.env.DESK_BEFORE,baseline);
checkPin(process.env.DESK_ROOT,candidate);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
try {
  for(let id=start;id<start+count;id++){
    const before=await observe(browser,process.env.DESK_BEFORE,id);
    const after=await observe(browser,process.env.DESK_ROOT,id);
    console.log(JSON.stringify({id,scope:'controlled',label:scenario(id).label,before,after}));
    if(after.findings.length) process.exitCode=1;
  }
} finally {await browser.close()}
