import assert from 'node:assert/strict';
import test from 'node:test';
import {
  draftComplete,
  editDraft,
  suggestDraft,
  type CaptureDraft,
} from '../src/components/capture/batch';
import { bodyFrame, photoCrop } from '../src/components/try-on/framing';
import { kindForCategory } from '../src/components/itemForm';

const draft = (): CaptureDraft => ({
  id: 'one',
  shot: { uri: 'synthetic' },
  colors: [],
  name: '',
  touched: {},
  reviewed: false,
});
const suggestion = {
  name: 'Black tee',
  category: 'top' as const,
  colors: ['negro'],
  kind: 'tee' as const,
};

test('analysis preselects a draft but does not confirm it or change another photo', () => {
  const original = draft();
  const proposed = suggestDraft(original, suggestion);
  assert.equal(draftComplete(original), false);
  assert.equal(draftComplete(proposed), true);
  assert.equal(proposed.reviewed, false);
  assert.equal(proposed.category, 'top');
  assert.deepEqual(proposed.colors, ['negro']);
  assert.deepEqual(original, draft());
});

test('a late suggestion preserves manual category, color and name corrections', () => {
  const edited = editDraft(draft(), {
    category: 'bottom',
    colors: ['azul'],
    name: 'My trousers',
  });
  const proposed = suggestDraft(edited, suggestion);
  assert.equal(proposed.category, 'bottom');
  assert.deepEqual(proposed.colors, ['azul']);
  assert.equal(proposed.name, 'My trousers');
  assert.equal(
    kindForCategory(proposed.suggestion?.kind, proposed.category!),
    undefined,
  );
  const changed = editDraft({ ...proposed, reviewed: true }, { colors: [] });
  assert.equal(changed.reviewed, false);
  assert.equal(draftComplete(changed), false);
});

test('framing stays within image bounds and matches the complete original at zoom one', () => {
  assert.deepEqual(photoCrop(600, 800, 1, 0.5, 0.5), {
    originX: 0,
    originY: 0,
    width: 600,
    height: 800,
  });
  assert.deepEqual(photoCrop(600, 800, 2, 0.5, 0.5), {
    originX: 150,
    originY: 200,
    width: 300,
    height: 400,
  });
  for (const [width, height] of [
    [601, 803],
    [1300, 700],
    [2, 3],
  ])
    for (const zoom of [0, 1, 1.25, 2, 4, 10])
      for (const x of [-1, 0.5, 2]) {
        const crop = photoCrop(width, height, zoom, x, x);
        assert.ok(crop.originX >= 0 && crop.originY >= 0);
        assert.ok(
          crop.originX + crop.width <= width &&
            crop.originY + crop.height <= height,
        );
        assert.ok(crop.width > 0 && crop.height > 0);
      }
});

test('body framing keeps the detected body inside the photo with room for head and feet', () => {
  for (const box of [
    { x: 0.42, y: 0.44, width: 0.13, height: 0.32 },
    { x: 0.02, y: 0.03, width: 0.3, height: 0.7 },
    { x: 0.8, y: 0.75, width: 0.18, height: 0.25 },
  ]) {
    const frame = bodyFrame(box);
    assert.ok(frame);
    const crop = photoCrop(
      1000,
      2000,
      frame.zoom,
      frame.center.x,
      frame.center.y,
    );
    assert.ok(crop.originX <= 1000 * box.x && crop.originY <= 2000 * box.y);
    assert.ok(
      crop.originX + crop.width >= Math.round(1000 * (box.x + box.width)),
    );
    assert.ok(
      crop.originY + crop.height >= Math.round(2000 * (box.y + box.height)),
    );
    assert.ok(frame.zoom > 1 && frame.zoom <= 4);
  }
  assert.equal(bodyFrame(null), undefined);
  assert.equal(
    bodyFrame({ x: 0.4, y: 0.8, width: 0.1, height: 0.4 }),
    undefined,
  );
  assert.equal(
    bodyFrame({ x: NaN, y: 0.1, width: 0.1, height: 0.4 }),
    undefined,
  );
});
