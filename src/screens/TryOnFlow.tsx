import React, { useState } from 'react';
import { Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountError } from '../account/api';
import { signInWithApple } from '../account/session';
import type { TryOnGenerator } from '../ai/tryOn';
import type { Context, Outfit, WardrobeItem } from '../domain';
import { useFeedback } from '../components/Feedback';
import { CompareStage } from '../components/try-on/CompareStage';
import { ConfirmStage } from '../components/try-on/ConfirmStage';
import { PhotoStage } from '../components/try-on/PhotoStage';
import { PickStage } from '../components/try-on/PickStage';
import { WaitingStage } from '../components/try-on/WaitingStage';
import { looksFromOutfits } from '../components/try-on/looks';
import {
  createTryOnSession,
  garmentsToSend,
  sessionError,
} from '../components/try-on/session';
import { useAccount, useTryOnRoute } from '../hooks/useAccount';
import { generatorFor, useTryOn } from '../hooks/useTryOn';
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
  // The route is fixed when the fitting room opens, so the notice never changes under a send.
  const available = useTryOnRoute();
  const [route] = useState(available);
  const [generator] = useState(
    () => generate ?? (route ? generatorFor(route) : undefined),
  );
  const { signedIn } = useAccount();
  const [signing, setSigning] = useState(false);
  const [signInFailed, setSignInFailed] = useState(false);
  const [autoNone, setAutoNone] = useState(false);
  const tryOn = useTryOn(
    () => createTryOnSession(items, context, outfits, itemId),
    generator,
  );

  async function signIn() {
    if (signing) return;
    setSigning(true);
    setSignInFailed(false);
    try {
      await signInWithApple();
    } catch (error) {
      // Closing Apple's sheet is a choice, not a failure.
      if (!(error instanceof AccountError) || error.code !== 'cancelled')
        setSignInFailed(true);
    } finally {
      setSigning(false);
    }
  }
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
          onCrop={tryOn.replacePerson}
          onKeep={tryOn.keepPhoto}
          notice={autoNone ? t.tryOn.autoNone : undefined}
          onAuto={() => {
            const looks = looksFromOutfits(
              outfits ?? [],
              session.garments,
              t.tryOn.lookName,
            );
            setAutoNone(!looks.length);
            if (!looks.length) return;
            tryOn.keepPhoto();
            dispatch({ type: 'looks', looks });
            dispatch({ type: 'continue' });
          }}
        />
      ) : stage === 'pick' ? (
        <PickStage
          {...common}
          session={session}
          problem={tryOn.problem}
          picking={tryOn.picking}
          onLooks={(looks) => {
            dispatch({ type: 'looks', looks });
            dispatch({ type: 'continue' });
          }}
          onPickGarment={(camera, category) =>
            void tryOn.pickGarment(
              camera,
              t.tryOn.sessionGarment(
                session.garments.filter((item) => !item.itemId && !item.parts)
                  .length + 1,
              ),
              category,
            )
          }
          onRetake={() => dispatch({ type: 'retake' })}
          onResetBase={() => dispatch({ type: 'reset-base' })}
        />
      ) : stage === 'confirm' ? (
        <ConfirmStage
          {...common}
          route={route}
          personUri={personUri}
          garments={garmentsToSend(session)}
          error={sessionError(session)}
          signedIn={!route.sends || signedIn}
          signing={signing}
          signInFailed={signInFailed}
          onSignIn={() => void signIn()}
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
          onContinueLook={() => dispatch({ type: 'use-result' })}
          onWear={onCombine}
        />
      )}
    </Modal>
  );
}
