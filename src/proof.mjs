import {promisify} from 'node:util';
import {execFile} from 'node:child_process';
import {makeVerifiedHandoff} from '@future-agi/omega-core';

export async function verifyProbe() {
  if (!process.env.DESK_ROOT || process.env.DESK_BASELINE==='1') throw new Error('Candidate required');
  const exec = promisify(execFile);
  const {stdout} = await exec(process.execPath,['--test','test/probe.test.mjs'],{timeout:60000});
  if (!/\bpass 1\b/.test(stdout) || !/\bskipped 0\b/.test(stdout)) throw new Error('Probe evidence missing');
  return makeVerifiedHandoff({verified:true,scoredHandoff:{
    verificationCommand:'node --test test/probe.test.mjs',observedOutput:'pass 1, skipped 0'}});
}
