import type { WardrobeItem } from '../../domain';
import type { PurchaseCandidate } from '../../domain/purchase';
import {
  garmentFromItem,
  lookFrom,
  ORIGINAL,
  type TryOnSession,
} from '../try-on/session';

/** No fallback drawing may stand in for one of the photos that will leave. */
export function purchaseFittingProblem(uri: string, owned: WardrobeItem[]) {
  if (!uri || owned.some((item) => !item.photoUri)) return 'photos';
  if (owned.length + 1 > 4) return 'limit';
  if (owned.some((item) => !item.available)) return 'unavailable';
  return undefined;
}

/** The external photo is borrowed from the parent session, never a closet item. */
export function purchaseFittingSession(
  uri: string,
  candidate: PurchaseCandidate,
  owned: WardrobeItem[],
  name: string,
): TryOnSession {
  const external = {
    key: `purchase:${uri}`,
    name,
    photoUri: uri,
    category: candidate.category,
    colors: [candidate.color, ...(candidate.otherColors ?? [])],
  };
  const look = lookFrom([external, ...owned.map(garmentFromItem)], name);
  return {
    stage: 'photo',
    garments: [look],
    selectedKeys: [look.key],
    variants: {},
    view: ORIGINAL,
  };
}
