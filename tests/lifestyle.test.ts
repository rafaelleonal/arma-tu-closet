import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ACTIVITY_IDS,
  activitiesFromOccasion,
  generateRecommendations,
  isLocalDateKey,
  isValidOutfit,
  localDateKey,
  msUntilNextLocalDay,
  occasionForActivity,
  plansInOrder,
  resolvePlan,
  seedWardrobe,
  createDefaultContext,
  toggleActivity,
} from '../src/domain';
import {
  createLocalData,
  isLocalData,
  parseLocalData,
  serializeLocalData,
  type LocalData,
} from '../src/storage/schema';
import { planOptions } from '../src/components/context-editor/planOptions';
import { withPlan } from '../src/screens/contextActions';

const legacyV3 = (occasion: LocalData['context']['occasion']) => {
  const { lifestyle, ...rest } = {
    ...createLocalData(),
    onboarded: true,
    items: structuredClone(seedWardrobe),
    context: { ...createLocalData().context, occasion },
  };
  return rest;
};

test('every activity reaches the recommender as an existing occasion', () => {
  assert.equal(ACTIVITY_IDS.length, 8);
  assert.deepEqual(ACTIVITY_IDS.map(occasionForActivity), [
    'casual',
    'work',
    'casual',
    'sport',
    'casual',
    'casual',
    'outing',
    'formal',
  ]);
});

test('toggling keeps the catalog order, never duplicates and can empty the routine', () => {
  let routine = toggleActivity([], 'social');
  routine = toggleActivity(routine, 'home');
  routine = toggleActivity(routine, 'exercise');
  assert.deepEqual(routine, ['home', 'exercise', 'social']);
  routine = toggleActivity(routine, 'exercise');
  assert.deepEqual(routine, ['home', 'social']);
  assert.deepEqual(
    toggleActivity(toggleActivity(routine, 'home'), 'social'),
    [],
  );
});

