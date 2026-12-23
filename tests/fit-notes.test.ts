import test from 'node:test';
import assert from 'node:assert/strict';
import {
  anotherModel,
  createFitNoteStore,
  FIT_NOTE_LIMITS,
  FIT_NOTES_KEY,
  FitNoteError,
  type FitNote,
  type FitNoteErrorCode,
} from '../src/storage/fitNotes';

const confirmed: Omit<FitNote, 'id'> = {
  brand: 'Marca de prueba',
  model: 'Modelo A',
  size: 'M',
  composition: '',
  fit: 'right',
};

function memory(initial: string | null = null) {
  let raw = initial;
  let writes = 0;
  let failRead = false;
  let failWrite = false;
  const storage = {
    async getItem(key: string) {
      assert.equal(key, FIT_NOTES_KEY);
      if (failRead) throw Error('unavailable');
      return raw;
    },
    async setItem(key: string, value: string) {
      assert.equal(key, FIT_NOTES_KEY);
      if (failWrite) throw Error('full');
      writes++;
      raw = value;
    },
    async removeItem(key: string) {
      assert.equal(key, FIT_NOTES_KEY);
      if (failWrite) throw Error('full');
      raw = null;
    },
  };
  return {
    storage,
    snapshot: () => ({ raw, writes }),
    readFailure: (value: boolean) => {
      failRead = value;
    },
    writeFailure: (value: boolean) => {
      failWrite = value;
    },
  };
}

const code = (expected: FitNoteErrorCode) => (error: unknown) =>
  error instanceof FitNoteError && error.code === expected;

test('voluntary notes persist separately, trim confirmed fields and reopen without photos', async () => {
  const device = memory();
  const store = createFitNoteStore(device.storage);
  assert.deepEqual(await store.load(), []);
  assert.equal(device.snapshot().writes, 0);
  const [saved] = await store.save({
    ...confirmed,
    brand: '  Marca de prueba  ',
    composition: ' algodón ',
  });
  assert.equal(saved.brand, confirmed.brand);
  assert.equal(saved.composition, 'algodón');
  assert.ok(saved.id);
  assert.deepEqual(await createFitNoteStore(device.storage).load(), [saved]);
  const [updated] = await store.save({ ...confirmed, fit: 'loose' }, saved.id);
  assert.equal(updated.id, saved.id);
  assert.equal(updated.fit, 'loose');
  assert.deepEqual(await store.remove(saved.id), []);
  assert.deepEqual(await store.load(), []);
});

test('a duplicate is recoverable, ignores case and edges, and cannot replace another note', async () => {
  const device = memory();
  const store = createFitNoteStore(device.storage);
  const [first] = await store.save(confirmed);
  await assert.rejects(
    store.save({
      ...confirmed,
      brand: ' MARCA DE PRUEBA ',
      model: ' modelo a ',
      size: 'm',
      fit: 'tight',
    }),
    code('duplicate'),
  );
  const notes = await store.save({ ...confirmed, model: 'Modelo B' });
  const second = notes[1];
  await assert.rejects(store.save(confirmed, second.id), code('duplicate'));
  assert.deepEqual(await store.load(), [first, second]);
});

test('missing edit or removal ids never overwrite or insert', async () => {
  const device = memory();
  const store = createFitNoteStore(device.storage);
  await store.save(confirmed);
  const before = device.snapshot();
  for (const id of ['', 'absent', '  ']) {
    await assert.rejects(store.save(confirmed, id), code('not-found'));
    await assert.rejects(store.remove(id), code('not-found'));
  }
  assert.deepEqual(device.snapshot(), before);
});

