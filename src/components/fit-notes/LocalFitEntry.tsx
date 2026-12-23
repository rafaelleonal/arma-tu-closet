import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createFitNoteStore } from '../../storage/fitNotes';
import { PurchaseEntry, type ClosetSnapshot } from '../purchase/PurchaseEntry';
import { FitScope } from './FitScope';

const store = createFitNoteStore(AsyncStorage);
export function LocalFitEntry({
  items,
  context,
  previewCloset,
}: ClosetSnapshot & { previewCloset: boolean }) {
  const setup = { store, items };
  const purchase = <PurchaseEntry items={items} context={context} />;
  if (previewCloset) return purchase;
  return <FitScope.Provider value={setup}>{purchase}</FitScope.Provider>;
}
