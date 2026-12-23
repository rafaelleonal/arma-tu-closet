import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import native from '../../modules/garment-label';
import { visualCategory, visualJacketKind } from '../domain/visualCategory';
import { COLOR_OPTIONS, type Category } from '../domain/types';

/** Local, temporary proposal. The caller owns and discards the returned PNG. */
export async function purchaseCutout(
  uri: string,
): Promise<
  | { uri: string; color?: string; category?: Category; kind?: 'jacket' }
  | undefined
> {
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
    const result = await native.purchaseCutout(uri);
    if (
      !result ||
      typeof result.uri !== 'string' ||
      !result.uri.startsWith(folder) ||
      !/^cutout-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.png$/i.test(
        result.uri.slice(folder.length),
      )
    )
      return undefined;
    const color = (COLOR_OPTIONS as readonly string[]).includes(
      result.color ?? '',
    )
      ? result.color
      : undefined;
    const category = visualCategory(result.classifications);
    const kind = visualJacketKind(result.classifications);
    return {
      uri: result.uri,
      ...(color ? { color } : {}),
      ...(category ? { category } : {}),
      ...(kind ? { kind } : {}),
    };
  } catch {
    // Native errors must not leak private paths; an unavailable cutout is optional.
    return undefined;
  }
}
