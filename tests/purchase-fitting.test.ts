import assert from 'node:assert/strict';
import test from 'node:test';
import type { WardrobeItem } from '../src/domain';
import { ownedSessionFiles } from '../src/components/try-on/queries';
import {
  purchaseFittingSession,
  wornRounds,
  wornWith,
} from '../src/components/purchase/purchaseFittingSession';
import { wornStep } from '../src/components/purchase/wornStep';
import {
  garmentsToSend,
  operationsFor,
  photosOf,
  reduceTryOn,
  sessionFiles,
} from '../src/components/try-on/session';

const owned: WardrobeItem = {
  id: 'own-bottom',
  name: 'My trousers',
  category: 'bottom',
  colors: ['azul'],
  occasions: ['casual'],
  warmth: 0,
  rainReady: false,
  available: true,
  photoUri: 'file:///closet/trousers.jpg',
};
const candidate = { category: 'top', color: 'blanco' } as const;
const external = 'file:///try-on/purchase.jpg';
const oneLook = () =>
  purchaseFittingSession([wornWith(external, candidate, [owned], 'Test')]);

test('purchase fitting borrows external and real owned photos without giving it a closet identifier', () => {
  const before = structuredClone(owned);
  const session = oneLook();
  const [look] = session.garments;
  assert.deepEqual(photosOf(look), [external, owned.photoUri]);
  assert.equal(look.parts?.[0].itemId, undefined);
  assert.equal(look.parts?.[1].itemId, owned.id);
  // This is the eligibility predicate used by the normal fitting library.
  assert.equal(
    look.parts?.every((part) => part.itemId),
    false,
  );
  assert.deepEqual(sessionFiles(session), [external]);
  assert.deepEqual(owned, before);
});

test('purchase fitting needs the person and a separate confirmation before creating an operation', () => {
  const initial = oneLook();
  assert.equal(reduceTryOn(initial, { type: 'continue' }), initial);
  let session = reduceTryOn(initial, {
    type: 'person',
    uri: 'file:///person.jpg',
  });
  assert.equal(session.stage, 'pick');
  assert.deepEqual(session.variants, {});
  session = reduceTryOn(session, { type: 'continue' });
  assert.equal(session.stage, 'confirm');
  assert.deepEqual(photosOf(garmentsToSend(session)[0]), [
    external,
    owned.photoUri,
  ]);
  session = reduceTryOn(session, {
    type: 'send',
    operations: operationsFor(session, () => 'one-operation'),
  });
  assert.equal(session.stage, 'generating');
  assert.equal(Object.keys(session.variants).length, 1);
});

test('the first round is two closet outfits and the photo as it is; the rest come three at a time', () => {
  const wear = (id: string) =>
    wornWith(external, candidate, [{ ...owned, id }], 'Test');
  const outfits = ['a', 'b', 'c', 'd', 'e', 'f'].map(wear);
  const alone = wornWith(external, candidate, [], 'Test');
  const names = (rounds: ReturnType<typeof wornRounds>) =>
    rounds.map((round) =>
      round.map((worn) => worn.owned[0]?.id ?? 'alone').join(),
    );
  assert.deepEqual(names(wornRounds(outfits, alone)), [
    'a,b,alone',
    'c,d,e',
    'f',
  ]);
  assert.deepEqual(names(wornRounds([], alone)), ['alone']);
  // Every picture is a different one, so none is asked for twice.
  const keys = [...outfits, alone].map(({ look }) => look.key);
  assert.equal(new Set(keys).size, keys.length);
  assert.deepEqual(photosOf(alone.look), [external]);
});

