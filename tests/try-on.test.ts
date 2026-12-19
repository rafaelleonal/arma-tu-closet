import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SIMULATED_ROUTE,
  TRY_ON_ERROR_CODES,
  TryOnError,
  createOperationId,
  createSimulatedTryOn,
  keepsOperation,
  simulatedFailure,
  tryOnRoute,
} from '../src/ai/tryOn';
import {
  MAX_SELECTED,
  ORIGINAL,
  createTryOnSession,
  garmentFromItem,
  garmentsToSend,
  lookFrom,
  photosOf,
  itemKey,
  operationsFor,
  pendingGarments,
  readyGarments,
  reduceTryOn,
  sessionError,
  sessionFiles,
  shownView,
  type TryOnAction,
  type TryOnSession,
} from '../src/components/try-on/session';
import {
  canTryOn,
  createDefaultContext,
  generateRecommendations,
  suggestTryOn,
  tryOnCandidates,
  type Category,
  type RecommendationContext,
  type WardrobeItem,
} from '../src/domain';
import { en } from '../src/i18n/en';
import { es } from '../src/i18n/es';

const NOW = '2026-12-05T16:00:00.000Z';
const context: RecommendationContext = createDefaultContext(NOW);

function item(
  id: string,
  category: Category,
  extra: Partial<WardrobeItem> = {},
): WardrobeItem {
  return {
    id,
    name: `Prenda ${id}`,
    category,
    colors: ['negro'],
    occasions: ['casual'],
    warmth: 1,
    rainReady: false,
    available: true,
    ...extra,
  };
}
const photo = (id: string) => `file:///documents/wardrobe/${id}.jpg`;
const jacket = (id: string, extra: Partial<WardrobeItem> = {}) =>
  item(id, 'layer', { photoUri: photo(id), ...extra });

const closet = [
  item('top', 'top'),
  item('bottom', 'bottom'),
  item('shoes', 'shoes'),
  jacket('green', { colors: ['verde'] }),
  jacket('denim', { colors: ['azul'] }),
  jacket('rust', { colors: ['cafe'] }),
  item('drawing', 'layer'),
  jacket('laundry', { available: false }),
];
const GREEN = itemKey('green');
const DENIM = itemKey('denim');
const RUST = itemKey('rust');

const run = (session: TryOnSession, ...actions: TryOnAction[]) =>
  actions.reduce(reduceTryOn, session);
const PERSON = 'file:///cache/try-on/person.jpg';
const result = (name: string) => ({
  imageUri: `file:///cache/try-on/${name}.png`,
  simulated: false,
});
const done = (operationId: string, name: string): TryOnAction => ({
  type: 'done',
  operationId,
  result: result(name),
});
const failed = (
  operationId: string,
  code: (typeof TRY_ON_ERROR_CODES)[number],
): TryOnAction => ({ type: 'failed', operationId, code });

/** A session on the confirmation with the green and the denim jacket chosen. */
function confirming() {
  return run(
    createTryOnSession(closet, context),
    { type: 'person', uri: PERSON },
    { type: 'continue' },
  );
}
/** Both chosen jackets on their way. */
const waiting = () =>
  run(confirming(), {
    type: 'send',
    operations: { [GREEN]: 'op-green', [DENIM]: 'op-denim' },
  });

test('only available garments with their own photo can be tried on, in every category', () => {
  assert.deepEqual(
    tryOnCandidates(closet).map((garment) => garment.id),
    ['green', 'denim', 'rust'],
  );
  assert.equal(canTryOn(item('drawing', 'layer')), false);
  assert.equal(canTryOn(jacket('laundry', { available: false })), false);
  for (const category of [
    'top',
    'bottom',
    'one-piece',
    'shoes',
    'layer',
    'accessory',
  ] as const) {
    assert.equal(
      canTryOn(item(category, category, { photoUri: photo(category) })),
      true,
    );
    assert.equal(
      canTryOn(
        item(category, category, {
          photoUri: photo(category),
          available: false,
        }),
      ),
      false,
    );
  }
  // The same garment listed twice is offered once.
  assert.equal(tryOnCandidates([...closet, closet[3]]).length, 3);
});

