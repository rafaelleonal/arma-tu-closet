import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hairLibrary } from '../src/storage/hairIdeas';
import { adjust, faceFrame, initialFit } from '../src/components/hair/fit';

function fixture(start: string | null = null) {
  let raw = start;
  let fail = false;
  const store = hairLibrary({
    async getItem() {
      return raw;
    },
    async setItem(_, value) {
      if (fail) throw new Error('quota');
      raw = value;
    },
  });
  return {
    store,
    raw: () => raw,
    block: (v: boolean) => {
      fail = v;
    },
  };
}

test('Concurrent bookmarks keep only distinct reference IDs, including after reopening', async () => {
  const f = fixture();
  await Promise.all([
    f.store.change('pixie', true),
    f.store.change('bob', true),
    f.store.change('pixie', true),
  ]);
  const reopened = fixture(f.raw());
  assert.deepEqual(await reopened.store.load(), ['pixie', 'bob']);
  assert.deepEqual(await reopened.store.change('bob', false), ['pixie']);
  assert.equal(reopened.raw(), '["pixie"]');
});

test('Unreadable versions and invalid references never get overwritten', async () => {
  for (const raw of [
    'null',
    '{',
    '{"version":2}',
    '["bob","bob"]',
    '["file:///photo"]',
  ]) {
    const f = fixture(raw);
    await assert.rejects(f.store.load());
    await assert.rejects(f.store.change('layers', true));
    assert.equal(f.raw(), raw);
  }
});

test('A rejected write does not report a new idea or poison the next write', async () => {
  const f = fixture();
  f.block(true);
  await assert.rejects(f.store.change('pixie', true));
  assert.deepEqual(await f.store.load(), []);
  f.block(false);
  assert.deepEqual(await f.store.change('layers', true), ['layers']);
});

test('An extreme drag and resize can be reversed, with some of the hair still in frame', () => {
  const tiny = adjust(initialFit.bob, 100, -100, -100);
  assert.ok(tiny.size > 0 && tiny.x < 1 && tiny.y + tiny.size / 2 > 0);
  const next = adjust(tiny, -0.1, 0.1, 0.1);
  assert.ok(next.x < tiny.x && next.y > tiny.y && next.size > tiny.size);
  const huge = adjust(next, -100, 100, 100);
  assert.ok(huge.x > 0 && huge.y < 1 && huge.size < 2);
});

test('Manual framing anchors the eyes identically in detail and compare, and rejects inverted or coincident marks', () => {
  const eyes = { x: 0.57, y: 0.18 };
  const frame = faceFrame(eyes, { x: 0.57, y: 0.23 });
  assert.ok(frame);
  assert.ok(frame.zoom > 4);
  for (const width of [145, 320]) {
    assert.ok(
      Math.abs((frame.left + eyes.x * frame.zoom) * width - width / 2) < 0.01,
    );
    assert.ok(
      Math.abs((frame.top + eyes.y * frame.zoom) * width * 1.2 - width * 0.48) <
        0.01,
    );
  }
  assert.equal(faceFrame(eyes, eyes), undefined);
  assert.equal(faceFrame({ x: NaN, y: 0.1 }, { x: 0.5, y: 0.31 }), undefined);
  assert.equal(faceFrame(eyes, { x: 0.57, y: 0.05 }), undefined);
  assert.equal(faceFrame(eyes, { x: 0.88, y: 0.25 }), undefined);
});

test('a mixed library retains drawings and only saves catalog ids across app sessions', async () => {
  const old = fixture('["bob","layers"]');
  await Promise.all([
    old.store.change('F06', true),
    old.store.change('M11', true),
  ]);
  const next = fixture(old.raw());
  assert.deepEqual(await next.store.load(), ['M11', 'F06', 'bob', 'layers']);
  await next.store.change('F06', false);
  assert.equal(next.raw(), '["M11","bob","layers"]');
  const unknown = fixture('["bob","F99"]');
  await assert.rejects(unknown.store.change('M01', true));
  assert.equal(unknown.raw(), '["bob","F99"]');
});
