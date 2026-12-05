import type { Outfit, WardrobeItem } from '../domain';

/**
 * How a closet photo is named in the saved document. The app copies each photo to
 * `<documents>/wardrobe/` and iOS changes the absolute path of that folder when the app is
 * reinstalled and may change it on an update, so the document keeps only `wardrobe/<file>`.
 * In memory a garment still carries a complete `file://` address the interface can show.
 */
const FOLDER = 'wardrobe/';
const FILE = '([A-Za-z0-9][A-Za-z0-9._-]*)';
const STORED = new RegExp(`^${FOLDER}${FILE}$`);
/** Any app container: the address a previous install, or this one, gave the same file. */
const ABSOLUTE = new RegExp(`^file://.*/${FOLDER}${FILE}$`);

function fileName(uri: string): string | undefined {
  return (STORED.exec(uri) ?? ABSOLUTE.exec(uri))?.[1];
}

/** `wardrobe/<file>` for a photo in the closet's folder; anything else (a data URL on web) as it is. */
export function toStoredPhotoRef(uri: string): string {
  const name = fileName(uri);
  return name ? `${FOLDER}${name}` : uri;
}

/**
 * The address of a closet photo in this install. Understands the stored reference and the
 * absolute paths older documents hold, whichever container they name. A value that is not a
 * closet photo, or a platform without a documents folder, keeps the value untouched.
 */
export function fromStoredPhotoRef(
  ref: string,
  documentDirectory: string | null | undefined,
): string {
  const name = fileName(ref);
  if (!name || !documentDirectory) return ref;
  const base = documentDirectory.endsWith('/')
    ? documentDirectory
    : `${documentDirectory}/`;
  return `${base}${FOLDER}${name}`;
}

function mapItem(
  item: WardrobeItem,
  map: (uri: string) => string,
): WardrobeItem {
  const photoUri = item.photoUri && map(item.photoUri);
  const cutoutUri = item.cutoutUri && map(item.cutoutUri);
  return photoUri === item.photoUri && cutoutUri === item.cutoutUri
    ? item
    : { ...item, photoUri, cutoutUri };
}

/**
 * Rewrites every photo and cut-out of the closet and of the garments kept inside saved outfits.
 * Nothing else changes, no reference is dropped, and an untouched document is returned as it came.
 */
export function mapPhotoRefs<
  T extends { items: WardrobeItem[]; savedOutfits: Outfit[] },
>(data: T, map: (uri: string) => string): T {
  let changed = false;
  const each = (item: WardrobeItem) => {
    const next = mapItem(item, map);
    if (next !== item) changed = true;
    return next;
  };
  const items = data.items.map(each);
  const savedOutfits = data.savedOutfits.map((outfit) => {
    const garments = outfit.items.map(each);
    return garments.some((item, index) => item !== outfit.items[index])
      ? { ...outfit, items: garments }
      : outfit;
  });
  return changed ? { ...data, items, savedOutfits } : data;
}