test('each moment of the fitting has one screen, and nothing waits forever', () => {
  const at: Parameters<typeof wornStep>[0] = {
    stage: 'confirm',
    choosing: false,
    opening: false,
    asking: false,
    ready: false,
    failed: false,
  };
  assert.equal(wornStep({ ...at, opening: true, stage: 'photo' }), 'waiting');
  assert.equal(wornStep({ ...at, stage: 'photo', choosing: true }), 'photo');
  assert.equal(wornStep(at), 'waiting');
  assert.equal(wornStep({ ...at, asking: true }), 'confirm');
  assert.equal(wornStep({ ...at, stage: 'generating' }), 'waiting');
  assert.equal(wornStep({ ...at, stage: 'compare', ready: true }), 'views');
  const failed = { ...at, failed: true };
  assert.equal(wornStep({ ...failed, error: 'quota' }), 'stopped');
  assert.equal(wornStep({ ...failed, error: 'network' }), 'stopped');
  assert.equal(wornStep({ ...failed, error: 'image' }), 'confirm');
  // A second round that fails never hides the pictures of the first.
  assert.equal(wornStep({ ...failed, error: 'quota', ready: true }), 'views');
  assert.equal(wornStep(failed), 'cancelled');
});

test('closing a nested fitting removes its result and personal copy while preserving the parent photo', () => {
  let session = oneLook();
  session = reduceTryOn(session, {
    type: 'person',
    uri: 'file:///try-on/person-copy.jpg',
  });
  session = reduceTryOn(session, { type: 'continue' });
  session = reduceTryOn(session, {
    type: 'send',
    operations: operationsFor(session, () => 'operation'),
  });
  session = reduceTryOn(session, {
    type: 'done',
    operationId: 'operation',
    result: { imageUri: 'file:///try-on/result.jpg', simulated: false },
  });
  assert.deepEqual(
    ownedSessionFiles(sessionFiles(session), new Set([external])),
    ['file:///try-on/person-copy.jpg', 'file:///try-on/result.jpg'],
  );
  // A late provider result returning a borrowed URI must also survive cancellation cleanup.
  assert.deepEqual(ownedSessionFiles([external], new Set([external])), []);
});

test('editing confirmation photos stays in the purchase fitting with the same external piece and outfit', () => {
  let session = oneLook();
  session = reduceTryOn(session, {
    type: 'person',
    uri: 'file:///try-on/person-before.jpg',
  });
  session = reduceTryOn(session, { type: 'continue' });
  const look = session.garments[0];
  const keys = [...session.selectedKeys];
  assert.equal(session.stage, 'confirm');
  session = reduceTryOn(session, { type: 'back' });
  session = reduceTryOn(session, { type: 'retake' });
  assert.equal(session.stage, 'photo');
  assert.equal(session.personUri, 'file:///try-on/person-before.jpg');
  assert.equal(session.garments[0], look);
  assert.deepEqual(session.selectedKeys, keys);
  // Opening the picker and cancelling makes no transition or request. Keeping
  // the original photo returns to a fresh, explicit confirmation.
  const before = session;
  session = reduceTryOn(session, { type: 'keep-photo' });
  session = reduceTryOn(session, { type: 'continue' });
  assert.equal(session.stage, 'confirm');
  assert.deepEqual(session.variants, {});
  assert.deepEqual(photosOf(garmentsToSend(session)[0]), [
    external,
    owned.photoUri,
  ]);
  // A replacement uses the same outfit, and releases only the old personal copy.
  session = reduceTryOn(before, {
    type: 'person',
    uri: 'file:///try-on/person-after.jpg',
  });
  const kept = new Set(sessionFiles(session));
  assert.deepEqual(
    ownedSessionFiles(
      sessionFiles(before).filter((uri) => !kept.has(uri)),
      new Set([external]),
    ),
    ['file:///try-on/person-before.jpg'],
  );
  assert.equal(session.garments[0], look);
  assert.deepEqual(session.selectedKeys, keys);
  session = reduceTryOn(session, { type: 'continue' });
  assert.equal(session.stage, 'confirm');
  assert.equal(session.personUri, 'file:///try-on/person-after.jpg');
  assert.deepEqual(session.variants, {});
});
