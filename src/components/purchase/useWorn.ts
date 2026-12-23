import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { TryOnGenerator, TryOnRoute } from '../../ai/tryOn';
import type { Context, WardrobeItem } from '../../domain';
import { wearableOutfits, type PurchaseCandidate } from '../../domain/purchase';
import { useTryOn } from '../../hooks/useTryOn';
import { VIEWS_LIMIT } from '../../storage/purchaseIdeas';
import type { PurchaseConsent } from '../../storage/purchaseConsent';
import { sessionError } from '../try-on/session';
import {
  purchaseFittingSession,
  wornRounds,
  wornWith,
  type Worn,
} from './purchaseFittingSession';
import { wornStep } from './wornStep';

export type WornSetup = {
  uri: string;
  name: string;
  candidate: PurchaseCandidate;
  items: WardrobeItem[];
  context: Context;
  route: TryOnRoute;
  generate: TryOnGenerator;
  consent: PurchaseConsent;
  signedIn: boolean;
  person?: string;
};
export type WornView = Worn & { uri: string };
export type StopReason = 'quota' | 'other';

/**
 * The pictures of one piece on the person. The permission is asked once: with it, choosing a
 * piece sends the first round; without it, nothing leaves before the confirmation.
 */
export function useWorn(setup: WornSetup, covered: boolean) {
  const { uri, route, consent, signedIn } = setup;
  const [rounds] = useState(() => planRounds(setup));
  const fitting = useTryOn(
    () => purchaseFittingSession(rounds[0], setup.person),
    setup.generate,
    undefined,
    undefined,
    { ephemeral: true, protectedUris: [uri, setup.person ?? ''] },
  );
  const { session, dispatch, opening } = fitting;
  const [round, setRound] = useState(0);
  /** The confirmation is on screen; until then a stop there is only the check before sending. */
  const [asking, setAsking] = useState(false);
  const [covers, setCovers] = useState(false);
  /** The person is choosing their photo, not waiting for the saved one. */
  const [choosing, setChoosing] = useState(false);
  const started = useRef(false);

  async function advance() {
    dispatch({ type: 'keep-photo' });
    const { stage } = dispatch({ type: 'continue' });
    if (stage !== 'confirm') return;
    const given = await consent.covers(route);
    setCovers(given);
    if (given && signedIn) fitting.send();
    else setAsking(true);
  }
  const open = useEffectEvent(() => {
    // A photo chosen by hand goes on from its own button.
    if (session.personUri) void advance();
    else setChoosing(true);
  });
  useEffect(() => {
    if (opening || covered || started.current) return;
    started.current = true;
    open();
  }, [opening, covered]);

  const views: WornView[] = rounds.flat().flatMap((worn) => {
    const variant = session.variants[worn.look.key];
    return variant?.status === 'ready' && !variant.simulated
      ? [{ ...worn, uri: variant.imageUri }]
      : [];
  });
  // A round that was cancelled or failed whole is the next one to ask for.
  const next = rounds.findIndex(
    (looks, index) =>
      index > 0 &&
      !looks.some(({ look }) =>
        views.some((view) => view.look.key === look.key),
      ),
  );
  const error = sessionError(session);
  const step = wornStep({
    stage: session.stage,
    choosing,
    opening,
    asking,
    ready: views.length > 0,
    failed: session.selectedKeys.some(
      (key) => session.variants[key]?.status === 'failed',
    ),
    error,
  });

  function toPick() {
    // Each applies from its own stage and changes nothing from the other.
    dispatch({ type: 'another' });
    dispatch({ type: 'back' });
  }
  return {
    session,
    rounds,
    round,
    step,
    views,
    error,
    covers,
    /** The last round did not bring all its pictures, but there are some to see. */
    partial:
      step === 'views' &&
      session.selectedKeys.some((key) => {
        const variant = session.variants[key];
        return variant?.status === 'failed' && variant.code !== 'aborted';
      }),
    stop: (error === 'quota' ? 'quota' : 'other') as StopReason,
    photo: {
      problem: fitting.problem,
      picking: fitting.picking,
      pick: fitting.pickPerson,
      crop: fitting.replacePerson,
      async keep() {
        setChoosing(false);
        await fitting.keepPhoto();
        await advance();
      },
    },
    changePhoto() {
      setAsking(false);
      setChoosing(true);
      toPick();
      dispatch({ type: 'retake' });
    },
    async confirm() {
      // Not being able to remember the answer only means asking again next time.
      await consent.give(route).catch(() => {});
      setCovers(true);
      setAsking(false);
      fitting.send();
    },
    more:
      next > 0
        ? () => {
            toPick();
            dispatch({
              type: 'looks',
              looks: rounds[next].map(({ look }) => look),
            });
            setRound(next);
            void advance();
          }
        : undefined,
    /** The same photos again: what already exists is not asked for twice. */
    retry() {
      toPick();
      void advance();
    },
    cancel: fitting.cancel,
  };
}

function planRounds({ uri, name, candidate, items, context }: WornSetup) {
  const wear = (owned: WardrobeItem[]) => wornWith(uri, candidate, owned, name);
  // One of the pictures an idea can keep is the one without clothes from the closet.
  const outfits = wearableOutfits(items, candidate, context, VIEWS_LIMIT - 1);
  return wornRounds(outfits.map(wear), wear([]));
}