test('suggestions skip excluded colors and follow the order of today’s outfits', () => {
  assert.deepEqual(
    suggestTryOn(closet, { ...context, excludedColors: ['verde'] }).map(
      (garment) => garment.id,
    ),
    ['denim', 'rust'],
  );
  const outfits = generateRecommendations(closet, context, {
    limit: 20,
  }).outfits.filter((outfit) =>
    outfit.items.some((garment) => garment.id === 'denim'),
  );
  assert.ok(outfits.length, 'the fixture should make an outfit with the layer');
  assert.equal(suggestTryOn(closet, context, outfits)[0].id, 'denim');
  // Without a valid outfit the closet's order stands; a jacket can still be compared.
  assert.deepEqual(
    suggestTryOn([closet[3], closet[4]], context).map((garment) => garment.id),
    ['green', 'denim'],
  );
  assert.equal(suggestTryOn(closet, context, [], 1).length, 1);
});

test('a session opens on the two suggestions, or on the garment asked for', () => {
  const fromToday = createTryOnSession(closet, context);
  assert.equal(fromToday.stage, 'photo');
  assert.deepEqual(fromToday.selectedKeys, [GREEN, DENIM]);
  assert.deepEqual(
    createTryOnSession(closet, context, [], 'rust').selectedKeys,
    [RUST],
  );
  // An excluded color is never chosen for the person, yet stays available to pick by hand.
  const avoiding = createTryOnSession(closet, {
    ...context,
    excludedColors: ['verde', 'azul', 'cafe'],
  });
  assert.deepEqual(avoiding.selectedKeys, []);
  assert.equal(avoiding.garments.length, 3);
  const empty = createTryOnSession([], context);
  assert.deepEqual(empty.garments, []);
  assert.deepEqual(empty.selectedKeys, []);
});

test('the photo comes first, and it can be changed without losing the choice', () => {
  const start = createTryOnSession(closet, context);
  // Nothing moves on without a photo.
  assert.equal(run(start, { type: 'keep-photo' }), start);
  assert.equal(run(start, { type: 'continue' }), start);
  const picking = run(start, { type: 'person', uri: PERSON });
  assert.equal(picking.stage, 'pick');
  const retaking = run(picking, { type: 'retake' });
  assert.equal(retaking.stage, 'photo');
  assert.equal(retaking.personUri, PERSON);
  assert.equal(run(retaking, { type: 'keep-photo' }).stage, 'pick');
  assert.deepEqual(retaking.selectedKeys, [GREEN, DENIM]);
});

test('at most three are chosen; a fourth replaces the first chosen', () => {
  const picking = run(createTryOnSession(closet, context), {
    type: 'person',
    uri: PERSON,
  });
  const third = run(picking, { type: 'toggle', key: RUST });
  assert.deepEqual(third.selectedKeys, [GREEN, DENIM, RUST]);
  assert.equal(third.selectedKeys.length, MAX_SELECTED);
  const extra = {
    key: 'shot:4',
    name: 'Prenda de prueba',
    colors: [],
    photoUri: 'file:///4.jpg',
  };
  const fourth = run(third, { type: 'garment-added', garment: extra });
  assert.deepEqual(fourth.selectedKeys, [DENIM, RUST, extra.key]);
  assert.deepEqual(run(fourth, { type: 'toggle', key: DENIM }).selectedKeys, [
    RUST,
    extra.key,
  ]);
  assert.equal(run(picking, { type: 'toggle', key: 'item:missing' }), picking);
  // With nothing chosen there is nothing to confirm.
  const none = run(
    picking,
    { type: 'toggle', key: GREEN },
    { type: 'toggle', key: DENIM },
  );
  assert.equal(run(none, { type: 'continue' }), none);
  // A garment photographed here joins the choice the same way.
  const shot = {
    key: 'shot:1',
    name: 'Chamarra de prueba',
    colors: [],
    photoUri: 'file:///cache/try-on/shot.jpg',
  };
  const added = run(picking, { type: 'garment-added', garment: shot });
  assert.deepEqual(added.selectedKeys, [GREEN, DENIM, 'shot:1']);
  assert.equal(added.garments[0].key, 'shot:1');
});

