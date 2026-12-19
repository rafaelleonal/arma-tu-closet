import type { Cut } from '../../storage/hairIdeas';

export type Fit = { x: number; y: number; size: number };
// Proportions of the visible photo so that the two mirrors keep the same alignment.
export const initialFit: Record<Cut, Fit> = {
  layers: { x: 0.5, y: 0.04, size: 0.91 },
  bob: { x: 0.5, y: 0.04, size: 0.74 },
  pixie: { x: 0.5, y: 0.06, size: 0.68 },
};
const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));
export function adjust(fit: Fit, dx = 0, dy = 0, scale = 0): Fit {
  const size = clamp(fit.size + scale, 0.12, 1.65);
  return {
    x: clamp(fit.x + dx, 0.04, 0.96),
    y: clamp(fit.y + dy, -size * 0.45, 0.92),
    size,
  };
}

// A manual two-point crop. The displayed picture uses the same aspect ratio both
// before and after zooming. Coordinates stay in memory for the session only.
export type Point = { x: number; y: number };
export type Frame = { left: number; top: number; zoom: number };
export function faceFrame(eyes: Point, chin: Point): Frame | undefined {
  if (
    ![eyes.x, eyes.y, chin.x, chin.y].every((value) => value >= 0 && value <= 1)
  )
    return;
  const span = chin.y - eyes.y;
  if (span < 0.025 || span > 0.6 || Math.abs(chin.x - eyes.x) > span) return;
  const zoom = clamp(0.21 / span, 0.65, 8);
  return { zoom, left: 0.5 - eyes.x * zoom, top: 0.4 - eyes.y * zoom };
}
