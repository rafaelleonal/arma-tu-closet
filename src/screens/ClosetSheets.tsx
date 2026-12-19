import React from 'react';
import { Platform } from 'react-native';
import { serializeLocalData } from '../storage/schema';
import type { Context, WardrobeItem } from '../domain';
import type { LocalData } from '../storage/local';
import type { Autosave } from '../hooks/useAutosave';
import type { UpdateData } from '../hooks/useLocalData';
import { useFeedback } from '../components/Feedback';
import { CaptureFlow } from '../components/capture/CaptureFlow';
import { ItemEditor } from '../components/ItemEditor';
import { CombineGarmentSheet } from './CombineGarmentSheet';
import { useTryOnAvailable } from '../hooks/useTryOn';
import { useCopy } from '../i18n';
import { savedOutfitsWith, withoutItem, type OutfitActions } from './actions';

/** `capture` adds a garment from its photo; `new` is the form without one. */
export type Editor = WardrobeItem | 'new' | 'capture' | null;

export function ClosetSheets({
  data,
  update,
  autosave,
  context,
  actions,
  editor,
  setEditor,
  combineItemId,
  setCombineItemId,
  onTryOn,
}: {
  data: LocalData;
  update: UpdateData;
  autosave: Autosave;
  context: Context;
  actions: OutfitActions;
  editor: Editor;
  setEditor: (editor: Editor) => void;
  combineItemId: string | null;
  setCombineItemId: (id: string | null) => void;
  onTryOn: (itemId: string) => void;
}) {
  const t = useCopy();
  const { success } = useFeedback();
  const tryOnAvailable = useTryOnAvailable();
  const saveItem = (item: WardrobeItem) =>
    update((current) => ({
      ...current,
      items: current.items.some((value) => value.id === item.id)
        ? current.items.map((value) => (value.id === item.id ? item : value))
        : [item, ...current.items],
    }));
  if (editor === 'capture') {
    return (
      <CaptureFlow
        // An outfit needs at least two more garments ready to wear.
        canCombine={data.items.filter((item) => item.available).length >= 3}
        saveError={autosave.saveError}
        onSave={async (items) => {
          // Validate the complete document before touching in-memory data (including web's limit).
          serializeLocalData(
            {
              ...data,
              items: [
                ...items,
                ...data.items.filter(
                  (item) => !items.some((added) => added.id === item.id),
                ),
              ],
            },
            Platform.OS === 'web',
          );
          const saved = autosave.waitForSave();
          update((current) => ({
            ...current,
            items: [
              ...items,
              ...current.items.filter(
                (item) => !items.some((added) => added.id === item.id),
              ),
            ],
          }));
          await saved;
          if (items.length > 1) success();
        }}
        onClose={() => setEditor(null)}
        onWithoutPhoto={() => setEditor('new')}
        onEdit={setEditor}
        onCombine={(item) => {
          setEditor(null);
          setCombineItemId(item.id);
        }}
      />
    );
  }
  if (editor) {
    return (
      <ItemEditor
        item={editor === 'new' ? undefined : editor}
        onClose={() => setEditor(null)}
        onCombine={(item) => setCombineItemId(item.id)}
        onTryOn={
          tryOnAvailable
            ? (item) => {
                setEditor(null);
                onTryOn(item.id);
              }
            : undefined
        }
        onSave={(item) => {
          saveItem(item);
          setEditor(null);
          autosave.noticeAfterSave(t.notices.itemSaved);
        }}
        savedCount={
          editor === 'new' ? 0 : savedOutfitsWith(data, editor.id).length
        }
        onDelete={(item) => {
          update((current) => withoutItem(current, item.id));
          setEditor(null);
          autosave.noticeAfterSave(t.notices.itemDeleted);
        }}
      />
    );
  }
  if (!combineItemId) return null;
  return (
    <CombineGarmentSheet
      data={data}
      update={update}
      context={context}
      itemId={combineItemId}
      actions={actions}
      saveError={autosave.saveError}
      onClose={() => setCombineItemId(null)}
      onAdd={() => setEditor('capture')}
      onNotice={autosave.setNotice}
    />
  );
}