test('nothing is sent until the person confirms, and one confirmation covers both', () => {
  const confirm = confirming();
  assert.equal(confirm.stage, 'confirm');
  assert.deepEqual(confirm.variants, {});
  assert.deepEqual(
    garmentsToSend(confirm).map((garment) => garment.itemId),
    ['green', 'denim'],
  );
  assert.equal(run(confirm, { type: 'back' }).stage, 'pick');
  // A send cannot skip the confirmation.
  const picking = run(confirm, { type: 'back' });
  assert.equal(
    run(picking, { type: 'send', operations: { [GREEN]: 'op-1' } }),
    picking,
  );
  const sent = waiting();
  assert.equal(sent.stage, 'generating');
  assert.deepEqual(
    pendingGarments(sent).map((garment) => garment.itemId),
    ['green', 'denim'],
  );
  // A second tap finds the stage already changed and starts nothing.
  assert.equal(
    run(sent, {
      type: 'send',
      operations: { [GREEN]: 'op-x', [DENIM]: 'op-y' },
    }),
    sent,
  );
  // A garment without an operation key is not sent.
  const one = run(confirm, {
    type: 'send',
    operations: { [DENIM]: 'op-denim' },
  });
  assert.deepEqual(
    pendingGarments(one).map((garment) => garment.itemId),
    ['denim'],
  );
});

test('the first picture can be opened while the second is still on its way', () => {
  const first = run(waiting(), done('op-denim', 'denim'));
  assert.equal(first.stage, 'generating');
  // A garment that is not made yet cannot be opened.
  assert.equal(run(first, { type: 'view', view: GREEN }), first);
  const peek = run(first, { type: 'view', view: DENIM });
  assert.equal(peek.stage, 'compare');
  assert.equal(shownView(peek).uri, result('denim').imageUri);
  // The second arrives without taking the person away from what is in view.
  const both = run(peek, done('op-green', 'green'));
  assert.equal(both.stage, 'compare');
  assert.equal(both.view, DENIM);
  assert.deepEqual(
    readyGarments(both).map((garment) => garment.itemId),
    ['green', 'denim'],
  );
});

test('when every answer is in, the comparison opens on a picture that exists', () => {
  const both = run(
    waiting(),
    done('op-green', 'green'),
    done('op-denim', 'denim'),
  );
  assert.equal(both.stage, 'compare');
  assert.equal(both.view, GREEN);
  // One failure does not hide the picture that was made.
  const one = run(
    waiting(),
    failed('op-green', 'rejected'),
    done('op-denim', 'denim'),
  );
  assert.equal(one.stage, 'compare');
  assert.equal(one.view, DENIM);
  // With no picture at all the confirmation says what happened.
  const none = run(
    waiting(),
    failed('op-green', 'quota'),
    failed('op-denim', 'quota'),
  );
  assert.equal(none.stage, 'confirm');
  assert.equal(sessionError(none), 'quota');
});

test('each picture is made from the current base and switching views asks nothing', () => {
  const both = run(
    waiting(),
    done('op-green', 'green'),
    done('op-denim', 'denim'),
  );
  assert.equal(both.personUri, PERSON);
  const flipped = run(both, { type: 'view', view: DENIM });
  assert.equal(shownView(flipped).uri, result('denim').imageUri);
  assert.equal(flipped.variants, both.variants);
  assert.equal(
    shownView(run(flipped, { type: 'view', view: ORIGINAL })).uri,
    PERSON,
  );
  assert.equal(run(flipped, { type: 'view', view: 'item:missing' }), flipped);
  // Coming back with the same pair shows them again without another request.
  const again = run(both, { type: 'another' }, { type: 'continue' });
  assert.equal(again.stage, 'compare');
  // Adding a third only asks for the new one.
  const third = run(
    both,
    { type: 'another' },
    { type: 'toggle', key: RUST },
    { type: 'continue' },
  );
  assert.equal(third.stage, 'confirm');
  assert.deepEqual(
    garmentsToSend(third).map((garment) => garment.itemId),
    ['rust'],
  );
});

