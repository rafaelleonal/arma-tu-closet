import type { Category, WardrobeItem } from '../../domain';
const order: Category[] = [
  'top',
  'bottom',
  'layer',
  'shoes',
  'one-piece',
  'accessory',
];
export function shelfGroups(items: WardrobeItem[]) {
  if (!items.length) return [];
  return order.map((category) => {
    const pieces = items.filter((i) => i.category === category);
    return {
      category,
      items: pieces,
      available: pieces.filter((i) => i.available).length,
    };
  });
}
