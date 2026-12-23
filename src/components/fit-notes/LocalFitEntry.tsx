import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createFitNoteStore } from '../../storage/fitNotes';
import { PurchaseEntry, type ClosetSnapshot } from '../purchase/PurchaseEntry';
import { purchaseIdeas } from '../../storage/purchaseIdeaFiles';
import { FitScope } from './FitScope';

const store = createFitNoteStore(AsyncStorage);
export function LocalFitEntry({
  items,
  context,
  previewCloset,
  onNotice,
}: ClosetSnapshot & {
  previewCloset: boolean;
  onNotice: (message: string) => void;
}) {
  const setup = { store, items };
  // A test closet never mixes with what the person saved.
  if (previewCloset) return <PurchaseEntry items={items} context={context} />;
  return (
    <FitScope.Provider value={setup}>
      <PurchaseEntry
        items={items}
        context={context}
        store={purchaseIdeas}
        onNotice={onNotice}
      />
    </FitScope.Provider>
  );
}
