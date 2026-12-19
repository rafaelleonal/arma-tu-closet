import {
  mix,
  mirrorResults,
  mirrorStep,
  nextSuggestion,
  neighbor,
  distinctLooks,
  openDrafts,
  saveable,
  samePieces,
} from '../src/components/try-on/studio';
import {
  createTryOnSession,
  garmentFromItem,
} from '../src/components/try-on/session';
import { createDefaultContext, SEED_WARDROBE } from '../src/domain';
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

test('studio wraps independently and restores multiple choices after backing out of confirmation', () => {
  const another = garment('shirt', 'top');
  assert.equal(neighbor([tee, another], tee.key, -1), another);
  assert.equal(neighbor([tee, another], another.key, 1), tee);
  assert.equal(neighbor([], undefined, 1), undefined);
  const drafts = [
    { top: 'tee', bottom: 'jeans' },
    { top: 'dress', shoes: 'boots' },
  ];
  const looks = distinctLooks([...drafts, drafts[0]], all);
  assert.equal(looks.length, 2);
  assert.deepEqual(
    openDrafts({
      ...createTryOnSession([], createDefaultContext('2026-12-17T12:00:00Z')),
      garments: [...looks, ...all],
      selectedKeys: looks.map((l) => l.key),
    }),
    drafts,
  );
});

test('studio mixes eligible photographed clothes only and saves only real complete selections', () => {
  const items = SEED_WARDROBE.map((i) => ({
    ...i,
    photoUri: 'file:///' + i.id,
  }));
  const garments = items.map(garmentFromItem);
  const top = garments.find((g) => g.category === 'top')!;
  const bottom = garments.find((g) => g.category === 'bottom')!;
  const dress = garments.find((g) => g.category === 'one-piece')!;
  const draft = { top: top.key, bottom: bottom.key };
  const context = {
    ...createDefaultContext('2026-12-17T12:00:00Z'),
    excludedColors: bottom.colors,
  };
  assert.equal(
    mix(
      draft,
      garments,
      items.filter((i) => i.category !== 'one-piece'),
      context,
    ),
    undefined,
  );
  assert.equal(saveable({ top: top.key }, garments, items), 'bottom');
  assert.equal(
    saveable({ top: tee.key, bottom: bottom.key }, [...garments, tee], items),
    'temporary',
  );
  assert.equal(
    saveable(
      draft,
      garments,
      items.map((i) => ({ ...i, available: false })),
    ),
    'temporary',
  );
  const selected = saveable(draft, garments, items);
  assert.ok(Array.isArray(selected));
  assert.deepEqual(
    selected.map((i) => i.id),
    [top.itemId, bottom.itemId],
  );
  assert.ok(
    samePieces(
      { items: selected, id: 'existing', reasons: [], score: 0, warnings: [] },
      [...selected].reverse(),
    ),
  );
  const single = saveable(
    { top: dress.key, bottom: bottom.key },
    garments,
    items,
  );
  assert.ok(Array.isArray(single));
  assert.deepEqual(
    single.map((i) => i.id),
    [dress.itemId],
  );
});

test('the mirror follows complete results by key across late replies and new rounds', () => {
  const [a, b, c] = distinctLooks(
    [
      { top: 'tee', bottom: 'jeans' },
      { top: 'dress' },
      { top: 'dress', layer: 'coat' },
    ],
    all,
  );
  const session = createTryOnSession(
    [],
    createDefaultContext('2026-12-17T12:00:00Z'),
  );
  session.garments = [c, b, a, ...all];
  const ready = (id: string) => ({
    status: 'ready' as const,
    operationId: id,
    simulated: false,
    imageUri: 'file:///' + id + '.jpg',
  });
  session.variants[a.key] = { status: 'pending', operationId: 'a' };
  session.variants[b.key] = ready('b');
  session.variants[tee.key] = ready('unrelated');
  assert.deepEqual(mirrorResults(session), [b]);
  assert.equal(nextSuggestion([a, b, c], session), c);
  session.variants[a.key] = ready('a');
  session.selectedKeys = [c.key];
  session.variants[c.key] = {
    status: 'failed',
    operationId: 'c',
    code: 'server',
    keep: false,
  };
  const results = mirrorResults(session);
  assert.deepEqual(results, [a, b]);
  assert.equal(neighbor(results, b.key, 1), a);
  assert.equal(neighbor(results, a.key, -1), b);
  assert.deepEqual(photosOf(results[0]), [tee.photoUri, jeans.photoUri]);
  assert.equal(nextSuggestion([a, b, c], session), undefined);
});

test('the base is navigable with one result and wraps around every full outfit', () => {
  const [first, second] = distinctLooks(
    [{ top: tee.key }, { top: dress.key, layer: coat.key }],
    all,
  );
  assert.equal(mirrorStep([], undefined, 1), undefined);
  for (const step of [1, -1]) {
    assert.equal(mirrorStep([first], undefined, step), first);
    assert.equal(mirrorStep([first], first.key, step), undefined);
  }
  const ready = [first, second];
  assert.equal(mirrorStep(ready, undefined, -1), second);
  assert.equal(mirrorStep(ready, second.key, 1), undefined);
  assert.equal(mirrorStep(ready, first.key, 1), second);
  assert.equal(mirrorStep(ready, second.key, -1), first);
  assert.equal(mirrorStep(ready, first.key, -1), undefined);
});
