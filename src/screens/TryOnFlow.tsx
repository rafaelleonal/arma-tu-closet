import React from 'react';
import { Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TryOnGenerator } from '../ai/tryOn';
import { tryOnRoute } from '../ai/tryOn';
import type { Context, Outfit, WardrobeItem } from '../domain';
import { useFeedback } from '../components/Feedback';
import { CompareStage } from '../components/try-on/CompareStage';
import { ConfirmStage } from '../components/try-on/ConfirmStage';
import { PhotoStage } from '../components/try-on/PhotoStage';
import { PickStage } from '../components/try-on/PickStage';
import { WaitingStage } from '../components/try-on/WaitingStage';
import {
  createTryOnSession,
  garmentsToSend,
  sessionError,
} from '../components/try-on/session';
import { useTryOn } from '../hooks/useTryOn';
import { useCopy } from '../i18n';

/**
 * The fitting room, on one screen that changes: your photo, the jackets to compare, what is
 * sent, the wait and the comparison. It reads the closet and writes nothing to it: a picture
 * made here is neither an outfit nor a use, and closing forgets the photos.
 */
export function TryOnFlow({
  items,
  context,
  outfits,
  itemId,
  generate,
  onCombine,
  onClose,
}: {
  items: WardrobeItem[];
  context: Context;
  /** Today's ideas, to offer first the jackets they use. */
  outfits?: Outfit[];
  /** Opens with this garment chosen, as from its detail in the closet. */
  itemId?: string;
  /** Replaces the build's generator, for tests and rehearsals. */
  generate?: TryOnGenerator;
  onCombine?: (itemId: string) => void;
  onClose: () => void;
}) {
  const { reduceMotion } = useFeedback();
  const t = useCopy();
  // Read here, outside the modal: inside it there is no provider.
  const insets = useSafeAreaInsets();
  const route = tryOnRoute();
  const tryOn = useTryOn(
    () => createTryOnSession(items, context, outfits, itemId),
    generate,
  );
  const { session, dispatch } = tryOn;
  const { stage, personUri } = session;
  if (!route) return null;
  const common = { insets, onClose };
  return (
    <Modal
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={
        stage === 'confirm' ? () => dispatch({ type: 'back' }) : onClose
      }
    >
      {stage === 'photo' || !personUri ? (
        <PhotoStage
          {...common}
          personUri={personUri}
          problem={tryOn.problem}
          picking={tryOn.picking}
          onPick={(camera) => void tryOn.pickPerson(camera)}
          onKeep={() => dispatch({ type: 'keep-photo' })}
        />
      ) : stage === 'pick' ? (
        <PickStage
          {...common}
          session={session}
          problem={tryOn.problem}
          picking={tryOn.picking}
          onToggle={(key) => dispatch({ type: 'toggle', key })}
          onPickGarment={(camera) =>
            void tryOn.pickGarment(
              camera,
              t.tryOn.sessionGarment(
                session.garments.filter((item) => !item.itemId).length + 1,
              ),
            )
          }
          onRetake={() => dispatch({ type: 'retake' })}
          onContinue={() => dispatch({ type: 'continue' })}
        />
      ) : stage === 'confirm' ? (
        <ConfirmStage
          {...common}
          route={route}
          personUri={personUri}
          garments={garmentsToSend(session)}
          error={sessionError(session)}
          onSend={tryOn.send}
          onBack={() => dispatch({ type: 'back' })}
        />
      ) : stage === 'generating' ? (
        <WaitingStage
          {...common}
          session={session}
          onView={(view) => dispatch({ type: 'view', view })}
          onCancel={tryOn.cancel}
        />
      ) : (
        <CompareStage
          {...common}
          session={session}
          onView={(view) => dispatch({ type: 'view', view })}
          onAnother={() => dispatch({ type: 'another' })}
          onWear={onCombine}
        />
      )}
    </Modal>
  );
}
