import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createIdeaStore,
  IDEAS_KEY,
  IDEAS_LIMIT,
  IdeaError,
  type IdeaDraft,
  type IdeaErrorCode,
} from '../src/storage/purchaseIdeas';

const draft: IdeaDraft = {
  uri: 'cache/photo.jpg',
  art: 'cache/cutout.png',
  name: 'Chamarra Índigo',
  link: 'https://tienda.example/prenda',
  candidate: { category: 'layer', color: 'azul', otherColors: ['cafe'] },
  listing: false,
  ownedIds: ['dress', 'shoes'],
  sample: false,
  side: 'closet',
};
/** A phone: its folder can move between launches, like the iOS container does. */
function device(raw: string | null = null) {
  const disk = new Map<string, string>();
  const state = { raw, folder: 'docs-1/', failWrite: false, failCopy: false };
  const store = () =>
    createIdeaStore(
      {
        async getItem(key) {
          assert.equal(key, IDEAS_KEY);
          return state.raw;
        },
        async setItem(_, value) {
          if (state.failWrite) throw Error('full');
          state.raw = value;
        },
        async removeItem() {
          state.raw = null;
        },
      },
      {
        async keep(uri, name) {
          if (state.failCopy && name.endsWith('.png')) throw Error('full');
          disk.set(name, uri);
        },
        uri: (name) => state.folder + name,
        borrow: async (name) =>
          disk.has(name) ? `copy-of/${name}` : undefined,
        async remove(names) {
          for (const name of names) disk.delete(name);
        },
        async keepOnly(names) {
          for (const name of disk.keys())
            if (!names.includes(name)) disk.delete(name);
        },
        async clear() {
          disk.clear();
        },
      },
    );
  return { state, disk, store };
}
const code = (expected: IdeaErrorCode) => (error: unknown) =>
  error instanceof IdeaError && error.code === expected;

