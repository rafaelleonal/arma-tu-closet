import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import native from '../../modules/garment-label';
import { readCut, type PurchaseCut } from './purchaseCut';

export type { PurchaseCut, WornPieces } from './purchaseCut';

/** Local, temporary proposal. The caller owns and discards the returned PNGs. */
export async function purchaseCutout(
  uri: string,
): Promise<PurchaseCut | undefined> {
  if (Platform.OS !== 'ios') return undefined;
  const folder = FileSystem.cacheDirectory
    ? `${FileSystem.cacheDirectory}try-on/`
    : undefined;
  if (
    !folder ||
    !uri.startsWith(folder) ||
    !/^[0-9]+-[a-z0-9]+\.(jpg|png|webp|heic)$/.test(uri.slice(folder.length))
  )
    return undefined;
  try {
    if (!native?.canCutout?.() || !native.purchaseCutout) return undefined;
    return readCut(await native.purchaseCutout(uri), folder);
  } catch {
    // Native errors must not leak private paths; an unavailable cutout is optional.
    return undefined;
  }
}
