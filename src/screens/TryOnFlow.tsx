import React, { useEffect, useState } from 'react';
import { capture } from '../analytics';
import { ActivityIndicator, Modal, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountError } from '../account/api';
import { signInWithApple } from '../account/session';
import type { TryOnGenerator, TryOnRoute } from '../ai/tryOn';
import type { Context, Outfit, WardrobeItem } from '../domain';
import { useUI } from '../components/ui';
import { useFeedback } from '../components/Feedback';
import { ConfirmStage } from '../components/try-on/ConfirmStage';
import { PhotoStage } from '../components/try-on/PhotoStage';
import { PickStage } from '../components/try-on/PickStage';
import type { DailyChoice } from './useDailyChoice';
import type { TodayIntent } from '../components/try-on/intent';
import { nextSuggestion } from '../components/try-on/studio';
import { looksFromOutfits } from '../components/try-on/looks';
import {
  createTryOnSession,
  type TryOnAction,
  type TryOnSession,
  garmentsToSend,
  sessionError,
} from '../components/try-on/session';
import { useAccount, useTryOnRoute } from '../hooks/useAccount';
import { generatorFor, useTryOn } from '../hooks/useTryOn';
import { useCopy } from '../i18n';

/**
 * Drafts and generated results share one editor. Only an explicit save can write
 * a combination of closet items. The pictures stay outside the document.
 */
export function TryOnFlow({
  items,
  context,
  outfits,
  itemId,
  generate,
  onSave,
  intent,
  choice,
  onToday,
  saved,
  onSaved,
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
  intent?: TodayIntent;
  choice?: DailyChoice;
  onToday?: (outfit: Outfit, flat?: boolean) => void;
  onSave?: (pieces: WardrobeItem[], remove?: boolean) => Promise<void>;
  saved?: Outfit[];
  onSaved?: (outfit: Outfit) => void;
  onClose: () => void;
}) {
  const { reduceMotion } = useFeedback();

  const t = useCopy();
  // Read here, outside the modal: inside it there is no provider.
  const insets = useSafeAreaInsets();
  // The route is fixed when the fitting room opens, so the notice never changes under a send.
  const available = useTryOnRoute();
  const [route] = useState(available);
  useEffect(() => {
    if (route) capture({ event: 'section_viewed', section: 'try_on' });
  }, [route]);
  const [generator] = useState(
    () => generate ?? (route ? generatorFor(route) : undefined),
  );
  const { signedIn } = useAccount();
  const { signing, signInFailed, signIn } = useSignIn();
  const [autoNone, setAutoNone] = useState(false);
  const tryOn = useTryOn(
    () => createTryOnSession(items, context, outfits, itemId),
    generator,
    itemId,
    sendable(intent, route),
  );
  const { session, dispatch } = tryOn;
  const { direct, edited, edit } = useDirect(intent, route, dispatch);
  const { stage, personUri } = session;
  const shown = useShown(intent, tryOn.opening);
  if (!shown) return null;
  const pending = garmentsToSend(session);
  const canRemember = eligible(route, session);
  const ideas = looksFromOutfits(
    outfits ?? [],
    session.garments,
    t.tryOn.lookName,
  );
  const suggestion = nextSuggestion(ideas, session);
  const common = { insets, onClose };
  return (
    <Modal
      animationType={motion(reduceMotion, intent)}
      onRequestClose={stage === 'confirm' ? (edit ?? onClose) : onClose}
    >
      {tryOn.opening ? (
        <Opening />
      ) : stage === 'photo' || !personUri ? (
        <PhotoStage
          fromToday={!!intent}
          {...common}
          personUri={personUri}
          problem={tryOn.problem}
          picking={tryOn.picking}
          onPick={tryOn.pickPerson}
          canFrame={
            personUri === session.originalUri &&
            !Object.keys(session.variants).length
          }
          onCrop={tryOn.replacePerson}
          isOriginal={personUri === session.originalUri}
          onKeep={() => {
            capture({ event: 'try_on_started', mode: 'manual' });
            void tryOn.keepPhoto();
          }}
          notice={photoNotice(!!route, autoNone, t.tryOn)}
          onAuto={(keepFrame) => {
            capture({ event: 'try_on_started', mode: 'auto' });
            if (!route) {
              setAutoNone(true);
              return;
            }
            const looks = suggestion ? [suggestion] : ideas.slice(0, 1);
            setAutoNone(!looks.length);
            if (!looks.length) return;
            keepFrame();
            void tryOn.keepPhoto().then(() => {
              dispatch({ type: 'another' });
              dispatch({ type: 'looks', looks });
              dispatch({ type: 'continue' });
            });
          }}
        />
      ) : (
        <PickStage
          key={personUri}
          intent={intent}
          choice={choice}
          onToday={onToday}
          onEdit={edited}
          direct={direct}
          onCancel={() => {
            tryOn.cancel();
            edited();
          }}
          confirmation={
            stage === 'confirm' && route ? (
              <ConfirmStage
                {...common}
                route={route}
                personUri={personUri}
                garments={pending}
                error={sessionError(session)}
                signedIn={!route.sends || signedIn}
                signing={signing}
                signInFailed={signInFailed}
                onSignIn={() => void signIn()}
                onSend={() => tryOn.send(!!canRemember)}
                onBack={edited}
              />
            ) : undefined
          }
          suggestion={suggestion}
          items={items}
          context={context}
          saved={saved}
          onSave={onSave}
          simulated={!!route?.simulated}
          offline={!route}
          onSaved={onSaved}
          saveFailed={tryOn.saveFailed}
          onBase={(look) => {
            dispatch({ type: 'another' });
            dispatch({ type: 'looks', looks: [look] });
            dispatch({ type: 'continue' });
            dispatch({ type: 'use-result' });
          }}
          {...common}
          session={session}
          problem={tryOn.problem}
          picking={tryOn.picking}
          onLooks={(looks) => {
            edited();
            dispatch({ type: 'another' });
            dispatch({ type: 'looks', looks });
            dispatch({ type: 'continue' });
          }}
          onPickGarment={(camera, category) => {
            dispatch({ type: 'another' });
            void tryOn.pickGarment(
              camera,
              t.tryOn.sessionGarment(
                session.garments.filter((item) => !item.itemId && !item.parts)
                  .length + 1,
              ),
              category,
            );
          }}
          onRetake={(looks) => {
            dispatch({ type: 'another' });
            dispatch({ type: 'looks', looks });
            dispatch({ type: 'retake' });
          }}
          onResetBase={() => void tryOn.resetBase()}
        />
      )}
    </Modal>
  );
}

