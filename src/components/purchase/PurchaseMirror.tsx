import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IdeaErrorCode, IdeaView } from '../../storage/purchaseIdeas';
import { useTryOnSignIn } from '../../hooks/useTryOnSignIn';
import { useCopy } from '../../i18n';
import { ModalScreen } from '../ModalHost';
import { ConfirmStage } from '../try-on/ConfirmStage';
import { Mirror, TrayTitle } from '../try-on/Mirror';
import { PhotoStage } from '../try-on/PhotoStage';
import { garmentsToSend } from '../try-on/session';
import { useUI } from '../ui';
import { useShopCopy } from './useShopCopy';
import { useViewsCopy } from './useViewsCopy';
import { useWorn, type StopReason, type WornSetup } from './useWorn';
import { useWornText } from './useWornText';
import { WaitScene } from './WaitScene';
import { WornViews } from './WornViews';

type Props = {
  setup: WornSetup;
  /** Another screen of the purchase, such as the editor. The pictures already made wait behind. */
  covered?: React.ReactNode;
  /** The closet's combinations, for when there is no picture to show. */
  fallback: (reason: StopReason, retry: () => void) => React.ReactNode;
  saving: boolean;
  saveError?: IdeaErrorCode;
  onSave: (ownedIds: string[], views: IdeaView[]) => void;
  onEdit: () => void;
  onClose: () => void;
};

/** The answer of ¿Lo compro?: the piece on the person, with their clothes. */
export function PurchaseMirror(props: Props) {
  const { setup, covered, fallback } = props;
  const worn = useWorn(setup, !!covered);
  if (covered) return covered;
  if (worn.step === 'stopped') return fallback(worn.stop, worn.retry);
  return <WornScreen {...props} worn={worn} />;
}

function WornScreen({
  setup,
  worn,
  saving,
  saveError,
  onSave,
  onEdit,
  onClose,
}: Props & { worn: ReturnType<typeof useWorn> }) {
  const { palette } = useUI();
  const shop = useShopCopy();
  const c = useViewsCopy();
  const { session, step, views } = worn;
  const texts = useWornText(
    views.map(({ owned }) => owned),
    setup.candidate,
    setup.context,
  );
  const inRound = (key: string) =>
    worn.rounds[worn.round].some(({ look }) => look.key === key);
  return (
    <ModalScreen
      animation="fade"
      background={palette.paper}
      onRequestClose={saving ? () => {} : onClose}
    >
      {step === 'photo' ? (
        <YourPhoto worn={worn} onClose={onClose} />
      ) : step === 'confirm' ? (
        <AskOnce setup={setup} worn={worn} onClose={onClose} />
      ) : step === 'views' ? (
        <WornViews
          // A new round opens on its own first picture.
          key={worn.round}
          session={session}
          views={views}
          texts={texts}
          first={Math.max(
            0,
            views.findIndex(({ look }) => inRound(look.key)),
          )}
          notice={worn.partial ? c.partial : undefined}
          error={saveError && shop.saveErrors[saveError]}
          saving={saving}
          actions={[
            { icon: 'edit', label: shop.check, onPress: onEdit },
            {
              icon: 'camera',
              label: c.look.myPhoto,
              onPress: worn.changePhoto,
            },
          ]}
          onMore={worn.more}
          onSave={(view) => {
            // The one on screen goes first: it is the idea's cover.
            const all = [view, ...views.filter((other) => other !== view)];
            onSave(
              view.owned.map(({ id }) => id),
              all.map(({ uri, owned }) => ({
                uri,
                ownedIds: owned.map(({ id }) => id),
              })),
            );
          }}
          onClose={onClose}
        />
      ) : (
        <WaitScene
          session={session}
          outfits={
            worn.rounds[worn.round].filter(({ owned }) => owned.length).length
          }
          onCancel={() => {
            worn.cancel();
            if (!views.length) onClose();
          }}
        />
      )}
    </ModalScreen>
  );
}

function YourPhoto({
  worn,
  onClose,
}: {
  worn: ReturnType<typeof useWorn>;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const t = useCopy();
  const c = useViewsCopy().consent;
  const { photo, session, covers } = worn;
  return (
    <PhotoStage
      insets={insets}
      personUri={session.personUri}
      isOriginal={false}
      canFrame={false}
      fromToday
      privacy={[
        t.purchaseFitting.photoPrivacy,
        c.photo,
        covers ? c.sends : c.asks,
      ].join(' ')}
      problem={photo.problem}
      picking={photo.picking}
      onPick={photo.pick}
      onCrop={photo.crop}
      onKeep={() => void photo.keep()}
      onAuto={() => {}}
      onClose={onClose}
    />
  );
}

/** The notice that comes once. It lists every photo and who receives it before anything leaves. */
function AskOnce({
  setup,
  worn,
  onClose,
}: {
  setup: WornSetup;
  worn: ReturnType<typeof useWorn>;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const t = useCopy();
  const c = useViewsCopy();
  const { signing, signInFailed, signIn } = useTryOnSignIn();
  const personUri = worn.session.personUri ?? '';
  return (
    <Mirror
      insets={insets}
      pictures={[personUri]}
      shown={personUri}
      label={t.tryOn.personLabel}
      onClose={onClose}
    >
      <TrayTitle>{t.purchaseFitting.title}</TrayTitle>
      <ConfirmStage
        insets={insets}
        route={setup.route}
        personUri={personUri}
        garments={garmentsToSend(worn.session)}
        error={worn.error}
        extra={worn.covers ? undefined : c.consent.once}
        backLabel={c.look.myPhoto}
        signedIn={setup.signedIn}
        signing={signing}
        signInFailed={signInFailed}
        onSignIn={() => void signIn()}
        onSend={() => void worn.confirm()}
        onBack={worn.changePhoto}
      />
    </Mirror>
  );
}
