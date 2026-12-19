import React, { useState } from 'react';
import { Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { WardrobeItem } from '../../domain';
import { useFeedback } from '../Feedback';
import type { SaveProgress } from './useCaptureBatch';
import { ConfirmStage } from './ConfirmStage';
import { FrameStage } from './FrameStage';
import { SavedStage } from './SavedStage';
import type { Shot } from './shot';

type Stage =
  | { name: 'frame' }
  | { name: 'confirm'; shots: Shot[] }
  | { name: 'saved'; item: WardrobeItem };

/**
 * Adding a garment from its photo, on one screen that changes: frame it, say what it is, and
 * review a batch and save it. Analysis only runs after the explicit analysis action.
 */
export function CaptureFlow({
  canCombine,
  saveError,
  onSave,
  onCombine,
  onEdit,
  onWithoutPhoto,
  onClose,
}: {
  canCombine: boolean;
  saveError: string;
  onSave: (items: WardrobeItem[]) => Promise<void>;
  onCombine: (item: WardrobeItem) => void;
  onEdit: (item: WardrobeItem) => void;
  onWithoutPhoto: () => void;
  onClose: () => void;
}) {
  const { reduceMotion } = useFeedback();
  // Read here, outside the modal: inside it there is no provider.
  const insets = useSafeAreaInsets();
  const [stage, setStage] = useState<Stage>({ name: 'frame' });
  const [progress, setProgress] = useState<SaveProgress>(null);
  const toFrame = () => setStage({ name: 'frame' });
  return (
    <Modal
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={() => {
        if (progress && !progress.saved) return;
        if (stage.name === 'confirm' && !progress) toFrame();
        else onClose();
      }}
    >
      {stage.name === 'frame' ? (
        <FrameStage
          insets={insets}
          onShots={(shots) => setStage({ name: 'confirm', shots })}
          onClose={onClose}
          onWithoutPhoto={onWithoutPhoto}
        />
      ) : stage.name === 'confirm' ? (
        <ConfirmStage
          shots={stage.shots}
          progress={progress}
          onProgress={setProgress}
          insets={insets}
          onRetake={toFrame}
          onClose={onClose}
          onSave={async (items) => {
            await onSave(items);
            if (items.length === 1) {
              setProgress(null);
              setStage({ name: 'saved', item: items[0] });
            }
          }}
        />
      ) : (
        <SavedStage
          item={stage.item}
          insets={insets}
          canCombine={canCombine}
          saveError={saveError}
          onCombine={() => onCombine(stage.item)}
          onAnother={toFrame}
          onEdit={() => onEdit(stage.item)}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
