import React, { useContext, useState } from 'react';
import { cloudConfig } from '../../account/config';
import {
  retryTryOnRoute,
  useAccount,
  useTryOnRoute,
} from '../../hooks/useAccount';
import { generatorFor } from '../../hooks/useTryOn';
import { purchaseConsent } from '../../storage/purchaseConsentStore';
import { usePurchaseFlow, type Props } from './usePurchaseFlow';
import { FitScope } from '../fit-notes/FitScope';
import { useStoreFit } from '../fit-notes/useStoreFit';
import { useUI } from '../ui';
import { ModalHost, ModalScreen } from '../ModalHost';

import { ComparisonSheet, type Stopped } from './ComparisonSheet';
import { PurchaseMirror } from './PurchaseMirror';
import { ReadingScene } from './WaitScene';

/** Sheet, sizes and Mirror share one window; only the screen inside it changes. */
export function PurchaseSheet(props: Props) {
  return (
    <ModalHost>
      <PurchaseScreens {...props} />
    </ModalHost>
  );
}

/** For a caller that already has the window open. */
export function PurchaseScreens(props: Props) {
  const flow = usePurchaseFlow(props);
  const { palette } = useUI();
  const { photo, visual, name, draft, candidate, stage, save } = flow;
  const note = useStoreFit(photo, visual, name, draft, props.initialDraft);
  const mirror = useMirrorRoute();
  const store = save
    ? (ownedIds: string[], views?: Parameters<typeof save>[2]) =>
        void save(ownedIds, note.receipt?.id, views)
    : undefined;
  const sheet = (stopped?: Stopped) => (
    <ComparisonSheet
      props={props}
      flow={flow}
      note={note}
      store={store}
      stopped={stopped}
    />
  );
  if (props.capture && visual.loading && photo.uri && stage !== 'replace')
    return (
      <ModalScreen
        animation="fade"
        background={palette.paper}
        onRequestClose={props.onClose}
      >
        <ReadingScene uri={photo.uri} onCancel={props.onClose} />
      </ModalScreen>
    );
  // The sample listing has its own pictures, and a drawing is never put on a person.
  const wearable =
    candidate && visual.art && store && !draft.listing && !draft.sample;
  if (!wearable) return sheet();
  if (!mirror) return sheet({ reason: 'other', retry: retryTryOnRoute });
  return (
    <PurchaseMirror
      // Another category or color brings other outfits; the same ones keep their pictures.
      key={JSON.stringify([visual.art, candidate])}
      setup={{
        ...mirror,
        uri: visual.art!,
        name: name ?? '',
        candidate,
        items: props.items,
        context: props.context,
      }}
      covered={stage === 'result' && !note.sheet ? undefined : sheet()}
      fallback={(reason, retry) => sheet({ reason, retry })}
      saving={flow.saving}
      saveError={flow.saveError}
      onSave={store}
      onEdit={() => flow.go('edit')}
      onClose={flow.finish}
    />
  );
}

/** The verified service, or the review's own pictures. A simulation is never shown as a fitting. */
function useMirrorRoute() {
  const sample = useContext(FitScope)?.fitting;
  const route = useTryOnRoute();
  const { signedIn } = useAccount();
  const real = route?.sends && !route.simulated && cloudConfig();
  const [generators] = useState(() => new Map<object, GeneratorOf>());
  if (sample) return { ...sample, signedIn: true };
  if (!real) return undefined;
  const generate = generators.get(route) ?? generatorFor(route);
  generators.set(route, generate);
  return { route, generate, signedIn, consent: purchaseConsent };
}
type GeneratorOf = ReturnType<typeof generatorFor>;