test('required fields, field limits, newlines and unconfirmed payload fields are rejected', async () => {
  const device = memory();
  const store = createFitNoteStore(device.storage);
  for (const field of ['brand', 'model', 'size', 'composition'] as const) {
    const max = FIT_NOTE_LIMITS[field];
    await store.save({ ...confirmed, model: field, [field]: 'x'.repeat(max) });
    await assert.rejects(
      store.save({ ...confirmed, [field]: 'x'.repeat(max + 1) }),
      code('invalid-note'),
    );
    for (const unsafe of [
      'first\nsecond',
      'text\r',
      '\ttext',
      'one\u2028two',
      'one\u0000two',
    ])
      await assert.rejects(
        store.save({ ...confirmed, [field]: unsafe }),
        code('invalid-note'),
      );
    if (field !== 'composition' && field !== 'brand')
      await assert.rejects(
        store.save({ ...confirmed, [field]: '   ' }),
        code('invalid-note'),
      );
  }
  for (const input of [
    { ...confirmed, fit: 'unknown' },
    { ...confirmed, photo: 'synthetic-photo' },
    { ...confirmed, rawText: 'synthetic-ocr' },
    { ...confirmed, account: 'synthetic-account' },
    { ...confirmed, id: 'injected' },
    { ...confirmed, brand: null },
    null,
  ])
    await assert.rejects(
      store.save(input as Omit<FitNote, 'id'>),
      code('invalid-note'),
    );
});

test('invalid or future data remains byte-for-byte intact after load, save and remove', async () => {
  const saved = { id: 'fixture', ...confirmed };
  const invalid = [
    '',
    '{',
    'null',
    '[]',
    JSON.stringify({ version: 2, notes: [] }),
    JSON.stringify({ version: 1, notes: [confirmed] }),
    JSON.stringify({ version: 1, notes: [{ ...saved, id: '' }] }),
    JSON.stringify({ version: 1, notes: [{ ...saved, model: 'line\nbreak' }] }),
    JSON.stringify({ version: 1, notes: [{ ...saved, photo: 'synthetic' }] }),
    JSON.stringify({ version: 1, notes: [saved, saved] }),
    JSON.stringify({ version: 1, notes: [saved, { ...saved, model: 'B' }] }),
    JSON.stringify({ version: 1, notes: [saved, { ...saved, id: 'other' }] }),
    JSON.stringify({ version: 1, notes: [], extra: true }),
    JSON.stringify({
      version: 1,
      notes: Array.from({ length: FIT_NOTE_LIMITS.notes + 1 }, (_, index) => ({
        ...saved,
        id: `id-${index}`,
        model: `Model ${index}`,
      })),
    }),
  ];
  for (const raw of invalid) {
    const device = memory(raw);
    const store = createFitNoteStore(device.storage);
    await assert.rejects(store.load(), code('invalid-data'));
    await assert.rejects(store.save(confirmed), code('invalid-data'));
    await assert.rejects(store.remove('fixture'), code('invalid-data'));
    assert.deepEqual(device.snapshot(), { raw, writes: 0 });
  }
});

test('caller mutations of returned lists cannot alter persisted notes', async () => {
  const device = memory();
  const store = createFitNoteStore(device.storage);
  const notes = await store.save(confirmed);
  const savedId = notes[0].id;
  notes[0].brand = 'Changed outside store';
  notes.length = 0;
  const loaded = await store.load();
  assert.equal(loaded[0].id, savedId);
  assert.equal(loaded[0].brand, confirmed.brand);
  loaded[0].model = 'Changed after load';
  assert.equal((await store.load())[0].model, confirmed.model);
});

test('the shared queue preserves concurrent saves, edits, reads and removals', async () => {
  const device = memory();
  const first = createFitNoteStore(device.storage);
  const second = createFitNoteStore(device.storage);
  const results = await Promise.all(
    Array.from({ length: 20 }, (_, index) =>
      (index % 2 ? first : second).save({
        ...confirmed,
        model: `Model ${index}`,
      }),
    ),
  );
  assert.equal(results.at(-1)?.length, 20);
  const notes = await first.load();
  assert.equal(new Set(notes.map((note) => note.id)).size, 20);
  const [edit, remove, read] = await Promise.all([
    first.save({ ...confirmed, model: 'Edited' }, notes[0].id),
    second.remove(notes[1].id),
    first.load(),
  ]);
  assert.equal(edit.length, 20);
  assert.equal(remove.length, 19);
  assert.deepEqual(read, remove);
  assert.equal(read[0].model, 'Edited');
  const duplicateRace = await Promise.allSettled([
    first.save({ ...confirmed, model: 'Same' }),
    second.save({ ...confirmed, model: 'same' }),
  ]);
  assert.equal(duplicateRace[0].status, 'fulfilled');
  assert.equal(duplicateRace[1].status, 'rejected');
  if (duplicateRace[1].status === 'rejected')
    assert.ok(code('duplicate')(duplicateRace[1].reason));
});

