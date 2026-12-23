import { Platform } from 'react-native';
import type { WardrobeItem } from '../domain';
import type { Autosave } from '../hooks/useAutosave';
import type { UpdateData } from '../hooks/useLocalData';
import type { LocalData } from '../storage/local';
import { serializeLocalData } from '../storage/schema';

/** Puts the garments first and resolves only when the document that carries them is written. */
export async function addItems(
  data: LocalData,
  update: UpdateData,
  autosave: Pick<Autosave, 'waitForSave'>,
  items: WardrobeItem[],
) {
  const withItems = (current: LocalData): LocalData => ({
    ...current,
    items: [
      ...items,
      ...current.items.filter(
        (item) => !items.some((added) => added.id === item.id),
      ),
    ],
  });
  // Validate the complete document before touching in-memory data (including web's limit).
  serializeLocalData(withItems(data), Platform.OS === 'web');
  const saved = autosave.waitForSave();
  update(withItems);
  await saved;
}
