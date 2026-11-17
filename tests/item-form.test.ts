import assert from 'node:assert/strict';
import test from 'node:test';
import {
  capturedItem,
  defaultWarmth,
  itemFormErrors,
  itemFormFingerprint,
  kindForCategory,
  suggestedItemName,
} from '../src/components/itemForm';
import {
  CATEGORIES,
  GARMENT_KINDS,
  seedWardrobe,
  type WardrobeItem,
} from '../src/domain';
import { createLocalData, isLocalData } from '../src/storage/schema';
import { en } from '../src/i18n/en';
import { es } from '../src/i18n/es';

test('save rejects empty required attributes and accepts corrected values', () => {
  const item = { ...seedWardrobe[0], name: '  ', colors: [], occasions: [] };
  assert.ok(Object.values(itemFormErrors(item)).every(Boolean));
  assert.ok(
    Object.values(itemFormErrors(seedWardrobe[0])).every((value) => !value),
  );
});

test('discard protection catches photos and edits, while restored values are clean', () => {
  const initial = { ...seedWardrobe[0], colors: ['negro', 'blanco'] };
  const fingerprint = itemFormFingerprint(initial);
  assert.equal(
    itemFormFingerprint({
      ...initial,
      colors: ['blanco', 'negro'],
      wearCount: 9,
    }),
    fingerprint,
  );
  for (const patch of [
    { name: 'Nueva' },
    { available: !initial.available },
    { photoUri: 'file:///photo.jpg' },
    { colors: ['azul'] },
    { kind: 'shirt' as const },
    { pattern: 'stripes' as const },
    { fit: 'loose' as const },
  ]) {
    assert.notEqual(itemFormFingerprint({ ...initial, ...patch }), fingerprint);
  }
  assert.equal(itemFormFingerprint({ ...initial }), fingerprint);
});

test('an empty name becomes a valid name only once a color is chosen', () => {
  for (const category of CATEGORIES) {
    assert.equal(suggestedItemName(es, category, []), '');
    const name = suggestedItemName(es, category, ['negro', 'cafe', 'azul']);
    assert.ok(
      !itemFormErrors({ name, colors: ['negro'], occasions: ['casual'] }).name,
    );
    assert.match(name, /café/);
    assert.doesNotMatch(name, /azul/);
    // The stored ids stay in Spanish; the name follows the active language.
    const english = suggestedItemName(en, category, ['negro', 'cafe']);
    assert.match(english, /black and brown/);
  }
});

test('default warmth stays inside the stored range and layers start warmer than base pieces', () => {
  for (const category of CATEGORIES)
    assert.ok([0, 1, 2, 3].includes(defaultWarmth(category)));
  assert.ok(defaultWarmth('layer') > defaultWarmth('top'));
});

test('a category change drops a kind that no longer belongs, so the garment still saves', () => {
  const shirt: WardrobeItem = {
    ...seedWardrobe[0],
    category: 'top',
    kind: 'shirt',
    pattern: 'stripes',
    fit: 'slim',
  };
  const saves = (item: WardrobeItem) =>
    isLocalData({ ...createLocalData(), items: [item] });
  assert.ok(saves(shirt));
  // Without the cleanup the document is invalid and the write would fail.
  assert.equal(saves({ ...shirt, category: 'shoes' }), false);
  for (const category of CATEGORIES) {
    const kind = kindForCategory(shirt.kind, category);
    assert.equal(kind, category === 'top' ? 'shirt' : undefined);
    assert.ok(saves({ ...shirt, category, kind }), category);
  }
  assert.equal(kindForCategory(undefined, 'top'), undefined);
  // Each kind is offered under exactly one category.
  for (const kind of GARMENT_KINDS)
    assert.equal(
      CATEGORIES.filter((category) => kindForCategory(kind, category)).length,
      1,
      kind,
    );
});

test('a garment added from the camera is complete in every category and both languages', () => {
  for (const t of [es, en])
    for (const category of CATEGORIES) {
      const item = capturedItem(t, {
        id: 'item-1',
        category,
        colors: ['azul'],
        photoUri: 'file:///wardrobe/photo.jpg',
      });
      assert.ok(Object.values(itemFormErrors(item)).every((value) => !value));
      assert.equal(item.warmth, defaultWarmth(category));
      assert.equal(item.cutoutUri, undefined);
      assert.ok(isLocalData({ ...createLocalData(), items: [item] }));
    }
});
