import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isValidOutfit } from '../src/domain/recommendations';
import {
  comparePurchase,
  outfitOccasions,
  purchaseExcluded,
  wearableOutfits,
  WORN_LIMIT,
} from '../src/domain/purchase';
import type {
  Category,
  RecommendationContext,
  WardrobeItem,
} from '../src/domain/types';
const context: RecommendationContext = {
  occasion: 'casual',
  temperatureC: 20,
  raining: false,
  preferredColors: [],
  excludedColors: [],
  rotationDays: 7,
  now: '2026-12-21T12:00:00Z',
};
const item = (id: string, category: Category): WardrobeItem => ({
  id,
  name: id,
  category,
  colors: ['blanco'],
  occasions: ['casual'],
  warmth: 0,
  rainReady: false,
  available: true,
});
test('external layer pairs with real base, optional shoes and private alternative without mutations', () => {
  const items = [item('dress', 'one-piece'), item('cardigan', 'layer')];
  const before = JSON.stringify(items);
  const result = comparePurchase(
    items,
    { category: 'layer', color: 'azul' },
    context,
  );
  assert.equal(result.length, 1);
  assert.deepEqual(
    result[0].owned.map((x) => x.id),
    ['dress'],
  );
  assert.equal(result[0].alternative?.id, 'cardigan');
  assert.equal(JSON.stringify(items), before);
  assert.deepEqual(
    result,
    comparePurchase(items, { category: 'layer', color: 'azul' }, context),
  );
});
test('excluded candidate and unavailable complements produce no proposals', () => {
  const dress = item('dress', 'one-piece');
  assert.deepEqual(
    comparePurchase(
      [dress],
      { category: 'layer', color: 'azul' },
      { ...context, excludedColors: ['AZÚL'] },
    ),
    [],
  );
  assert.deepEqual(
    comparePurchase(
      [{ ...dress, available: false }],
      { category: 'layer', color: 'azul' },
      context,
    ),
    [],
  );
  assert.deepEqual(
    comparePurchase([], { category: 'layer', color: 'azul' }, context),
    [],
  );
});
test('external base can complete a small closet and always includes eligible footwear', () => {
  const items = [
    item('__purchase_candidate__', 'bottom'),
    item('shoe', 'shoes'),
  ];
  const result = comparePurchase(
    items,
    { category: 'top', color: 'azul' },
    context,
  );
  assert.equal(result.length, 1);
  assert.deepEqual(
    new Set(result[0].owned.map((x) => x.id)),
    new Set(items.map((x) => x.id)),
  );
  assert.equal(result[0].alternative, undefined);
});

test('a candidate never turns an empty or irrelevant closet into a personal outfit', () => {
  for (const category of [
    'top',
    'bottom',
    'one-piece',
    'shoes',
    'layer',
    'accessory',
  ] as const) {
    assert.deepEqual(
      comparePurchase([], { category, color: 'azul' }, context),
      [],
    );
  }
  assert.deepEqual(
    comparePurchase(
      [item('top', 'top')],
      { category: 'shoes', color: 'azul' },
      context,
    ),
    [],
  );
});

test('a dress without shoes to match stands alone and still compares with one owned', () => {
  const candidate = { category: 'one-piece', color: 'azul' } as const;
  assert.deepEqual(comparePurchase([item('top', 'top')], candidate, context), [
    { owned: [] },
  ]);
  const [alone] = comparePurchase(
    [item('dress', 'one-piece')],
    candidate,
    context,
  );
  assert.deepEqual(alone.owned, []);
  assert.equal(alone.alternative?.id, 'dress');
  // With shoes, the outfit with the person's clothes is the only answer.
  const paired = comparePurchase([item('shoes', 'shoes')], candidate, context);
  assert.deepEqual(
    paired.map((look) => look.owned.map((x) => x.id)),
    [['shoes']],
  );
});

test('all six categories produce a valid base and preserve the selected category for replacement', () => {
  const items = [
    item('top', 'top'),
    item('bottom', 'bottom'),
    item('dress', 'one-piece'),
    item('shoes', 'shoes'),
    item('layer', 'layer'),
    item('accessory', 'accessory'),
  ];
  for (const category of [
    'top',
    'bottom',
    'one-piece',
    'shoes',
    'layer',
    'accessory',
  ] as const) {
    const results = comparePurchase(
      items,
      { category, color: 'azul' },
      context,
    );
    assert.ok(results.length > 0 && results.length <= 3);
    for (const result of results) {
      assert.ok(result.owned.length > 0);
      assert.ok(
        result.owned.every(
          (piece) => items.includes(piece) && piece.category !== category,
        ),
      );
      assert.equal(result.alternative?.category, category);
      assert.ok(isValidOutfit([...result.owned, result.alternative!]));
      if (category !== 'shoes')
        assert.ok(result.owned.some((piece) => piece.category === 'shoes'));
    }
  }
});

