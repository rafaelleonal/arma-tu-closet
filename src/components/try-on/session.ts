import {
  keepsOperation,
  type TryOnErrorCode,
  type TryOnResult,
} from '../../ai/tryOn';
import {
  suggestTryOn,
  tryOnCandidates,
  type Context,
  type Outfit,
  type WardrobeItem,
} from '../../domain';

/** A layer the session can dress: from the closet, or photographed only for this session. */
export interface TryOnGarment {
  key: string;
  name: string;
  colors: string[];
  photoUri: string;
  cutoutUri?: string;
  /** Absent when the garment was photographed for this session and is not in the closet. */
  itemId?: string;
}

export type TryOnVariant =
  | { status: 'pending'; operationId: string }
  | {
      status: 'ready';
      operationId: string;
      imageUri: string;
      simulated: boolean;
    }
  | { status: 'failed'; operationId: string; code: TryOnErrorCode };

export type TryOnStage =
  'photo' | 'pick' | 'confirm' | 'generating' | 'compare';

/** The view that shows the person's own photo; garment keys always carry a prefix. */
export const ORIGINAL = 'original';
/** The question is «this one or that one?», so a session compares two garments at most. */
export const MAX_SELECTED = 2;

/**
 * Everything a fitting-room session holds. It lives in memory only and never reaches the saved
 * document: closing the session forgets it.
 */
export interface TryOnSession {
  stage: TryOnStage;
  personUri?: string;
  garments: TryOnGarment[];
  /** In the order they were chosen. */
  selectedKeys: string[];
  /** By garment key. Every variant was made from the current `personUri`, never from another variant. */
  variants: Record<string, TryOnVariant>;
  view: string;
}

export type TryOnAction =
  | { type: 'person'; uri: string }
  | { type: 'retake' }
  | { type: 'keep-photo' }
  | { type: 'garment-added'; garment: TryOnGarment }
  | { type: 'toggle'; key: string }
  | { type: 'continue' }
  | { type: 'back' }
  /** One operation key per garment to send; a garment without one is not sent. */
  | { type: 'send'; operations: Record<string, string> }
  | { type: 'done'; operationId: string; result: TryOnResult }
  | { type: 'failed'; operationId: string; code: TryOnErrorCode }
  | { type: 'view'; view: string }
  | { type: 'another' };

export const itemKey = (itemId: string) => `item:${itemId}`;

export function garmentFromItem(item: WardrobeItem): TryOnGarment {
  return {
    key: itemKey(item.id),
    name: item.name,
    colors: item.colors,
    photoUri: item.photoUri ?? '',
    cutoutUri: item.cutoutUri,
    itemId: item.id,
  };
}

/**
 * Opens a session with the closet's layers that have a photo, suggested ones first. It starts
 * with the garment the person came from, or with the two suggestions to compare.
 */
export function createTryOnSession(
  items: WardrobeItem[],
  context: Context,
  outfits: Outfit[] = [],
  itemId?: string,
): TryOnSession {
  const candidates = tryOnCandidates(items);
  const suggested = suggestTryOn(items, context, outfits, candidates.length);
  const rest = candidates.filter((item) => !suggested.includes(item));
  const garments = [...suggested, ...rest].map(garmentFromItem);
  const asked = garments.find((garment) => garment.itemId === itemId);
  return {
    stage: 'photo',
    garments,
    selectedKeys: asked
      ? [asked.key]
      : suggested.slice(0, MAX_SELECTED).map((item) => itemKey(item.id)),
    variants: {},
    view: ORIGINAL,
  };
}

export type GarmentStatus = 'idle' | TryOnVariant['status'];

export function garmentStatus(
  session: TryOnSession,
  key: string,
): GarmentStatus {
  return session.variants[key]?.status ?? 'idle';
}

/** The chosen garments, in the order they were chosen. */
export function selectedGarments(session: TryOnSession): TryOnGarment[] {
  return session.selectedKeys.flatMap((key) => {
    const garment = session.garments.find((item) => item.key === key);
    return garment ? [garment] : [];
  });
}

