import {
  keepsOperation,
  type TryOnErrorCode,
  type TryOnResult,
} from '../../ai/tryOn';
import { changeBase } from './changeBase';
import {
  pendingKey,
  garmentStatus,
  garmentsToSend,
  roundGarments,
  selectedGarments,
} from './queries';
import {
  suggestTryOn,
  tryOnCandidates,
  type Context,
  type Category,
  type Outfit,
  type WardrobeItem,
} from '../../domain';

/**
 * What the session can dress: a garment from the closet, one photographed only for this session,
 * or a look made of several of them that becomes a single picture.
 */
export interface TryOnGarment {
  key: string;
  name: string;
  colors: string[];
  category?: Category;
  photoUri: string;
  cutoutUri?: string;
  /** Absent when the garment was photographed for this session and is not in the closet. */
  itemId?: string;
  /** A look: its garments, one per part. Its own photo is only the first one's, to show it. */
  parts?: TryOnGarment[];
}

export type TryOnVariant =
  | { status: 'pending'; operationId: string }
  | {
      status: 'ready';
      operationId: string;
      imageUri: string;
      simulated: boolean;
      local?: boolean;
    }
  | {
      status: 'failed';
      operationId: string;
      code: TryOnErrorCode;
      /** Whether asking again may reuse `operationId` to recover the picture. */
      keep: boolean;
    };

export type TryOnStage =
  'photo' | 'pick' | 'confirm' | 'generating' | 'compare';

/** The view that shows the person's own photo; garment keys always carry a prefix. */
export const ORIGINAL = 'original';
/** A round compares three looks at most: each one is a picture, and pictures are counted. */
export const MAX_SELECTED = 3;
/** A session opens comparing two suggestions: «this one or that one?». */
const SUGGESTED = 2;

/**
 * Everything a fitting-room session holds. It lives in memory only and never reaches the saved
 * document. A person can keep a separate, bounded gallery of results on iPhone.
 */
export interface TryOnSession {
  stage: TryOnStage;
  personUri?: string;
  /** Kept to allow returning to the original after explicitly continuing from a result. */
  originalUri?: string;
  garments: TryOnGarment[];
  /** In the order they were chosen. */
  selectedKeys: string[];
  /** Only pictures requested in this round count towards its progress and result. */
  roundKeys?: string[];
  /** By garment key. Every variant belongs to the current base photo. Changing that base clears all operations. */
  variants: Record<string, TryOnVariant>;
  view: string;
}

export type TryOnAction =
  | { type: 'person'; uri: string }
  | { type: 'retake' }
  | { type: 'keep-photo' }
  | { type: 'garment-added'; garment: TryOnGarment }
  | { type: 'toggle'; key: string }
  /** The looks built by hand or by Tenue; they become the choice for this round. */
  | { type: 'looks'; looks: TryOnGarment[] }
  | { type: 'continue' }
  | { type: 'back' }
  /** One operation key per garment to send; a garment without one is not sent. */
  | { type: 'send'; operations: Record<string, string> }
  | {
      type: 'done';
      operationId: string;
      result: TryOnResult & { local?: boolean };
    }
  /** `keep` defaults to what the code says; the service can tell otherwise. */
  | {
      type: 'failed';
      operationId: string;
      code: TryOnErrorCode;
      keep?: boolean;
    }
  | { type: 'view'; view: string }
  | { type: 'another' }
  | { type: 'use-result' }
  | { type: 'reset-base' };

export const itemKey = (itemId: string) => `item:${itemId}`;

export {
  garmentStatus,
  garmentsToSend,
  operationsFor,
  pendingGarments,
  readyGarments,
  selectedGarments,
  sessionError,
  sessionFiles,
  shownView,
  type GarmentStatus,
} from './queries';

/**
 * A look from its garments. The key comes from what it holds, so a look that changes is a new
 * one and never shows a picture made for another.
 */
export function lookFrom(parts: TryOnGarment[], name: string): TryOnGarment {
  return {
    key: `look:${parts.map((part) => part.key).join('+')}`,
    name,
    colors: [...new Set(parts.flatMap((part) => part.colors))],
    photoUri: parts[0].photoUri,
    cutoutUri: parts[0].cutoutUri,
    parts,
  };
}

/** The photos a garment or look sends, in the order the instruction reads them. */
export function photosOf(garment: TryOnGarment): string[] {
  return garment.parts
    ? garment.parts.map((part) => part.photoUri)
    : [garment.photoUri];
}

export function garmentFromItem(item: WardrobeItem): TryOnGarment {
  return {
    key: itemKey(item.id),
    name: item.name,
    colors: item.colors,
    category: item.category,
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
      : suggested.slice(0, SUGGESTED).map((item) => itemKey(item.id)),
    variants: {},
    view: ORIGINAL,
  };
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
        originalUri: action.uri,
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
    case 'looks': {
      const looks = action.looks
        .filter((look) => look.parts?.length)
        .slice(0, MAX_SELECTED);
      if (!looks.length) return session;
      const keys = new Set(looks.map((look) => look.key));
      return {
        ...session,
        // A look made before keeps its picture, so it can still be compared.
        garments: [
          ...looks,
          ...session.garments.filter((garment) => !keys.has(garment.key)),
        ],
        selectedKeys: looks.map((look) => look.key),
      };
    }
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
  const roundKeys = session.selectedKeys.filter(
    (key) => variants[key]?.status === 'pending',
  );
  return roundKeys.length
    ? { ...session, stage: 'generating', variants, roundKeys }
    : session;
}

/** While waiting, the stage follows the answers: compare once one exists and none is on its way. */
function afterAnswer(session: TryOnSession): TryOnSession {
  if (session.stage !== 'generating') return session;
  const chosen = roundGarments(session);
  if (chosen.some((g) => garmentStatus(session, g.key) === 'pending'))
    return session;
  const ready = chosen.find(
    (garment) => garmentStatus(session, garment.key) === 'ready',
  );
  return ready
    ? { ...session, stage: 'compare', view: ready.key, roundKeys: undefined }
    : { ...session, stage: 'confirm', roundKeys: undefined };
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
      : {
          status: 'failed',
          operationId,
          code: action.code,
          keep: action.keep ?? keepsOperation(action.code),
        };
  return afterAnswer({
    ...session,
    variants: { ...session.variants, [key]: variant },
  });
}

function view(session: TryOnSession, target: string): TryOnSession {
  const ready = garmentStatus(session, target) === 'ready';
  // A garment that is already made can be looked at while another is still on its way.
  if (session.stage === 'generating')
    return ready
      ? { ...session, stage: 'compare', view: target, roundKeys: undefined }
      : session;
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
  if (action.type === 'use-result' || action.type === 'reset-base')
    return changeBase(session, action.type);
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
