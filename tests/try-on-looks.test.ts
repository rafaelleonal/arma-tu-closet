import assert from 'node:assert/strict';
import test from 'node:test';
import {
  initialDrafts,
  looksFrom,
  looksFromOutfits,
  slotOf,
  toggleInDraft,
} from '../src/components/try-on/looks';
import { MAX_SELECTED, photosOf } from '../src/components/try-on/session';
import type { TryOnGarment } from '../src/components/try-on/session';
import type { Category } from '../src/domain';

const garment = (key: string, category?: Category): TryOnGarment => ({
  key,
  name: key,
  colors: [],
  photoUri: `file:///${key}.jpg`,
  category,
});
const tee = garment('tee', 'top');
const jeans = garment('jeans', 'bottom');
const dress = garment('dress', 'one-piece');
const boots = garment('boots', 'shoes');
const coat = garment('coat', 'layer');
const ring = garment('ring', 'accessory');
const all = [tee, jeans, dress, boots, coat, ring];
const name = (index: number) => `Look ${index}`;

test('each garment fills its part; a one-piece takes the top and covers the bottom', () => {
  assert.equal(slotOf('one-piece'), 'top');
  assert.equal(slotOf('accessory'), undefined);
  let draft = toggleInDraft(toggleInDraft({}, tee), jeans);
  assert.deepEqual(draft, { top: 'tee', bottom: 'jeans' });
  draft = toggleInDraft(draft, dress);
  assert.deepEqual(draft, { top: 'dress' });
  // Tapping the chosen one again takes it out; an accessory has no part.
  assert.deepEqual(toggleInDraft(draft, dress), {});
  assert.equal(toggleInDraft(draft, ring), draft);
});

test('looks keep the editor’s order, skip empty drafts and stop at the round’s limit', () => {
  const looks = looksFrom(
    [
      { layer: 'coat', shoes: 'boots', top: 'tee', bottom: 'jeans' },
      {},
      { top: 'dress', bottom: 'jeans' },
      { shoes: 'boots' },
      { layer: 'coat' },
    ],
    all,
    name,
  );
  assert.equal(looks.length, MAX_SELECTED);
  assert.deepEqual(photosOf(looks[0]), [
    'file:///tee.jpg',
    'file:///jeans.jpg',
    'file:///boots.jpg',
    'file:///coat.jpg',
  ]);
  // A dress already covers the bottom, so the jeans are not sent with it.
  assert.deepEqual(photosOf(looks[1]), ['file:///dress.jpg']);
  assert.deepEqual(
    looks.map((look) => look.name),
    ['Look 1', 'Look 2', 'Look 3'],
  );
});

test('the first look starts with what the session opened on, one per part', () => {
  assert.deepEqual(initialDrafts(all, ['coat', 'tee', 'jeans']), [
    { layer: 'coat', top: 'tee', bottom: 'jeans' },
  ]);
  assert.deepEqual(initialDrafts(all, ['missing']), [{}]);
});

test('Tenue builds looks from today’s ideas only when their base has photos', () => {
  const closetGarment = (key: string, category: Category) => ({
    ...garment(key, category),
    itemId: key,
  });
  const garments = [
    closetGarment('tee', 'top'),
    closetGarment('jeans', 'bottom'),
    closetGarment('boots', 'shoes'),
    closetGarment('dress', 'one-piece'),
  ];
  const outfit = (id: string, ...ids: string[]) => ({
    id,
    items: ids.map((itemId) => ({ id: itemId }) as never),
    score: 1,
    reasons: [],
    warnings: [],
  });
  const looks = looksFromOutfits(
    [
      outfit('a', 'tee', 'jeans', 'boots'),
      // The same picture again: the scarf has no photo to send.
      outfit('b', 'tee', 'jeans', 'boots', 'scarf'),
      // Without a photo of the bottom the base is not whole.
      outfit('c', 'tee', 'chinos'),
      outfit('d', 'dress', 'boots'),
    ],
    garments,
    name,
  );
  assert.deepEqual(looks.map(photosOf), [
    ['file:///tee.jpg', 'file:///jeans.jpg', 'file:///boots.jpg'],
    ['file:///dress.jpg', 'file:///boots.jpg'],
  ]);
  assert.deepEqual(
    looksFromOutfits([outfit('c', 'tee', 'chinos')], garments, name),
    [],
  );
});
