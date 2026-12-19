import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  hairIds,
  hairCatalog,
  initialPreferences,
  recommendHair,
} from '../src/domain/hair';

test('guide ranking never overrides declared texture, effort or length', () => {
  const ids = recommendHair(
    { mode: 'cut', length: 'short', texture: 'coily', time: 'easy' },
    'eyes',
  );
  assert.deepEqual(ids, ['M01', 'M02']);
});
test('guide prioritizes its target and excludes the example reference', () => {
  assert.deepEqual(recommendHair(initialPreferences, 'eyes', 'M03'), [
    'F06',
    'F02',
  ]);
});
test('uncovered hairstyle preferences remain empty', () => {
  assert.deepEqual(
    recommendHair({ ...initialPreferences, mode: 'style', length: 'short' }),
    [],
  );
});
test('hairstyles ignore haircut guide rankings', () => {
  const p = { ...initialPreferences, mode: 'style' as const };
  assert.deepEqual(recommendHair(p, 'jaw'), recommendHair(p));
});
test('catalog includes both collections without gender filtering', () => {
  assert.equal(hairIds.length, 24);
  assert.equal(
    hairIds.filter((id) => hairCatalog[id].mode === 'cut').length,
    18,
  );
  assert.equal(new Set(hairIds).size, 24);
});

test('unspecified preferences show varied general references', () => {
  assert.deepEqual(recommendHair(initialPreferences), ['M01', 'F01']);
});