test('a new photo of the person discards the pictures made from the old one', () => {
  const both = run(
    waiting(),
    done('op-green', 'green'),
    done('op-denim', 'denim'),
    { type: 'another' },
    { type: 'retake' },
  );
  const changed = run(both, {
    type: 'person',
    uri: 'file:///cache/try-on/person-2.jpg',
  });
  assert.deepEqual(changed.variants, {});
  assert.equal(changed.view, ORIGINAL);
  assert.deepEqual(changed.selectedKeys, [GREEN, DENIM]);
  assert.equal(run(changed, { type: 'continue' }).stage, 'confirm');
  // Keeping the same photo keeps what was made.
  const kept = run(both, { type: 'person', uri: PERSON });
  assert.equal(kept.variants, both.variants);
  // An answer for the old photo that arrives late changes nothing.
  const late = run(
    waiting(),
    { type: 'view', view: GREEN },
    failed('op-green', 'aborted'),
    failed('op-denim', 'aborted'),
    { type: 'back' },
    { type: 'retake' },
    { type: 'person', uri: 'file:///cache/try-on/person-2.jpg' },
  );
  assert.equal(run(late, done('op-green', 'green')), late);
});

test('a late answer after cancelling is dropped and the retry reuses its key', () => {
  const cancelled = run(
    waiting(),
    failed('op-green', 'aborted'),
    failed('op-denim', 'aborted'),
  );
  assert.equal(cancelled.stage, 'confirm');
  assert.equal(sessionError(cancelled), undefined);
  assert.equal(run(cancelled, done('op-green', 'green')), cancelled);
  assert.deepEqual(readyGarments(cancelled), []);
  let fresh = 0;
  assert.deepEqual(
    operationsFor(cancelled, () => `new-${++fresh}`),
    { [GREEN]: 'op-green', [DENIM]: 'op-denim' },
  );
  assert.equal(fresh, 0);
});

test('a lost answer keeps its key; a definitive failure takes a new one', () => {
  for (const code of TRY_ON_ERROR_CODES) {
    const state = run(
      waiting(),
      failed('op-green', code),
      failed('op-denim', code),
    );
    assert.equal(state.stage, 'confirm');
    assert.deepEqual(
      operationsFor(state, () => 'new'),
      keepsOperation(code)
        ? { [GREEN]: 'op-green', [DENIM]: 'op-denim' }
        : { [GREEN]: 'new', [DENIM]: 'new' },
      code,
    );
    if (code !== 'aborted') assert.equal(sessionError(state), code);
  }
  assert.deepEqual(TRY_ON_ERROR_CODES.filter(keepsOperation), [
    'timeout',
    'network',
    'aborted',
  ]);
  // A garment that was never sent starts with a key of its own.
  const other = run(
    waiting(),
    failed('op-green', 'timeout'),
    failed('op-denim', 'timeout'),
    { type: 'back' },
    { type: 'toggle', key: RUST },
  );
  assert.deepEqual(
    operationsFor(other, () => 'new'),
    { [GREEN]: 'op-green', [DENIM]: 'op-denim', [RUST]: 'new' },
  );
});

test('session files never include a photo from the closet', () => {
  const shot = {
    key: 'shot:1',
    name: 'Chamarra de prueba',
    colors: [],
    photoUri: 'file:///cache/try-on/shot.jpg',
  };
  const session = run(
    waiting(),
    done('op-green', 'green'),
    done('op-denim', 'denim'),
    { type: 'another' },
    { type: 'garment-added', garment: shot },
  );
  assert.deepEqual(sessionFiles(session).sort(), [
    result('denim').imageUri,
    result('green').imageUri,
    PERSON,
    shot.photoUri,
  ]);
  for (const garment of closet)
    if (garment.photoUri)
      assert.ok(!sessionFiles(session).includes(garment.photoUri));
});

