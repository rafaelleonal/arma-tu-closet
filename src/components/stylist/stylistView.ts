import {
  EMPTY_STYLE_GOAL,
  MAX_LOOK_LENGTH,
  type StyleGoal,
  type StylistResult,
} from '../../domain';
import type { StylistErrorCode } from '../../ai/stylist';
import type {
  StylistOutput,
  StylistRequest,
  StylistRequestProblem,
} from '../../ai/stylistContract';
import type { Copy } from '../../i18n';

/** What the stylist sheet keeps between renders; `key` ties it to one request. */
export type StylistState =
  | { status: 'idle' }
  | { status: 'pending'; key: string; nonce: number }
  | { status: 'ready'; key: string; nonce: number; output: StylistOutput }
  | { status: 'failed'; key: string; nonce: number; code: StylistErrorCode }
  | { status: 'unavailable'; key: string; problem: StylistRequestProblem };

/**
 * Identifies what a request would send. Garment ids go with the attributes so an answer's
 * indices only ever point at the same garments; a change to the closet, the context, the look
 * or the fixed garment gives another key and the old answer is discarded.
 */
export function stylistRequestKey(built: StylistRequest, look: string) {
  return built.status === 'ready'
    ? JSON.stringify([built.garments.map((item) => item.id), built.input])
    : JSON.stringify([built.problem, look.trim()]);
}

/** The state that belongs to the current key; anything else is from an older request. */
export function currentState(state: StylistState, key: string): StylistState {
  return state.status !== 'idle' && state.key === key
    ? state
    : { status: 'idle' };
}

export type StylistView =
  | { kind: 'idle' }
  | { kind: 'pending' }
  | { kind: 'problem'; problem: StylistRequestProblem }
  | { kind: 'error'; code: StylistErrorCode | 'empty' }
  /** `noLooks`: the summary or the missing pieces are worth showing, but no look passed the rules. */
  | { kind: 'answer'; result: StylistResult; noLooks: boolean };

/** Decides what the sheet shows. An answer with nothing usable is an error, never a success. */
export function stylistView(
  state: StylistState,
  result?: StylistResult,
): StylistView {
  if (state.status === 'idle') return { kind: 'idle' };
  if (state.status === 'pending') return { kind: 'pending' };
  if (state.status === 'unavailable')
    return { kind: 'problem', problem: state.problem };
  if (state.status === 'failed') return { kind: 'error', code: state.code };
  if (!result) return { kind: 'error', code: 'empty' };
  if (result.looks.length) return { kind: 'answer', result, noLooks: false };
  if (result.summary || result.keyItems.length || result.missing.length)
    return { kind: 'answer', result, noLooks: true };
  return { kind: 'error', code: 'empty' };
}

/** Message for a failed request or a request that could not be sent. */
export function stylistMessage(
  t: Copy,
  view: Extract<StylistView, { kind: 'problem' | 'error' }>,
) {
  return view.kind === 'problem'
    ? t.stylist.problems[view.problem]
    : t.stylist.errors[view.code];
}

/**
 * The goal with the look the person asked for, keeping everything else. Undefined when the look
 * cannot be stored (blank, too long or with control characters) or is already the stored one.
 */
export function goalWithLook(
  goal: StyleGoal | undefined,
  look: string,
): StyleGoal | undefined {
  const value = look.trim();
  if (!value || value.length > MAX_LOOK_LENGTH || /\p{Cc}/u.test(value))
    return undefined;
  if (goal?.look === value) return undefined;
  return { ...(goal ?? EMPTY_STYLE_GOAL), look: value };
}