/** Garments whose picture exists, in the order of the rail. Switching among them asks nothing. */
export function readyGarments(session: TryOnSession): TryOnGarment[] {
  return session.garments.filter(
    (garment) => garmentStatus(session, garment.key) === 'ready',
  );
}

export function pendingGarments(session: TryOnSession): TryOnGarment[] {
  return session.garments.filter(
    (garment) => garmentStatus(session, garment.key) === 'pending',
  );
}

/** Chosen garments that still need a request: neither made nor on their way. */
export function garmentsToSend(session: TryOnSession): TryOnGarment[] {
  return selectedGarments(session).filter((garment) => {
    const status = garmentStatus(session, garment.key);
    return status === 'idle' || status === 'failed';
  });
}

/**
 * One operation key per garment to send. A request that timed out, lost its answer or was
 * cancelled keeps its key, so asking again can recover that picture instead of making another.
 */
export function operationsFor(
  session: TryOnSession,
  fresh: () => string,
): Record<string, string> {
  const operations: Record<string, string> = {};
  for (const garment of garmentsToSend(session)) {
    const variant = session.variants[garment.key];
    operations[garment.key] =
      variant?.status === 'failed' && keepsOperation(variant.code)
        ? variant.operationId
        : fresh();
  }
  return operations;
}

/** What went wrong with a chosen garment, to say on the confirmation. A cancel says nothing. */
export function sessionError(
  session: TryOnSession,
): TryOnErrorCode | undefined {
  if (session.stage !== 'confirm') return undefined;
  for (const key of session.selectedKeys) {
    const variant = session.variants[key];
    if (variant?.status === 'failed' && variant.code !== 'aborted')
      return variant.code;
  }
  return undefined;
}

/** The picture the comparison shows now, and the garment in it unless it is the original. */
export function shownView(session: TryOnSession): {
  uri?: string;
  simulated: boolean;
  garment?: TryOnGarment;
} {
  const variant = session.variants[session.view];
  if (variant?.status !== 'ready')
    return { uri: session.personUri, simulated: false };
  return {
    uri: variant.imageUri,
    simulated: variant.simulated,
    garment: session.garments.find((garment) => garment.key === session.view),
  };
}

/**
 * Temporary pictures that exist only for this session: the person's photo, garments photographed
 * here and generated results. A closet garment's photo is never one of them.
 */
export function sessionFiles(session: TryOnSession): string[] {
  const files = new Set<string>();
  if (session.personUri) files.add(session.personUri);
  for (const garment of session.garments)
    if (!garment.itemId) files.add(garment.photoUri);
  for (const variant of Object.values(session.variants))
    if (variant.status === 'ready') files.add(variant.imageUri);
  return [...files];
}

function pendingKey(session: TryOnSession, operationId: string) {
  return Object.keys(session.variants).find((key) => {
    const variant = session.variants[key];
    return variant.status === 'pending' && variant.operationId === operationId;
  });
}

function photo(session: TryOnSession, action: TryOnAction): TryOnSession {
  if (action.type === 'keep-photo' && session.personUri)
    return { ...session, stage: 'pick' };
  if (action.type !== 'person') return session;
  // Results belong to the photo they were made from: a new photo starts clean.
  return action.uri === session.personUri
    ? { ...session, stage: 'pick' }
    : {
        ...session,
        stage: 'pick',
        personUri: action.uri,
        variants: {},
        view: ORIGINAL,
      };
}

/** Adds a garment to the choice; a third one takes the place of the first chosen. */
function select(keys: string[], key: string): string[] {
  return [...keys.filter((value) => value !== key), key].slice(-MAX_SELECTED);
}