test('read/write failures report no success and the queue can retry without losing saved notes', async () => {
  const device = memory();
  const store = createFitNoteStore(device.storage);
  const [saved] = await store.save(confirmed);
  const before = device.snapshot();
  device.readFailure(true);
  await assert.rejects(store.load(), code('storage'));
  await assert.rejects(
    store.save({ ...confirmed, model: 'B' }),
    code('storage'),
  );
  device.readFailure(false);
  device.writeFailure(true);
  await assert.rejects(store.remove(saved.id), code('storage'));
  await assert.rejects(
    store.save({ ...confirmed, fit: 'tight' }, saved.id),
    code('storage'),
  );
  assert.deepEqual(device.snapshot(), before);
  device.writeFailure(false);
  assert.equal((await store.save({ ...confirmed, model: 'B' })).length, 2);
});

test('the note limit rejects additions while allowing edits and deletions', async () => {
  const device = memory();
  const store = createFitNoteStore(device.storage);
  for (let index = 0; index < FIT_NOTE_LIMITS.notes; index++)
    await store.save({ ...confirmed, model: `Model ${index}` });
  const before = device.snapshot();
  await assert.rejects(store.save(confirmed), code('limit'));
  assert.deepEqual(device.snapshot(), before);
  const notes = await store.load();
  await store.save({ ...confirmed, fit: 'tight' }, notes[0].id);
  await store.remove(notes[1].id);
  assert.equal(
    (await store.save({ ...confirmed, model: 'Replacement' })).length,
    FIT_NOTE_LIMITS.notes,
  );
});

test('a real trial can be remembered without inventing a brand', async () => {
  const device = memory();
  const store = createFitNoteStore(device.storage);
  await store.save({ ...confirmed, brand: '', model: 'Vestido blanco' });
  const [note] = await createFitNoteStore(device.storage).load();
  assert.equal(note.brand, '');
  assert.equal(note.model, 'Vestido blanco');
  await assert.rejects(
    store.save({ ...confirmed, brand: '', model: '' }),
    code('invalid-note'),
  );
});

test('two store pieces with the same generic name and size are both kept', async () => {
  const device = memory();
  const store = createFitNoteStore(device.storage);
  const generic = { ...confirmed, brand: '', model: 'Playera' };
  const [first] = await store.save(generic);
  await assert.rejects(
    store.save({ ...generic, fit: 'tight' }),
    code('duplicate'),
  );
  for (const number of [2, 3]) {
    const model = anotherModel(await store.load(), generic);
    assert.equal(model, `Playera · ${number}`);
    await store.save({ ...generic, model, fit: 'tight' });
  }
  const notes = await createFitNoteStore(device.storage).load();
  assert.deepEqual(notes[0], first);
  assert.equal(notes.length, 3);
  const long = { ...generic, model: 'x'.repeat(FIT_NOTE_LIMITS.model) };
  await store.save(long);
  const next = anotherModel(await store.load(), long);
  assert.equal(next.length, FIT_NOTE_LIMITS.model);
  await store.save({ ...long, model: next });
});

test('deleting every size also recovers from data that cannot be read', async () => {
  const device = memory('{"version":9}');
  const store = createFitNoteStore(device.storage);
  await assert.rejects(store.load(), code('invalid-data'));
  await store.clear();
  assert.deepEqual(await store.load(), []);
});
