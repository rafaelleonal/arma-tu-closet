import React from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Context, WardrobeItem } from '../domain';
import type { Autosave } from '../hooks/useAutosave';
import type { UpdateData } from '../hooks/useLocalData';
import type { LocalData } from '../storage/local';
import { createFitNoteStore } from '../storage/fitNotes';
import { purchaseIdeas } from '../storage/purchaseIdeaFiles';
import { CompanionScope } from '../components/Companion';
import { FitScope } from '../components/fit-notes/FitScope';
import { ShoppingHome } from '../components/purchase/ShoppingHome';
import { addItems } from './addItems';

const store = createFitNoteStore(AsyncStorage);
/** iOS leaves a blank screen when a window opens while another one is still closing. */
const WINDOW_CLOSED_MS = Platform.OS === 'ios' ? 500 : 0;

/** The tab of ¿Lo compro?. Only «Agregar a mi clóset» writes to the local document. */
export function ShoppingScreen({
  data,
  update,
  autosave,
  context,
  testItems,
  onCombine,
}: {
  data: LocalData;
  update: UpdateData;
  autosave: Autosave;
  context: Context;
  /** A test closet never mixes with what the person saved. */
  testItems?: WardrobeItem[];
  onCombine: (itemId: string) => void;
}) {
  const look = data.appearance.companionLook ?? 'classic';
  const { items } = data;
  return (
    <CompanionScope.Provider value={look}>
      {testItems ? (
        <ShoppingHome key="test" items={testItems} context={context} />
      ) : (
        <FitScope.Provider value={{ store, items }}>
          <ShoppingHome
            items={items}
            context={context}
            store={purchaseIdeas}
            onNotice={autosave.setNotice}
            onAdd={(item) => addItems(data, update, autosave, [item])}
            onCombine={({ id }) =>
              setTimeout(() => onCombine(id), WINDOW_CLOSED_MS)
            }
          />
        </FitScope.Provider>
      )}
    </CompanionScope.Provider>
  );
}
