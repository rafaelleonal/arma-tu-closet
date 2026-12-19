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
  return order
    .map((category) => ({
      category,
      items: items.filter((i) => i.category === category),
    }))
    .filter((group) => group.items.length > 0);
}
