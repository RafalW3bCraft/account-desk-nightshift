import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectLog, checkWindow } from '../src/logreview.mjs';
import { readFileSync } from 'node:fs';

const filePath = 'runs/recovery-sample-2026-12-17.jsonl';
const logRows = readFileSync(filePath, 'utf-8').trim().split('\n').map(JSON.parse);

test('reject a resumed sample as overnight proof', () => {
  const cases = inspectLog(logRows).cases;
  const resumed = inspectLog(logRows).resumed;

  assert(cases === 8, 'The number of cases should be 8');
  assert(resumed, 'The recovery sample must include a resume event');

  assert.throws(() => checkWindow(logRows, 'c55c8c75317bfe4b6e9fa1715d52001102d2d8d4'), /uninterrupted/);
});
