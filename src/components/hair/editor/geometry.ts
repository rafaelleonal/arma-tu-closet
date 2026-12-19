import type { HairTarget } from '../../../domain/hair';
export type Point = { x: number; y: number };
type Transform = Point & { angle: number; zoom: number };
export function limit(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}
export function validPoints(a: Point, b: Point) {
  return (
    [a.x, a.y, b.x, b.y].every((n) => Number.isFinite(n) && n >= 0 && n <= 1) &&
    b.y - a.y >= 0.08 &&
    Math.abs(b.x - a.x) < (b.y - a.y) * 0.55
  );
}
export function project(point: Point, t: Transform, ratio = 1): Point {
  const a = (t.angle * Math.PI) / 180;
  const dx = (point.x - 0.5) * Math.min(1, ratio),
    dy = (point.y - 0.5) * Math.min(1, 1 / ratio);
  return {
    x: 0.5 + t.x + (dx * Math.cos(a) - dy * Math.sin(a)) * t.zoom,
    y: 0.5 + t.y + (dx * Math.sin(a) + dy * Math.cos(a)) * t.zoom,
  };
}
export function boundedPan(pos: Point, zoom: number, ratio = 1, angle = 0) {
  const a = (angle * Math.PI) / 180;
  const w = zoom * Math.min(1, ratio),
    h = zoom * Math.min(1, 1 / ratio);
  const x = Math.max(
    0,
    (w * Math.abs(Math.cos(a)) + h * Math.abs(Math.sin(a)) - 1) / 2,
  );
  const y = Math.max(
    0,
    (h * Math.abs(Math.cos(a)) + w * Math.abs(Math.sin(a)) - 1) / 2,
  );
  return { x: limit(pos.x, -x, x), y: limit(pos.y, -y, y) };
}
export function zoomAt(
  start: Transform,
  zoom: number,
  point: Point,
  ratio = 1,
) {
  const factor = zoom / start.zoom;
  return boundedPan(
    {
      x: (start.x + 0.5 - point.x) * factor,
      y: (start.y + 0.5 - point.y) * factor,
    },
    zoom,
    ratio,
    start.angle,
  );
}

// Slider units are relative to the confirmed brow-to-chin distance.
export function guideLine(
  anchors: Point[],
  goal: 'eyes' | 'jaw',
  height: number,
) {
  if (anchors.length !== 2 || !validPoints(anchors[0], anchors[1])) return;
  const [brow, chin] = anchors;
  const distance = chin.y - brow.y;
  const slope = (brow.x - chin.x) / distance;
  const base = goal === 'eyes' ? brow : chin;
  const offset = height * 0.025 - (goal === 'eyes' ? 0.04 : 0);
  const y = limit(base.y + offset * distance, 0.02, 0.98);
  const relative = (y - base.y) / distance;
  const target: HairTarget =
    goal === 'eyes'
      ? relative > 0.025
        ? 'eyesLow'
        : 'eyes'
      : relative > 0.05
        ? 'jawLow'
        : 'jaw';
  const at = (x: number) => ({ x, y: y + (x - base.x) * slope });
  return { left: at(0.1), right: at(0.9), target };
}

/**
 * A flat layer over the photo that multiplies its light by `gain`: color-dodge divides by what is
 * left of the layer, multiply scales by it. The Svg filter this replaces does nothing on iOS.
 */
export function exposureLayer(gain: number) {
  if (!Number.isFinite(gain) || gain <= 0 || Math.abs(gain - 1) < 0.005) return;
  const value = Math.round((gain > 1 ? 1 - 1 / gain : gain) * 255);
  return {
    mixBlendMode: gain > 1 ? ('color-dodge' as const) : ('multiply' as const),
    backgroundColor: `rgb(${value}, ${value}, ${value})`,
  };
}
