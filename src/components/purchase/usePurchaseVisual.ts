import { useContext, useEffect, useState } from 'react';
import { readPurchaseLabel } from '../../ai/labelReader';
import { purchaseCutout } from '../../ai/purchaseCutout';
import {
  purchaseReading,
  type PurchaseReading,
} from '../../domain/purchaseReading';
import { discardSessionPhotos } from '../../storage/sessionPhotos';
import { FitScope } from '../fit-notes/FitScope';

type Visual = { original: string; art?: string; reading: PurchaseReading };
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
    let owned: string | undefined;
    const remove = (file?: string) => {
      if (file && file !== uri) void discardSessionPhotos([file]);
    };
    async function prepare(original: string) {
      const [art, rows] = await Promise.all([
        isolate(original).catch(() => undefined),
        reader(original).catch(() => []),
      ]);
      if (!live) {
        remove(art?.uri);
        return;
      }
      const subject = art?.uri && art.uri !== original ? art : undefined;
      owned = subject?.uri;
      setValue({
        original,
        art: owned,
        reading: purchaseReading(rows, subject?.color, subject),
      });
    }
    void prepare(uri);
    return () => {
      live = false;
      remove(owned);
    };
  }, [uri, reader, isolate]);
  const active = uri && value?.original === uri ? value : undefined;
  return {
    clear: () => setValue(undefined),
    reading: active?.reading ?? empty,
    art: active?.art,
    loading: !!uri && !active,
  };
}
