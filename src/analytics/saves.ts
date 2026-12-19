import type { LocalData } from '../storage/schema';
import type { Capture } from './events';

/** Compare only consecutive durable documents. No names, photos or item IDs leave this function. */
export function recordChanges(
  before: LocalData,
  after: LocalData,
  capture: Capture,
) {
  if (!before.onboarded && after.onboarded)
    capture({ event: 'onboarding_completed' });
  if (before.items !== after.items) {
    const prior = new Set(before.items.map((item) => item.id));
    const count = after.items.filter(
      (item) => !item.isDemo && !prior.has(item.id),
    ).length;
    if (count) capture({ event: 'garments_saved', count });
  }
  if (after.savedOutfits.length > before.savedOutfits.length)
    capture({ event: 'outfit_saved' });
  const last = after.wearHistory[0];
  // Undoing the latest wear uncovers an older entry, which was counted when it happened.
  if (
    last &&
    !before.wearHistory.some(
      (entry) => entry.id === last.id && entry.date === last.date,
    )
  )
    capture({ event: 'outfit_worn' });
}