test('the simulation answers with the person’s photo, marked, and can be cancelled', async () => {
  const input = {
    operationId: 'op-1',
    personUri: PERSON,
    garmentUri: photo('green'),
  };
  assert.deepEqual(
    await createSimulatedTryOn({ delayMs: 1 })(
      input,
      new AbortController().signal,
    ),
    { imageUri: PERSON, simulated: true },
  );
  const abort = new AbortController();
  const pending = createSimulatedTryOn({ delayMs: 60_000 })(
    input,
    abort.signal,
  );
  abort.abort();
  await assert.rejects(
    pending,
    (error) => error instanceof TryOnError && error.code === 'aborted',
  );
  await assert.rejects(
    createSimulatedTryOn({ delayMs: 1, fail: 'quota' })(
      input,
      new AbortController().signal,
    ),
    (error) => error instanceof TryOnError && error.code === 'quota',
  );
  assert.equal(simulatedFailure('timeout'), 'timeout');
  assert.equal(simulatedFailure('aborted'), undefined);
  assert.equal(simulatedFailure('anything'), undefined);
});

test('a service route wins; without one only a development build simulates', () => {
  const remote = {
    simulated: false,
    sends: true,
    processors: ['OpenRouter', 'Google'],
    retentionDays: 0,
  };
  assert.equal(tryOnRoute(undefined, false), undefined);
  assert.equal(tryOnRoute(undefined, true), SIMULATED_ROUTE);
  assert.equal(tryOnRoute(remote, false), remote);
  assert.equal(SIMULATED_ROUTE.sends, false);
  assert.deepEqual(SIMULATED_ROUTE.processors, []);
});

test('operation keys fit an Idempotency-Key header and do not repeat', () => {
  const ids = new Set(Array.from({ length: 200 }, () => createOperationId()));
  assert.equal(ids.size, 200);
  for (const id of ids) assert.match(id, /^[A-Za-z0-9_-]{16,128}$/);
  assert.match(
    createOperationId(() => 0.999999),
    /^[A-Za-z0-9_-]{22}$/,
  );
});

test('both languages word every error and name who receives the photos', () => {
  for (const t of [es, en]) {
    for (const code of TRY_ON_ERROR_CODES)
      assert.match(t.tryOn.errors[code], /\.$/, code);
    assert.equal(Object.keys(t.tryOn.errors).length, TRY_ON_ERROR_CODES.length);
    const route = ['OpenRouter', 'Google'];
    const notice = t.tryOn.confirmBody(3, route, 30);
    assert.match(notice, /3\b/);
    assert.match(notice, /30/);
    // Said before sending, without a tap: who receives the photos.
    assert.match(notice, /OpenRouter.*Google/);
    assert.match(
      t.tryOn.confirmBody(3, ['Example', 'Provider'], 30),
      /Example.*Provider/,
    );
    assert.doesNotMatch(t.tryOn.confirmBody(3, route, 0), /\b0\b/);
    assert.notEqual(
      t.tryOn.confirmBody(3, route, 1),
      t.tryOn.confirmBody(3, route, 0),
    );
    assert.doesNotMatch(t.tryOn.send(1), /[23]/);
    assert.match(t.tryOn.send(2), /2/);
    assert.match(t.tryOn.send(3), /3/);
  }
});

test('continuing a result changes the base, requires confirmation and never reuses old operation keys', () => {
  const compared = run(
    waiting(),
    done('op-green', 'green'),
    done('op-denim', 'denim'),
  );
  const next = run(compared, { type: 'use-result' });
  assert.equal(next.stage, 'pick');
  assert.equal(next.personUri, result('green').imageUri);
  assert.equal(next.originalUri, PERSON);
  assert.deepEqual(next.variants, {});
  assert.deepEqual(next.selectedKeys, []);
  assert.deepEqual(
    sessionFiles(next).sort(),
    [result('green').imageUri, PERSON].sort(),
  );
  const confirmingAgain = run(
    next,
    { type: 'toggle', key: DENIM },
    { type: 'continue' },
  );
  assert.equal(confirmingAgain.stage, 'confirm');
  assert.deepEqual(
    operationsFor(confirmingAgain, () => 'fresh'),
    { [DENIM]: 'fresh' },
  );
  // An answer from the previous base cannot appear in this round.
  assert.equal(run(next, done('op-denim', 'late')), next);
  const reset = run(next, { type: 'reset-base' });
  assert.equal(reset.personUri, PERSON);
  assert.deepEqual(sessionFiles(reset), [PERSON]);
});

