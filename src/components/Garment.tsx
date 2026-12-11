import { useState } from 'react';
import type { WardrobeItem } from '../domain';
import type { Copy } from '../i18n';

export { illustrationFor, type IllustrationKind } from './garmentIllustration';

/**
 * The garment's own images that can still be shown. A file that fails to load (deleted, or saved
 * on another device) falls back to the next one: cut-out, then photo, then the drawing.
 */
export function useGarmentImages(item: WardrobeItem) {
  const [failed, setFailed] = useState<readonly string[]>([]);
  const usable = (uri?: string) =>
    uri && !failed.includes(uri) ? uri : undefined;
  return {
    cutoutUri: usable(item.cutoutUri),
    photoUri: usable(item.photoUri),
    fail: (uri: string) => () =>
      setFailed((current) =>
        current.includes(uri) ? current : [...current, uri],
      ),
  };
}

/** Says what the picture is, so a generic drawing is never read out as the garment's photo. */
export function garmentArtLabel(
  t: Copy,
  hasOwnPhoto: boolean,
  hasDemoPhoto: boolean,
) {
  if (hasOwnPhoto) return t.art.photo;
  return hasDemoPhoto ? t.art.demoPhoto : t.art.drawing;
}
