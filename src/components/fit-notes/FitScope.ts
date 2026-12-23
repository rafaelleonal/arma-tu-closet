import type { purchaseCutout } from '../../ai/purchaseCutout';
import { createContext } from 'react';
import type { WardrobeItem } from '../../domain';
import type { FitNoteStore } from '../../storage/fitNotes';
import type { PickPhoto } from '../../hooks/usePurchasePhoto';

export type FitSetup = {
  store: FitNoteStore;
  items: WardrobeItem[];
  preview?: boolean;
  isolate?: typeof purchaseCutout;
  mirrorExample?: (uri: string, items: WardrobeItem[]) => number;
  picker?: PickPhoto;
  reader?: (uri: string) => Promise<string[]>;
};
// The shopping flow can be used without any fit storage, e.g. in the demo closet.
export const FitScope = createContext<FitSetup | undefined>(undefined);
