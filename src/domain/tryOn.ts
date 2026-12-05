import { isItemEligible } from './recommendations';
import type { Outfit, RecommendationContext, WardrobeItem } from './types';

/**
 * The fitting room dresses one layer over the person's photo. Only a garment that is ready to
 * wear and has its own photo can be shown: a generic drawing is never tried on.
 */
export function canTryOn(item: WardrobeItem): boolean {
  return (
    item.category === 'layer' && item.available === true && !!item.photoUri
  );
}

/** Every layer the person may pick by hand, once each, in closet order. */
export function tryOnCandidates(items: WardrobeItem[]): WardrobeItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id) || !canTryOn(item)) return false;
    seen.add(item.id);
    return true;
  });
}

/**
 * Layers to propose when the person asks for ideas: never one with an excluded color. Those in
 * today's outfits come first, in that order; the rest keep the closet's order.
 */
export function suggestTryOn(
  items: WardrobeItem[],
  context: RecommendationContext,
  outfits: Outfit[] = [],
  limit = 2,
): WardrobeItem[] {
  const eligible = tryOnCandidates(items).filter((item) =>
    isItemEligible(item, context),
  );
  const rank = new Map<string, number>();
  for (const outfit of outfits)
    for (const item of outfit.items)
      if (!rank.has(item.id)) rank.set(item.id, rank.size);
  const order = (item: WardrobeItem) =>
    rank.get(item.id) ?? Number.MAX_SAFE_INTEGER;
  return eligible
    .map((item, index) => ({ item, index }))
    .sort((a, b) => order(a.item) - order(b.item) || a.index - b.index)
    .slice(0, Math.max(0, limit))
    .map(({ item }) => item);
}
