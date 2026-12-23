import type {
  Category,
  ColorId,
  RecommendationContext,
  WardrobeItem,
} from './types';
import {
  composeOutfit,
  fingerprint,
  normalizeColor,
  generateRecommendations,
  isItemEligible,
} from './recommendations';

export type PurchaseCandidate = {
  category: Category;
  color: ColorId;
  otherColors?: ColorId[];
};
export type PurchaseComparison = {
  owned: WardrobeItem[];
  alternative?: WardrobeItem;
};

export function purchaseExcluded(
  candidate: PurchaseCandidate,
  context: RecommendationContext,
) {
  return !isItemEligible(candidateItem(candidate, context, ''), context);
}

function candidateItem(
  candidate: PurchaseCandidate,
  context: RecommendationContext,
  id: string,
): WardrobeItem {
  return {
    id,
    name: '',
    category: candidate.category,
    colors: [candidate.color, ...(candidate.otherColors ?? [])],
    occasions: [context.occasion],
    warmth: 0,
    rainReady: false,
    available: true,
  };
}

/** Evaluates an external piece without making it part of the person's wardrobe. */
export function comparePurchase(
  items: WardrobeItem[],
  candidate: PurchaseCandidate,
  context: RecommendationContext,
): PurchaseComparison[] {
  if (!items.some((item) => isItemEligible(item, context))) return [];
  let id = '__purchase_candidate__';
  while (items.some((item) => item.id === id)) id += '_';
  const external = candidateItem(candidate, context, id);
  if (!isItemEligible(external, context)) return [];
  const proposals = generateRecommendations([...items, external], context, {
    pinnedItemId: id,
    limit: 10,
  }).outfits;
  const seen = new Set<string>();
  const alternatives = items.filter(
    (item) =>
      item.category === candidate.category && isItemEligible(item, context),
  );
  const compare = (owned: WardrobeItem[]): PurchaseComparison => {
    const alternative = alternatives
      .map((item) => ({
        item,
        score: composeOutfit([...owned, item], context)?.score,
        sameColor: Number(
          item.colors.some((color) =>
            external.colors.includes(normalizeColor(color)),
          ),
        ),
      }))
      .filter((entry) => entry.score !== undefined)
      .sort(
        (a, b) =>
          b.sameColor - a.sameColor ||
          (b.score ?? -Infinity) - (a.score ?? -Infinity) ||
          (a.item.id < b.item.id ? -1 : a.item.id > b.item.id ? 1 : 0),
      )[0]?.item;
    return { owned, ...(alternative ? { alternative } : {}) };
  };
  const result: PurchaseComparison[] = [];
  for (const proposal of proposals) {
    const owned = proposal.items.filter((item) => item.id !== id);
    if (!owned.length) continue;
    // Changing only a layer/accessory does not represent another use of the piece.
    const core = fingerprint(
      owned.filter(
        (item) => item.category !== 'accessory' && item.category !== 'layer',
      ),
    );
    if (seen.has(core)) continue;
    seen.add(core);
    result.push(compare(owned));
    if (result.length === 3) break;
  }
  // A dress is a complete outfit on its own: a closet without shoes must not turn it down.
  // `owned` stays empty, so nothing presents it as worn with the person's clothes.
  return result.length || !proposals.length ? result : [compare([])];
}
