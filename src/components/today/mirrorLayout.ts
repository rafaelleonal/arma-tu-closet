import type { Category } from '../../domain';

export type Box = { left: number; top: number; width: number; height: number };

/** From the shoulders down, the way an outfit is read and put on. */
const ORDER: Category[] = [
  'layer',
  'top',
  'one-piece',
  'bottom',
  'shoes',
  'accessory',
];
/** How much of the column each one takes, so shoes never weigh as much as a shirt. */
const WEIGHT: Record<Category, number> = {
  layer: 1,
  top: 1,
  'one-piece': 1.9,
  bottom: 1.35,
  shoes: 0.72,
  accessory: 0.6,
};
const EDGE = 12;
/** Leaves the corner over the arch free for the heart. */
const MIRROR_TOP = 30;
const MIRROR_BOTTOM = 16;

/**
 * Hoy's cover before a fitting: the clothes in a column and, beside them, the mirror they are
 * about to go into. The clothes never lie over the person, which would pass for a result.
 */
export function mirrorLayout(
  categories: Category[],
  width: number,
  height: number,
): { mirror: Box; pieces: Box[] } {
  const tall = Math.max(0, height - MIRROR_TOP - MIRROR_BOTTOM);
  const wide = Math.min(width * 0.53, tall * 0.52);
  const start = width * 0.41;
  const mirror = {
    left: start + (width - 16 - start - wide) / 2,
    top: MIRROR_TOP,
    width: wide,
    height: tall,
  };
  const total = categories.reduce((sum, value) => sum + WEIGHT[value], 0);
  const room = Math.max(0, height - EDGE * 2);
  const tops = new Map<number, number>();
  let top = EDGE;
  categories
    .map((category, index) => ({ category, index }))
    .sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category))
    .forEach(({ category, index }) => {
      tops.set(index, top);
      top += (room * WEIGHT[category]) / total;
    });
  return {
    mirror,
    pieces: categories.map((category, index) => ({
      left: 8,
      top: tops.get(index)!,
      width: start - 14,
      height: (room * WEIGHT[category]) / total,
    })),
  };
}
