import test from 'node:test';
import assert from 'node:assert/strict';
import { restoreResults } from '../src/components/try-on/recall';
import {
  mirrorResults,
  mirrorTitle,
  openDrafts,
  distinctLooks,
} from '../src/components/try-on/studio';
import {
  garmentsToSend,
  operationsFor,
  reduceTryOn,
  ORIGINAL,
  lookFrom,
  type TryOnSession,
  type TryOnGarment,
} from '../src/components/try-on/session';

function item(id: string, category: TryOnGarment['category']): TryOnGarment {
  return {
    key: 'item:' + id,
    itemId: id,
    category,
    colors: [],
    photoUri: 'file:///' + id + '.jpg',
    name: id,
  };
}
const top = item('top', 'top'),
  trousers = item('jeans', 'bottom'),
  coat = item('coat', 'layer'),
  other = item('other', 'layer');
const base: TryOnSession = {
  stage: 'pick',
  personUri: 'file:///base.jpg',
  originalUri: 'file:///base.jpg',
  garments: [other, coat, trousers, top],
  selectedKeys: [],
  variants: {},
  view: ORIGINAL,
};
const previous = {
  ids: ['top', 'jeans', 'coat'],
  imageUri: 'file:///first.jpg',
};
const second = {
  ids: ['top', 'jeans', 'other'],
  imageUri: 'file:///second.jpg',
};

test('reopening a fitting restores the matching photo and makes no new operation', () => {
  const session = restoreResults(base, [previous, second]);
  const [draft] = distinctLooks(openDrafts(session), session.garments);
  assert.equal(session.view, draft.key);
  assert.equal(session.stage, 'compare');
  assert.equal(mirrorTitle(draft, mirrorResults(session)), 'coat');
  assert.deepEqual(
    operationsFor(session, () => {
      throw Error('unexpected new request');
    }),
    {},
  );
  const back = reduceTryOn(session, { type: 'another' });
  const repeat = reduceTryOn(back, { type: 'continue' });
  assert.equal(repeat.stage, 'compare');
  assert.equal(repeat.view, draft.key);
  assert.equal(mirrorResults(repeat).length, 2);
});
test('a new item leaves previous fittings available but requests only a genuinely new combination', () => {
  const fresh = item('new', 'shoes');
  const session = restoreResults(
    { ...base, garments: [fresh, ...base.garments], selectedKeys: [fresh.key] },
    [previous],
    'new',
  );
  assert.equal(session.stage, 'pick');
  assert.deepEqual(session.selectedKeys, [fresh.key]);
  const extra = lookFrom([top, trousers, fresh], 'new');
  const mixed = reduceTryOn(session, {
    type: 'looks',
    looks: [...mirrorResults(session), extra],
  });
  assert.deepEqual(garmentsToSend(mixed), [extra]);
  assert.deepEqual(
    operationsFor(mixed, () => 'one'),
    { [extra.key]: 'one' },
  );
  assert.equal(reduceTryOn(mixed, { type: 'continue' }).stage, 'confirm');
});
test('opening from a specific garment cannot pick a different outfit or a broken entry', () => {
  const invalid = [
    ['missing'],
    ['other', 'coat'],
    ['jeans', 'top'],
    [],
    ['top', 'top'],
  ].map((ids) => ({ ...previous, ids }));
  const session = restoreResults(
    base,
    [...invalid, previous, second, previous],
    'other',
  );
  const results = mirrorResults(session);
  assert.equal(results.length, 2);
  assert.equal(session.view, results[1].key);
  const variant = session.variants[session.view];
  assert.ok(variant.status === 'ready' && variant.local);
  assert.equal(variant.imageUri, second.imageUri);
  const reset = reduceTryOn(
    reduceTryOn(reduceTryOn(session, { type: 'another' }), { type: 'retake' }),
    { type: 'person', uri: 'file:///different.jpg' },
  );
  assert.deepEqual(mirrorResults(reset), []);
});
