import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  exposureLayer,
  validPoints,
  project,
  guideLine,
  boundedPan,
  zoomAt,
} from '../src/components/hair/editor/geometry';
test('manual anchors reject reversed, distant and invalid coordinates', () => {
  const brow = { x: 0.5, y: 0.3 };
  assert.equal(validPoints(brow, { x: 0.52, y: 0.65 }), true);
  for (const chin of [
    { x: 0.5, y: 0.2 },
    { x: 0.9, y: 0.6 },
    { x: NaN, y: 0.6 },
    { x: 0.5, y: 1.1 },
  ])
    assert.equal(validPoints(brow, chin), false);
});

test('Vision positions use the contained image and projected zoom, even for portrait photos', () => {
  const origin = { x: 0, y: 0, zoom: 1, angle: 0 };
  assert.deepEqual(project({ x: 0, y: 0 }, origin, 0.5), { x: 0.25, y: 0 });
  assert.deepEqual(project({ x: 1, y: 1 }, origin, 2), { x: 1, y: 0.75 });
  const point = { x: 0.5, y: 0.25 };
  const pan = zoomAt(origin, 2, point, 0.5);
  assert.deepEqual(project(point, { ...origin, ...pan, zoom: 2 }, 0.5), {
    x: 0.5,
    y: 0.5,
  });
  assert.deepEqual(project({ x: 1, y: 0.5 }, { ...origin, angle: 90 }, 0.5), {
    x: 0.5,
    y: 0.75,
  });
  assert.deepEqual(boundedPan({ x: 1, y: 2 }, 3, 0.5), { x: 0.25, y: 1 });
});
test('changing the frame alone does not change a guide recommendation', () => {
  for (const zoom of [1, 2, 3]) {
    const points = [
      { x: 0.47, y: 0.4 },
      { x: 0.51, y: 0.6 },
    ].map((p) => project(p, { x: 0, y: 0, zoom, angle: 0 }));
    const line = guideLine(points, 'eyes', 0);
    assert.ok(line && line.left.y > line.right.y);
    assert.equal(line.target, 'eyes');
    assert.equal(guideLine(points, 'eyes', 5)?.target, 'eyesLow');
    assert.equal(guideLine(points, 'jaw', 0)?.target, 'jaw');
    assert.equal(guideLine(points, 'jaw', 5)?.target, 'jawLow');
  }
  assert.equal(
    guideLine(
      [
        { x: 0.5, y: -0.2 },
        { x: 0.5, y: 0.4 },
      ],
      'eyes',
      0,
    ),
    undefined,
  );
});

test('the light layer multiplies the photo by the chosen gain, and none is drawn at rest', () => {
  for (const gain of [0.6, 0.73, 1.2, 1.68]) {
    const layer = exposureLayer(gain)!;
    const level = Number(/\d+/.exec(layer.backgroundColor)![0]) / 255;
    const shown = (base: number) =>
      layer.mixBlendMode === 'multiply' ? base * level : base / (1 - level);
    assert.ok(Math.abs(shown(0.4) - 0.4 * gain) < 0.01, String(gain));
  }
  for (const gain of [1, 0, -1, NaN])
    assert.equal(exposureLayer(gain), undefined);
});
