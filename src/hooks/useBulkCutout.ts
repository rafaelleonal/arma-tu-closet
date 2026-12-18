import { useState } from 'react';
import {
  isSubjectCutoutAvailable,
  removeBackground,
} from '../../modules/subject-cutout';
import type { WardrobeItem } from '../domain';
import type { UpdateData } from './useLocalData';

/**
 * Removes the background of the person's own photos on the phone, one by one, when they ask.
 * Nothing leaves the device. The original photo stays, so the editor can go back to it; a photo
 * that cannot be cut out keeps its background.
 */
export function useBulkCutout(items: WardrobeItem[], update: UpdateData) {
  const [supported] = useState(isSubjectCutoutAvailable);
  const [progress, setProgress] = useState<{ done: number; total: number }>();
  const pending = supported
    ? items.filter((item) => !item.isDemo && item.photoUri && !item.cutoutUri)
    : [];
  async function run() {
    if (progress || !pending.length) return;
    const queue = [...pending];
    setProgress({ done: 0, total: queue.length });
    for (const [index, item] of queue.entries()) {
      try {
        const { uri } = await removeBackground(item.photoUri!);
        update((current) => ({
          ...current,
          items: current.items.map((value) =>
            // Only if the photo is still the one that was cut out.
            value.id === item.id &&
            value.photoUri === item.photoUri &&
            !value.cutoutUri
              ? { ...value, cutoutUri: uri }
              : value,
          ),
        }));
      } catch {
        // This photo keeps its background; the rest go on.
      }
      setProgress({ done: index + 1, total: queue.length });
    }
    setProgress(undefined);
  }
  return { pending: pending.length, progress, run };
}
