import assert from 'node:assert/strict';
import test from 'node:test';
import { visualCategory, visualJacketKind } from '../src/domain/visualCategory';

const observation = (identifier: string, confidence = 0.95) => ({
  identifier,
  confidence,
});

test('isolated known product proposes its category without assuming a jacket', () => {
  assert.equal(visualCategory([observation('jeans')]), 'bottom');
  assert.equal(visualCategory([observation('hoodie')]), 'top');
  assert.equal(visualCategory([observation('wedding_dress')]), 'one-piece');
  assert.equal(visualCategory([observation('jacket')]), 'layer');
  assert.equal(visualCategory([observation('sneaker')]), 'shoes');
  assert.equal(visualCategory([observation('scarf')]), 'accessory');
});

test('abstains for missing, weak, ambiguous or general evidence', () => {
  for (const evidence of [
    undefined,
    [],
    [observation('jeans', 0.84)],
    [observation('jeans'), observation('jacket', 0.8)],
    [observation('clothing')],
    [observation('gown')],
    [observation('suit')],
    [observation('dressage')],
    [observation('lifejacket')],
    [observation('horseshoe')],
    [observation('__proto__')],
  ])
    assert.equal(visualCategory(evidence), undefined);
});

test('related footwear labels do not falsely conflict or add confidence', () => {
  assert.equal(
    visualCategory([observation('boot'), observation('shoes')]),
    'shoes',
  );
  assert.equal(
    visualCategory([observation('boot', 0.6), observation('shoes', 0.6)]),
    undefined,
  );
});

test('invalid native evidence fails closed', () => {
  for (const evidence of [
    [null],
    [observation('jeans', NaN)],
    [observation('jeans', Infinity)],
    [observation('jeans', 1.1)],
    [observation('jeans', -1)],
    [{ identifier: 'jeans', confidence: '0.95' }],
    Array(2001).fill(observation('jeans')),
  ])
    assert.equal(visualCategory(evidence), undefined);
});

test('specific jacket naming requires confident exact evidence and accepted layer', () => {
  assert.equal(visualJacketKind([observation('jacket')]), 'jacket');
  assert.equal(visualJacketKind([observation('cloak')]), undefined);
  assert.equal(visualJacketKind([observation('lifejacket')]), undefined);
  assert.equal(visualJacketKind([observation('jacket', 0.7)]), undefined);
  assert.equal(
    visualJacketKind([observation('jacket'), observation('jeans')]),
    undefined,
  );
});

test('a conflicting high score is not hidden by the garment vocabulary', () => {
  for (const [mismatch, garment] of [
    ['lifejacket', 'jacket'],
    ['horseshoe', 'shoes'],
    ['suit', 'jeans'],
  ]) {
    const evidence = [observation(mismatch, 0.99), observation(garment, 0.86)];
    assert.equal(visualCategory(evidence), undefined);
    assert.equal(visualJacketKind(evidence), undefined);
  }
  assert.equal(
    visualCategory([observation('clothing', 1), observation('jacket', 0.94)]),
    'layer',
  );
});
