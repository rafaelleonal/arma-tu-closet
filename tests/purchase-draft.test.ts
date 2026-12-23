import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  selectedLook,
  samplePortrait,
} from '../src/components/purchase/purchaseDraft';
import {
  comparePurchase,
  type PurchaseCandidate,
} from '../src/domain/purchase';
import { seedWardrobe } from '../src/domain/seed';
import type { RecommendationContext, WardrobeItem } from '../src/domain/types';

const context: RecommendationContext = {
  occasion: 'casual',
  temperatureC: 20,
  raining: false,
  preferredColors: [],
  excludedColors: [],
  rotationDays: 7,
  now: '2026-12-22T12:00:00Z',
};
const candidate: PurchaseCandidate = { category: 'layer', color: 'azul' };
function dress(id: string, color: string): WardrobeItem {
  return {
    id,
    name: id,
    category: 'one-piece',
    colors: [color],
    occasions: ['casual'],
    warmth: 0,
    rainReady: false,
    available: true,
  };
}
const closet = () => [
  dress('white-dress', 'blanco'),
  dress('red-dress', 'rojo'),
];

test('saved IDs recover the same look after wardrobe and proposal order change', () => {
  const items = closet();
  const before = structuredClone({ items, context, candidate });
  const original = comparePurchase(items, candidate, context);
  assert.equal(original.length, 2);
  const saved = original[0].owned.map((item) => item.id);
  const reordered = comparePurchase(
    [...items].reverse(),
    candidate,
    context,
  ).reverse();
  assert.equal(selectedLook(reordered, saved), 1);
  assert.deepEqual(
    new Set(
      reordered[selectedLook(reordered, saved)].owned.map((item) => item.id),
    ),
    new Set(saved),
  );
  assert.equal(selectedLook(reordered, []), 0);
  assert.deepEqual({ items, context, candidate }, before);
});

test('removed, unavailable or excluded saved pieces never silently select another look', () => {
  const items = closet();
  const before = structuredClone(items);
  const original = comparePurchase(items, candidate, context);
  const red = original.find((look) =>
    look.owned.some((item) => item.id === 'red-dress'),
  )!;
  assert.ok(red);
  const saved = red.owned.map((item) => item.id);
  const variants = [
    comparePurchase(
      items.filter((item) => item.id !== 'red-dress'),
      candidate,
      context,
    ),
    comparePurchase(
      items.map((item) =>
        item.id === 'red-dress' ? { ...item, available: false } : item,
      ),
      candidate,
      context,
    ),
    comparePurchase(items, candidate, {
      ...context,
      preferredColors: ['rojo'],
      excludedColors: [' ROJO '],
    }),
  ];
  for (const looks of variants) {
    assert.equal(looks.length, 1);
    assert.equal(selectedLook(looks, saved), -1);
    assert.deepEqual(
      looks[0].owned.map((item) => item.id),
      ['white-dress'],
    );
  }
  assert.equal(
    selectedLook(
      comparePurchase(items, candidate, {
        ...context,
        excludedColors: ['azul'],
      }),
      saved,
    ),
    -1,
  );
  assert.equal(selectedLook([], saved), -1);
  assert.deepEqual(items, before);
});

function sample(ids: string[]) {
  return ids.map((id) => {
    const item = seedWardrobe.find((piece) => piece.id === id);
    assert.ok(item, id);
    return { ...item, colors: [...item.colors] };
  });
}
const dressIds = ['demo2-dress-white', 'demo2-shoes-red'];
const jeansIds = ['demo2-tee-white', 'demo2-jeans-blue', 'demo2-shoes-red'];

test('paired portraits are limited to the exact two untouched demo looks', () => {
  const before = structuredClone(seedWardrobe);
  const dress = sample(dressIds);
  const jeans = sample(jeansIds);
  assert.equal(samplePortrait(dress), 0);
  assert.equal(samplePortrait([...dress].reverse()), 0);
  assert.equal(samplePortrait(jeans), 1);
  assert.equal(samplePortrait([...jeans].reverse()), 1);
  for (const owned of [
    [],
    dress.slice(0, 1),
    [...dress, jeans[0]],
    dress.map((item) => ({ ...item, isDemo: false })),
    dress.map((item, i) =>
      i === 0 ? { ...item, photoUri: 'file:///private/own-photo.jpg' } : item,
    ),
    dress.map((item, i) =>
      i === 0 ? { ...item, id: 'personal-dress' } : item,
    ),
  ])
    assert.equal(samplePortrait(owned), -1);
  assert.deepEqual(seedWardrobe, before);
});

test('saved look matching requires the complete ID set, regardless of piece order', () => {
  const items = sample(jeansIds);
  const looks = [{ owned: items }];
  assert.equal(selectedLook(looks, [...jeansIds].reverse()), 0);
  assert.equal(selectedLook(looks, jeansIds.slice(0, 2)), -1);
  assert.equal(selectedLook(looks, [...jeansIds, 'missing']), -1);
  assert.equal(selectedLook(looks, ['other', ...jeansIds.slice(1)]), -1);
});