test('an idea survives closing the app and a moved container', async () => {
  const phone = device();
  await phone.store().save(draft);
  await phone.store().save({ ...draft, name: 'Vestido', uri: undefined });
  phone.state.folder = 'docs-2/';
  const [latest, first] = await phone.store().load();
  assert.equal(latest.name, 'Vestido');
  assert.equal(latest.uri, undefined);
  const { id, savedAt, uri, art, ...rest } = first;
  const { uri: _, art: __, ...expected } = draft;
  assert.deepEqual(JSON.parse(JSON.stringify(rest)), {
    ...expected,
    camera: false,
    specific: false,
  });
  assert.ok(id && savedAt);
  assert.match(uri!, /^docs-2\/idea-.+\.jpg$/);
  assert.match(art!, /^docs-2\/idea-.+\.png$/);
  // Neither the cache path nor an absolute path is written down.
  assert.doesNotMatch(phone.state.raw!, /cache|docs-/);
  assert.match((await phone.store().borrowPhoto(first))!, /^copy-of\//);
});

test('updating keeps the idea and its place, and replaces its files', async () => {
  const phone = device();
  const store = phone.store();
  const [first] = await store.save(draft);
  await store.save({ ...draft, name: 'Otra' });
  const ideas = await store.save({ ...draft, side: 'external' }, first.id);
  assert.deepEqual(
    ideas.map((idea) => idea.name),
    ['Otra', 'Chamarra Índigo'],
  );
  assert.equal(ideas[1].id, first.id);
  assert.equal(ideas[1].savedAt, first.savedAt);
  assert.equal(ideas[1].side, 'external');
  assert.equal(phone.disk.size, 4);
});

test('a failed save says so and leaves the previous ideas and files as they were', async () => {
  const phone = device();
  const store = phone.store();
  const [first] = await store.save(draft);
  const before = { raw: phone.state.raw, files: [...phone.disk.keys()] };
  for (const fault of ['failWrite', 'failCopy'] as const) {
    phone.state[fault] = true;
    await assert.rejects(store.save(draft), code('storage'));
    await assert.rejects(store.save(draft, first.id), code('storage'));
    phone.state[fault] = false;
    assert.equal(phone.state.raw, before.raw);
    assert.deepEqual([...phone.disk.keys()], before.files);
  }
});

test('damaged or newer data is reported and never replaced', async () => {
  const phone = device();
  await phone.store().save(draft);
  const good = JSON.parse(phone.state.raw!);
  const [idea] = good.ideas;
  for (const raw of [
    'no json',
    'null',
    JSON.stringify({ version: 2, ideas: [] }),
    JSON.stringify({
      version: 1,
      ideas: [{ ...idea, photo: '../closet.jpg' }],
    }),
    JSON.stringify({ version: 1, ideas: [{ ...idea, link: 'http://a.b' }] }),
    JSON.stringify({ version: 1, ideas: [idea, idea] }),
  ]) {
    phone.state.raw = raw;
    await assert.rejects(phone.store().load(), code('invalid-data'), raw);
    await assert.rejects(phone.store().save(draft), code('invalid-data'), raw);
    assert.equal(phone.state.raw, raw);
    assert.equal(phone.disk.size, 2);
  }
  // The person can still start over from Ajustes.
  await phone.store().clear();
  assert.deepEqual(await phone.store().load(), []);
  assert.equal(phone.disk.size, 0);
});

test('removing one deletes only its photos, and a leftover file is swept', async () => {
  const phone = device();
  const store = phone.store();
  const [first] = await store.save(draft);
  await store.save({ ...draft, name: 'Otra' });
  phone.disk.set('idea-lost-1.jpg', 'closed halfway');
  assert.equal((await store.remove(first.id)).length, 1);
  await store.load();
  assert.equal(phone.disk.size, 2);
});

test('the limit rejects a new idea but still updates a saved one', async () => {
  const phone = device();
  const store = phone.store();
  const plain = { ...draft, uri: undefined, art: undefined };
  const all = await Promise.all(
    Array.from({ length: IDEAS_LIMIT }, () => store.save(plain)),
  );
  const [last] = all.at(-1)!;
  await assert.rejects(store.save(plain), code('limit'));
  assert.equal((await store.save(plain, last.id)).length, IDEAS_LIMIT);
});

test('the pictures already made are kept with the idea and go away with it', async () => {
  const phone = device();
  const store = phone.store();
  const views = [
    { uri: 'cache/one.png', ownedIds: ['pants'] },
    { uri: 'cache/alone.png', ownedIds: [] },
  ];
  const [saved] = await store.save({ ...draft, views });
  assert.equal(phone.disk.size, 4);
  assert.doesNotMatch(phone.state.raw!, /cache|docs-/);
  phone.state.folder = 'docs-2/';
  const [again] = await phone.store().load();
  assert.deepEqual(
    again.views?.map(({ ownedIds }) => ownedIds),
    [['pants'], []],
  );
  assert.ok(again.views?.every(({ uri }) => /^docs-2\/idea-/.test(uri)));
  // Corrected without new pictures: the same ones are written again, never lost.
  const [edited] = await phone
    .store()
    .save({ ...draft, name: 'Otra', views: again.views }, saved.id);
  assert.equal(edited.views?.length, 2);
  assert.equal(phone.disk.size, 4);
  await phone.store().remove(saved.id);
  assert.equal(phone.disk.size, 0);
});

test('an idea saved before there were pictures still opens', async () => {
  const phone = device();
  await phone.store().save(draft);
  const old = JSON.parse(phone.state.raw!);
  assert.equal(old.ideas[0].views, undefined);
  assert.equal((await phone.store().load()).length, 1);
  old.ideas[0].views = [{ file: '../closet.jpg', ownedIds: [] }];
  phone.state.raw = JSON.stringify(old);
  await assert.rejects(phone.store().load(), code('invalid-data'));
});

test('the price is kept, corrected and dropped with the idea; older ideas have none', async () => {
  const phone = device();
  const store = phone.store();
  const price = { amount: 1299, currency: 'MXN' } as const;
  const [saved] = await store.save({ ...draft, price });
  assert.deepEqual((await phone.store().load())[0].price, price);
  await store.save({ ...draft, price: { amount: 999 } }, saved.id);
  assert.deepEqual((await phone.store().load())[0].price, { amount: 999 });
  await store.save(draft, saved.id);
  const good = JSON.parse(phone.state.raw!);
  assert.equal(good.ideas[0].price, undefined);
  assert.equal((await phone.store().load())[0].price, undefined);
  for (const bad of [
    null,
    1299,
    { amount: -1 },
    { amount: 5, currency: '?' },
  ]) {
    good.ideas[0].price = bad;
    phone.state.raw = JSON.stringify(good);
    await assert.rejects(phone.store().load(), code('invalid-data'));
  }
});
