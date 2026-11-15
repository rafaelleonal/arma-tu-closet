import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
  resolveStylistProposal,
  type Context,
  type WardrobeItem,
} from '../domain';
import { askStylist, StylistError } from '../ai/stylist';
import { buildStylistRequest } from '../ai/stylistContract';
import {
  currentState,
  stylistRequestKey,
  stylistView,
  type StylistState,
} from '../components/stylist/stylistView';
import { useI18n } from '../i18n';

/** Same condition as the AI outfit choice: a development build that knows where the proxy is. */
export function useStylistAvailable() {
  return (
    __DEV__ &&
    (Platform.OS === 'web' ||
      Boolean(process.env.EXPO_PUBLIC_AI_API_URL?.trim()))
  );
}

/**
 * Asks the stylist only when `request` is called. An answer that arrives after the closet, the
 * context or the fixed garment changed is discarded; unmounting cancels the request. The answer
 * belongs to the look that was asked for, so typing a new one keeps it on screen until the next ask.
 */
export function useStylist({
  wardrobe,
  context,
  anchorId,
}: {
  wardrobe: WardrobeItem[];
  context: Context;
  anchorId?: string;
}) {
  const enabled = useStylistAvailable();
  const { language } = useI18n();
  const [state, setState] = useState<StylistState>({ status: 'idle' });
  const [asked, setAsked] = useState('');
  const controller = useRef<AbortController | null>(null);
  const nonce = useRef(0);
  const build = (look: string) =>
    buildStylistRequest(wardrobe, context, { look, language, anchorId });
  const built = useMemo(
    () =>
      buildStylistRequest(wardrobe, context, {
        look: asked,
        language,
        anchorId,
      }),
    [wardrobe, context, asked, language, anchorId],
  );
  const key = stylistRequestKey(built, asked);
  const current = currentState(state, key);
  const output = current.status === 'ready' ? current.output : undefined;
  // Resolved again on every change, so the garments shown are always the current ones.
  const result =
    output && built.status === 'ready'
      ? resolveStylistProposal(
          output,
          built.garments,
          context,
          built.input.anchor,
        )
      : undefined;

  // A request for another key can no longer be shown: stop it.
  useEffect(() => {
    if (state.status === 'pending' && state.key !== key) {
      controller.current?.abort();
      controller.current = null;
    }
  }, [key, state]);
  useEffect(() => () => controller.current?.abort(), []);

  async function request(look: string) {
    if (!enabled || current.status === 'pending') return;
    // Built here with the look just asked for; the memo above catches up on the next render.
    const built = build(look);
    const key = stylistRequestKey(built, look);
    setAsked(look);
    if (built.status !== 'ready') {
      setState({ status: 'unavailable', key, problem: built.problem });
      return;
    }
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    const id = ++nonce.current;
    const same = (previous: StylistState) =>
      previous.status === 'pending' &&
      previous.key === key &&
      previous.nonce === id;
    setState({ status: 'pending', key, nonce: id });
    try {
      const hostname =
        Platform.OS === 'web' ? window.location.hostname : undefined;
      const answer = await askStylist(
        built.input,
        Platform.OS,
        hostname,
        fetch,
        abort.signal,
      );
      setState((previous) =>
        same(previous)
          ? { status: 'ready', key, nonce: id, output: answer }
          : previous,
      );
    } catch (error) {
      const code = error instanceof StylistError ? error.code : 'server';
      setState((previous) =>
        same(previous) ? { status: 'failed', key, nonce: id, code } : previous,
      );
    } finally {
      if (controller.current === abort) controller.current = null;
    }
  }

  function cancel() {
    controller.current?.abort();
    controller.current = null;
    setState({ status: 'idle' });
  }

  return {
    enabled,
    view: stylistView(current, result),
    request,
    cancel,
  };
}
