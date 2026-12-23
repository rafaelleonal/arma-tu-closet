import type { PurchaseComparison } from '../../domain/purchase';
import type { Context, WardrobeItem } from '../../domain';
import type { IdeaDraft } from '../../storage/purchaseIdeas';

export type ClosetSnapshot = { items: WardrobeItem[]; context: Context };
/** `id` is set when it comes from a saved idea; saving then updates that one. */
export type PurchaseDraft = IdeaDraft & { id?: string };

const outfits = [
  ['demo2-dress-white', 'demo2-shoes-red'],
  ['demo2-tee-white', 'demo2-jeans-blue', 'demo2-shoes-red'],
];

export const sampleItems = new Set(outfits.flat());

function matches(owned: WardrobeItem[], ids: string[]) {
  return (
    owned.length === ids.length &&
    ids.every((id) => owned.some((i) => i.id === id))
  );
}

/** Never silently switch the outfit when reopening a temporary idea. */
export function selectedLook(looks: PurchaseComparison[], ids: string[]) {
  return ids.length ? looks.findIndex((look) => matches(look.owned, ids)) : 0;
}

/** Only the two exact, explicitly requested demo looks have a paired photo. */
export function samplePortrait(owned: WardrobeItem[]) {
  if (!owned.every((i) => i.isDemo && !i.photoUri)) return -1;
  return outfits.findIndex((ids) => matches(owned, ids));
}
