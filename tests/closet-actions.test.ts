import assert from 'node:assert/strict';
import test from 'node:test';
import {
  fingerprint,
  seedWardrobe,
  type Outfit,
  type WardrobeItem,
} from '../src/domain';
import { placeSwap, swapTakesPin } from '../src/hooks/useDeckSwaps';
import { savedOutfitsWith, withoutItem } from '../src/screens/actions';
import {
  createLocalData,
  parseLocalData,
  serializeLocalData,
  type LocalData,
} from '../src/storage/schema';

const pick = (id: string): WardrobeItem =>
  structuredClone(seedWardrobe.find((item) => item.id === id)!);

function outfit(id: string, items: WardrobeItem[]): Outfit {
  return { id, items, score: 1, reasons: [], warnings: [] };
}

/** An own closet with a photo, two saved outfits and a wear in its history. */
function closet(): LocalData {
  const tee = {
    ...pick('demo2-tee-white'),
    id: 'own-tee',
    isDemo: false,
    photoUri: 'wardrobe/1793213401060-tee.jpg',
  };
  const shirt = {
    ...pick('demo2-shirt-denim'),
    id: 'own-shirt',
    isDemo: false,
  };
  const jeans = { ...pick('demo2-jeans-blue'), id: 'own-jeans', isDemo: false };
  const shoes = { ...pick('demo2-shoes-red'), id: 'own-shoes', isDemo: false };
  const base = createLocalData();
  return {
    ...base,
    onboarded: true,
    items: [tee, shirt, jeans, shoes],
    savedOutfits: [
      outfit('with-tee', [tee, jeans, shoes]),
      outfit('with-shirt', [shirt, jeans, shoes]),
    ],
    wearHistory: [
      {
        id: 'with-tee',
        itemIds: ['own-tee', 'own-jeans', 'own-shoes'],
        date: '2026-12-01T15:00:00.000Z',
      },
    ],
    preferences: {
      ...base.preferences,
      preferredColors: ['white'],
      excludedColors: ['red'],
    },
  };
}

test('removing a garment takes only it and the saved outfits that hold it', () => {
  const before = closet();
  const after = withoutItem(before, 'own-tee');

  assert.deepEqual(
    after.items.map((item) => item.id),
    ['own-shirt', 'own-jeans', 'own-shoes'],
  );
  assert.deepEqual(
    after.savedOutfits.map((saved) => saved.id),
    ['with-shirt'],
  );
  // Every garment that stays is the same object: nothing about it was rewritten.
  for (const item of after.items)
    assert.equal(
      item,
      before.items.find((value) => value.id === item.id),
    );
  assert.deepEqual(after.wearHistory, before.wearHistory);
  assert.deepEqual(after.preferences, before.preferences);
  assert.deepEqual(after.profile, before.profile);
  assert.equal(after.version, before.version);
  // The source document is not touched.
  assert.equal(before.items.length, 4);
  assert.equal(before.savedOutfits.length, 2);
});

test('the prompt counts the saved outfits a removal would take', () => {
  const data = closet();
  assert.equal(savedOutfitsWith(data, 'own-tee').length, 1);
  assert.equal(savedOutfitsWith(data, 'own-jeans').length, 2);
  assert.equal(savedOutfitsWith(data, 'missing').length, 0);
});

test('removing a garment that is not there changes nothing', () => {
  const before = closet();
  assert.equal(withoutItem(before, 'missing'), before);
});

test('the last garment can go, and an empty closet still saves and loads', () => {
  const one = { ...closet(), savedOutfits: [], wearHistory: [] };
  one.items = one.items.slice(0, 1);
  const empty = withoutItem(one, 'own-tee');
  assert.deepEqual(empty.items, []);
  assert.deepEqual(parseLocalData(serializeLocalData(empty)).items, []);
});

test('a closet without a garment survives a save and a load', () => {
  const after = withoutItem(closet(), 'own-tee');
  const loaded = parseLocalData(serializeLocalData(after));
  assert.deepEqual(loaded.items, after.items);
  assert.deepEqual(loaded.savedOutfits, after.savedOutfits);
  assert.deepEqual(loaded.wearHistory, after.wearHistory);
});

test('a swap on Hoy takes the place of its idea', () => {
  const data = closet();
  const [tee, shirt, jeans, shoes] = data.items;
  const ideas = [
    outfit('idea-tee', [tee, jeans, shoes]),
    outfit('idea-shirt', [shirt, jeans, shoes]),
  ];
  const swapped = outfit('other', [tee, jeans, { ...shoes, id: 'boots' }]);

  assert.deepEqual(placeSwap(ideas, {}, 'idea-tee', swapped), {
    'idea-tee': swapped,
  });
  // A second swap on the same page replaces the first.
  const again = outfit('another', [tee, jeans, { ...shoes, id: 'loafers' }]);
  assert.deepEqual(
    placeSwap(ideas, { 'idea-tee': swapped }, 'idea-tee', again),
    { 'idea-tee': again },
  );
});

test('a swap that repeats another page, or whose idea is gone, is not placed', () => {
  const data = closet();
  const [tee, shirt, jeans, shoes] = data.items;
  const ideas = [
    outfit('idea-tee', [tee, jeans, shoes]),
    outfit('idea-shirt', [shirt, jeans, shoes]),
  ];
  // Swapping the tee for the shirt gives the outfit the second page already shows.
  assert.equal(placeSwap(ideas, {}, 'idea-tee', ideas[1]), null);
  // The same holds when that other page is itself a swap.
  const swapped = outfit('other', [tee, jeans, { ...shoes, id: 'boots' }]);
  assert.equal(
    placeSwap(ideas, { 'idea-shirt': swapped }, 'idea-tee', swapped),
    null,
  );
  assert.equal(placeSwap(ideas, {}, 'idea-gone', swapped), null);
});

test('a swap on the outfit chosen before stays on its page after undoing the wear', () => {
  const [tee, , jeans, shoes] = closet().items;
  const from = outfit('idea-tee', [tee, jeans, shoes]);
  const pinned = { ...from, id: fingerprint(from.items) };
  assert.equal(swapTakesPin(true, from, pinned), true);
  // Another page keeps its own swap and leaves the chosen outfit first.
  const other = outfit('idea-other', [tee, jeans]);
  assert.equal(swapTakesPin(true, other, pinned), false);
  assert.equal(swapTakesPin(true, from), false);
  // Without a place on the deck, the swap is shown first so it is not lost.
  assert.equal(swapTakesPin(false, other, pinned), true);
});
