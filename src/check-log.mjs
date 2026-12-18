import {readFileSync} from 'node:fs';
import {inspectLog,checkWindow} from './logreview.mjs';
const [file,revision]=process.argv.slice(2);
const rows=readFileSync(file,'utf8').trim().split('\n').map(JSON.parse);
console.log(inspectLog(rows));
if(revision!==undefined) checkWindow(rows,revision);
console.log('Log consistency only. Review unattended execution and SonarQube separately.');
