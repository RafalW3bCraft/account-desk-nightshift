import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { journal } from '../src/state.mjs';

test('reopen reuses even a falsy value and retries a failed step', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'nightshift-'));
  t.after(() => rmSync(dir, {recursive:true,force:true}));
  const step = journal(dir);
  await step('snapshot', async () => false);
  await assert.rejects(step('probe', async () => {throw new Error('offline')}), /offline/);
  const resume = journal(dir);
  assert.equal(await resume('snapshot', () => assert.fail('duplicate work')),false);
  assert.equal(await resume('probe', async () => 5),5);
  const log = readFileSync(join(dir,'events.jsonl'),'utf8').trim().split('\n').map(JSON.parse);
  assert.deepEqual(log.map(row=>row.event), ['start','done','start','error','reuse','start','done']);
  assert(log.every(row=>Number.isFinite(Date.parse(row.at))));
});
