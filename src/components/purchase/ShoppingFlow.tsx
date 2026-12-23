import React, { useState } from 'react';
import type { WardrobeItem } from '../../domain';
import type { usePurchasePhoto } from '../../hooks/usePurchasePhoto';
import { useCopy } from '../../i18n';
import { ModalHost } from '../ModalHost';
import { Bought } from './Bought';
import { BuySheet } from './BuySheet';
import { IdeaPage } from './IdeaPage';
import { PurchaseScreens } from './PurchaseSheet';
import { ShopCamera } from './ShopCamera';
import type { ShoppingProps } from './ShoppingHome';
import type { PurchaseDraft } from './purchaseDraft';
import type { useIdeas } from './useIdeas';
import type { Step } from './usePurchaseFlow';

export type Open =
  | { at: 'camera' }
  | {
      at: 'sheet';
      start: Step;
      /** The photo of the tab. */
      capture?: boolean;
      listing?: boolean;
      draft?: PurchaseDraft;
      /** The saved idea it came from, to go back to it. */
      idea?: string;
    }
  | { at: 'idea'; id: string }
  | { at: 'bought'; item: WardrobeItem };

type Props = ShoppingProps & {
  open: Open;
  setOpen: (open: Open) => void;
  photo: ReturnType<typeof usePurchasePhoto>;
  saved: ReturnType<typeof useIdeas>;
  keepsIdeas: boolean;
  onSave: (draft: PurchaseDraft) => Promise<void>;
  onClose: () => void;
};

/** One window from the camera to the closet: iOS leaves a blank screen between two. */
export function ShoppingFlow(props: Props) {
  return (
    <ModalHost>
      <Screens {...props} />
    </ModalHost>
  );
}

function Screens(props: Props) {
  const { open, setOpen, photo, saved, onClose } = props;
  if (open.at === 'camera') {
    const begin = (accepted?: boolean) => {
      if (accepted) setOpen({ at: 'sheet', start: 'title', capture: true });
    };
    return (
      <ShopCamera
        busy={photo.busy}
        failed={!!photo.error}
        onTaken={(taken) => void photo.pick('camera', taken).then(begin)}
        onGallery={() => void photo.pick('library').then(begin)}
        onWithoutPhoto={() => setOpen({ at: 'sheet', start: 'missing' })}
        onClose={onClose}
      />
    );
  }
  if (open.at === 'bought')
    return (
      <Bought
        item={open.item}
        onClose={onClose}
        onOutfit={
          // An outfit needs at least two more garments ready to wear.
          props.onCombine &&
          props.items.filter(
            ({ id, available }) => available && id !== open.item.id,
          ).length >= 2
            ? () => {
                onClose();
                props.onCombine?.(open.item);
              }
            : undefined
        }
      />
    );
  if (open.at === 'idea') {
    const idea = saved.ideas.find(({ id }) => id === open.id);
    return idea ? <SavedIdea {...props} idea={idea} /> : null;
  }
  return (
    <PurchaseScreens
      items={props.items}
      context={props.context}
      start={open.start}
      listing={open.listing}
      initialDraft={open.draft}
      capture={
        open.capture && photo.uri
          ? { uri: photo.uri, camera: photo.source === 'camera' }
          : undefined
      }
      keepsIdeas={props.keepsIdeas}
      onSaveDraft={props.onSave}
      onClose={() => {
        if (!open.idea) return onClose();
        saved.release();
        setOpen({ at: 'idea', id: open.idea });
      }}
    />
  );
}

function SavedIdea({
  idea,
  saved,
  setOpen,
  onAdd,
  onNotice,
  onClose,
}: Props & { idea: ReturnType<typeof useIdeas>['ideas'][number] }) {
  const [buying, setBuying] = useState(false);
  const t = useCopy().purchase;
  const resume = (start: Step) =>
    void saved
      .open(idea)
      .then((draft) => setOpen({ at: 'sheet', start, draft, idea: idea.id }));
  async function remove() {
    try {
      await saved.remove(idea.id);
      return true;
    } catch {
      onNotice?.(t.ideaNotRemoved);
      return false;
    }
  }
  return (
    <IdeaPage
      // Its pictures change when it is saved again.
      key={idea.views?.[0]?.uri ?? idea.uri ?? idea.id}
      idea={idea}
      onWear={() => resume('result')}
      // The sample store page has nothing to correct or to buy.
      onEdit={() => resume(idea.listing ? 'result' : 'edit')}
      onBuy={onAdd && !idea.listing ? () => setBuying(true) : undefined}
      onDrop={async () => {
        await remove();
        onClose();
      }}
      onClose={onClose}
    >
      {/* Its own window for the sheet and the size: two would leave a blank screen. */}
      {buying && onAdd && (
        <ModalHost>
          <BuySheet
            idea={idea}
            onEdit={() => {
              setBuying(false);
              resume('edit');
            }}
            onClose={() => setBuying(false)}
            onAdd={async (item) => {
              await onAdd(item);
              // The garment is already in the closet; the idea has done its part.
              setOpen({ at: 'bought', item });
              await remove();
            }}
          />
        </ModalHost>
      )}
    </IdeaPage>
  );
}