test('local dates are padded calendar days and reject impossible ones', () => {
  assert.equal(localDateKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(localDateKey(new Date(2026, 11, 10, 0, 0)), '2026-12-10');
  assert.ok(isLocalDateKey('2028-02-29'));
  for (const value of ['2026-02-30', '2026-13-01', '2026-1-05', '', 20261210])
    assert.equal(isLocalDateKey(value), false);
  assert.equal(msUntilNextLocalDay(new Date(2026, 11, 10, 23, 59, 0)), 60_000);
});

test('a plan chosen today stays all day, even with the same occasion as another activity', () => {
  const plan = { activity: 'study', localDate: '2026-12-10' } as const;
  assert.deepEqual(resolvePlan(['home'], plan, '2026-12-10'), {
    activity: 'study',
    occasion: 'casual',
    source: 'today',
  });
  // Opened again in the afternoon: same local date, same plan.
  assert.equal(
    resolvePlan(['home'], plan, localDateKey(new Date(2026, 11, 10, 18)))
      .activity,
    'study',
  );
});

test('a plan from another day is ignored: a wedding on Saturday is not Wednesday’s plan', () => {
  const wedding = { activity: 'events', localDate: '2026-12-05' } as const;
  for (const today of ['2026-12-06', '2026-12-09', '2026-12-24'])
    assert.deepEqual(resolvePlan(['home', 'exercise'], wedding, today), {
      occasion: 'casual',
      source: 'everyday',
    });
});

test('only a single, everyday habit stands in for a missing plan', () => {
  assert.deepEqual(resolvePlan(['work'], undefined, '2026-12-10'), {
    activity: 'work',
    occasion: 'work',
    source: 'routine',
  });
  assert.equal(
    resolvePlan(['events'], undefined, '2026-12-10').source,
    'everyday',
  );
  assert.equal(resolvePlan([], undefined, '2026-12-10').source, 'everyday');
  assert.equal(
    resolvePlan(['home', 'work'], undefined, '2026-12-10').source,
    'everyday',
  );
});

test('the routine comes first in the plan list and every other plan stays reachable', () => {
  const { routine, others } = plansInOrder(['social', 'home']);
  assert.deepEqual(routine, ['home', 'social']);
  assert.deepEqual([...routine, ...others].sort(), [...ACTIVITY_IDS].sort());
  assert.deepEqual(plansInOrder([]).others, [...ACTIVITY_IDS]);
});

test('quick plans keep the selected exception visible and preserve the full routine and catalog', () => {
  const date = '2026-12-19';
  const { quick, ordered } = planOptions(
    ['home', 'study', 'exercise'],
    'events',
    date,
  );
  assert.deepEqual(quick, [undefined, 'home', 'events']);
  assert.deepEqual(ordered.slice(0, 4), [
    undefined,
    'home',
    'study',
    'exercise',
  ]);
  assert.equal(ordered.length, ACTIVITY_IDS.length + 1);
  assert.deepEqual(new Set(ordered), new Set([undefined, ...ACTIVITY_IDS]));
});

test('the option for clearing a plan agrees with the daily recommendation', () => {
  const date = '2026-12-19';
  for (const id of ACTIVITY_IDS) {
    const { fallback, selected, quick } = planOptions([id], undefined, date);
    assert.equal(fallback, resolvePlan([id], undefined, date).activity);
    assert.equal(selected, fallback);
    assert.equal(quick[0], selected);
    assert.equal(new Set(quick).size, 3);
  }
});

test('a plan only changes the occasion: recommender limits stay the same', () => {
  const context = {
    ...createDefaultContext('2026-12-10T18:00:00Z'),
    occasion: resolvePlan(
      [],
      { activity: 'exercise', localDate: '2026-12-10' },
      '2026-12-10',
    ).occasion,
    excludedColors: ['negro'],
  };
  const result = generateRecommendations(seedWardrobe, context, { limit: 10 });
  assert.equal(context.occasion, 'sport');
  for (const outfit of result.outfits) {
    assert.ok(isValidOutfit(outfit.items));
    assert.ok(
      outfit.items.every(
        (item) => item.available && !item.colors.includes('negro'),
      ),
    );
  }
});

test('a new document starts with an empty routine and no plan', () => {
  const data = createLocalData();
  assert.deepEqual(data.lifestyle, { activities: [] });
  assert.equal(data.plan, undefined);
  assert.ok(isLocalData(data));
});

test('older documents get a routine only from a specific occasion', () => {
  assert.deepEqual(activitiesFromOccasion('work'), ['work']);
  assert.deepEqual(activitiesFromOccasion('sport'), ['exercise']);
  assert.deepEqual(activitiesFromOccasion('outing'), ['social']);
  assert.deepEqual(activitiesFromOccasion('casual'), []);
  assert.deepEqual(activitiesFromOccasion('formal'), []);
  for (const [occasion, expected] of [
    ['work', ['work']],
    ['casual', []],
    ['formal', []],
  ] as const) {
    const raw = JSON.stringify(legacyV3(occasion));
    const migrated = parseLocalData(raw);
    assert.deepEqual(migrated.lifestyle, { activities: expected });
    // The occasion, the garments, photos and history are untouched; completion stays.
    const { lifestyle, ...rest } = migrated;
    assert.deepEqual(rest, JSON.parse(raw));
    assert.equal(migrated.onboarded, true);
  }
});

test('an empty closet migrates without demo garments and keeps its routine afterwards', () => {
  const raw = JSON.stringify({ ...legacyV3('sport'), items: [] });
  const migrated = parseLocalData(raw);
  assert.deepEqual(migrated.items, []);
  assert.deepEqual(migrated.lifestyle, { activities: ['exercise'] });
  // Once saved, the person’s own choice wins over the old occasion, even an empty one.
  const edited: LocalData = { ...migrated, lifestyle: { activities: [] } };
  assert.deepEqual(parseLocalData(serializeLocalData(edited)), edited);
});

test('routine and today’s plan survive closing and opening the app', () => {
  const data: LocalData = {
    ...createLocalData(),
    lifestyle: { activities: ['home', 'exercise', 'errands', 'social'] },
    plan: { activity: 'events', localDate: '2026-12-10' },
  };
  assert.deepEqual(parseLocalData(serializeLocalData(data)), data);
});

test('invalid routines and plans are recoverable errors, not replaced data', () => {
  for (const patch of [
    { lifestyle: { activities: ['gym'] } },
    { lifestyle: { activities: ['home', 'home'] } },
    { lifestyle: { activities: 'home' } },
    { plan: { activity: 'events', localDate: '2026-02-30' } },
    { plan: { activity: 'party', localDate: '2026-12-10' } },
    { plan: { activity: 'home', localDate: '2026-12-10T10:00:00Z' } },
  ]) {
    const raw = JSON.stringify({ ...createLocalData(), ...patch });
    assert.throws(() => parseLocalData(raw), /Tus datos no se reemplazaron/);
  }
});

test('choosing a plan in Hoy keeps the routine, garments and history and records no wear', () => {
  const before: LocalData = {
    ...createLocalData(),
    items: structuredClone(seedWardrobe),
    lifestyle: { activities: ['home', 'exercise'] },
    wearHistory: [
      { id: 'h1', itemIds: [seedWardrobe[0].id], date: '2026-12-01T10:00:00Z' },
    ],
  };
  const after = withPlan(before, 'events', '2026-12-10');
  assert.deepEqual(after.plan, { activity: 'events', localDate: '2026-12-10' });
  assert.equal(after.context.occasion, 'formal');
  // An occasional plan does not become a habit.
  assert.deepEqual(after.lifestyle, before.lifestyle);
  assert.deepEqual(after.items, before.items);
  assert.deepEqual(after.wearHistory, before.wearHistory);
  assert.ok(isLocalData(after));
  // Choosing no plan leaves an ordinary day and drops the old plan.
  const cleared = withPlan(after, undefined, '2026-12-10');
  assert.equal(cleared.plan, undefined);
  assert.equal(
    resolvePlan(cleared.lifestyle!.activities, cleared.plan, '2026-12-10')
      .source,
    'everyday',
  );
});

test('editing the routine does not change a plan already chosen for today', () => {
  const data = withPlan(
    { ...createLocalData(), lifestyle: { activities: ['home'] } },
    'study',
    '2026-12-10',
  );
  const edited: LocalData = { ...data, lifestyle: { activities: [] } };
  assert.equal(
    resolvePlan(edited.lifestyle!.activities, edited.plan, '2026-12-10')
      .activity,
    'study',
  );
});