function pick(session: TryOnSession, action: TryOnAction): TryOnSession {
  const known = (key: string) =>
    session.garments.some((garment) => garment.key === key);
  switch (action.type) {
    case 'retake':
      return { ...session, stage: 'photo' };
    case 'garment-added':
      return known(action.garment.key)
        ? session
        : {
            ...session,
            garments: [action.garment, ...session.garments],
            selectedKeys: select(session.selectedKeys, action.garment.key),
          };
    case 'toggle':
      if (!known(action.key)) return session;
      return {
        ...session,
        selectedKeys: session.selectedKeys.includes(action.key)
          ? session.selectedKeys.filter((key) => key !== action.key)
          : select(session.selectedKeys, action.key),
      };
    case 'continue': {
      const chosen = selectedGarments(session);
      if (!session.personUri || !chosen.length) return session;
      if (garmentsToSend(session).length)
        return { ...session, stage: 'confirm' };
      // Nothing new to ask for: wait for what is on its way, or show what already exists.
      return chosen.some(
        (garment) => garmentStatus(session, garment.key) === 'pending',
      )
        ? { ...session, stage: 'generating' }
        : { ...session, stage: 'compare', view: chosen[0].key };
    }
    default:
      return session;
  }
}

function send(
  session: TryOnSession,
  operations: Record<string, string>,
): TryOnSession {
  if (!session.personUri) return session;
  const variants = { ...session.variants };
  for (const garment of garmentsToSend(session)) {
    const operationId = operations[garment.key];
    if (operationId) variants[garment.key] = { status: 'pending', operationId };
  }
  const waiting = session.selectedKeys.some(
    (key) => variants[key]?.status === 'pending',
  );
  return waiting ? { ...session, stage: 'generating', variants } : session;
}

/** While waiting, the stage follows the answers: compare once one exists and none is on its way. */
function afterAnswer(session: TryOnSession): TryOnSession {
  if (session.stage !== 'generating') return session;
  const chosen = selectedGarments(session);
  if (
    chosen.some((garment) => garmentStatus(session, garment.key) === 'pending')
  )
    return session;
  const ready = chosen.find(
    (garment) => garmentStatus(session, garment.key) === 'ready',
  );
  return ready
    ? { ...session, stage: 'compare', view: ready.key }
    : { ...session, stage: 'confirm' };
}

function settle(session: TryOnSession, action: TryOnAction): TryOnSession {
  if (action.type !== 'done' && action.type !== 'failed') return session;
  // An answer for a request that is no longer waiting (cancelled, or its photo changed) is dropped.
  const key = pendingKey(session, action.operationId);
  if (!key) return session;
  const { operationId } = action;
  const variant: TryOnVariant =
    action.type === 'done'
      ? { status: 'ready', operationId, ...action.result }
      : { status: 'failed', operationId, code: action.code };
  return afterAnswer({
    ...session,
    variants: { ...session.variants, [key]: variant },
  });
}

function view(session: TryOnSession, target: string): TryOnSession {
  const ready = garmentStatus(session, target) === 'ready';
  // A garment that is already made can be looked at while another is still on its way.
  if (session.stage === 'generating')
    return ready ? { ...session, stage: 'compare', view: target } : session;
  if (session.stage !== 'compare') return session;
  return target === ORIGINAL || ready ? { ...session, view: target } : session;
}

/** Pure transitions of the session. An action that does not apply to the stage changes nothing. */
export function reduceTryOn(
  session: TryOnSession,
  action: TryOnAction,
): TryOnSession {
  // Answers arrive at any stage; only a request that is still waiting takes them.
  if (action.type === 'done' || action.type === 'failed')
    return settle(session, action);
  if (action.type === 'view') return view(session, action.view);
  switch (session.stage) {
    case 'photo':
      return photo(session, action);
    case 'pick':
      return pick(session, action);
    case 'confirm':
      if (action.type === 'back') return { ...session, stage: 'pick' };
      return action.type === 'send'
        ? send(session, action.operations)
        : session;
    case 'generating':
      return session;
    case 'compare':
      return action.type === 'another'
        ? { ...session, stage: 'pick' }
        : session;
  }
}
