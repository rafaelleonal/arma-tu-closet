import {
  outfitOccasions,
  purchaseExcluded,
  type PurchaseCandidate,
} from '../../domain/purchase';
import type { Context, WardrobeItem } from '../../domain';
import { useCopy } from '../../i18n';
import { useViewsCopy } from './useViewsCopy';

/** The garments that name an outfit: what is seen first, never more than two. */
export function namingGarments(owned: WardrobeItem[]) {
  const dress = owned.find(({ category }) => category === 'one-piece');
  if (dress) return [dress];
  const base = owned.filter(
    ({ category }) => category === 'top' || category === 'bottom',
  );
  return base.length ? base.slice(0, 2) : owned.slice(0, 1);
}

/** Tenue's lines about each picture. They only repeat what the closet's labels say. */
export function useWornText(
  outfits: WardrobeItem[][],
  candidate: PurchaseCandidate,
  context: Context,
) {
  const t = useCopy();
  const c = useViewsCopy().look;
  const occasions = outfitOccasions(outfits, context.occasion);
  const excluded = purchaseExcluded(candidate, context);
  const name = (owned: WardrobeItem[]) => {
    const said = namingGarments(owned);
    return c.with(
      said.map((item) => {
        if (said.length < 2) return { name: item.name };
        return item.kind
          ? { name: t.kinds[item.kind] }
          : { name: item.name, short: true };
      }),
    );
  };
  return outfits.map((owned, index) => {
    const occasion = occasions[index];
    return {
      name: name(owned),
      why: excluded
        ? c.excluded
        : !owned.length
          ? candidate.category === 'layer'
            ? c.over
            : c.rest
          : occasion && c.occasion[occasion],
    };
  });
}