test('a simulated overlay is never used as if it were an actual dressed image', () => {
  const compared = run(
    waiting(),
    {
      type: 'done',
      operationId: 'op-green',
      result: { imageUri: PERSON, simulated: true },
    },
    failed('op-denim', 'rejected'),
  );
  assert.equal(run(compared, { type: 'use-result' }), compared);
  assert.equal(
    run(compared, { type: 'view', view: ORIGINAL }, { type: 'use-result' })
      .personUri,
    PERSON,
  );
});

test('a look is one picture of its garments, and changing what it holds makes a new one', () => {
  const [top, bottom, shoes] = closet
    .slice(0, 3)
    .map((garment) =>
      garmentFromItem({ ...garment, photoUri: photo(garment.id) }),
    );
  const look = lookFrom([top, bottom, shoes], 'Look 1');
  assert.deepEqual(photosOf(look), [
    photo('top'),
    photo('bottom'),
    photo('shoes'),
  ]);
  assert.notEqual(lookFrom([top, bottom], 'Look 1').key, look.key);
  assert.equal(lookFrom([top, bottom, shoes], 'Otro nombre').key, look.key);

  const picking = run(createTryOnSession(closet, context), {
    type: 'person',
    uri: PERSON,
  });
  const chosen = run(picking, { type: 'looks', looks: [look] });
  assert.deepEqual(chosen.selectedKeys, [look.key]);
  const confirming = run(chosen, { type: 'continue' });
  assert.equal(confirming.stage, 'confirm');
  assert.deepEqual(garmentsToSend(confirming).map(photosOf), [photosOf(look)]);
  // An empty look, or more than a round holds, is not offered.
  assert.equal(run(picking, { type: 'looks', looks: [] }), picking);
  const many = Array.from({ length: MAX_SELECTED + 1 }, (_, index) =>
    lookFrom(
      [index % 2 ? top : bottom, shoes].slice(0, 1 + (index % 2)),
      `Look ${index}`,
    ),
  );
  assert.ok(
    run(picking, { type: 'looks', looks: many }).selectedKeys.length <=
      MAX_SELECTED,
  );
});

test('a look never lends a closet photo to the session files that are deleted on close', () => {
  const top = garmentFromItem({ ...closet[0], photoUri: photo('top') });
  const shot = {
    key: 'shot:look',
    name: 'Prenda de prueba',
    colors: [],
    photoUri: 'file:///cache/try-on/shot.jpg',
  };
  const picking = run(createTryOnSession(closet, context), {
    type: 'person',
    uri: PERSON,
  });
  const chosen = run(picking, {
    type: 'looks',
    looks: [lookFrom([top, shot], 'Look 1')],
  });
  const files = sessionFiles(chosen);
  assert.ok(files.includes(shot.photoUri));
  assert.ok(!files.includes(photo('top')));
});

test('adding an outfit to a ready option shows the newly requested picture first', () => {
  const one = run(
    waiting(),
    done('op-green', 'green'),
    failed('op-denim', 'rejected'),
  );
  const next = run(one, { type: 'another' }, { type: 'continue' });
  assert.deepEqual(
    garmentsToSend(next).map((g) => g.key),
    [DENIM],
  );
  const both = run(
    next,
    { type: 'send', operations: { [DENIM]: 'new-denim' } },
    done('new-denim', 'denim'),
  );
  assert.equal(both.stage, 'compare');
  assert.equal(shownView(both).uri, result('denim').imageUri);
  assert.equal(
    shownView(run(both, { type: 'view', view: GREEN })).uri,
    result('green').imageUri,
  );
});

test('when the new request fails a cached picture cannot masquerade as its result', () => {
  const first = run(
    waiting(),
    done('op-green', 'green'),
    failed('op-denim', 'rejected'),
  );
  const retry = run(
    first,
    { type: 'another' },
    { type: 'continue' },
    { type: 'send', operations: { [DENIM]: 'new-denim' } },
    failed('new-denim', 'quota'),
  );
  assert.equal(retry.stage, 'confirm');
  assert.equal(sessionError(retry), 'quota');
  assert.deepEqual(
    readyGarments(retry).map((g) => g.key),
    [GREEN],
  );
});
