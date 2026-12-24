import { CATEGORIES, COLOR_OPTIONS, type Category } from '../domain/types';
import { visualCategory, visualJacketKind } from '../domain/visualCategory';

export type WornPieces = Partial<
  Record<Category, { uri: string; color?: string }>
>;
/** The piece alone, or what a person in the photo wears, by category. */
export type PurchaseCut =
  | { uri: string; color?: string; category?: Category; kind?: 'jacket' }
  | { worn: WornPieces };

const file =
  /^cutout-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.png$/i;
function pieceOf(value: unknown, folder: string) {
  const { uri, color } = (value ?? {}) as { uri?: unknown; color?: unknown };
  if (
    typeof uri !== 'string' ||
    !uri.startsWith(folder) ||
    !file.test(uri.slice(folder.length))
  )
    return undefined;
  const known = COLOR_OPTIONS.find((id) => id === color);
  return { uri, ...(known ? { color: known } : {}) };
}

/** The native answer, checked: only files this app cut, next to the photo they come from. */
export function readCut(
  result: { worn?: unknown; classifications?: unknown } = {},
  folder: string,
): PurchaseCut | undefined {
  if (result.worn) {
    const pieces = result.worn as Record<string, unknown>;
    const worn: WornPieces = {};
    for (const category of CATEGORIES) {
      const piece = pieceOf(pieces[category], folder);
      if (piece) worn[category] = piece;
    }
    return Object.keys(worn).length ? { worn } : undefined;
  }
  const piece = pieceOf(result, folder);
  if (!piece) return undefined;
  const category = visualCategory(result.classifications);
  const kind = visualJacketKind(result.classifications);
  return {
    ...piece,
    ...(category ? { category } : {}),
    ...(kind ? { kind } : {}),
  };
}
