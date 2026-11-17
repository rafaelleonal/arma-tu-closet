import React, { useState } from 'react';
import { Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { WardrobeItem } from '../../domain';
import { useFeedback } from '../Feedback';
import { ConfirmStage } from './ConfirmStage';
import { FrameStage } from './FrameStage';
import { SavedStage } from './SavedStage';
import type { Shot } from './shot';

type Stage =
  | { name: 'frame' }
  | { name: 'confirm'; shot: Shot }
  | { name: 'saved'; item: WardrobeItem };

/**
 * Adding a garment from its photo, on one screen that changes: frame it, say what it is, and
 * see it in the closet. The photo stays on the device; nothing here sends it anywhere.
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
  onSave: (item: WardrobeItem) => void;
  onCombine: (item: WardrobeItem) => void;
  onEdit: (item: WardrobeItem) => void;
  onWithoutPhoto: () => void;
  onClose: () => void;
}) {
  const { reduceMotion } = useFeedback();
  // Read here, outside the modal: inside it there is no provider.
  const insets = useSafeAreaInsets();
  const [stage, setStage] = useState<Stage>({ name: 'frame' });
  const toFrame = () => setStage({ name: 'frame' });
  return (
    <Modal
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={stage.name === 'confirm' ? toFrame : onClose}
    >
      {stage.name === 'frame' ? (
        <FrameStage
          insets={insets}
          onShot={(shot) => setStage({ name: 'confirm', shot })}
          onClose={onClose}
          onWithoutPhoto={onWithoutPhoto}
        />
      ) : stage.name === 'confirm' ? (
        <ConfirmStage
          shot={stage.shot}
          insets={insets}
          onRetake={toFrame}
          onClose={onClose}
          onSave={(item) => {
            onSave(item);
            setStage({ name: 'saved', item });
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
