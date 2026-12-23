import React, { useState } from 'react';
import { ActivityIndicator, Modal, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cloudConfig } from '../../account/config';
import type { WardrobeItem } from '../../domain';
import type { PurchaseCandidate } from '../../domain/purchase';
import { useAccount, useTryOnRoute } from '../../hooks/useAccount';
import { generatorFor, useTryOn } from '../../hooks/useTryOn';
import { useTryOnSignIn } from '../../hooks/useTryOnSignIn';
import { useCopy } from '../../i18n';
import { useFeedback } from '../Feedback';
import { Button, useUI } from '../ui';
import { ConfirmStage } from '../try-on/ConfirmStage';
import { LookViewer } from '../try-on/LookViewer';
import { Mirror, TrayTitle } from '../try-on/Mirror';
import { PhotoStage } from '../try-on/PhotoStage';
import { WaitingStage } from '../try-on/WaitingStage';
import { garmentsToSend, ORIGINAL, sessionError } from '../try-on/session';
import {
  purchaseFittingProblem,
  purchaseFittingSession,
} from './purchaseFittingSession';

export type PurchaseFittingProps = {
  uri: string;
  candidate: PurchaseCandidate;
  owned: WardrobeItem[];
  onClose: () => void;
  onSaveForLater?: () => void;
};

/** The parent's purchase sheet must be unmounted while this one Modal is shown. */
export function PurchaseFitting(props: PurchaseFittingProps) {
  const t = useCopy();
  const c = t.purchaseFitting;
  const available = useTryOnRoute();
  const [route] = useState(available);
  const problem = purchaseFittingProblem(props.uri, props.owned);
  // A simulation cannot be presented as a real fitting or sent from this entry.
  if (!route || route.simulated || !route.sends || !cloudConfig() || problem)
    return (
      <FittingUnavailable
        message={problem ? c[problem] : c.unavailableRoute}
        onClose={props.onClose}
      />
    );
  return <FittingSession {...props} route={route} />;
}

function FittingSession({
  uri,
  candidate,
  owned,
  onClose,
  onSaveForLater,
  route,
}: PurchaseFittingProps & {
  route: NonNullable<ReturnType<typeof useTryOnRoute>>;
}) {
  const t = useCopy();
  const c = t.purchaseFitting;
  const insets = useSafeAreaInsets();
  const { s } = useUI();
  const { reduceMotion } = useFeedback();
  const { signedIn } = useAccount();
  const { signing, signInFailed, signIn } = useTryOnSignIn();
  const [generate] = useState(() => generatorFor(route));
  const fitting = useTryOn(
    () => purchaseFittingSession(uri, candidate, owned, c.title),
    generate,
    undefined,
    undefined,
    { ephemeral: true, protectedUris: [uri] },
  );
  const { session, dispatch } = fitting;
  const { personUri, stage } = session;
  const [key] = session.selectedKeys;
  const variant = session.variants[key];
  const ready = variant?.status === 'ready' ? variant : undefined;
  async function keep() {
    await fitting.keepPhoto();
    dispatch({ type: 'continue' });
  }
  return (
    <Modal
      animationType={reduceMotion ? 'none' : 'fade'}
      onRequestClose={onClose}
    >
      {fitting.opening ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ActivityIndicator accessibilityLabel={t.tryOn.mirror} />
        </View>
      ) : stage === 'photo' || !personUri ? (
        <PhotoStage
          insets={insets}
          personUri={personUri}
          isOriginal={false}
          canFrame={false}
          privacy={c.photoPrivacy}
          fromToday
          problem={fitting.problem}
          picking={fitting.picking}
          onPick={fitting.pickPerson}
          onCrop={fitting.replacePerson}
          onKeep={() => void keep()}
          onAuto={() => {}}
          onClose={onClose}
        />
      ) : ready ? (
        <LookViewer
          insets={insets}
          current={session.view}
          onPick={(view) => dispatch({ type: 'view', view })}
          onClose={onClose}
          looks={[
            {
              key: ORIGINAL,
              name: t.tryOn.personLabel,
              source: { uri: personUri },
            },
            {
              key,
              name: c.result,
              source: { uri: ready.imageUri },
              badge: ready.simulated
                ? t.tryOn.simulatedTitle
                : t.tryOn.approximate,
            },
          ]}
        >
          <Text style={[s.subtitle, { textAlign: 'center' }]}>
            {c.temporary}
          </Text>
          {onSaveForLater && (
            <Button label={c.saveForLater} onPress={onSaveForLater} />
          )}
          <Button secondary label={c.back} onPress={onClose} />
        </LookViewer>
      ) : (
        <Mirror
          insets={insets}
          pictures={[personUri]}
          shown={personUri}
          label={t.tryOn.personLabel}
          onClose={onClose}
        >
          <TrayTitle>{c.title}</TrayTitle>
          {stage === 'generating' ? (
            <WaitingStage session={session} onCancel={fitting.cancel} />
          ) : stage === 'confirm' ? (
            <ConfirmStage
              insets={insets}
              route={route}
              personUri={personUri}
              garments={garmentsToSend(session)}
              error={sessionError(session)}
              signedIn={signedIn}
              signing={signing}
              signInFailed={signInFailed}
              onSignIn={() => void signIn()}
              onSend={() => {
                if (signedIn) fitting.send(false);
              }}
              onBack={() => {
                dispatch({ type: 'back' });
                dispatch({ type: 'retake' });
              }}
            />
          ) : (
            <Button
              label={t.tryOn.testChosen}
              onPress={() => dispatch({ type: 'continue' })}
            />
          )}
          <Text style={s.subtitle}>{c.temporary}</Text>
        </Mirror>
      )}
    </Modal>
  );
}

function FittingUnavailable({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  const { palette, s } = useUI();
  const c = useCopy().purchaseFitting;
  const { reduceMotion } = useFeedback();
  return (
    <Modal
      animationType={reduceMotion ? 'none' : 'fade'}
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          padding: 24,
          gap: 20,
          backgroundColor: palette.paper,
        }}
      >
        <Text accessibilityRole="alert" style={s.subtitle}>
          {message}
        </Text>
        <Button label={c.back} onPress={onClose} />
      </View>
    </Modal>
  );
}
