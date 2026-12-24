import { useContext, useEffect, useState } from 'react';
import { readPurchaseLabel } from '../../ai/labelReader';
import { purchaseCutout, type WornPieces } from '../../ai/purchaseCutout';
import {
  purchaseReading,
  type PurchaseReading,
} from '../../domain/purchaseReading';
import { discardSessionPhotos } from '../../storage/sessionPhotos';
import { FitScope } from '../fit-notes/FitScope';

type Visual = {
  original: string;
  art?: string;
  /** What a person in the photo wears; the category says which one it is. */
  worn?: WornPieces;
  reading: PurchaseReading;
};
const empty = purchaseReading([]);
/** The original stays private to the picker. Only an isolated subject may be worn. */
export function usePurchaseVisual(uri?: string) {
  const setup = useContext(FitScope);
  const isolate = setup?.isolate ?? purchaseCutout;
  const reader = setup?.reader ?? readPurchaseLabel;
  const [value, setValue] = useState<Visual>();
  useEffect(() => {
    if (!uri) return;
    let live = true;
    let owned: string[] = [];
    const remove = () => {
      if (owned.length) void discardSessionPhotos(owned);
    };
    async function prepare(original: string) {
      const [cut, rows] = await Promise.all([
        isolate(original).catch(() => undefined),
        reader(original).catch(() => []),
      ]);
      const worn = cut && 'worn' in cut ? cut.worn : undefined;
      const subject =
        cut && 'uri' in cut && cut.uri !== original ? cut : undefined;
      owned = [
        subject?.uri ?? [],
        Object.values(worn ?? {}).map((piece) => piece.uri),
      ].flat();
      if (!live) return remove();
      setValue({
        original,
        art: subject?.uri,
        worn,
        reading: purchaseReading(rows, subject?.color, subject),
      });
    }
    void prepare(uri);
    return () => {
      live = false;
      remove();
    };
  }, [uri, reader, isolate]);
  const active = uri && value?.original === uri ? value : undefined;
  return {
    clear: () => setValue(undefined),
    reading: active?.reading ?? empty,
    art: active?.art,
    worn: active?.worn,
    loading: !!uri && !active,
  };
}
