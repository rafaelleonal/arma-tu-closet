import { ORIGINAL, type TryOnSession } from './session';

/** A new base invalidates every operation: retry keys and pictures belong to the previous base. */
export function changeBase(
  session: TryOnSession,
  action: 'use-result' | 'reset-base',
): TryOnSession {
  if (action === 'use-result' && session.stage === 'compare') {
    const result = session.variants[session.view];
    if (result?.status !== 'ready' || result.simulated) return session;
    return {
      ...session,
      stage: 'pick',
      originalUri: session.originalUri ?? session.personUri,
      personUri: result.imageUri,
      variants: {},
      selectedKeys: [],
      view: ORIGINAL,
    };
  }
  if (
    action === 'reset-base' &&
    session.stage === 'pick' &&
    session.originalUri
  ) {
    return {
      ...session,
      personUri: session.originalUri,
      variants: {},
      selectedKeys: [],
      view: ORIGINAL,
    };
  }
  return session;
}
