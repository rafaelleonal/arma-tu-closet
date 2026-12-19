import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultContext } from '../src/domain';
import { seedWardrobe } from '../src/domain/seed';
import { createLocalData } from '../src/storage/schema';
import {
  createTryOnSession,
  reduceTryOn,
  garmentsToSend,
} from '../src/components/try-on/session';
import { focusToday, outfitOf } from '../src/components/try-on/intent';
import { restoreResults } from '../src/components/try-on/recall';
import { undoWear } from '../src/screens/undoWear';
import { coverState } from '../src/components/today/coverState';
import { mirrorLayout } from '../src/components/today/mirrorLayout';

const date = '2026-12-18T14:00:00.000Z';
const [top, bottom, alt] = ['tee-white', 'jeans-blue', 'tee-gray'].map(
  (id) => ({
    ...seedWardrobe.find((i) => i.id === 'demo2-' + id)!,
    photoUri: 'file:///' + id + '.jpg',
  }),
);
const base = reduceTryOn(
  createTryOnSession([top, bottom, alt], createDefaultContext(date)),
  { type: 'person', uri: 'file:///base.jpg' },
);
const recent = { ids: [alt.id, bottom.id], imageUri: 'file:///new.jpg' };
const previous = { ids: [top.id, bottom.id], imageUri: 'file:///chosen.jpg' };

test('Today opens the exact saved clothes regardless of order or recency with no pending send', () => {
  const library = restoreResults(base, [recent, previous]);
  const opened = focusToday(library, [bottom, top]);
  assert.equal(opened.stage, 'compare');
  assert.notEqual(opened.view, library.view);
  const variant = opened.variants[opened.view];
  assert.equal(
    variant?.status === 'ready' && variant.imageUri,
    previous.imageUri,
  );
  assert.deepEqual(garmentsToSend(opened), []);
  assert.equal(outfitOf([top, bottom]).id, outfitOf([bottom, top]).id);
});
test('Changing one garment opens the editor even if the color matches', () => {
  const opened = focusToday(restoreResults(base, [recent]), [
    { ...top, colors: alt.colors },
    bottom,
  ]);
  assert.equal(opened.stage, 'pick');
  assert.equal(opened.view, 'original');
  assert.equal(garmentsToSend(opened).length, 1);
});
test('A missing garment cannot promote a cached subset to a complete portrait', () => {
  const opened = focusToday(restoreResults(base, [previous]), [
    top,
    bottom,
    { ...alt, id: 'missing' },
  ]);
  assert.equal(opened.stage, 'pick');
  assert.equal(opened.view, 'original');
});
test('Today goes straight to the confirmation only with the whole outfit, and never sends by itself', () => {
  const opened = focusToday(base, [top, bottom], true);
  assert.equal(opened.stage, 'confirm');
  assert.equal(garmentsToSend(opened)[0].parts?.length, 2);
  assert.deepEqual(opened.variants, {});
  const incomplete = focusToday(
    base,
    [top, bottom, { ...alt, id: 'missing' }],
    true,
  );
  assert.equal(incomplete.stage, 'pick');
  const made = focusToday(
    restoreResults(base, [previous]),
    [top, bottom],
    true,
  );
  assert.equal(made.stage, 'compare');
});
test('Hoy offers the mirror only for what it can show', () => {
  const all = { mirror: true, tried: false, person: true };
  const bare = { ...alt, photoUri: undefined };
  assert.equal(coverState([top, bottom], all), 'ready');
  assert.equal(
    coverState([top, bottom], { ...all, person: false }),
    'faceless',
  );
  assert.equal(coverState([top, bare], all), 'partial');
  assert.equal(
    coverState([top, { ...bottom, category: 'accessory' }], all),
    'partial',
  );
  assert.equal(coverState([bare], all), 'clothless');
  assert.equal(coverState([top, bottom], { ...all, mirror: false }), 'table');
  assert.equal(
    coverState([top, bottom], { mirror: false, tried: true, person: false }),
    'tried',
  );
});
test('the clothes go from the shoulders down beside the mirror, never over it', () => {
  const worn = ['shoes', 'bottom', 'layer', 'top'] as const;
  for (const [width, height] of [
    [280, 230],
    [350, 470],
    [800, 760],
  ]) {
    const { mirror, pieces } = mirrorLayout([...worn], width, height);
    const order = [...worn].sort(
      (a, b) => pieces[worn.indexOf(a)].top - pieces[worn.indexOf(b)].top,
    );
    assert.deepEqual(order, ['layer', 'top', 'bottom', 'shoes']);
    for (const box of pieces) {
      assert.ok(box.left + box.width <= mirror.left);
      assert.ok(box.top >= 0 && box.top + box.height <= height);
    }
    assert.ok(mirror.left + mirror.width <= width);
    assert.ok(mirror.top + mirror.height <= height);
  }
});
test('Undo restores a capped history and old wear metadata without undoing edits', () => {
  const before = {
    ...top,
    wearCount: 12,
    lastWornAt: '2026-11-22T12:00:00.000Z',
  };
  const history = Array.from({ length: 365 }, (_, i) => ({
    date: before.lastWornAt,
    id: String(i),
    itemIds: [before.id],
  }));
  const entry = { date, id: 'today', itemIds: [top.id] };
  const data = {
    ...createLocalData(),
    items: [{ ...top, wearCount: 13, lastWornAt: date, name: 'Edited' }, alt],
    wearHistory: [entry, ...history.slice(0, 364)],
  };
  const next = undoWear(data, entry, { date, items: [before, alt], history });
  assert.deepEqual(next.wearHistory, history);
  assert.deepEqual(next.items, [{ ...before, name: 'Edited' }, alt]);
  assert.equal(undoWear(next, entry), next);
});
test('Undo leaves a later wear of shared clothes intact', () => {
  const entry = { date, id: 'a', itemIds: [top.id] };
  const later = { ...entry, id: 'b', date: '2026-12-18T17:00:00.000Z' };
  const next = undoWear(
    {
      ...createLocalData(),
      items: [{ ...top, wearCount: 3, lastWornAt: later.date }],
      wearHistory: [later, entry],
    },
    entry,
  );
  assert.equal(next.items[0].lastWornAt, later.date);
  assert.equal(next.items[0].wearCount, 2);
  assert.deepEqual(next.wearHistory, [later]);
});
