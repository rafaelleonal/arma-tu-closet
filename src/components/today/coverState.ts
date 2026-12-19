import { canTryOn, type WardrobeItem } from '../../domain';
import { slotOf } from '../try-on/looks';

/**
 * What Hoy can offer for an outfit:
 * - `table`: this device has no fitting room.
 * - `tried`: there is a picture of exactly these clothes.
 * - `ready`: only the confirmation is missing.
 * - `faceless`: the clothes are ready, the person's photo is not.
 * - `partial`: the mirror cannot show every garment, so the editor says which ones it can.
 * - `clothless`: none of them has a photo, as in the example closet.
 */
export type CoverState =
  'table' | 'tried' | 'ready' | 'faceless' | 'partial' | 'clothless';

export function coverState(
  items: WardrobeItem[],
  {
    mirror,
    tried,
    person,
  }: { mirror: boolean; tried: boolean; person: boolean },
): CoverState {
  if (tried) return 'tried';
  if (!mirror) return 'table';
  // An accessory may have its photo, but a look has no place for it.
  const dressable = items.filter(
    (item) => canTryOn(item) && slotOf(item.category),
  ).length;
  if (!dressable) return 'clothless';
  if (dressable < items.length) return 'partial';
  return person ? 'ready' : 'faceless';
}