/** Without a service there is nothing to confirm: the editor opens instead and says so. */
function sendable(intent?: TodayIntent, route?: TryOnRoute) {
  return intent && { ...intent, send: intent.send && !!route };
}

/**
 * Straight from Hoy to the confirmation, going back returns to Hoy. Once the clothes are touched
 * it goes back to the editor, as from anywhere else.
 */
function useDirect(
  intent: TodayIntent | undefined,
  route: TryOnRoute | undefined,
  dispatch: (action: TryOnAction) => void,
) {
  const [direct, setDirect] = useState(!!intent?.send && !!route);
  function edited() {
    setDirect(false);
    dispatch({ type: 'back' });
  }
  return { direct, edited, edit: direct ? undefined : edited };
}

/**
 * Arriving from Hoy's cover, that cover stays in view until the mirror is ready. Once the modal is
 * up it must stay: iOS cannot present one while another closes, and leaves a blank screen.
 */
function useShown(intent: TodayIntent | undefined, opening: boolean) {
  const [shown, setShown] = useState(!intent?.frame);
  if (!shown && !opening) setShown(true);
  return shown;
}

function eligible(route: TryOnRoute | undefined, session: TryOnSession) {
  const pending = garmentsToSend(session);
  const { personUri } = session;
  return (
    Platform.OS === 'ios' &&
    route?.sends &&
    !route.simulated &&
    personUri === session.originalUri &&
    pending.every((g) => g.parts?.every((p) => p.itemId))
  );
}
function photoNotice(
  online: boolean,
  none: boolean,
  c: { localOnly: string; autoNone: string },
) {
  return !online ? c.localOnly : none ? c.autoNone : undefined;
}

function useSignIn() {
  const [signing, setSigning] = useState(false);
  const [signInFailed, setSignInFailed] = useState(false);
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
  return { signing, signInFailed, signIn };
}
/** Shown inside the mirror's own modal while a saved photo or earlier results are read. */
function Opening() {
  const { palette } = useUI();
  const t = useCopy();
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        backgroundColor: palette.paper,
      }}
    >
      <ActivityIndicator
        color={palette.ink}
        accessibilityLabel={t.tryOn.mirror}
      />
    </View>
  );
}

function motion(reduced: boolean, intent?: TodayIntent) {
  return reduced || intent?.frame ? 'none' : 'fade';
}
