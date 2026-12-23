import type { TryOnErrorCode } from '../../ai/tryOn';

/** These are about the photos or the account, so the confirmation is where they are fixed. */
const FIXABLE: readonly TryOnErrorCode[] = ['auth', 'image', 'rejected'];

export type WornStep =
  'photo' | 'confirm' | 'waiting' | 'views' | 'stopped' | 'cancelled';

/** What the screen shows, from the session alone. Exported for its tests. */
export function wornStep(at: {
  stage: 'photo' | 'pick' | 'confirm' | 'generating' | 'compare';
  choosing: boolean;
  opening: boolean;
  asking: boolean;
  ready: boolean;
  failed: boolean;
  error?: TryOnErrorCode;
}): WornStep {
  if (at.opening) return 'waiting';
  if (at.stage === 'photo') return at.choosing ? 'photo' : 'waiting';
  if (at.stage === 'compare') return at.ready ? 'views' : 'stopped';
  if (at.stage !== 'confirm') return 'waiting';
  if (at.asking) return 'confirm';
  if (!at.failed) return 'waiting';
  // Pictures from an earlier round are still there to look at.
  if (at.ready) return 'views';
  if (!at.error) return 'cancelled';
  return FIXABLE.includes(at.error) ? 'confirm' : 'stopped';
}
