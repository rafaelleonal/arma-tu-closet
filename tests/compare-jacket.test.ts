import assert from 'node:assert/strict';
import test from 'node:test';
import { compareJacketMeasurement } from '../src/domain/compareJacket';

test('flat measurements accept both separators and preserve exact differences', () => {
  assert.deepEqual(compareJacketMeasurement(' 53,99 ', 54), {
    status: 'valid',
    differenceCm: 0.01,
  });
  assert.deepEqual(compareJacketMeasurement('62.01', 62), {
    status: 'valid',
    differenceCm: -0.01,
  });
  assert.deepEqual(compareJacketMeasurement('54', 54), {
    status: 'valid',
    differenceCm: 0,
  });
});
test('empty and invalid measurements never produce fit guidance', () => {
  assert.deepEqual(compareJacketMeasurement(' ', 54), { status: 'empty' });
  for (const value of [
    '0',
    '-1',
    '201',
    '1e2',
    'Infinity',
    '54.001',
    '12,5.0',
    '54cm',
  ])
    assert.deepEqual(compareJacketMeasurement(value, 54), {
      status: 'invalid',
    });
});
