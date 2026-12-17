import {execFileSync} from 'node:child_process';
import {readdirSync,readFileSync} from 'node:fs';
import {loadReport} from './evidence.mjs';
for(const name of readdirSync('.').filter(n=>n.endsWith('.mjs'))){
  execFileSync(process.execPath,['--check',name]);
}
for(const name of ['index.html','console.css','steel.css']){
  if(!readFileSync(name,'utf8').trim())throw new Error('Missing '+name);
}
const report=loadReport();
console.log('Checked client, server and evidence for',report.cases.length,'recovery cases and',report.replay.length,'comparisons.');
