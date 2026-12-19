import { useEffect, useState } from 'react';
import { fingerprint, tryOnCandidates, type WardrobeItem } from '../domain';
import { coverFittings } from '../storage/tryOnLibrary';
import { savedPath } from '../storage/tryOnPhoto';
import { garmentFromItem } from '../components/try-on/session';

/** Where no picture is ever kept there is nothing to wait for. */
const NONE = new Map<string, string>();

/** Undefined while the earlier fittings are being read. */
export function useTodayPhotos(items: WardrobeItem[], covered: boolean) {
  const [library, setLibrary] = useState<{
    items: WardrobeItem[];
    photos: Map<string, string>;
  }>();
  useEffect(() => {
    const base = savedPath();
    if (!base || covered) return;
    let stale = false;
    const candidates = tryOnCandidates(items);
    void coverFittings(base, candidates.map(garmentFromItem))
      .then((records) => {
        if (stale) return;
        const photos = new Map<string, string>();
        for (const { ids, imageUri } of records) {
          const pieces = candidates.filter((i) => ids.includes(i.id));
          if (pieces.length === ids.length)
            photos.set(fingerprint(pieces), imageUri);
        }
        setLibrary({ items, photos });
      })
      .catch(() => {
        if (!stale) setLibrary({ items, photos: new Map() });
      });
    return () => {
      stale = true;
    };
  }, [items, covered]);
  if (!savedPath()) return NONE;
  return library?.items === items ? library.photos : undefined;
}
