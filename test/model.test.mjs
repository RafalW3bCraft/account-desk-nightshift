import test from 'node:test';
import assert from 'node:assert/strict';
import {modelConfig} from '../src/model.mjs';

test('local inference by default and explicit validation for NVIDIA',()=>{
  assert.match(modelConfig({}).baseUrl,/9931/);
  assert.match(modelConfig({SHIFT_SPLIT_MODEL:'1'}).baseUrl,/9932/);
  assert.throws(()=>modelConfig({SHIFT_MODEL:'unexpected'}),/Unsupported/);
  assert.throws(()=>modelConfig({SHIFT_MODEL:'nim'}),/quota/);
  assert.throws(()=>modelConfig({SHIFT_MODEL:'nim',SHIFT_FREE_QUOTA:'confirmed'}),/key/);
});
