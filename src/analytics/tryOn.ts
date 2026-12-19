import type { TryOnErrorCode, TryOnProgress } from '../ai/tryOn';
import type { Capture } from './events';

/** Count one confirmation across parallel requests, even if one result is opened early. */
export function observeAttempt(
  capture: Capture,
  photos: number,
  looks: number,
  now = Date.now,
) {
  const started = now();
  let remaining = looks;
  let ready = 0;
  let failure: TryOnErrorCode | undefined;
  let seen = false;
  const phases = new Set<TryOnProgress>();
  capture({ event: 'try_on_confirmed', photos, looks });
  function stage(value: TryOnProgress) {
    if (!remaining || phases.has(value)) return;
    phases.add(value);
    capture({ event: 'try_on_stage', stage: value });
  }
  stage('preparing');
  function finish(cancelled: boolean) {
    if (!remaining) return;
    remaining = 0;
    const elapsed = now() - started;
    capture({
      event: 'try_on_finished',
      outcome:
        ready === looks
          ? 'complete'
          : ready
            ? 'partial'
            : cancelled
              ? 'cancelled'
              : 'failed',
      duration:
        elapsed < 15000 ? 'under_15s' : elapsed < 60000 ? '15_60s' : 'over_60s',
      error: cancelled ? 'aborted' : failure,
    });
  }
  return {
    stage,
    settle(error?: TryOnErrorCode) {
      if (!remaining) return;
      if (error) failure ??= error;
      else ready++;
      if (remaining === 1) finish(error === 'aborted');
      else remaining--;
    },
    viewed() {
      if (!seen && ready) {
        capture({ event: 'try_on_result_viewed' });
        seen = true;
      }
    },
    cancel: () => finish(true),
  };
}
