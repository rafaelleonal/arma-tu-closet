import { useMemo, useContext } from 'react';
import { seedWardrobe, type WardrobeItem } from '../../domain';
import { comparePurchase, type PurchaseCandidate } from '../../domain/purchase';
import { useCopy } from '../../i18n';
import type { ClosetSnapshot } from './PurchaseEntry';
import { sampleItems, samplePortrait } from './purchaseDraft';
import { FitScope } from '../fit-notes/FitScope';
import { cloudConfig } from '../../account/config';
import { useTryOnRoute } from '../../hooks/useAccount';
import { purchaseFittingProblem } from './purchaseFittingSession';
type Props = ClosetSnapshot & {
  candidate: PurchaseCandidate;
  listing: boolean;
};
export function useComparison(props: Props, demo: boolean, uri?: string) {
  const setup = useContext(FitScope);
  const route = useTryOnRoute();
  const looks = useLooks(props, demo);
  function canFit(owned: WardrobeItem[]) {
    return (
      !!uri &&
      !!route?.sends &&
      !route.simulated &&
      !!cloudConfig() &&
      !purchaseFittingProblem(uri, owned)
    );
  }
  function portrait(owned: WardrobeItem[]) {
    if (props.listing && demo) return samplePortrait(owned);
    const { category, color, otherColors } = props.candidate;
    if (
      !setup?.preview ||
      demo ||
      !uri ||
      category !== 'layer' ||
      color !== 'azul' ||
      otherColors?.length
    )
      return -1;
    return setup.mirrorExample?.(uri, owned) ?? -1;
  }
  return { looks, canFit, portrait };
}

function useLooks(
  {
    items,
    context,
    candidate,
    listing,
  }: Pick<Props, 'candidate' | 'context' | 'items' | 'listing'>,
  demo: boolean,
) {
  const t = useCopy();
  return useMemo(() => {
    const closet = demo
      ? seedWardrobe.map((item) => ({ ...item, name: t.demoNames[item.id] }))
      : items;
    // The listing borrows a bundled image. Never compare the sample jacket to itself.
    const collection =
      demo && listing
        ? closet.filter((item) => sampleItems.has(item.id))
        : closet;
    const source = listing
      ? collection.filter(
          (item) =>
            !(
              item.isDemo &&
              item.id === 'demo2-jacket-denim' &&
              !item.photoUri
            ),
        )
      : collection;
    const looks = comparePurchase(source, candidate, context);
    // The isolated sample opens on the dress in Tenue’s example. Never reorder a personal closet.
    if (demo && listing) {
      const first = looks.findIndex((look) =>
        look.owned.some((i) => i.category === 'one-piece'),
      );
      if (first > 0) looks.unshift(...looks.splice(first, 1));
    }
    return looks;
  }, [candidate, items, context, demo, t, listing]);
}