test('alternatives prioritize matching color, then contextual affinity, while respecting exclusions', () => {
  const dress = item('dress', 'one-piece');
  const red = { ...item('a-red', 'layer'), colors: ['rojo'] };
  const blue = { ...item('z-blue', 'layer'), colors: ['Azúl'] };
  const unavailable = {
    ...item('0-unavailable', 'layer'),
    colors: ['azul'],
    available: false,
  };
  assert.equal(
    comparePurchase(
      [dress, red, blue, unavailable],
      { category: 'layer', color: 'azul' },
      context,
    )[0].alternative?.id,
    'z-blue',
  );
  const lessSuitable = {
    ...item('a-formal', 'layer'),
    occasions: ['formal'] as const,
  };
  const suitable = item('z-casual', 'layer');
  assert.equal(
    comparePurchase(
      [
        dress,
        { ...lessSuitable, occasions: [...lessSuitable.occasions] },
        suitable,
      ],
      { category: 'layer', color: 'azul' },
      context,
    )[0].alternative?.id,
    'z-casual',
  );
  const excluded = { ...blue, colors: ['azul', 'rojo'] };
  assert.equal(
    comparePurchase(
      [dress, red, excluded, unavailable],
      { category: 'layer', color: 'azul' },
      { ...context, excludedColors: ['rojo'] },
    )[0].alternative,
    undefined,
  );
});

test('multiple complements produce distinct bases without variants made only by optional extras', () => {
  const items = [
    item('top1', 'top'),
    item('top2', 'top'),
    item('bottom1', 'bottom'),
    item('bottom2', 'bottom'),
    item('extra1', 'accessory'),
    item('extra2', 'accessory'),
  ];
  const results = comparePurchase(
    items,
    { category: 'layer', color: 'azul' },
    context,
  );
  const keys = results.map((result) =>
    result.owned
      .filter((piece) => piece.category !== 'accessory')
      .map((piece) => piece.id)
      .sort()
      .join(','),
  );
  assert.equal(results.length, 3);
  assert.equal(new Set(keys).size, results.length);
  assert.deepEqual(
    comparePurchase(
      [...items].reverse(),
      { category: 'layer', color: 'azul' },
      context,
    ),
    results,
  );
});

test('a second excluded color rules out a garment even if the primary color is preferred', () => {
  assert.deepEqual(
    comparePurchase(
      [item('dress', 'one-piece')],
      { category: 'layer', color: 'azul', otherColors: ['cafe'] },
      { ...context, preferredColors: ['azul'], excludedColors: ['Café'] },
    ),
    [],
  );
});

test('multicolor eligibility uses the same normalization as the wardrobe', () => {
  const candidate = {
    category: 'layer' as const,
    color: 'azul' as const,
    otherColors: ['cafe' as const],
  };
  assert.equal(
    purchaseExcluded(candidate, { ...context, excludedColors: [' CAFÉ '] }),
    true,
  );
  assert.equal(purchaseExcluded(candidate, context), false);
  const brown = { ...item('z-brown', 'layer'), colors: ['Café'] };
  const white = item('a-white', 'layer');
  assert.equal(
    comparePurchase(
      [item('dress', 'one-piece'), white, brown],
      candidate,
      context,
    )[0].alternative?.id,
    'z-brown',
  );
});

test('outfits for the Mirror only use pieces with a photo, and never drop one to fit', () => {
  const shot = (id: string, category: Category): WardrobeItem => ({
    ...item(id, category),
    photoUri: `file:///${id}.jpg`,
  });
  const items = [
    ...['p1', 'p2', 'p3', 'p4'].map((id) => shot(id, 'bottom')),
    shot('shoes', 'shoes'),
    shot('coat', 'layer'),
    shot('hat', 'accessory'),
    item('drawing', 'bottom'),
    { ...shot('dirty', 'bottom'), available: false },
  ];
  const cold = { ...context, temperatureC: 8 };
  for (const category of ['top', 'accessory'] as const) {
    const closet =
      category === 'accessory' ? [...items, shot('tee', 'top')] : items;
    const outfits = wearableOutfits(
      closet,
      { category, color: 'negro' },
      cold,
      8,
    );
    assert.equal(outfits.length, 4, category);
    for (const owned of outfits) {
      assert.ok(owned.length && owned.length < WORN_LIMIT);
      assert.ok(
        owned.every(({ photoUri, available }) => photoUri && available),
      );
      assert.ok(owned.every((piece) => piece.category !== 'accessory'));
    }
  }
  const top = { category: 'top', color: 'negro' } as const;
  assert.deepEqual(wearableOutfits([], top, context, 8), []);
  assert.deepEqual(
    wearableOutfits(items, top, { ...context, excludedColors: ['negro'] }, 8),
    [],
  );
});

test('an outfit is only said to be for what all its labels share', () => {
  const wear = (...occasions: WardrobeItem['occasions'][]): WardrobeItem[] =>
    occasions.map((labels, index) => ({
      ...item(String(index), 'bottom'),
      occasions: labels,
    }));
  assert.deepEqual(
    outfitOccasions(
      [
        wear(['casual', 'work'], ['casual', 'work']),
        wear(['casual', 'work']),
        wear(['casual'], ['formal']),
        [],
        wear(['casual']),
      ],
      'casual',
    ),
    ['casual', 'work', undefined, undefined, 'casual'],
  );
});
